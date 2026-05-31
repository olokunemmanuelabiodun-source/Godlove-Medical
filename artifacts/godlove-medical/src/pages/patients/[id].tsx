import React, { useState } from "react";
import { useParams } from "wouter";
import { 
  useGetPatient, getGetPatientQueryKey, 
  useListPatientVitals, useAddPatientVitals,
  useListPrescriptions, useListAppointments,
  getListPatientVitalsQueryKey, getListPrescriptionsQueryKey, getListAppointmentsQueryKey,
  useCreatePrescription, useCreateAppointment
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, Legend 
} from "recharts";
import { Activity, Pill, Calendar, Plus } from "lucide-react";

export default function PatientDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0");
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: patient, isLoading } = useGetPatient(id, { 
    query: { enabled: !!id, queryKey: getGetPatientQueryKey(id) } 
  });
  
  const { data: vitals } = useListPatientVitals(id, {
    query: { enabled: !!id, queryKey: getListPatientVitalsQueryKey(id) as any }
  });

  const { data: prescriptions } = useListPrescriptions({ patientId: id }, {
    query: { enabled: !!id, queryKey: ["prescriptions", "patient", id] as any }
  });

  const { data: appointments } = useListAppointments({ patientId: id }, {
    query: { enabled: !!id, queryKey: ["appointments", "patient", id] as any }
  });

  const addVitals = useAddPatientVitals();
  const [vitalsOpen, setVitalsOpen] = useState(false);
  const [vitalsData, setVitalsData] = useState({
    heartRate: "", bloodPressureSystolic: "", bloodPressureDiastolic: "", temperature: "", weight: ""
  });

  const handleAddVitals = (e: React.FormEvent) => {
    e.preventDefault();
    addVitals.mutate({
      data: {
        patientId: id,
        heartRate: vitalsData.heartRate ? parseInt(vitalsData.heartRate) : undefined,
        bloodPressureSystolic: vitalsData.bloodPressureSystolic ? parseInt(vitalsData.bloodPressureSystolic) : undefined,
        bloodPressureDiastolic: vitalsData.bloodPressureDiastolic ? parseInt(vitalsData.bloodPressureDiastolic) : undefined,
        temperature: vitalsData.temperature ? parseFloat(vitalsData.temperature) : undefined,
        weight: vitalsData.weight ? parseFloat(vitalsData.weight) : undefined,
      } as any // type override for patientId injection pattern depending on API spec
    }, {
      onSuccess: () => {
        toast({ title: "Vitals recorded" });
        setVitalsOpen(false);
        queryClient.invalidateQueries({ queryKey: getListPatientVitalsQueryKey(id) as any });
      }
    });
  };

  if (isLoading) return <div className="p-8">Loading patient details...</div>;
  if (!patient) return <div className="p-8 text-muted-foreground">Patient not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{patient.firstName} {patient.lastName}</h1>
          <p className="text-muted-foreground mt-1">Patient ID: #{patient.id}</p>
        </div>
        <Badge variant={patient.status === "active" ? "default" : "secondary"} className="text-sm px-3 py-1">
          {patient.status}
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Profile</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Date of Birth</p>
              <p>{format(new Date(patient.dateOfBirth), "MMMM d, yyyy")}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">Contact</p>
              <p>{patient.phone}</p>
              <p className="text-sm">{patient.email}</p>
            </div>
            {patient.address && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Address</p>
                <p>{patient.address}</p>
              </div>
            )}
            <div className="grid grid-cols-2 gap-4">
              {patient.bloodGroup && (
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Blood Group</p>
                  <p className="font-semibold text-primary">{patient.bloodGroup}</p>
                </div>
              )}
              <div>
                <p className="text-sm font-medium text-muted-foreground">Gender</p>
                <p className="capitalize">{patient.gender}</p>
              </div>
            </div>
            {patient.allergies && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Allergies</p>
                <p className="text-destructive font-medium">{patient.allergies}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                Vitals History
              </CardTitle>
              <Dialog open={vitalsOpen} onOpenChange={setVitalsOpen}>
                <DialogTrigger asChild>
                  <Button size="sm" variant="outline"><Plus className="w-4 h-4 mr-1" /> Add Vitals</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Record Vitals</DialogTitle></DialogHeader>
                  <form onSubmit={handleAddVitals} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Heart Rate (bpm)</label>
                        <Input type="number" value={vitalsData.heartRate} onChange={e => setVitalsData({...vitalsData, heartRate: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Temperature (°C)</label>
                        <Input type="number" step="0.1" value={vitalsData.temperature} onChange={e => setVitalsData({...vitalsData, temperature: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Systolic BP</label>
                        <Input type="number" value={vitalsData.bloodPressureSystolic} onChange={e => setVitalsData({...vitalsData, bloodPressureSystolic: e.target.value})} />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Diastolic BP</label>
                        <Input type="number" value={vitalsData.bloodPressureDiastolic} onChange={e => setVitalsData({...vitalsData, bloodPressureDiastolic: e.target.value})} />
                      </div>
                    </div>
                    <Button type="submit" className="w-full" disabled={addVitals.isPending}>Save Vitals</Button>
                  </form>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {vitals && vitals.length > 0 ? (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={vitals}>
                      <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                      <XAxis dataKey="recordedAt" tickFormatter={(val) => format(new Date(val), "MMM d")} fontSize={12} />
                      <YAxis yAxisId="left" fontSize={12} />
                      <YAxis yAxisId="right" orientation="right" fontSize={12} />
                      <RechartsTooltip labelFormatter={(val) => format(new Date(val), "MMM d, yyyy")} />
                      <Legend />
                      <Line yAxisId="left" type="monotone" dataKey="heartRate" name="Heart Rate" stroke="hsl(var(--destructive))" strokeWidth={2} />
                      <Line yAxisId="right" type="monotone" dataKey="bloodPressureSystolic" name="Sys BP" stroke="hsl(var(--primary))" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-48 flex items-center justify-center text-muted-foreground border rounded-md border-dashed">
                  No vitals recorded yet.
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Pill className="w-4 h-4 text-primary" /> Prescriptions
                </CardTitle>
              </CardHeader>
              <CardContent>
                {prescriptions?.length ? (
                  <div className="space-y-4">
                    {prescriptions.map(rx => (
                      <div key={rx.id} className="border-b pb-3 last:border-0 last:pb-0">
                        <div className="flex justify-between items-start">
                          <p className="font-semibold text-primary">{rx.medication}</p>
                          <Badge variant="outline" className="text-xs">{rx.status}</Badge>
                        </div>
                        <p className="text-sm">{rx.dosage} • {rx.frequency}</p>
                        <p className="text-xs text-muted-foreground mt-1">Dr. {rx.doctorName}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No active prescriptions.</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Calendar className="w-4 h-4 text-primary" /> Appointments
                </CardTitle>
              </CardHeader>
              <CardContent>
                {appointments?.length ? (
                  <div className="space-y-4">
                    {appointments.map(apt => (
                      <div key={apt.id} className="border-b pb-3 last:border-0 last:pb-0">
                        <div className="flex justify-between items-start">
                          <p className="font-medium text-sm">{format(new Date(apt.scheduledAt), "MMM d, yyyy")}</p>
                          <Badge variant="secondary" className="text-xs">{apt.status}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground mt-1">Dr. {apt.doctorName} • {apt.type}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No appointment history.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
