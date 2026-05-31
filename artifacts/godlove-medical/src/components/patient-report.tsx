import { forwardRef, type CSSProperties, type ReactNode } from "react";
import { format, differenceInYears } from "date-fns";
import type { Patient, VitalRecord, Prescription, Appointment } from "@workspace/api-client-react";

interface PatientReportProps {
  patient: Patient;
  vitals: VitalRecord[];
  prescriptions: Prescription[];
  appointments: Appointment[];
}

export const PatientReport = forwardRef<HTMLDivElement, PatientReportProps>(
  ({ patient, vitals, prescriptions, appointments }, ref) => {
    const generatedAt = new Date();
    const age = differenceInYears(new Date(), new Date(patient.dateOfBirth));
    const latestVital = [...vitals].sort(
      (a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime()
    )[0];

    const sortedAppointments = [...appointments].sort(
      (a, b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime()
    );

    return (
      <div
        ref={ref}
        style={{
          fontFamily: "'Inter', Arial, sans-serif",
          color: "#111827",
          background: "#fff",
          padding: "0",
          margin: "0",
          width: "100%",
          maxWidth: "800px",
        }}
      >
        {/* Header */}
        <div
          style={{
            background: "#0e6fa5",
            color: "#fff",
            padding: "24px 32px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontSize: "22px", fontWeight: "700", letterSpacing: "-0.3px" }}>
              Godlove Medical
            </div>
            <div style={{ fontSize: "12px", opacity: 0.8, marginTop: "2px" }}>
              Patient Health Summary Report
            </div>
          </div>
          <div style={{ textAlign: "right", fontSize: "11px", opacity: 0.85 }}>
            <div>Generated: {format(generatedAt, "MMMM d, yyyy")}</div>
            <div>{format(generatedAt, "h:mm a")}</div>
          </div>
        </div>

        <div style={{ padding: "28px 32px" }}>
          {/* Patient Identity */}
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              borderBottom: "2px solid #e5e7eb",
              paddingBottom: "20px",
              marginBottom: "24px",
            }}
          >
            <div>
              <div style={{ fontSize: "24px", fontWeight: "700", color: "#111827" }}>
                {patient.firstName} {patient.lastName}
              </div>
              <div style={{ fontSize: "13px", color: "#6b7280", marginTop: "4px" }}>
                Patient ID #{patient.id} &nbsp;•&nbsp; {age} years old &nbsp;•&nbsp;{" "}
                <span style={{ textTransform: "capitalize" }}>{patient.gender}</span>
              </div>
            </div>
            <div
              style={{
                background: patient.status === "active" ? "#dcfce7" : "#f3f4f6",
                color: patient.status === "active" ? "#15803d" : "#374151",
                padding: "4px 12px",
                borderRadius: "999px",
                fontSize: "12px",
                fontWeight: "600",
                textTransform: "uppercase",
                letterSpacing: "0.05em",
              }}
            >
              {patient.status}
            </div>
          </div>

          {/* Patient Information Grid */}
          <Section title="Patient Information">
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px 32px",
              }}
            >
              <InfoRow label="Date of Birth" value={format(new Date(patient.dateOfBirth), "MMMM d, yyyy")} />
              <InfoRow label="Blood Group" value={patient.bloodGroup ?? "—"} highlight={!!patient.bloodGroup} />
              <InfoRow label="Phone" value={patient.phone} />
              <InfoRow label="Email" value={patient.email} />
              {patient.address && <InfoRow label="Address" value={patient.address} />}
              {patient.emergencyContact && (
                <InfoRow label="Emergency Contact" value={patient.emergencyContact} />
              )}
              {patient.allergies && (
                <div style={{ gridColumn: "1 / -1" }}>
                  <InfoRow label="Known Allergies" value={patient.allergies} danger />
                </div>
              )}
            </div>
          </Section>

          {/* Latest Vitals Snapshot */}
          {latestVital && (
            <Section title={`Latest Vitals — ${format(new Date(latestVital.recordedAt), "MMMM d, yyyy")}`}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "12px" }}>
                {latestVital.heartRate != null && (
                  <VitalCard label="Heart Rate" value={`${latestVital.heartRate}`} unit="bpm" />
                )}
                {latestVital.bloodPressureSystolic != null && latestVital.bloodPressureDiastolic != null && (
                  <VitalCard
                    label="Blood Pressure"
                    value={`${latestVital.bloodPressureSystolic}/${latestVital.bloodPressureDiastolic}`}
                    unit="mmHg"
                  />
                )}
                {latestVital.temperature != null && (
                  <VitalCard label="Temperature" value={`${latestVital.temperature}`} unit="°C" />
                )}
                {latestVital.weight != null && (
                  <VitalCard label="Weight" value={`${latestVital.weight}`} unit="kg" />
                )}
                {latestVital.oxygenSaturation != null && (
                  <VitalCard label="O₂ Saturation" value={`${latestVital.oxygenSaturation}`} unit="%" />
                )}
                {latestVital.glucoseLevel != null && (
                  <VitalCard label="Glucose" value={`${latestVital.glucoseLevel}`} unit="mmol/L" />
                )}
              </div>
            </Section>
          )}

          {/* Vitals History Table */}
          {vitals.length > 0 && (
            <Section title="Vitals History">
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                <thead>
                  <tr style={{ background: "#f0f9ff", color: "#0e6fa5" }}>
                    <Th>Date</Th>
                    <Th>Heart Rate</Th>
                    <Th>Blood Pressure</Th>
                    <Th>Temp (°C)</Th>
                    <Th>Weight (kg)</Th>
                    <Th>O₂ Sat (%)</Th>
                    <Th>Glucose</Th>
                  </tr>
                </thead>
                <tbody>
                  {[...vitals]
                    .sort((a, b) => new Date(b.recordedAt).getTime() - new Date(a.recordedAt).getTime())
                    .map((v, i) => (
                      <tr
                        key={v.id}
                        style={{ background: i % 2 === 0 ? "#fff" : "#f9fafb" }}
                      >
                        <Td>{format(new Date(v.recordedAt), "MMM d, yyyy")}</Td>
                        <Td>{v.heartRate != null ? `${v.heartRate} bpm` : "—"}</Td>
                        <Td>
                          {v.bloodPressureSystolic != null
                            ? `${v.bloodPressureSystolic}/${v.bloodPressureDiastolic}`
                            : "—"}
                        </Td>
                        <Td>{v.temperature != null ? `${v.temperature}` : "—"}</Td>
                        <Td>{v.weight != null ? `${v.weight}` : "—"}</Td>
                        <Td>{v.oxygenSaturation != null ? `${v.oxygenSaturation}%` : "—"}</Td>
                        <Td>{v.glucoseLevel != null ? `${v.glucoseLevel} mmol/L` : "—"}</Td>
                      </tr>
                    ))}
                </tbody>
              </table>
              {vitals.every((v) => v.notes == null) ? null : (
                <div style={{ marginTop: "10px" }}>
                  {vitals
                    .filter((v) => v.notes)
                    .map((v) => (
                      <div key={v.id} style={{ fontSize: "11px", color: "#6b7280", marginTop: "4px" }}>
                        <span style={{ color: "#374151", fontWeight: 500 }}>
                          {format(new Date(v.recordedAt), "MMM d")}:
                        </span>{" "}
                        {v.notes}
                      </div>
                    ))}
                </div>
              )}
            </Section>
          )}

          {/* Prescriptions */}
          {prescriptions.length > 0 && (
            <Section title="Prescriptions">
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                <thead>
                  <tr style={{ background: "#f0f9ff", color: "#0e6fa5" }}>
                    <Th>Medication</Th>
                    <Th>Dosage</Th>
                    <Th>Frequency</Th>
                    <Th>Duration</Th>
                    <Th>Prescribed By</Th>
                    <Th>Status</Th>
                    <Th>Date</Th>
                  </tr>
                </thead>
                <tbody>
                  {prescriptions.map((rx, i) => (
                    <tr key={rx.id} style={{ background: i % 2 === 0 ? "#fff" : "#f9fafb" }}>
                      <Td bold>{rx.medication}</Td>
                      <Td>{rx.dosage ?? "—"}</Td>
                      <Td>{rx.frequency ?? "—"}</Td>
                      <Td>{rx.duration ?? "—"}</Td>
                      <Td>{rx.doctorName ?? "—"}</Td>
                      <Td>
                        <span
                          style={{
                            background:
                              rx.status === "active"
                                ? "#dcfce7"
                                : rx.status === "completed"
                                ? "#e0f2fe"
                                : "#f3f4f6",
                            color:
                              rx.status === "active"
                                ? "#15803d"
                                : rx.status === "completed"
                                ? "#0369a1"
                                : "#6b7280",
                            padding: "1px 8px",
                            borderRadius: "999px",
                            fontSize: "11px",
                            fontWeight: 600,
                          }}
                        >
                          {rx.status}
                        </span>
                      </Td>
                      <Td>{format(new Date(rx.createdAt), "MMM d, yyyy")}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {prescriptions
                .filter((rx) => rx.instructions)
                .map((rx) => (
                  <div key={rx.id} style={{ fontSize: "11px", color: "#6b7280", marginTop: "6px" }}>
                    <span style={{ color: "#374151", fontWeight: 500 }}>{rx.medication}:</span>{" "}
                    {rx.instructions}
                  </div>
                ))}
            </Section>
          )}

          {/* Appointment History */}
          {sortedAppointments.length > 0 && (
            <Section title="Appointment History">
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px" }}>
                <thead>
                  <tr style={{ background: "#f0f9ff", color: "#0e6fa5" }}>
                    <Th>Date & Time</Th>
                    <Th>Doctor</Th>
                    <Th>Specialty</Th>
                    <Th>Type</Th>
                    <Th>Duration</Th>
                    <Th>Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {sortedAppointments.map((apt, i) => (
                    <tr key={apt.id} style={{ background: i % 2 === 0 ? "#fff" : "#f9fafb" }}>
                      <Td>{format(new Date(apt.scheduledAt), "MMM d, yyyy • h:mm a")}</Td>
                      <Td>{apt.doctorName ?? "—"}</Td>
                      <Td>{apt.doctorSpecialty ?? "—"}</Td>
                      <Td style={{ textTransform: "capitalize" }}>{apt.type ?? "—"}</Td>
                      <Td>{apt.duration != null ? `${apt.duration} min` : "—"}</Td>
                      <Td>
                        <span
                          style={{
                            background:
                              apt.status === "scheduled"
                                ? "#fef9c3"
                                : apt.status === "completed"
                                ? "#dcfce7"
                                : "#fee2e2",
                            color:
                              apt.status === "scheduled"
                                ? "#854d0e"
                                : apt.status === "completed"
                                ? "#15803d"
                                : "#b91c1c",
                            padding: "1px 8px",
                            borderRadius: "999px",
                            fontSize: "11px",
                            fontWeight: 600,
                          }}
                        >
                          {apt.status}
                        </span>
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {sortedAppointments
                .filter((a) => a.notes)
                .map((a) => (
                  <div key={a.id} style={{ fontSize: "11px", color: "#6b7280", marginTop: "6px" }}>
                    <span style={{ color: "#374151", fontWeight: 500 }}>
                      {format(new Date(a.scheduledAt), "MMM d")}:
                    </span>{" "}
                    {a.notes}
                  </div>
                ))}
            </Section>
          )}

          {/* Footer */}
          <div
            style={{
              marginTop: "32px",
              paddingTop: "16px",
              borderTop: "1px solid #e5e7eb",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              fontSize: "10px",
              color: "#9ca3af",
            }}
          >
            <div>Godlove Medical &mdash; Confidential Patient Record</div>
            <div>
              This report was generated on {format(generatedAt, "MMMM d, yyyy 'at' h:mm a")} and is
              intended for authorized medical personnel only.
            </div>
          </div>
        </div>
      </div>
    );
  }
);

PatientReport.displayName = "PatientReport";

// ── Helpers ────────────────────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: "28px" }}>
      <div
        style={{
          fontSize: "11px",
          fontWeight: "700",
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          color: "#0e6fa5",
          borderBottom: "1px solid #bae6fd",
          paddingBottom: "6px",
          marginBottom: "14px",
        }}
      >
        {title}
      </div>
      {children}
    </div>
  );
}

function InfoRow({
  label,
  value,
  highlight,
  danger,
}: {
  label: string;
  value: string;
  highlight?: boolean;
  danger?: boolean;
}) {
  return (
    <div>
      <div style={{ fontSize: "10px", color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em", marginBottom: "2px" }}>
        {label}
      </div>
      <div
        style={{
          fontSize: "13px",
          fontWeight: highlight || danger ? "600" : "400",
          color: danger ? "#b91c1c" : highlight ? "#0e6fa5" : "#111827",
        }}
      >
        {value}
      </div>
    </div>
  );
}

function VitalCard({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div
      style={{
        background: "#f0f9ff",
        border: "1px solid #bae6fd",
        borderRadius: "8px",
        padding: "12px",
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: "10px", color: "#0369a1", textTransform: "uppercase", letterSpacing: "0.06em", marginBottom: "6px" }}>
        {label}
      </div>
      <div style={{ fontSize: "20px", fontWeight: "700", color: "#0e6fa5" }}>{value}</div>
      <div style={{ fontSize: "10px", color: "#6b7280", marginTop: "2px" }}>{unit}</div>
    </div>
  );
}

function Th({ children }: { children: ReactNode }) {
  return (
    <th
      style={{
        padding: "8px 10px",
        textAlign: "left",
        fontWeight: "600",
        fontSize: "11px",
        textTransform: "uppercase",
        letterSpacing: "0.04em",
        borderBottom: "2px solid #bae6fd",
      }}
    >
      {children}
    </th>
  );
}

function Td({
  children,
  bold,
  style: extraStyle,
}: {
  children: ReactNode;
  bold?: boolean;
  style?: CSSProperties;
}) {
  return (
    <td
      style={{
        padding: "7px 10px",
        borderBottom: "1px solid #f3f4f6",
        fontWeight: bold ? "600" : "400",
        ...extraStyle,
      }}
    >
      {children}
    </td>
  );
}
