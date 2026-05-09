
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  Clock, 
  Plus, 
  Loader2, 
  Building2, 
  Trash2, 
  Calendar as CalendarIcon,
  TrendingUp,
  Zap,
  Activity,
  ChevronRight
} from 'lucide-react'
import { useState, useEffect, useMemo } from 'react'
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase'
import { collection, query, where, doc, setDoc, serverTimestamp, deleteDoc, orderBy } from 'firebase/firestore'
import { cn } from '@/lib/utils'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription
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
  const [now, setNow] = useState(new Date());
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const stationsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'stations'), where('ownerId', '==', user.uid));
  }, [db, user]);
  const { data: stations } = useCollection(stationsQuery);

  const slotsQuery = useMemoFirebase(() => {
    // CRITICAL FIX: Guard the query with user presence to prevent permission errors on mount
    if (!db || !user) return null;
    return query(collection(db, 'slots'), orderBy('startTime', 'asc'));
  }, [db, user]);
  const { data: slots, isLoading } = useCollection(slotsQuery);

  const ownerSlots = useMemo(() => {
    if (!slots || !stations) return [];
    return slots.filter(slot => 
      stations.some(station => station.id === slot.stationId)
    );
  }, [slots, stations]);

  const stats = useMemo(() => {
    const active = ownerSlots.filter(s => new Date(s.endTime) > now).length;
    const totalCapacity = ownerSlots.reduce((acc, s) => acc + (s.capacity || 0), 0);
    const totalBooked = ownerSlots.reduce((acc, s) => acc + (s.bookedCapacity || 0), 0);
    const occupancy = totalCapacity > 0 ? Math.round((totalBooked / totalCapacity) * 100) : 0;

    return [
      { label: "Active Windows", value: active, icon: Activity, color: "text-emerald-500", bg: "bg-emerald-50" },
      { label: "Occupancy", value: `${occupancy}%`, icon: TrendingUp, color: "text-blue-500", bg: "bg-blue-50" },
      { label: "Total Units", value: totalCapacity, icon: Zap, color: "text-amber-500", bg: "bg-amber-50" },
    ];
  }, [ownerSlots, now]);

  // Group slots by date for a cleaner UI
  const groupedSlots = useMemo(() => {
    const groups: Record<string, typeof ownerSlots> = {};
    ownerSlots.forEach(slot => {
      const dateKey = new Date(slot.startTime).toLocaleDateString('en-US', { 
        weekday: 'long', 
        month: 'long', 
        day: 'numeric' 
      });
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(slot);
    });
    return groups;
  }, [ownerSlots]);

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

      toast({ title: "Slot Provisioned", description: "Energy window added to grid." });
      setIsAddOpen(false);
      setFormData({ stationId: '', startTime: '', endTime: '', capacity: '4' });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Sync Error", description: "Failed to deploy slot." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSlot = async (id: string) => {
    if (!db) return;
    if (!confirm("Decommission this window? Drivers will no longer be able to book this time.")) return;
    try {
      await deleteDoc(doc(db, 'slots', id));
      toast({ title: "Slot Removed" });
    } catch (e) {
      toast({ variant: "destructive", title: "Action Failed" });
    }
  };

  if (!mounted) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Availability Grid</h1>
          <p className="text-slate-500 font-medium">Control your station's energy windows</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl px-6 h-12 font-bold bg-[#0F172A] hover:bg-slate-800 text-white shadow-lg transition-all w-full md:w-auto">
              <Plus className="mr-2 h-5 w-5" /> Provision Window
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md rounded-2xl p-6">
            <DialogHeader className="mb-4">
              <DialogTitle className="text-xl font-bold">New Inventory Window</DialogTitle>
              <DialogDescription>Add a booking slot to your station network.</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddSlot} className="space-y-4">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-slate-400">Target Hub</Label>
                <Select value={formData.stationId} onValueChange={v => setFormData({...formData, stationId: v})}>
                  <SelectTrigger className="h-11 rounded-lg">
                    <SelectValue placeholder="Select station..." />
                  </SelectTrigger>
                  <SelectContent className="rounded-lg">
                    {stations?.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase text-slate-400">Start Time</Label>
                  <Input type="datetime-local" required className="h-11 rounded-lg" value={formData.startTime} onChange={e => setFormData({...formData, startTime: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase text-slate-400">End Time</Label>
                  <Input type="datetime-local" required className="h-11 rounded-lg" value={formData.endTime} onChange={e => setFormData({...formData, endTime: e.target.value})} />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-slate-400">Unit Capacity</Label>
                <Input type="number" required min="1" className="h-11 rounded-lg" value={formData.capacity} onChange={e => setFormData({...formData, capacity: e.target.value})} />
              </div>
              <Button type="submit" disabled={isSubmitting} className="w-full h-12 rounded-xl bg-blue-600 font-bold mt-4">
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sync to Grid"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border-none shadow-sm rounded-2xl bg-white overflow-hidden">
            <CardContent className="p-4 flex flex-col items-center text-center">
              <div className={cn("p-2.5 rounded-xl mb-2", stat.bg)}>
                <stat.icon className={cn("h-5 w-5", stat.color)} />
              </div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{stat.label}</p>
              <h3 className="text-lg font-bold text-slate-900">{stat.value}</h3>
            </CardContent>
          </Card>
        ))}
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-8 w-8 text-blue-500 animate-spin" />
          <p className="font-bold text-slate-300 text-xs uppercase">Updating Grid...</p>
        </div>
      ) : Object.keys(groupedSlots).length === 0 ? (
        <div className="p-20 text-center bg-white rounded-3xl border-2 border-dashed border-slate-100">
           <CalendarIcon className="h-12 w-12 text-slate-100 mx-auto mb-4" />
           <p className="text-slate-400 font-bold text-sm">No active slots in the registry.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedSlots).map(([date, items]) => (
            <section key={date} className="space-y-4">
              <div className="flex items-center gap-4">
                <h2 className="font-bold text-slate-900 whitespace-nowrap">{date}</h2>
                <div className="h-px w-full bg-slate-100" />
              </div>
              <div className="grid grid-cols-1 gap-3">
                {items.map((slot) => {
                  const isFull = (slot.bookedCapacity || 0) >= (slot.capacity || 1);
                  const isExpired = new Date(slot.endTime) < now;
                  const station = stations?.find(s => s.id === slot.stationId);

                  return (
                    <Card key={slot.id} className={cn(
                      "border-none shadow-sm hover:shadow-md transition-all rounded-2xl bg-white overflow-hidden",
                      isExpired && "opacity-60"
                    )}>
                      <CardContent className="p-4 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "h-12 w-12 rounded-xl flex items-center justify-center border",
                            isExpired ? "bg-slate-50 border-slate-100 text-slate-300" :
                            isFull ? "bg-red-50 border-red-100 text-red-500" : "bg-emerald-50 border-emerald-100 text-emerald-500"
                          )}>
                            <Clock className="h-6 w-6" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-slate-900">
                                {new Date(slot.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} 
                                <span className="text-slate-300 mx-1">-</span>
                                {new Date(slot.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                              </span>
                              <Badge variant="secondary" className="bg-slate-100 text-slate-500 border-none h-5 px-2 text-[8px] font-black uppercase">
                                {station?.type || 'EV'}
                              </Badge>
                            </div>
                            <p className="text-[10px] font-medium text-slate-400 flex items-center gap-1">
                              <Building2 className="h-3 w-3" /> {station?.name || 'Hub Node'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <div className="text-right hidden sm:block">
                            <p className="text-[10px] font-bold text-slate-400 uppercase">Availability</p>
                            <p className={cn("text-xs font-black", isFull ? "text-red-500" : "text-emerald-500")}>
                              {slot.bookedCapacity} / {slot.capacity} Units
                            </p>
                          </div>
                          <Badge className={cn(
                            "rounded-full px-3 py-1 font-black text-[8px] uppercase tracking-wider border-none",
                            isExpired ? "bg-slate-100 text-slate-400" :
                            isFull ? "bg-red-50 text-white" : "bg-emerald-500 text-white"
                          )}>
                            {isExpired ? 'Expired' : isFull ? 'Sold Out' : 'Available'}
                          </Badge>
                          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full text-slate-200 hover:text-red-500 hover:bg-red-50" onClick={() => handleDeleteSlot(slot.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
