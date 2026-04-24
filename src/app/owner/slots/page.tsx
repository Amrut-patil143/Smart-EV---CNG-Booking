
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Clock, Plus, Filter, MoreHorizontal, Loader2, AlertCircle } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase'
import { collection, query } from 'firebase/firestore'
import { cn } from '@/lib/utils'

export default function OwnerSlotsPage() {
  const [mounted, setMounted] = useState(false);
  const db = useFirestore();
  const { user } = useUser();

  useEffect(() => {
    setMounted(true);
  }, []);

  const slotsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'slots'));
  }, [db, user]);

  const { data: slots, isLoading } = useCollection(slotsQuery);

  if (!mounted) return <div className="p-8 bg-slate-50 min-h-screen animate-pulse rounded-[3rem]" />;

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">Availability Grid</h1>
          <p className="text-slate-500 mt-2 text-lg">Control time-slot inventory for your station network.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-2xl h-12 px-6 font-bold border-slate-200 bg-white">
            <Filter className="mr-2 h-4 w-4" /> Filter
          </Button>
          <Button className="rounded-2xl h-12 px-6 font-bold bg-[#0F172A] hover:bg-slate-800 text-white shadow-xl shadow-slate-900/10">
            <Plus className="mr-2 h-4 w-4" /> New Slot
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
          <p className="text-xs font-black uppercase tracking-widest text-slate-300">Syncing Inventory...</p>
        </div>
      ) : (slots || []).length === 0 ? (
        <div className="p-32 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
           <AlertCircle className="h-12 w-12 text-slate-100 mx-auto mb-4" />
           <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No custom slots defined. Standard windows active.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {slots?.map((slot) => (
            <Card key={slot.id} className="border-none shadow-sm hover:shadow-xl transition-all duration-500 rounded-[2rem] bg-white group">
              <CardContent className="p-8 flex items-center justify-between">
                <div className="flex items-center gap-8">
                  <div className="h-16 w-16 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 group-hover:scale-110 transition-transform">
                    <Clock className="h-7 w-7 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-2xl text-slate-900 tracking-tight">
                      {new Date(slot.startTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - 
                      {new Date(slot.endTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Network Node</span>
                      <span className="h-1 w-1 rounded-full bg-slate-200" />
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
                  <Button variant="ghost" size="icon" className="rounded-full text-slate-300 hover:text-slate-900 transition-colors">
                    <MoreHorizontal className="h-6 w-6" />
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
