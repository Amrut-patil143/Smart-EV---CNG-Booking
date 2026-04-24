
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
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
  AlertCircle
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
      toast({ title: "Station Approved", description: "The station is now live for all users." });
    } catch (e) {
      toast({ variant: "destructive", title: "Action Failed" });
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
      toast({ title: "Station Rejected" });
    } catch (e) {
      toast({ variant: "destructive", title: "Action Failed" });
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-5 duration-700">
      <div>
        <div className="flex items-center gap-2 mb-2">
           <MapPin className="h-5 w-5 text-emerald-500" />
           <span className="text-xs font-black uppercase tracking-[0.2em] text-emerald-600">Infrastructure Oversight</span>
        </div>
        <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">Station Registry</h1>
        <p className="text-slate-500 mt-2 text-lg">Approve or reject station onboarding requests.</p>
      </div>

      <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-20 flex justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>
          ) : stations?.length === 0 ? (
            <div className="p-20 text-center">
               <AlertCircle className="h-12 w-12 text-slate-200 mx-auto mb-4" />
               <p className="text-slate-500 font-bold">No stations found in the network.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-none">
                  <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Station Identity</TableHead>
                  <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Resource Type</TableHead>
                  <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Capacity/Price</TableHead>
                  <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Approval State</TableHead>
                  <TableHead className="px-10 py-6 text-right text-[10px] font-black uppercase tracking-widest text-slate-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {stations?.map((station) => (
                  <TableRow key={station.id} className="group hover:bg-slate-50/50 transition-colors border-slate-50">
                    <TableCell className="px-10 py-6">
                      <div className="flex items-center gap-4">
                        <div className="h-14 w-14 rounded-2xl bg-slate-100 overflow-hidden shadow-inner group-hover:scale-110 transition-transform">
                          <img 
                            src={station.imageUrl || `https://picsum.photos/seed/${station.id}/100/100`} 
                            className="object-cover w-full h-full" 
                            alt={station.name} 
                          />
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{station.name}</p>
                          <p className="text-[10px] text-slate-500 font-bold flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {station.address}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-6">
                      <div className="flex items-center gap-2">
                        {station.type === 'EV' ? <Zap className="h-4 w-4 text-emerald-500" /> : <FuelIcon className="h-4 w-4 text-orange-500" />}
                        <span className="font-bold text-slate-700">{station.type}</span>
                      </div>
                    </TableCell>
                    <TableCell className="py-6">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{station.totalPoints} Units</p>
                        <p className="text-[10px] text-emerald-600 font-black tracking-widest uppercase">${station.pricePerUnit} / Unit</p>
                      </div>
                    </TableCell>
                    <TableCell className="py-6">
                      <Badge className={cn(
                        "rounded-full px-4 py-1 font-black text-[9px] uppercase tracking-widest border-none",
                        station.approvalStatus === 'approved' ? "bg-emerald-50 text-emerald-600" :
                        station.approvalStatus === 'rejected' ? "bg-red-50 text-red-600" :
                        "bg-amber-50 text-amber-600"
                      )}>
                        {station.approvalStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-10 py-6 text-right">
                      {station.approvalStatus === 'pending' ? (
                        <div className="flex justify-end gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100"
                            onClick={() => handleApprove(station.id)}
                            disabled={!!processingId}
                          >
                            <CheckCircle2 className="h-5 w-5" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-10 w-10 rounded-xl bg-red-50 text-red-600 hover:bg-red-100"
                            onClick={() => handleReject(station.id)}
                            disabled={!!processingId}
                          >
                            <XCircle className="h-5 w-5" />
                          </Button>
                        </div>
                      ) : (
                        <Button variant="ghost" size="icon" className="rounded-full text-slate-300">
                          <MoreHorizontal className="h-5 w-5" />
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
