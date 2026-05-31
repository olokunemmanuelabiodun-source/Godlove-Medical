import { pgTable, serial, integer, numeric, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const vitalsTable = pgTable("vitals", {
  id: serial("id").primaryKey(),
  patientId: integer("patient_id").notNull(),
  bloodPressureSystolic: integer("blood_pressure_systolic"),
  bloodPressureDiastolic: integer("blood_pressure_diastolic"),
  heartRate: integer("heart_rate"),
  temperature: numeric("temperature", { precision: 5, scale: 2 }),
  weight: numeric("weight", { precision: 6, scale: 2 }),
  height: numeric("height", { precision: 5, scale: 2 }),
  oxygenSaturation: numeric("oxygen_saturation", { precision: 5, scale: 2 }),
  glucoseLevel: numeric("glucose_level", { precision: 6, scale: 2 }),
  notes: text("notes"),
  recordedAt: timestamp("recorded_at").notNull().defaultNow(),
});

export const insertVitalSchema = createInsertSchema(vitalsTable).omit({ id: true, recordedAt: true });
export type InsertVital = z.infer<typeof insertVitalSchema>;
export type Vital = typeof vitalsTable.$inferSelect;
