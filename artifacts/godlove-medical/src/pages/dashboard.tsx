import {
  useGetDashboardStats,
  useGetRecentAppointments,
  useGetNotifications,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Stethoscope, Calendar as CalendarIcon, Pill, AlertTriangle, Activity, Clock } from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
import { type LucideIcon } from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: recentAppointments, isLoading: appointmentsLoading } = useGetRecentAppointments();
  const { data: notifications } = useGetNotifications({ query: { refetchInterval: 60000 } });

  const alerts = notifications?.alerts ?? [];
  const urgentAlerts = alerts.filter((a) => a.severity === "urgent");
  const warningAlerts = alerts.filter((a) => a.severity === "warning");
  const infoAlerts = alerts.filter((a) => a.severity === "info");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-1">Overview of your clinic's daily operations.</p>
      </div>

      {/* Alert strip */}
      {alerts.length > 0 && (
        <div className="space-y-2">
          {urgentAlerts.slice(0, 3).map((alert) => (
            <AlertBanner
              key={alert.id}
              severity="urgent"
              icon={AlertTriangle}
              title={alert.title}
              message={alert.message}
              patientId={alert.patientId ?? undefined}
            />
          ))}
          {warningAlerts.length > 0 && (
            <AlertBanner
              severity="warning"
              icon={Activity}
              title={`${warningAlerts.length} patient${warningAlerts.length !== 1 ? "s" : ""} with overdue vitals`}
              message="Click the notification bell to view and take action."
            />
          )}
          {infoAlerts.length > 0 && (
            <AlertBanner
              severity="info"
              icon={Clock}
              title={`${infoAlerts.length} upcoming appointment${infoAlerts.length !== 1 ? "s" : ""} this week`}
              message={infoAlerts[0]?.message ?? ""}
            />
          )}
        </div>
      )}

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatsCard title="Total Patients" value={stats?.totalPatients} icon={Users} loading={statsLoading} />
        <StatsCard title="Active Doctors" value={stats?.totalDoctors} icon={Stethoscope} loading={statsLoading} />
        <StatsCard title="Today's Appointments" value={stats?.appointmentsToday} icon={CalendarIcon} loading={statsLoading} highlight={!!stats?.appointmentsToday} />
        <StatsCard title="Active Prescriptions" value={stats?.activePrescriptions} icon={Pill} loading={statsLoading} />
      </div>

      {/* Recent Appointments */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Appointments</CardTitle>
            <CardDescription>Latest scheduled and completed visits.</CardDescription>
          </CardHeader>
          <CardContent>
            {appointmentsLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 bg-muted rounded animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {recentAppointments?.map((apt) => (
                  <div
                    key={apt.id}
                    className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0"
                    data-testid={`appointment-row-${apt.id}`}
                  >
                    <div>
                      <Link href={`/patients/${apt.patientId}`}>
                        <span className="font-medium hover:text-primary cursor-pointer transition-colors">
                          {apt.patientName}
                        </span>
                      </Link>
                      <p className="text-sm text-muted-foreground">
                        with {apt.doctorName} • {apt.type}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">
                        {format(new Date(apt.scheduledAt), "MMM d, h:mm a")}
                      </p>
                      <Badge
                        variant={
                          apt.status === "completed"
                            ? "default"
                            : apt.status === "cancelled"
                            ? "destructive"
                            : "secondary"
                        }
                        className="mt-1"
                      >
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

        {/* Appointment breakdown */}
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Appointment Status</CardTitle>
            <CardDescription>Breakdown across all appointments.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {statsLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => <div key={i} className="h-8 bg-muted rounded animate-pulse" />)}
              </div>
            ) : (
              <>
                <StatusRow
                  label="Scheduled"
                  value={stats?.scheduledAppointments ?? 0}
                  total={stats?.totalAppointments ?? 1}
                  color="bg-primary"
                />
                <StatusRow
                  label="Completed"
                  value={stats?.completedAppointments ?? 0}
                  total={stats?.totalAppointments ?? 1}
                  color="bg-emerald-500"
                />
                <StatusRow
                  label="Cancelled"
                  value={stats?.cancelledAppointments ?? 0}
                  total={stats?.totalAppointments ?? 1}
                  color="bg-destructive"
                />
                <div className="pt-2 border-t">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Active Patients</span>
                    <span className="font-semibold">{stats?.activePatients ?? 0}</span>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatsCard({
  title,
  value,
  icon: Icon,
  loading,
  highlight,
}: {
  title: string;
  value?: number;
  icon: LucideIcon;
  loading: boolean;
  highlight?: boolean;
}) {
  return (
    <Card className={highlight ? "border-primary/40 bg-primary/5" : ""}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className={`h-4 w-4 ${highlight ? "text-primary" : "text-muted-foreground"}`} />
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="h-8 w-20 bg-muted rounded animate-pulse" />
        ) : (
          <div className={`text-2xl font-bold ${highlight ? "text-primary" : ""}`}>{value ?? 0}</div>
        )}
      </CardContent>
    </Card>
  );
}

function StatusRow({
  label,
  value,
  total,
  color,
}: {
  label: string;
  value: number;
  total: number;
  color: string;
}) {
  const pct = total > 0 ? Math.round((value / total) * 100) : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-semibold tabular-nums">{value} <span className="text-muted-foreground font-normal text-xs">({pct}%)</span></span>
      </div>
      <div className="h-2 rounded-full bg-muted overflow-hidden">
        <div
          className={`h-full rounded-full ${color} transition-all duration-500`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function AlertBanner({
  severity,
  icon: Icon,
  title,
  message,
  patientId,
}: {
  severity: "urgent" | "warning" | "info";
  icon: LucideIcon;
  title: string;
  message: string;
  patientId?: number;
}) {
  const styles = {
    urgent: "bg-red-50 dark:bg-red-950/30 border-red-200 dark:border-red-900 text-red-800 dark:text-red-200",
    warning: "bg-amber-50 dark:bg-amber-950/30 border-amber-200 dark:border-amber-900 text-amber-800 dark:text-amber-200",
    info: "bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900 text-blue-800 dark:text-blue-200",
  };
  const iconStyles = {
    urgent: "text-red-500",
    warning: "text-amber-500",
    info: "text-blue-500",
  };

  const content = (
    <div className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm ${styles[severity]}`}>
      <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${iconStyles[severity]}`} />
      <div className="flex-1 min-w-0">
        <span className="font-semibold">{title}</span>
        {message && <span className="ml-2 opacity-80">{message}</span>}
      </div>
    </div>
  );

  return patientId ? (
    <Link href={`/patients/${patientId}`}>{content}</Link>
  ) : (
    content
  );
}
