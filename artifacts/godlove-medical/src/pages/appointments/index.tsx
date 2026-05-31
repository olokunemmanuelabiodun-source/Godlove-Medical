import React, { useState } from "react";
import { 
  useListAppointments, useCreateAppointment, getListAppointmentsQueryKey,
  useListPatients, useListDoctors 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Calendar, Plus } from "lucide-react";

export default function AppointmentsList() {
  const { data: appointments, isLoading } = useListAppointments();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Appointments</h1>
          <p className="text-muted-foreground mt-1">Manage clinic schedule and visits.</p>
        </div>
        <CreateAppointmentDialog />
      </div>

      <div className="border rounded-md bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date & Time</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Doctor</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="h-24 text-center">Loading...</TableCell></TableRow>
            ) : appointments?.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="h-24 text-center">No appointments found.</TableCell></TableRow>
            ) : (
              appointments?.map(apt => (
                <TableRow key={apt.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-muted-foreground" />
                      <span className="font-medium">{format(new Date(apt.scheduledAt), "MMM d, yyyy")}</span>
                      <span className="text-muted-foreground text-sm ml-1">{format(new Date(apt.scheduledAt), "h:mm a")}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{apt.patientName}</TableCell>
                  <TableCell>
                    Dr. {apt.doctorName}
                    <div className="text-xs text-muted-foreground">{apt.doctorSpecialty}</div>
                  </TableCell>
                  <TableCell className="capitalize">{apt.type}</TableCell>
                  <TableCell>
                    <Badge variant={apt.status === "completed" ? "default" : apt.status === "cancelled" ? "destructive" : "secondary"}>
                      {apt.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function CreateAppointmentDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createAppointment = useCreateAppointment();
  
  const { data: patients } = useListPatients();
  const { data: doctors } = useListDoctors();
  
  const [formData, setFormData] = useState({
    patientId: "", doctorId: "", scheduledAt: "", type: "consultation", duration: 30
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createAppointment.mutate({ 
      data: {
        patientId: parseInt(formData.patientId),
        doctorId: parseInt(formData.doctorId),
        scheduledAt: new Date(formData.scheduledAt).toISOString(),
        type: formData.type,
        duration: formData.duration,
        status: "scheduled"
      }
    }, {
      onSuccess: () => {
        toast({ title: "Appointment scheduled" });
        setOpen(false);
        queryClient.invalidateQueries({ queryKey: getListAppointmentsQueryKey() });
      },
      onError: () => toast({ title: "Failed to schedule", variant: "destructive" })
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><Plus className="w-4 h-4 mr-2" /> New Appointment</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Schedule Appointment</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Patient</label>
            <select 
              required
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={formData.patientId}
              onChange={e => setFormData({...formData, patientId: e.target.value})}
            >
              <option value="">Select patient...</option>
              {patients?.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Doctor</label>
            <select 
              required
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={formData.doctorId}
              onChange={e => setFormData({...formData, doctorId: e.target.value})}
            >
              <option value="">Select doctor...</option>
              {doctors?.map(d => <option key={d.id} value={d.id}>Dr. {d.firstName} {d.lastName} ({d.specialty})</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Date & Time</label>
            <Input 
              type="datetime-local" 
              required 
              value={formData.scheduledAt} 
              onChange={e => setFormData({...formData, scheduledAt: e.target.value})} 
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Type</label>
              <Input value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Duration (mins)</label>
              <Input type="number" required value={formData.duration} onChange={e => setFormData({...formData, duration: parseInt(e.target.value)})} />
            </div>
          </div>
          <Button type="submit" className="w-full" disabled={createAppointment.isPending}>Schedule</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
