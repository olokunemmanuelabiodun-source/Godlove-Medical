import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, vitalsTable } from "@workspace/db";
import {
  ListPatientVitalsParams,
  AddPatientVitalsParams,
  AddPatientVitalsBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/patients/:id/vitals", async (req, res): Promise<void> => {
  const params = ListPatientVitalsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const vitals = await db
    .select()
    .from(vitalsTable)
    .where(eq(vitalsTable.patientId, params.data.id))
    .orderBy(vitalsTable.recordedAt);

  res.json(
    vitals.map((v) => ({
      ...v,
      bloodPressureSystolic: v.bloodPressureSystolic ?? null,
      bloodPressureDiastolic: v.bloodPressureDiastolic ?? null,
      heartRate: v.heartRate ?? null,
      temperature: v.temperature != null ? Number(v.temperature) : null,
      weight: v.weight != null ? Number(v.weight) : null,
      height: v.height != null ? Number(v.height) : null,
      oxygenSaturation: v.oxygenSaturation != null ? Number(v.oxygenSaturation) : null,
      glucoseLevel: v.glucoseLevel != null ? Number(v.glucoseLevel) : null,
      recordedAt: v.recordedAt.toISOString(),
    }))
  );
});

router.post("/patients/:id/vitals", async (req, res): Promise<void> => {
  const params = AddPatientVitalsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = AddPatientVitalsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [vital] = await db
    .insert(vitalsTable)
    .values({ ...parsed.data, patientId: params.data.id })
    .returning();

  res.status(201).json({
    ...vital,
    temperature: vital.temperature != null ? Number(vital.temperature) : null,
    weight: vital.weight != null ? Number(vital.weight) : null,
    height: vital.height != null ? Number(vital.height) : null,
    oxygenSaturation: vital.oxygenSaturation != null ? Number(vital.oxygenSaturation) : null,
    glucoseLevel: vital.glucoseLevel != null ? Number(vital.glucoseLevel) : null,
    recordedAt: vital.recordedAt.toISOString(),
  });
});

export default router;
