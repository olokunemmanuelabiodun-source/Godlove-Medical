import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, appointmentsTable, patientsTable, doctorsTable } from "@workspace/db";
import {
  ListAppointmentsQueryParams,
  CreateAppointmentBody,
  GetAppointmentParams,
  UpdateAppointmentParams,
  UpdateAppointmentBody,
  DeleteAppointmentParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/appointments", async (req, res): Promise<void> => {
  const query = ListAppointmentsQueryParams.safeParse(req.query);
  const params = query.success ? query.data : {};

  const conditions = [];
  if (params.status) conditions.push(eq(appointmentsTable.status, params.status));
  if (params.patientId) conditions.push(eq(appointmentsTable.patientId, params.patientId));
  if (params.doctorId) conditions.push(eq(appointmentsTable.doctorId, params.doctorId));

  const rows = await db
    .select({
      appointment: appointmentsTable,
      patient: { firstName: patientsTable.firstName, lastName: patientsTable.lastName },
      doctor: { firstName: doctorsTable.firstName, lastName: doctorsTable.lastName, specialty: doctorsTable.specialty },
    })
    .from(appointmentsTable)
    .leftJoin(patientsTable, eq(appointmentsTable.patientId, patientsTable.id))
    .leftJoin(doctorsTable, eq(appointmentsTable.doctorId, doctorsTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(appointmentsTable.scheduledAt);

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

router.post("/appointments", async (req, res): Promise<void> => {
  const parsed = CreateAppointmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [appointment] = await db
    .insert(appointmentsTable)
    .values(parsed.data)
    .returning();

  const [row] = await db
    .select({
      appointment: appointmentsTable,
      patient: { firstName: patientsTable.firstName, lastName: patientsTable.lastName },
      doctor: { firstName: doctorsTable.firstName, lastName: doctorsTable.lastName, specialty: doctorsTable.specialty },
    })
    .from(appointmentsTable)
    .leftJoin(patientsTable, eq(appointmentsTable.patientId, patientsTable.id))
    .leftJoin(doctorsTable, eq(appointmentsTable.doctorId, doctorsTable.id))
    .where(eq(appointmentsTable.id, appointment.id));

  res.status(201).json({
    ...row.appointment,
    createdAt: row.appointment.createdAt.toISOString(),
    patientName: row.patient ? `${row.patient.firstName} ${row.patient.lastName}` : null,
    doctorName: row.doctor ? `Dr. ${row.doctor.firstName} ${row.doctor.lastName}` : null,
    doctorSpecialty: row.doctor?.specialty ?? null,
  });
});

router.get("/appointments/:id", async (req, res): Promise<void> => {
  const params = GetAppointmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [row] = await db
    .select({
      appointment: appointmentsTable,
      patient: { firstName: patientsTable.firstName, lastName: patientsTable.lastName },
      doctor: { firstName: doctorsTable.firstName, lastName: doctorsTable.lastName, specialty: doctorsTable.specialty },
    })
    .from(appointmentsTable)
    .leftJoin(patientsTable, eq(appointmentsTable.patientId, patientsTable.id))
    .leftJoin(doctorsTable, eq(appointmentsTable.doctorId, doctorsTable.id))
    .where(eq(appointmentsTable.id, params.data.id));

  if (!row) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  res.json({
    ...row.appointment,
    createdAt: row.appointment.createdAt.toISOString(),
    patientName: row.patient ? `${row.patient.firstName} ${row.patient.lastName}` : null,
    doctorName: row.doctor ? `Dr. ${row.doctor.firstName} ${row.doctor.lastName}` : null,
    doctorSpecialty: row.doctor?.specialty ?? null,
  });
});

router.patch("/appointments/:id", async (req, res): Promise<void> => {
  const params = UpdateAppointmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateAppointmentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [updated] = await db
    .update(appointmentsTable)
    .set(parsed.data)
    .where(eq(appointmentsTable.id, params.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  const [row] = await db
    .select({
      appointment: appointmentsTable,
      patient: { firstName: patientsTable.firstName, lastName: patientsTable.lastName },
      doctor: { firstName: doctorsTable.firstName, lastName: doctorsTable.lastName, specialty: doctorsTable.specialty },
    })
    .from(appointmentsTable)
    .leftJoin(patientsTable, eq(appointmentsTable.patientId, patientsTable.id))
    .leftJoin(doctorsTable, eq(appointmentsTable.doctorId, doctorsTable.id))
    .where(eq(appointmentsTable.id, updated.id));

  res.json({
    ...row.appointment,
    createdAt: row.appointment.createdAt.toISOString(),
    patientName: row.patient ? `${row.patient.firstName} ${row.patient.lastName}` : null,
    doctorName: row.doctor ? `Dr. ${row.doctor.firstName} ${row.doctor.lastName}` : null,
    doctorSpecialty: row.doctor?.specialty ?? null,
  });
});

router.delete("/appointments/:id", async (req, res): Promise<void> => {
  const params = DeleteAppointmentParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [appointment] = await db
    .delete(appointmentsTable)
    .where(eq(appointmentsTable.id, params.data.id))
    .returning();

  if (!appointment) {
    res.status(404).json({ error: "Appointment not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
