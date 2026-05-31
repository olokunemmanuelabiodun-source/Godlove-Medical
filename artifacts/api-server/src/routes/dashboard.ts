import { Router, type IRouter } from "express";
import { eq, count, and } from "drizzle-orm";
import { db, patientsTable, doctorsTable, appointmentsTable, prescriptionsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/dashboard/stats", async (_req, res): Promise<void> => {
  const today = new Date();
  const todayStr = today.toISOString().slice(0, 10);

  const [[totalPatients], [totalDoctors], [totalAppointments], [activePatients], [activePrescriptions], [scheduledAppointments], [completedAppointments], [cancelledAppointments], allTodayAppointments] =
    await Promise.all([
      db.select({ count: count() }).from(patientsTable),
      db.select({ count: count() }).from(doctorsTable),
      db.select({ count: count() }).from(appointmentsTable),
      db.select({ count: count() }).from(patientsTable).where(eq(patientsTable.status, "active")),
      db.select({ count: count() }).from(prescriptionsTable).where(eq(prescriptionsTable.status, "active")),
      db.select({ count: count() }).from(appointmentsTable).where(eq(appointmentsTable.status, "scheduled")),
      db.select({ count: count() }).from(appointmentsTable).where(eq(appointmentsTable.status, "completed")),
      db.select({ count: count() }).from(appointmentsTable).where(eq(appointmentsTable.status, "cancelled")),
      db.select({ id: appointmentsTable.id, scheduledAt: appointmentsTable.scheduledAt }).from(appointmentsTable),
    ]);

  const appointmentsToday = allTodayAppointments.filter((a) =>
    a.scheduledAt.startsWith(todayStr)
  ).length;

  res.json({
    totalPatients: totalPatients.count,
    totalDoctors: totalDoctors.count,
    totalAppointments: totalAppointments.count,
    appointmentsToday,
    scheduledAppointments: scheduledAppointments.count,
    completedAppointments: completedAppointments.count,
    cancelledAppointments: cancelledAppointments.count,
    activePatients: activePatients.count,
    activePrescriptions: activePrescriptions.count,
  });
});

router.get("/dashboard/recent-appointments", async (_req, res): Promise<void> => {
  const { patientsTable: pt, doctorsTable: dt } = await import("@workspace/db");

  const rows = await db
    .select({
      appointment: appointmentsTable,
      patient: { firstName: pt.firstName, lastName: pt.lastName },
      doctor: { firstName: dt.firstName, lastName: dt.lastName, specialty: dt.specialty },
    })
    .from(appointmentsTable)
    .leftJoin(pt, eq(appointmentsTable.patientId, pt.id))
    .leftJoin(dt, eq(appointmentsTable.doctorId, dt.id))
    .orderBy(appointmentsTable.scheduledAt)
    .limit(10);

  res.json(
    rows.map(({ appointment, patient, doctor }) => ({
      ...appointment,
      createdAt: appointment.createdAt.toISOString(),
      patientName: patient ? `${patient.firstName} ${patient.lastName}` : null,
      doctorName: doctor ? `Dr. ${doctor.firstName} ${doctor.lastName}` : null,
      doctorSpecialty: doctor?.specialty ?? null,
    }))
  );
});

export default router;
