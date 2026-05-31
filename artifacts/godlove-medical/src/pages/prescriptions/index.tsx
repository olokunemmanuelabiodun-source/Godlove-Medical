import React, { useState } from "react";
import { 
  useListPrescriptions, useCreatePrescription, getListPrescriptionsQueryKey,
  useListPatients, useListDoctors
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Pill, Plus } from "lucide-react";

export default function PrescriptionsList() {
  const { data: prescriptions, isLoading } = useListPrescriptions();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Prescriptions</h1>
          <p className="text-muted-foreground mt-1">Active and historical patient prescriptions.</p>
        </div>
        <CreatePrescriptionDialog />
      </div>

      <div className="border rounded-md bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Medication</TableHead>
              <TableHead>Patient</TableHead>
              <TableHead>Prescribed By</TableHead>
              <TableHead>Dosage & Freq</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={5} className="h-24 text-center">Loading...</TableCell></TableRow>
            ) : prescriptions?.length === 0 ? (
              <TableRow><TableCell colSpan={5} className="h-24 text-center">No prescriptions found.</TableCell></TableRow>
            ) : (
              prescriptions?.map(rx => (
                <TableRow key={rx.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Pill className="w-4 h-4 text-primary" />
                      <span className="font-bold text-primary">{rx.medication}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">{rx.patientName}</TableCell>
                  <TableCell>Dr. {rx.doctorName}</TableCell>
                  <TableCell>
                    <div className="text-sm">{rx.dosage}</div>
                    <div className="text-xs text-muted-foreground">{rx.frequency}</div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={rx.status === "active" ? "default" : rx.status === "completed" ? "secondary" : "destructive"}>
                      {rx.status}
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

function CreatePrescriptionDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createPrescription = useCreatePrescription();
  
  const { data: patients } = useListPatients();
  const { data: doctors } = useListDoctors();
  
  const [formData, setFormData] = useState({
    patientId: "", doctorId: "", medication: "", dosage: "", frequency: "", duration: "", instructions: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createPrescription.mutate({ 
      data: {
        patientId: parseInt(formData.patientId),
        doctorId: parseInt(formData.doctorId),
        medication: formData.medication,
        dosage: formData.dosage,
        frequency: formData.frequency,
        duration: formData.duration,
        instructions: formData.instructions,
        status: "active"
      }
    }, {
      onSuccess: () => {
        toast({ title: "Prescription created" });
        setOpen(false);
        queryClient.invalidateQueries({ queryKey: getListPrescriptionsQueryKey() });
      },
      onError: () => toast({ title: "Failed to create prescription", variant: "destructive" })
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><Plus className="w-4 h-4 mr-2" /> Write Prescription</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>New Prescription</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Patient</label>
              <select required className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={formData.patientId} onChange={e => setFormData({...formData, patientId: e.target.value})}>
                <option value="">Select patient...</option>
                {patients?.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Doctor</label>
              <select required className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={formData.doctorId} onChange={e => setFormData({...formData, doctorId: e.target.value})}>
                <option value="">Select doctor...</option>
                {doctors?.map(d => <option key={d.id} value={d.id}>Dr. {d.firstName} {d.lastName}</option>)}
              </select>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Medication Name</label>
            <Input required placeholder="e.g. Amoxicillin" value={formData.medication} onChange={e => setFormData({...formData, medication: e.target.value})} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Dosage</label>
              <Input placeholder="e.g. 500mg" value={formData.dosage} onChange={e => setFormData({...formData, dosage: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Frequency</label>
              <Input placeholder="e.g. Twice daily" value={formData.frequency} onChange={e => setFormData({...formData, frequency: e.target.value})} />
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Instructions</label>
            <Textarea placeholder="e.g. Take with food" value={formData.instructions} onChange={e => setFormData({...formData, instructions: e.target.value})} />
          </div>
          <Button type="submit" className="w-full" disabled={createPrescription.isPending}>Issue Prescription</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
