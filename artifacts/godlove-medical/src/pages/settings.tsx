import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGetSettings, useUpdateSettings, getGetSettingsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { Building2, Phone, Mail, Globe, Clock, Settings2, Bell, Calendar } from "lucide-react";

const settingsSchema = z.object({
  clinicName: z.string().min(1, "Clinic name is required"),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  website: z.string().optional(),
  openingHours: z.string().optional(),
  currency: z.string().optional(),
  timezone: z.string().optional(),
  appointmentDuration: z.coerce.number().int().positive().optional(),
  overdueVitalsDays: z.coerce.number().int().positive().optional(),
  upcomingWindowDays: z.coerce.number().int().positive().optional(),
});

type SettingsForm = z.infer<typeof settingsSchema>;

export default function Settings() {
  const { data: settings, isLoading } = useGetSettings();
  const updateSettings = useUpdateSettings();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const form = useForm<SettingsForm>({
    resolver: zodResolver(settingsSchema),
    defaultValues: {
      clinicName: "Godlove Medical",
      address: "",
      phone: "",
      email: "",
      website: "",
      openingHours: "",
      currency: "GHS",
      timezone: "Africa/Accra",
      appointmentDuration: 30,
      overdueVitalsDays: 30,
      upcomingWindowDays: 7,
    },
  });

  useEffect(() => {
    if (settings) {
      form.reset({
        clinicName: settings.clinicName ?? "Godlove Medical",
        address: settings.address ?? "",
        phone: settings.phone ?? "",
        email: settings.email ?? "",
        website: settings.website ?? "",
        openingHours: settings.openingHours ?? "",
        currency: settings.currency ?? "GHS",
        timezone: settings.timezone ?? "Africa/Accra",
        appointmentDuration: settings.appointmentDuration ?? 30,
        overdueVitalsDays: settings.overdueVitalsDays ?? 30,
        upcomingWindowDays: settings.upcomingWindowDays ?? 7,
      });
    }
  }, [settings, form]);

  const onSubmit = (data: SettingsForm) => {
    updateSettings.mutate(
      {
        data: {
          clinicName: data.clinicName,
          address: data.address || undefined,
          phone: data.phone || undefined,
          email: data.email || undefined,
          website: data.website || undefined,
          openingHours: data.openingHours || undefined,
          currency: data.currency || undefined,
          timezone: data.timezone || undefined,
          appointmentDuration: data.appointmentDuration,
          overdueVitalsDays: data.overdueVitalsDays,
          upcomingWindowDays: data.upcomingWindowDays,
        },
      },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
          toast({ title: "Settings saved", description: "Your clinic settings have been updated." });
        },
        onError: () => {
          toast({ title: "Error", description: "Failed to save settings.", variant: "destructive" });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-muted rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your clinic profile and system preferences.</p>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Clinic Profile */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              Clinic Profile
            </CardTitle>
            <CardDescription>Basic information about your clinic shown in reports and documents.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="clinicName">Clinic Name <span className="text-destructive">*</span></Label>
              <Input
                id="clinicName"
                data-testid="input-clinic-name"
                {...form.register("clinicName")}
                placeholder="Godlove Medical"
              />
              {form.formState.errors.clinicName && (
                <p className="text-xs text-destructive">{form.formState.errors.clinicName.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                data-testid="input-address"
                {...form.register("address")}
                placeholder="123 Hospital Road, Accra, Ghana"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" /> Phone
                </Label>
                <Input
                  id="phone"
                  data-testid="input-phone"
                  {...form.register("phone")}
                  placeholder="+233 244 000 000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5" /> Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  data-testid="input-email"
                  {...form.register("email")}
                  placeholder="info@godlovemedical.com"
                />
                {form.formState.errors.email && (
                  <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="website" className="flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5" /> Website
                </Label>
                <Input
                  id="website"
                  data-testid="input-website"
                  {...form.register("website")}
                  placeholder="https://godlovemedical.com"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="openingHours" className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" /> Opening Hours
                </Label>
                <Input
                  id="openingHours"
                  data-testid="input-opening-hours"
                  {...form.register("openingHours")}
                  placeholder="Mon–Fri: 8:00 AM – 6:00 PM"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Regional Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings2 className="h-5 w-5 text-primary" />
              Regional Settings
            </CardTitle>
            <CardDescription>Currency and timezone preferences for your clinic.</CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="currency">Currency</Label>
              <Input
                id="currency"
                data-testid="input-currency"
                {...form.register("currency")}
                placeholder="GHS"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="timezone">Timezone</Label>
              <Input
                id="timezone"
                data-testid="input-timezone"
                {...form.register("timezone")}
                placeholder="Africa/Accra"
              />
            </div>
          </CardContent>
        </Card>

        {/* Scheduling & Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              Scheduling &amp; Alerts
            </CardTitle>
            <CardDescription>Configure how the notification system works for your clinic.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="appointmentDuration" className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" /> Default Appointment (min)
                </Label>
                <Input
                  id="appointmentDuration"
                  type="number"
                  min={5}
                  max={240}
                  data-testid="input-appointment-duration"
                  {...form.register("appointmentDuration")}
                />
                <p className="text-xs text-muted-foreground">Minutes per appointment slot.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="overdueVitalsDays">Overdue Vitals After (days)</Label>
                <Input
                  id="overdueVitalsDays"
                  type="number"
                  min={1}
                  max={365}
                  data-testid="input-overdue-vitals-days"
                  {...form.register("overdueVitalsDays")}
                />
                <p className="text-xs text-muted-foreground">Flag patients with no recent vitals.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="upcomingWindowDays">Upcoming Alert Window (days)</Label>
                <Input
                  id="upcomingWindowDays"
                  type="number"
                  min={1}
                  max={30}
                  data-testid="input-upcoming-window-days"
                  {...form.register("upcomingWindowDays")}
                />
                <p className="text-xs text-muted-foreground">How far ahead to show upcoming alerts.</p>
              </div>
            </div>

            <Separator />

            <div className="rounded-lg bg-muted/40 border p-4 text-sm text-muted-foreground space-y-1">
              <p className="font-medium text-foreground text-sm">How notifications work</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li><strong>Urgent</strong> — appointments scheduled for today</li>
                <li><strong>Warning</strong> — active patients with no vitals in the overdue window</li>
                <li><strong>Info</strong> — appointments coming up within the upcoming window</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={updateSettings.isPending}
            data-testid="button-save-settings"
            className="min-w-[120px]"
          >
            {updateSettings.isPending ? "Saving…" : "Save Settings"}
          </Button>
        </div>
      </form>
    </div>
  );
}
