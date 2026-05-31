import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, prescriptionsTable, patientsTable, doctorsTable } from "@workspace/db";
import {
  ListPrescriptionsQueryParams,
  CreatePrescriptionBody,
  GetPrescriptionParams,
  UpdatePrescriptionParams,
  UpdatePrescriptionBody,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/prescriptions", async (req, res): Promise<void> => {
  const query = ListPrescriptionsQueryParams.safeParse(req.query);
  const patientId = query.success ? query.data.patientId : undefined;

  const rows = await db
    .select({
      prescription: prescriptionsTable,
      patient: { firstName: patientsTable.firstName, lastName: patientsTable.lastName },
      doctor: { firstName: doctorsTable.firstName, lastName: doctorsTable.lastName },
    })
    .from(prescriptionsTable)
    .leftJoin(patientsTable, eq(prescriptionsTable.patientId, patientsTable.id))
    .leftJoin(doctorsTable, eq(prescriptionsTable.doctorId, doctorsTable.id))
    .where(patientId ? eq(prescriptionsTable.patientId, patientId) : undefined)
    .orderBy(prescriptionsTable.createdAt);

  res.json(
    rows.map(({ prescription, patient, doctor }) => ({
      ...prescription,
      createdAt: prescription.createdAt.toISOString(),
      patientName: patient ? `${patient.firstName} ${patient.lastName}` : null,
      doctorName: doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : null,
    }))
  );
});

router.post("/prescriptions", async (req, res): Promise<void> => {
  const parsed = CreatePrescriptionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [prescription] = await db
    .insert(prescriptionsTable)
    .values(parsed.data)
    .returning();

  const [row] = await db
    .select({
      prescription: prescriptionsTable,
      patient: { firstName: patientsTable.firstName, lastName: patientsTable.lastName },
      doctor: { firstName: doctorsTable.firstName, lastName: doctorsTable.lastName },
    })
    .from(prescriptionsTable)
    .leftJoin(patientsTable, eq(prescriptionsTable.patientId, patientsTable.id))
    .leftJoin(doctorsTable, eq(prescriptionsTable.doctorId, doctorsTable.id))
    .where(eq(prescriptionsTable.id, prescription.id));

  res.status(201).json({
    ...row.prescription,
    createdAt: row.prescription.createdAt.toISOString(),
    patientName: row.patient ? `${row.patient.firstName} ${row.patient.lastName}` : null,
    doctorName: row.doctor ? `Dr. ${row.doctor.firstName} ${row.doctor.lastName}` : null,
  });
});

router.get("/prescriptions/:id", async (req, res): Promise<void> => {
  const params = GetPrescriptionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select({
      prescription: prescriptionsTable,
      patient: { firstName: patientsTable.firstName, lastName: patientsTable.lastName },
      doctor: { firstName: doctorsTable.firstName, lastName: doctorsTable.lastName },
    })
    .from(prescriptionsTable)
    .leftJoin(patientsTable, eq(prescriptionsTable.patientId, patientsTable.id))
    .leftJoin(doctorsTable, eq(prescriptionsTable.doctorId, doctorsTable.id))
    .where(eq(prescriptionsTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Prescription not found" });
    return;
  }

  res.json({
    ...row.prescription,
    createdAt: row.prescription.createdAt.toISOString(),
    patientName: row.patient ? `${row.patient.firstName} ${row.patient.lastName}` : null,
    doctorName: row.doctor ? `Dr. ${row.doctor.firstName} ${row.doctor.lastName}` : null,
  });
});

router.patch("/prescriptions/:id", async (req, res): Promise<void> => {
  const params = UpdatePrescriptionParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdatePrescriptionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(prescriptionsTable)
    .set(parsed.data)
    .where(eq(prescriptionsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Prescription not found" });
    return;
  }

  const [row] = await db
    .select({
      prescription: prescriptionsTable,
      patient: { firstName: patientsTable.firstName, lastName: patientsTable.lastName },
      doctor: { firstName: doctorsTable.firstName, lastName: doctorsTable.lastName },
    })
    .from(prescriptionsTable)
    .leftJoin(patientsTable, eq(prescriptionsTable.patientId, patientsTable.id))
    .leftJoin(doctorsTable, eq(prescriptionsTable.doctorId, doctorsTable.id))
    .where(eq(prescriptionsTable.id, updated.id));

  res.json({
    ...row.prescription,
    createdAt: row.prescription.createdAt.toISOString(),
    patientName: row.patient ? `${row.patient.firstName} ${row.patient.lastName}` : null,
    doctorName: row.doctor ? `Dr. ${row.doctor.firstName} ${row.doctor.lastName}` : null,
  });
});

export default router;
