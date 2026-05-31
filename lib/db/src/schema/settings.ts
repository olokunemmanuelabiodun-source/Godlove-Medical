import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";

export const settingsTable = pgTable("settings", {
  id: serial("id").primaryKey(),
  clinicName: text("clinic_name").notNull().default("Godlove Medical"),
  address: text("address"),
  phone: text("phone"),
  email: text("email"),
  website: text("website"),
  openingHours: text("opening_hours"),
  currency: text("currency").default("GHS"),
  timezone: text("timezone").default("Africa/Accra"),
  appointmentDuration: integer("appointment_duration").default(30),
  overdueVitalsDays: integer("overdue_vitals_days").default(30),
  upcomingWindowDays: integer("upcoming_window_days").default(7),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export type Settings = typeof settingsTable.$inferSelect;
