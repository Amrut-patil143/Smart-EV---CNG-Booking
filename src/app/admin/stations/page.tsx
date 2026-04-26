
"use client"

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { 
  CheckCircle2, 
  XCircle, 
  MapPin, 
  Zap, 
  Fuel as FuelIcon, 
  MoreHorizontal,
  Loader2,
  AlertCircle,
  ShieldCheck,
  Building2
} from 'lucide-react'
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase'
import { collection, doc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { useToast } from '@/hooks/use-toast'
import { useState } from 'react'
import { cn } from '@/lib/utils'

export default function AdminStationsApprovalPage() {
  const db = useFirestore();
  const { toast } = useToast();
  const [processingId, setProcessingId] = useState<string | null>(null);

  const stationsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, 'stations');
  }, [db]);

  const { data: stations, isLoading } = useCollection(stationsQuery);

  const handleApprove = async (id: string) => {
    if (!db) return;
    setProcessingId(id);
    try {
      await updateDoc(doc(db, 'stations', id), {
        approvalStatus: 'approved',
        updatedAt: serverTimestamp()
      });
      toast({ title: "Node Authorized", description: "The station is now propagating to the live grid." });
    } catch (e) {
      toast({ variant: "destructive", title: "Action Inhibited", description: "Authorization protocol failed." });
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id: string) => {
    if (!db) return;
    setProcessingId(id);
    try {
      await updateDoc(doc(db, 'stations', id), {
        approvalStatus: 'rejected',
        updatedAt: serverTimestamp()
      });
      toast({ title: "Node Decommissioned", description: "Entry request has been rejected." });
    } catch (e) {
      toast({ variant: "destructive", title: "Action Failed" });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-5 duration-1000">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <div className="flex items-center gap-3 mb-3">
             <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-600">
               <Building2 className="h-5 w-5" />
             </div>
             <span className="text-[10px] font-black uppercase tracking-[0.3em] text-emerald-600">Infrastructure Nexus</span>
          </div>
          <h1 className="text-5xl font-bold font-headline text-slate-900 tracking-tighter">Node Registry</h1>
          <p className="text-slate-500 mt-2 text-xl font-medium">Verify and authorize fueling nodes for network entry.</p>
        </div>
        <div className="flex gap-3">
           <Badge className="bg-slate-100 text-slate-500 border-none px-5 py-2 font-black text-[10px] uppercase tracking-widest rounded-2xl h-12 flex items-center">
             Total Nodes: {stations?.length || 0}
           </Badge>
        </div>
      </div>

      <Card className="border-none shadow-sm rounded-[3rem] bg-white overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-32 flex flex-col items-center justify-center gap-4">
              <Loader2 className="h-12 w-12 animate-spin text-emerald-500" />
              <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Querying Registry Cluster...</p>
            </div>
          ) : stations?.length === 0 ? (
            <div className="p-32 text-center">
               <div className="h-20 w-20 bg-slate-50 rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-inner">
                  <AlertCircle className="h-10 w-10 text-slate-200" />
               </div>
               <p className="text-slate-400 font-black uppercase tracking-widest text-xs">No entries in registry cluster</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-none bg-slate-50/50">
                  <TableHead className="px-12 py-8 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Node Identity</TableHead>
                  <TableHead className="py-8 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Resource Pattern</TableHead>
                  <TableHead className="py-8 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Yield Configuration</TableHead>
                  <TableHead className="py-8 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Security State</TableHead>
                  <TableHead className="px-12 py-8 text-right text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Executive Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stations?.map((station) => (
                  <TableRow key={station.id} className="group hover:bg-slate-50/30 transition-all border-slate-50">
                    <TableCell className="px-12 py-8">
                      <div className="flex items-center gap-6">
                        <div className="h-20 w-20 rounded-[1.75rem] bg-slate-100 overflow-hidden shadow-xl ring-4 ring-white group-hover:scale-105 transition-transform duration-500">
                          <img 
                            src={station.imageUrl || `https://picsum.photos/seed/${station.id}/200/200`} 
                            className="object-cover w-full h-full" 
                            alt={station.name} 
                          />
                        </div>
                        <div className="space-y-1">
                          <p className="font-black text-xl text-slate-900 tracking-tight leading-tight">{station.name}</p>
                          <p className="text-xs text-slate-400 font-bold flex items-center gap-1.5 uppercase tracking-tighter">
                            <MapPin className="h-3 w-3 text-emerald-500" /> {station.address}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-8">
                      <div className="inline-flex items-center gap-3 px-4 py-2 bg-slate-50 rounded-2xl border border-slate-100 shadow-sm">
                        {station.type === 'EV' ? <Zap className="h-5 w-5 text-emerald-500" /> : <FuelIcon className="h-5 w-5 text-orange-500" />}
                        <span className="font-black text-slate-700 text-xs tracking-widest">{station.type} UNIT</span>
                      </div>
                    </TableCell>
                    <TableCell className="py-8">
                      <div className="space-y-1.5">
                        <p className="text-lg font-black text-slate-900 tracking-tighter">{station.totalPoints} Nodes</p>
                        <div className="flex items-center gap-1.5">
                           <Badge variant="outline" className="text-emerald-600 border-emerald-100 bg-emerald-50/50 font-black text-[9px] uppercase tracking-widest py-0.5">₹{station.pricePerUnit} FEE</Badge>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-8">
                      <Badge className={cn(
                        "rounded-xl px-4 py-2 font-black text-[10px] uppercase tracking-[0.15em] border-none shadow-sm",
                        station.approvalStatus === 'approved' ? "bg-emerald-500 text-white" :
                        station.approvalStatus === 'rejected' ? "bg-red-500 text-white" :
                        "bg-amber-100 text-amber-700"
                      )}>
                        {station.approvalStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-12 py-8 text-right">
                      {station.approvalStatus === 'pending' ? (
                        <div className="flex justify-end gap-3">
                          <Button 
                            className="h-12 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest text-[10px] shadow-lg shadow-emerald-500/20"
                            onClick={() => handleApprove(station.id)}
                            disabled={!!processingId}
                          >
                            {processingId === station.id ? <Loader2 className="animate-spin h-4 w-4" /> : <><CheckCircle2 className="mr-2 h-4 w-4" /> Authorize</>}
                          </Button>
                          <Button 
                            variant="ghost" 
                            className="h-12 px-6 rounded-2xl text-red-500 hover:bg-red-50 font-black uppercase tracking-widest text-[10px]"
                            onClick={() => handleReject(station.id)}
                            disabled={!!processingId}
                          >
                            <XCircle className="mr-2 h-4 w-4" /> Reject
                          </Button>
                        </div>
                      ) : (
                        <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl text-slate-300 hover:text-slate-900 hover:bg-slate-100 transition-all">
                          <MoreHorizontal className="h-6 w-6" />
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
