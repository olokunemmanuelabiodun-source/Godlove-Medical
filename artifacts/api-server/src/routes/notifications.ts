import { Router, type IRouter } from "express";
import { gte, lte, and, eq } from "drizzle-orm";
import { db, appointmentsTable, patientsTable, vitalsTable, settingsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/notifications", async (_req, res): Promise<void> => {
  const settings = await getSettings();
  const overdueVitalsDays = settings?.overdueVitalsDays ?? 30;
  const upcomingWindowDays = settings?.upcomingWindowDays ?? 7;

  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date(now);
  todayEnd.setHours(23, 59, 59, 999);
  const windowEnd = new Date(now);
  windowEnd.setDate(now.getDate() + upcomingWindowDays);
  const overdueThreshold = new Date(now);
  overdueThreshold.setDate(now.getDate() - overdueVitalsDays);

  const todayStart8601 = todayStart.toISOString().slice(0, 16);
  const todayEnd8601 = todayEnd.toISOString().slice(0, 16);
  const windowEnd8601 = windowEnd.toISOString().slice(0, 16);
  const nowStr = now.toISOString().slice(0, 16);

  const [allAppointments, allPatients, recentVitals] = await Promise.all([
    db
      .select({
        id: appointmentsTable.id,
        patientId: appointmentsTable.patientId,
        scheduledAt: appointmentsTable.scheduledAt,
        status: appointmentsTable.status,
        patientFirstName: patientsTable.firstName,
        patientLastName: patientsTable.lastName,
      })
      .from(appointmentsTable)
      .leftJoin(patientsTable, eq(appointmentsTable.patientId, patientsTable.id))
      .where(eq(appointmentsTable.status, "scheduled")),
    db.select({ id: patientsTable.id, firstName: patientsTable.firstName, lastName: patientsTable.lastName, status: patientsTable.status }).from(patientsTable),
    db.select({ patientId: vitalsTable.patientId, recordedAt: vitalsTable.recordedAt }).from(vitalsTable),
  ]);

  const alerts: {
    id: string;
    type: "upcoming_appointment" | "overdue_vitals" | "appointment_today";
    title: string;
    message: string;
    severity: "info" | "warning" | "urgent";
    patientId: number | null;
    appointmentId: number | null;
    scheduledAt: string | null;
  }[] = [];

  for (const apt of allAppointments) {
    const at = apt.scheduledAt;
    const name = apt.patientFirstName ? `${apt.patientFirstName} ${apt.patientLastName}` : "Unknown";

    if (at >= todayStart8601 && at <= todayEnd8601) {
      alerts.push({
        id: `apt-today-${apt.id}`,
        type: "appointment_today",
        title: "Appointment Today",
        message: `${name} has an appointment at ${formatTime(apt.scheduledAt)}`,
        severity: "urgent",
        patientId: apt.patientId,
        appointmentId: apt.id,
        scheduledAt: apt.scheduledAt,
      });
    } else if (at > nowStr && at <= windowEnd8601) {
      alerts.push({
        id: `apt-upcoming-${apt.id}`,
        type: "upcoming_appointment",
        title: "Upcoming Appointment",
        message: `${name} — ${formatDate(apt.scheduledAt)}`,
        severity: "info",
        patientId: apt.patientId,
        appointmentId: apt.id,
        scheduledAt: apt.scheduledAt,
      });
    }
  }

  const latestVitalsByPatient = new Map<number, Date>();
  for (const v of recentVitals) {
    const existing = latestVitalsByPatient.get(v.patientId);
    const d = new Date(v.recordedAt);
    if (!existing || d > existing) {
      latestVitalsByPatient.set(v.patientId, d);
    }
  }

  for (const patient of allPatients) {
    if (patient.status !== "active") continue;
    const lastVital = latestVitalsByPatient.get(patient.id);
    if (!lastVital || lastVital < overdueThreshold) {
      const daysAgo = lastVital
        ? Math.floor((now.getTime() - lastVital.getTime()) / 86400000)
        : null;
      alerts.push({
        id: `vitals-overdue-${patient.id}`,
        type: "overdue_vitals",
        title: "Overdue Vitals Check",
        message: lastVital
          ? `${patient.firstName} ${patient.lastName} — last recorded ${daysAgo} days ago`
          : `${patient.firstName} ${patient.lastName} — no vitals on record`,
        severity: "warning",
        patientId: patient.id,
        appointmentId: null,
        scheduledAt: null,
      });
    }
  }

  alerts.sort((a, b) => {
    const order = { urgent: 0, warning: 1, info: 2 };
    return order[a.severity] - order[b.severity];
  });

  res.json({ totalCount: alerts.length, alerts });
});

async function getSettings() {
  const [row] = await db.select().from(settingsTable).limit(1);
  return row ?? null;
}

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true });
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default router;
