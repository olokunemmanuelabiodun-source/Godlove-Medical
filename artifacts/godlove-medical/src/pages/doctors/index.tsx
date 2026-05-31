import React, { useState } from "react";
import { Link } from "wouter";
import { useListDoctors, useCreateDoctor, getListDoctorsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { Stethoscope, Plus, Phone } from "lucide-react";

export default function DoctorsList() {
  const { data: doctors, isLoading } = useListDoctors();

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Medical Staff</h1>
          <p className="text-muted-foreground mt-1">View and manage clinic doctors.</p>
        </div>
        <CreateDoctorDialog />
      </div>

      {isLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1,2,3].map(i => <div key={i} className="h-32 bg-muted rounded-xl animate-pulse" />)}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {doctors?.map(doctor => (
            <Link key={doctor.id} href={`/doctors/${doctor.id}`}>
              <Card className="hover:border-primary/50 transition-colors cursor-pointer h-full">
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <Stethoscope className="w-5 h-5" />
                    </div>
                    <div>
                      <CardTitle className="text-lg hover:underline decoration-primary underline-offset-4">Dr. {doctor.firstName} {doctor.lastName}</CardTitle>
                      <p className="text-sm font-medium text-primary mt-0.5">{doctor.specialty}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="mt-4">
                  <div className="flex justify-between items-center text-sm">
                    <div className="text-muted-foreground flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" />
                      {doctor.phone}
                    </div>
                    <Badge variant={doctor.status === "active" ? "default" : doctor.status === "on_leave" ? "outline" : "secondary"}>
                      {doctor.status?.replace('_', ' ')}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
          {!doctors?.length && (
            <div className="col-span-3 py-12 text-center text-muted-foreground border border-dashed rounded-lg">
              No doctors found. Register your first medical staff member.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CreateDoctorDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const createDoctor = useCreateDoctor();
  
  const [formData, setFormData] = useState({
    firstName: "", lastName: "", specialty: "", phone: "", email: "", qualifications: "", bio: "", availableDays: "", status: "active" as any
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createDoctor.mutate({ data: formData }, {
      onSuccess: () => {
        toast({ title: "Doctor added successfully" });
        setOpen(false);
        queryClient.invalidateQueries({ queryKey: getListDoctorsQueryKey() });
      },
      onError: () => toast({ title: "Failed to add doctor", variant: "destructive" })
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><Plus className="w-4 h-4 mr-2" /> Add Doctor</Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>Add Medical Staff</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><label className="text-sm font-medium">First Name</label><Input required value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} /></div>
            <div className="space-y-2"><label className="text-sm font-medium">Last Name</label><Input required value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} /></div>
          </div>
          <div className="space-y-2"><label className="text-sm font-medium">Specialty</label><Input required placeholder="e.g. Cardiology, General Practice" value={formData.specialty} onChange={e => setFormData({...formData, specialty: e.target.value})} /></div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2"><label className="text-sm font-medium">Phone</label><Input required value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} /></div>
            <div className="space-y-2"><label className="text-sm font-medium">Email</label><Input required type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} /></div>
          </div>
          <div className="space-y-2"><label className="text-sm font-medium">Qualifications</label><Input value={formData.qualifications} onChange={e => setFormData({...formData, qualifications: e.target.value})} /></div>
          <div className="space-y-2"><label className="text-sm font-medium">Available Days</label><Input placeholder="e.g. Mon, Wed, Fri" value={formData.availableDays} onChange={e => setFormData({...formData, availableDays: e.target.value})} /></div>
          <Button type="submit" className="w-full" disabled={createDoctor.isPending}>Add Doctor</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
