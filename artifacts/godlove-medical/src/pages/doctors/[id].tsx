import React from "react";
import { useParams } from "wouter";
import { useGetDoctor, getGetDoctorQueryKey, useListAppointments } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Stethoscope, Calendar, Phone, Mail, Clock } from "lucide-react";
import { format } from "date-fns";

export default function DoctorDetail() {
  const params = useParams();
  const id = parseInt(params.id || "0");
  
  const { data: doctor, isLoading } = useGetDoctor(id, { 
    query: { enabled: !!id, queryKey: getGetDoctorQueryKey(id) } 
  });

  const { data: appointments, isLoading: aptLoading } = useListAppointments({ doctorId: id }, {
    query: { enabled: !!id, queryKey: ["appointments", "doctor", id] as any }
  });

  if (isLoading) return <div className="p-8">Loading doctor profile...</div>;
  if (!doctor) return <div className="p-8 text-muted-foreground">Doctor not found</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dr. {doctor.firstName} {doctor.lastName}</h1>
          <p className="text-muted-foreground mt-1 text-primary font-medium">{doctor.specialty}</p>
        </div>
        <Badge variant={doctor.status === "active" ? "default" : "secondary"} className="text-sm px-3 py-1">
          {doctor.status?.replace('_', ' ')}
        </Badge>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader>
            <CardTitle>Profile Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground flex items-center gap-2"><Phone className="w-4 h-4" /> Phone</p>
              <p>{doctor.phone}</p>
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground flex items-center gap-2"><Mail className="w-4 h-4" /> Email</p>
              <p>{doctor.email}</p>
            </div>
            {doctor.qualifications && (
              <div>
                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2"><Stethoscope className="w-4 h-4" /> Qualifications</p>
                <p className="text-sm">{doctor.qualifications}</p>
              </div>
            )}
            {doctor.availableDays && (
              <div>
                <p className="text-sm font-medium text-muted-foreground flex items-center gap-2"><Clock className="w-4 h-4" /> Available Days</p>
                <p className="text-sm">{doctor.availableDays}</p>
              </div>
            )}
            {doctor.bio && (
              <div>
                <p className="text-sm font-medium text-muted-foreground">Bio</p>
                <p className="text-sm text-muted-foreground mt-1">{doctor.bio}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Upcoming Appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            {aptLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => <div key={i} className="h-16 bg-muted rounded animate-pulse" />)}
              </div>
            ) : appointments?.length ? (
              <div className="space-y-4">
                {appointments.map(apt => (
                  <div key={apt.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                    <div>
                      <p className="font-medium">{apt.patientName}</p>
                      <p className="text-sm text-muted-foreground">{apt.type}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{format(new Date(apt.scheduledAt), "MMM d, yyyy h:mm a")}</p>
                      <Badge variant={apt.status === "completed" ? "default" : apt.status === "cancelled" ? "destructive" : "secondary"} className="mt-1">
                        {apt.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-48 flex items-center justify-center text-muted-foreground">
                No appointments scheduled.
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
