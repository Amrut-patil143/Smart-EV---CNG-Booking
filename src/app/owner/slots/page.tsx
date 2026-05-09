
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { 
  Clock, 
  Plus, 
  Filter, 
  MoreHorizontal, 
  Loader2, 
  AlertCircle,
  Building2,
  Trash2,
  Calendar as CalendarIcon,
  TrendingUp,
  Zap,
  Activity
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
    if (!db) return null;
    return query(collection(db, 'slots'), orderBy('startTime', 'asc'));
  }, [db]);
  const { data: slots, isLoading } = useCollection(slotsQuery);

  const ownerSlots = useMemo(() => {
    if (!slots || !stations) return [];
    return slots.filter(slot => 
      stations.some(station => station.id === slot.stationId)
    );
  }, [slots, stations]);

  const stats = useMemo(() => {
    const total = ownerSlots.length;
    const active = ownerSlots.filter(s => new Date(s.endTime) > now).length;
    const totalCapacity = ownerSlots.reduce((acc, s) => acc + (s.capacity || 0), 0);
    const totalBooked = ownerSlots.reduce((acc, s) => acc + (s.bookedCapacity || 0), 0);
    const occupancy = totalCapacity > 0 ? Math.round((totalBooked / totalCapacity) * 100) : 0;

    return [
      { label: "Active Windows", value: active, icon: Activity, color: "text-emerald-500", bg: "bg-emerald-50" },
      { label: "Global Occupancy", value: `${occupancy}%`, icon: TrendingUp, color: "text-blue-500", bg: "bg-blue-50" },
      { label: "Hardware Units", value: totalCapacity, icon: Zap, color: "text-amber-500", bg: "bg-amber-50" },
    ];
  }, [ownerSlots, now]);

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

      toast({ title: "Inventory Provisioned", description: "The time window is now active on the network." });
      setIsAddOpen(false);
      setFormData({ stationId: '', startTime: '', endTime: '', capacity: '4' });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Provisioning Error", description: "Failed to sync inventory node." });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteSlot = async (id: string) => {
    if (!db) return;
    if (!confirm("Decommission this inventory window? Any active reservations for this slot may be affected.")) return;
    try {
      await deleteDoc(doc(db, 'slots', id));
      toast({ title: "Slot Decommissioned", description: "Inventory removed from the active grid." });
    } catch (e) {
      toast({ variant: "destructive", title: "Action Blocked" });
    }
  };

  if (!mounted) return <div className="p-8 bg-slate-50 min-h-screen animate-pulse rounded-[3rem]" />;

  return (
    <div className="space-y-12 animate-in fade-in duration-700 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
           <div className="flex items-center gap-2 mb-2">
             <div className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" />
             <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-600">Inventory Terminal</span>
          </div>
          <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">Availability Grid</h1>
          <p className="text-slate-500 mt-2 text-lg font-medium">Control unit inventory and schedule synchronization.</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-2xl h-14 px-8 font-black uppercase tracking-widest text-xs bg-[#0F172A] hover:bg-slate-800 text-white shadow-2xl shadow-slate-900/20 active:scale-95 transition-all">
              <Plus className="mr-2.5 h-5 w-5" /> Provision New Window
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md rounded-[2.5rem] p-0 overflow-hidden border-none bg-white">
            <form onSubmit={handleAddSlot}>
              <div className="bg-[#0F172A] p-10 text-white relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
                <DialogHeader>
                  <DialogTitle className="text-3xl font-bold font-headline text-white tracking-tight">Sync Grid Node</DialogTitle>
                  <DialogDescription className="text-slate-400 font-medium mt-2">Provision new hardware capacity for a station node.</DialogDescription>
                </DialogHeader>
              </div>
              
              <div className="p-10 space-y-6">
                <div className="space-y-2.5">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Target Station</Label>
                  <Select value={formData.stationId} onValueChange={v => setFormData({...formData, stationId: v})}>
                    <SelectTrigger className="h-14 rounded-2xl border-slate-100 bg-slate-50 font-bold px-5">
                      <SelectValue placeholder="Select node..." />
                    </SelectTrigger>
                    <SelectContent className="rounded-2xl">
                      {stations?.map(s => (
                        <SelectItem key={s.id} value={s.id} className="font-bold py-3">{s.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Start Window</Label>
                    <Input 
                      type="datetime-local" 
                      required 
                      className="h-14 rounded-2xl bg-slate-50 border-none font-bold"
                      value={formData.startTime}
                      onChange={e => setFormData({...formData, startTime: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">End Window</Label>
                    <Input 
                      type="datetime-local" 
                      required 
                      className="h-14 rounded-2xl bg-slate-50 border-none font-bold"
                      value={formData.endTime}
                      onChange={e => setFormData({...formData, endTime: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2.5">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Unit Capacity</Label>
                  <Input 
                    type="number" 
                    required 
                    min="1"
                    className="h-14 rounded-2xl bg-slate-50 border-none px-5 font-bold"
                    value={formData.capacity}
                    onChange={e => setFormData({...formData, capacity: e.target.value})}
                  />
                </div>
              </div>

              <div className="p-10 bg-slate-50 border-t border-slate-100 flex gap-4">
                <Button type="button" variant="ghost" className="flex-1 rounded-xl font-bold h-14" onClick={() => setIsAddOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={isSubmitting} className="flex-[2] h-14 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-blue-500/20 active:scale-95 transition-all">
                  {isSubmitting ? <Loader2 className="h-5 w-5 animate-spin" /> : "Deploy to Grid"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="border-none shadow-sm rounded-3xl bg-white overflow-hidden group">
            <CardContent className="p-8 flex items-center gap-6">
              <div className={cn("p-5 rounded-[1.5rem] transition-transform group-hover:scale-110 duration-500 shadow-inner", stat.bg)}>
                <stat.icon className={cn("h-7 w-7", stat.color)} />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{stat.label}</p>
                <h3 className="text-3xl font-black text-slate-900 font-headline">{stat.value}</h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
          <p className="font-black uppercase tracking-widest text-[10px] text-slate-300">Synchronizing Ledger...</p>
        </div>
      ) : ownerSlots.length === 0 ? (
        <div className="p-32 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100 shadow-inner">
           <CalendarIcon className="h-16 w-16 text-slate-100 mx-auto mb-6" />
           <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Grid Empty. Provision a window to start.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {ownerSlots.map((slot) => {
            const isFull = (slot.bookedCapacity || 0) >= (slot.capacity || 1);
            const isExpired = new Date(slot.endTime) < now;
            const occupancyRate = Math.round(((slot.bookedCapacity || 0) / (slot.capacity || 1)) * 100);
            const station = stations?.find(s => s.id === slot.stationId);

            return (
              <Card key={slot.id} className={cn(
                "border-none shadow-sm hover:shadow-xl transition-all duration-500 rounded-[2.5rem] bg-white group overflow-hidden relative",
                isExpired ? "opacity-60 grayscale" : ""
              )}>
                <div className={cn(
                  "absolute top-0 left-0 w-2 h-full transition-colors",
                  isExpired ? "bg-slate-200" : isFull ? "bg-red-500" : "bg-emerald-500"
                )} />
                <CardContent className="p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                  <div className="flex items-center gap-6 md:gap-10">
                    <div className={cn(
                      "h-16 w-16 md:h-20 md:w-20 rounded-3xl flex items-center justify-center border shadow-inner transition-all group-hover:scale-110",
                      isExpired ? "bg-slate-50 border-slate-100" : isFull ? "bg-red-50 border-red-100" : "bg-emerald-50 border-emerald-100"
                    )}>
                      <Clock className={cn("h-8 w-8", isExpired ? "text-slate-300" : isFull ? "text-red-500" : "text-emerald-500")} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                         <Building2 className="h-3.5 w-3.5 text-slate-300" />
                         <span className="text-[10px] md:text-[11px] font-black uppercase tracking-widest text-slate-400">
                           {station?.name || 'Unknown Node'}
                         </span>
                         {!isExpired && !isFull && (
                            <div className="flex items-center gap-1 ml-2">
                               <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                               <span className="text-[9px] font-bold text-emerald-500 uppercase">Live</span>
                            </div>
                         )}
                      </div>
                      <h3 className="font-bold text-xl md:text-3xl text-slate-900 tracking-tight">
                        {new Date(slot.startTime).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute:'2-digit'})} 
                        <span className="text-slate-300 mx-2">—</span>
                        {new Date(slot.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      </h3>
                      <div className="flex items-center gap-3 mt-3">
                        <Badge variant="outline" className="rounded-lg border-slate-100 text-slate-400 font-black text-[9px] uppercase px-3 py-1">
                          {station?.type || 'EV'} UNIT
                        </Badge>
                        <span className="text-xs font-bold text-slate-400">UID: {slot.id.substring(0, 8)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col md:flex-row items-stretch md:items-center gap-6 md:gap-12 min-w-[300px]">
                    <div className="flex-1 space-y-2">
                       <div className="flex justify-between items-end mb-1">
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Occupancy</span>
                          <span className={cn(
                            "text-sm font-black",
                            isFull ? "text-red-600" : "text-emerald-600"
                          )}>{slot.bookedCapacity} / {slot.capacity} Units Active</span>
                       </div>
                       <Progress value={occupancyRate} className="h-2 md:h-3 rounded-full bg-slate-100" />
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-6">
                      <Badge 
                        className={cn(
                          "rounded-full px-6 py-2 font-black text-[10px] uppercase tracking-widest border-none shadow-lg shadow-black/5",
                          isExpired ? "bg-slate-100 text-slate-400" : 
                          isFull ? "bg-red-500 text-white" : 
                          "bg-emerald-50 text-emerald-600"
                        )}
                      >
                        {isExpired ? 'Expired' : isFull ? 'Sold Out' : 'Available'}
                      </Badge>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-12 w-12 rounded-2xl text-slate-200 hover:text-red-500 hover:bg-red-50 transition-all"
                        onClick={() => handleDeleteSlot(slot.id)}
                      >
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
