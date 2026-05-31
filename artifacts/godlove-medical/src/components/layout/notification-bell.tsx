import { useState } from "react";
import { Bell, AlertTriangle, Clock, Activity, X, ChevronRight } from "lucide-react";
import { useGetNotifications } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const [, setLocation] = useLocation();

  const { data } = useGetNotifications({
    query: { refetchInterval: 60000 },
  });

  const count = data?.totalCount ?? 0;
  const alerts = data?.alerts ?? [];

  const urgentCount = alerts.filter((a) => a.severity === "urgent").length;
  const badgeCount = urgentCount > 0 ? urgentCount : count;

  const severityIcon = (severity: string) => {
    if (severity === "urgent") return <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" />;
    if (severity === "warning") return <Activity className="h-4 w-4 text-amber-500 shrink-0" />;
    return <Clock className="h-4 w-4 text-primary shrink-0" />;
  };

  const severityBg = (severity: string) => {
    if (severity === "urgent") return "bg-red-50 dark:bg-red-950/30 border-red-100 dark:border-red-900";
    if (severity === "warning") return "bg-amber-50 dark:bg-amber-950/30 border-amber-100 dark:border-amber-900";
    return "bg-blue-50 dark:bg-blue-950/30 border-blue-100 dark:border-blue-900";
  };

  return (
    <div className="relative">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setOpen((o) => !o)}
        className="relative"
        data-testid="button-notification-bell"
      >
        <Bell className="h-5 w-5" />
        {badgeCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white leading-none">
            {badgeCount > 9 ? "9+" : badgeCount}
          </span>
        )}
      </Button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40"
            onClick={() => setOpen(false)}
          />
          <div className="absolute right-0 top-10 z-50 w-80 rounded-xl border bg-card shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b bg-muted/30">
              <div>
                <p className="font-semibold text-sm">Notifications</p>
                <p className="text-xs text-muted-foreground">
                  {count === 0 ? "All clear" : `${count} alert${count !== 1 ? "s" : ""}`}
                </p>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="max-h-96 overflow-y-auto">
              {alerts.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 text-center px-4">
                  <Bell className="h-8 w-8 text-muted-foreground/40 mb-2" />
                  <p className="text-sm font-medium text-muted-foreground">All caught up!</p>
                  <p className="text-xs text-muted-foreground/60 mt-1">No pending alerts right now.</p>
                </div>
              ) : (
                <div className="p-2 space-y-1.5">
                  {alerts.map((alert) => (
                    <button
                      key={alert.id}
                      onClick={() => {
                        if (alert.patientId) {
                          setLocation(`/patients/${alert.patientId}`);
                          setOpen(false);
                        }
                      }}
                      className={`w-full text-left flex items-start gap-3 p-3 rounded-lg border transition-colors hover:brightness-95 ${severityBg(alert.severity)}`}
                      data-testid={`notification-${alert.id}`}
                    >
                      <div className="mt-0.5">{severityIcon(alert.severity)}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground">{alert.title}</p>
                        <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{alert.message}</p>
                      </div>
                      {alert.patientId && (
                        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/60 mt-0.5 shrink-0" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {alerts.length > 0 && (
              <div className="border-t px-4 py-2.5 bg-muted/20">
                <p className="text-[11px] text-muted-foreground text-center">
                  Showing {alerts.length} active alert{alerts.length !== 1 ? "s" : ""}
                </p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
