import React from "react";
import { useGetDashboardStats, useGetRecentAppointments } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Users, Stethoscope, Calendar as CalendarIcon, Activity, Pill } from "lucide-react";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: recentAppointments, isLoading: appointmentsLoading } = useGetRecentAppointments();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of your clinic's daily operations.</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard 
          title="Total Patients" 
          value={stats?.totalPatients} 
          icon={Users} 
          loading={statsLoading} 
        />
        <StatsCard 
          title="Active Doctors" 
          value={stats?.totalDoctors} 
          icon={Stethoscope} 
          loading={statsLoading} 
        />
        <StatsCard 
          title="Today's Appointments" 
          value={stats?.appointmentsToday} 
          icon={CalendarIcon} 
          loading={statsLoading} 
        />
        <StatsCard 
          title="Active Prescriptions" 
          value={stats?.activePrescriptions} 
          icon={Pill} 
          loading={statsLoading} 
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Appointments</CardTitle>
            <CardDescription>
              Latest scheduled and completed visits.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {appointmentsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="h-12 bg-muted rounded animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {recentAppointments?.map((apt) => (
                  <div key={apt.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                    <div>
                      <p className="font-medium">{apt.patientName}</p>
                      <p className="text-sm text-muted-foreground">with Dr. {apt.doctorName} • {apt.type}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{format(new Date(apt.scheduledAt), "MMM d, h:mm a")}</p>
                      <Badge variant={apt.status === "completed" ? "default" : apt.status === "cancelled" ? "destructive" : "secondary"} className="mt-1">
                        {apt.status}
                      </Badge>
                    </div>
                  </div>
                ))}
                {!recentAppointments?.length && (
                  <p className="text-muted-foreground text-center py-4">No recent appointments found.</p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatsCard({ title, value, icon: Icon, loading }: { title: string, value?: number, icon: any, loading: boolean }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-8 w-20 bg-muted rounded animate-pulse" />
        ) : (
          <div className="text-2xl font-bold">{value ?? 0}</div>
        )}
      </CardContent>
    </Card>
  );
}
