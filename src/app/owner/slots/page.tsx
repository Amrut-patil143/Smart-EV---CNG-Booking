
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  Clock, 
  Plus, 
  Filter, 
  MoreHorizontal, 
  Loader2, 
  AlertCircle,
  Building2,
  Trash2,
  Calendar as CalendarIcon
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase'
import { collection, query, where, doc, setDoc, serverTimestamp, deleteDoc, orderBy } from 'firebase/firestore'
import { cn } from '@/lib/utils'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog'
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'

export default function OwnerSlotsPage() {
  const [mounted, setMounted] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
  }, []);

  // 1. Fetch Owner's Stations for the selection dropdown
  const stationsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'stations'), where('ownerId', '==', user.uid));
  }, [db, user]);
  const { data: stations } = useCollection(stationsQuery);

  // 2. Fetch all slots (ideally filtered by owner's stations, but for MVP we fetch all and filter in memory or assume security rules handle it)
  // To keep it clean, we query the global slots. Security rules should ensure owners only see what they own.
  const slotsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'slots'), orderBy('startTime', 'asc'));
  }, [db]);
  const { data: slots, isLoading } = useCollection(slotsQuery);

  // Filter slots to only show those belonging to the current owner's stations
  const ownerSlots = (slots || []).filter(slot => 
    stations?.some(station => station.id === slot.stationId)
  );

  const [formData, setFormData] = useState({
    stationId: '',
    startTime: '',
    endTime: '',
    capacity: '4'
  });

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !user || !formData.stationId) return;

    setIsSubmitting(true);
    const slotId = doc(collection(db, 'slots')).id;
    
    try {
      await setDoc(doc(db, 'slots', slotId), {
        id: slotId,
        stationId: formData.stationId,
        startTime: new Date(formData.startTime).toISOString(),
        endTime: new Date(formData.endTime).toISOString(),
        capacity: parseInt(formData.capacity),
        bookedCapacity: 0,
        status: 'available',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      toast({ title: "Slot Provisioned", description: "The time window is now active on the network." });
      setIsAddOpen(false);
      setFormData({ stationId: '', startTime: '', endTime: '', capacity: '4' });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Provisioning Error", description: "Failed to create slot." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSlot = async (id: string) => {
    if (!db) return;
    try {
      await deleteDoc(doc(db, 'slots', id));
      toast({ title: "Slot Removed", description: "Window closed and removed from registry." });
    } catch (e) {
      toast({ variant: "destructive", title: "Action Failed" });
    }
  };

  if (!mounted) return <div className="p-8 bg-slate-50 min-h-screen animate-pulse rounded-[3rem]" />;

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
           <div className="flex items-center gap-2 mb-2">
             <Clock className="h-4 w-4 text-blue-600" />
             <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">Inventory Control</span>
          </div>
          <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">Availability Grid</h1>
          <p className="text-slate-500 mt-2 text-lg">Control time-slot inventory for your station network.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-2xl h-12 px-6 font-bold border-slate-200 bg-white">
            <Filter className="mr-2 h-4 w-4" /> Filter
          </Button>
          
          <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-2xl h-12 px-6 font-bold bg-[#0F172A] hover:bg-slate-800 text-white shadow-xl shadow-slate-900/10">
                <Plus className="mr-2 h-4 w-4" /> Provision New Slot
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md rounded-[2.5rem] p-0 overflow-hidden border-none bg-white">
              <form onSubmit={handleAddSlot}>
                <div className="bg-[#0F172A] p-10 text-white relative">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
                  <DialogHeader>
                    <DialogTitle className="text-3xl font-bold font-headline text-white tracking-tight">Provision Slot</DialogTitle>
                    <DialogDescription className="text-slate-400 font-medium mt-2">Configure a new energy window for a station node.</DialogDescription>
                  </DialogHeader>
                </div>
                
                <div className="p-10 space-y-6">
                  <div className="space-y-2.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Target Node</Label>
                    <Select value={formData.stationId} onValueChange={v => setFormData({...formData, stationId: v})}>
                      <SelectTrigger className="h-12 rounded-xl border-slate-200 bg-slate-50 font-bold">
                        <SelectValue placeholder="Select a station..." />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {stations?.map(s => (
                          <SelectItem key={s.id} value={s.id} className="font-bold">{s.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2.5">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Start Time</Label>
                      <Input 
                        type="datetime-local" 
                        required 
                        className="h-12 rounded-xl bg-slate-50 font-bold"
                        value={formData.startTime}
                        onChange={e => setFormData({...formData, startTime: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2.5">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">End Time</Label>
                      <Input 
                        type="datetime-local" 
                        required 
                        className="h-12 rounded-xl bg-slate-50 font-bold"
                        value={formData.endTime}
                        onChange={e => setFormData({...formData, endTime: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="space-y-2.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Unit Capacity</Label>
                    <Input 
                      type="number" 
                      required 
                      className="h-12 rounded-xl bg-slate-50 font-bold"
                      value={formData.capacity}
                      onChange={e => setFormData({...formData, capacity: e.target.value})}
                    />
                  </div>
                </div>

                <div className="p-10 bg-slate-50 border-t border-slate-100 flex gap-3">
                  <Button type="button" variant="ghost" className="flex-1 rounded-xl font-bold" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                  <Button type="submit" disabled={isSubmitting} className="flex-1 h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-blue-500/20">
                    {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Deploy Slot"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
          <p className="text-xs font-black uppercase tracking-widest text-slate-300">Syncing Inventory...</p>
        </div>
      ) : ownerSlots.length === 0 ? (
        <div className="p-32 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
           <AlertCircle className="h-12 w-12 text-slate-100 mx-auto mb-4" />
           <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No custom slots defined. Standard windows active.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {ownerSlots.map((slot) => (
            <Card key={slot.id} className="border-none shadow-sm hover:shadow-xl transition-all duration-500 rounded-[2rem] bg-white group">
              <CardContent className="p-8 flex items-center justify-between">
                <div className="flex items-center gap-8">
                  <div className="h-16 w-16 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 group-hover:scale-110 transition-transform">
                    <Clock className="h-7 w-7 text-emerald-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                       <Building2 className="h-3 w-3 text-slate-300" />
                       <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                         {stations?.find(s => s.id === slot.stationId)?.name || 'Unknown Node'}
                       </span>
                    </div>
                    <h3 className="font-bold text-2xl text-slate-900 tracking-tight">
                      {new Date(slot.startTime).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'})} - 
                      {new Date(slot.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-sm font-black text-emerald-600">{slot.capacity - slot.bookedCapacity} / {slot.capacity} Units Available</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <Badge 
                    className={cn(
                      "rounded-full px-5 py-2 font-black text-[10px] uppercase tracking-widest border-none shadow-sm",
                      slot.status === 'available' ? "bg-emerald-50 text-emerald-600" : 
                      slot.status === 'full' ? "bg-red-50 text-red-600" : "bg-slate-50 text-slate-400"
                    )}
                  >
                    {slot.status}
                  </Badge>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="rounded-full text-slate-300 hover:text-red-500 transition-colors"
                    onClick={() => handleDeleteSlot(slot.id)}
                  >
                    <Trash2 className="h-5 w-5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
