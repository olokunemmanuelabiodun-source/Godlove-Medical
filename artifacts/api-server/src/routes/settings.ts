import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, settingsTable } from "@workspace/db";
import { UpdateSettingsBody } from "@workspace/api-zod";

const router: IRouter = Router();

async function ensureSettings() {
  const [existing] = await db.select().from(settingsTable).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(settingsTable).values({}).returning();
  return created;
}

router.get("/settings", async (_req, res): Promise<void> => {
  const settings = await ensureSettings();
  res.json({
    clinicName: settings.clinicName,
    address: settings.address ?? null,
    phone: settings.phone ?? null,
    email: settings.email ?? null,
    website: settings.website ?? null,
    openingHours: settings.openingHours ?? null,
    currency: settings.currency ?? null,
    timezone: settings.timezone ?? null,
    appointmentDuration: settings.appointmentDuration ?? null,
    overdueVitalsDays: settings.overdueVitalsDays ?? null,
    upcomingWindowDays: settings.upcomingWindowDays ?? null,
  });
});

router.patch("/settings", async (req, res): Promise<void> => {
  const parsed = UpdateSettingsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const existing = await ensureSettings();
  const [updated] = await db
    .update(settingsTable)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(settingsTable.id, existing.id))
    .returning();

  if (!updated) {
    res.status(500).json({ error: "Failed to update settings" });
    return;
  }

  res.json({
    clinicName: updated.clinicName,
    address: updated.address ?? null,
    phone: updated.phone ?? null,
    email: updated.email ?? null,
    website: updated.website ?? null,
    openingHours: updated.openingHours ?? null,
    currency: updated.currency ?? null,
    timezone: updated.timezone ?? null,
    appointmentDuration: updated.appointmentDuration ?? null,
    overdueVitalsDays: updated.overdueVitalsDays ?? null,
    upcomingWindowDays: updated.upcomingWindowDays ?? null,
  });
});

export default router;
