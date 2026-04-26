"use client"

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { 
  XCircle, 
  MoreHorizontal,
  Loader2,
  Search,
  Filter,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit2,
  CheckCircle2
} from 'lucide-react'
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase'
import { collection, doc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { useToast } from '@/hooks/use-toast'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'

export default function AdminStationsApprovalPage() {
  const db = useFirestore();
  const { user: currentUser } = useUser();
  const { toast } = useToast();
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const stationsQuery = useMemoFirebase(() => {
    if (!db || !currentUser) return null;
    return collection(db, 'stations');
  }, [db, currentUser]);

  const { data: stations, isLoading } = useCollection(stationsQuery);

  const handleApprove = (id: string) => {
    if (!db) return;
    setProcessingId(id);
    
    const docRef = doc(db, 'stations', id);
    const updateData = {
      approvalStatus: 'approved',
      updatedAt: serverTimestamp()
    };

    updateDoc(docRef, updateData)
      .then(() => {
        toast({ 
          title: "Station Authorized", 
          description: "The node is now live on the grid." 
        });
        setProcessingId(null);
      })
      .catch(async (serverError) => {
        setProcessingId(null);
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: updateData,
        });
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const filteredStations = stations?.filter(s => {
    const sTerm = searchTerm.toLowerCase();
    const nameMatch = (s.name || '').toLowerCase().includes(sTerm);
    const addressMatch = (s.address || '').toLowerCase().includes(sTerm);
    return nameMatch || addressMatch;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Stations</h1>
          <p className="text-slate-500 text-sm">Manage all EV & CNG stations</p>
        </div>
      </div>

      <Card className="border-none shadow-sm rounded-xl overflow-hidden bg-white">
        <div className="p-4 border-b flex flex-col md:flex-row gap-4 items-center justify-between">
           <div className="relative flex-1 max-w-md">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
             <Input 
               placeholder="Search station by name or location..." 
               className="pl-9 h-10 rounded-lg border-slate-200 bg-slate-50/50"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
           </div>
           <div className="flex items-center gap-2">
             <Button variant="outline" size="sm" className="h-10 rounded-lg text-slate-500 px-4">
               All Types <Filter className="ml-2 h-3.5 w-3.5" />
             </Button>
             <Button variant="outline" size="sm" className="h-10 rounded-lg text-slate-500 px-4">
               All Status <Filter className="ml-2 h-3.5 w-3.5" />
             </Button>
             <Button variant="outline" size="icon" className="h-10 w-10 rounded-lg text-slate-500">
               <Filter className="h-4 w-4" />
             </Button>
           </div>
        </div>

        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-20 flex flex-col items-center justify-center gap-4">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
              <p className="text-xs font-bold text-slate-400">Loading node registry...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                    <TableHead className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">Station</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Type</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Owner</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Location</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Units</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Price</TableHead>
                    <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Status</TableHead>
                    <TableHead className="px-6 py-4 text-right text-[10px] font-black uppercase text-slate-400">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStations?.map((station) => (
                    <TableRow key={station.id} className="hover:bg-slate-50 transition-colors border-slate-50">
                      <TableCell className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-lg bg-slate-100 overflow-hidden shadow-sm">
                            <img src={station.imageUrl || `https://picsum.photos/seed/${station.id}/100/100`} className="object-cover w-full h-full" alt="" />
                          </div>
                          <span className="font-bold text-slate-900 text-xs">{station.name || 'Unnamed Station'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <Badge variant="outline" className="rounded-md border-slate-100 text-[10px] font-bold text-slate-500 uppercase px-2 py-0.5">
                          {station.type || 'N/A'}
                        </Badge>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className="text-xs font-medium text-slate-600">Owner ID: {(station.ownerId || '').substring(0, 8)}</span>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className="text-xs text-slate-500 truncate max-w-[150px] inline-block">{station.address || 'No Address'}</span>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className="text-xs font-bold text-slate-900">{station.totalPoints || 0}</span>
                      </TableCell>
                      <TableCell className="py-4">
                        <span className="text-xs font-black text-blue-600">₹{station.pricePerUnit || 0}</span>
                      </TableCell>
                      <TableCell className="py-4">
                        <Badge className={cn(
                          "rounded-md border-none text-[9px] font-black uppercase px-2 py-0.5",
                          station.approvalStatus === 'approved' ? "bg-emerald-100 text-emerald-600" :
                          station.approvalStatus === 'rejected' ? "bg-red-100 text-red-600" :
                          "bg-orange-100 text-orange-600"
                        )}>
                          {station.approvalStatus || 'pending'}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-6 py-4 text-right">
                         <div className="flex justify-end gap-1.5">
                            {station.approvalStatus === 'pending' && (
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="h-8 w-8 rounded-lg text-emerald-500 hover:bg-emerald-50 transition-all"
                                onClick={() => handleApprove(station.id)}
                                disabled={processingId === station.id}
                                title="Approve Station"
                              >
                                {processingId === station.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                              </Button>
                            )}
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all"><Eye className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all"><Edit2 className="h-4 w-4" /></Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"><XCircle className="h-4 w-4" /></Button>
                         </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
        <div className="p-4 border-t flex items-center justify-between bg-slate-50/50">
           <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Showing {filteredStations?.length || 0} stations</p>
           <div className="flex items-center gap-1.5">
             <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg text-slate-400"><ChevronLeft className="h-4 w-4" /></Button>
             <Button size="icon" className="h-8 w-8 rounded-lg bg-blue-600 text-white shadow-md text-xs font-bold">1</Button>
             <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg text-slate-400"><ChevronRight className="h-4 w-4" /></Button>
           </div>
        </div>
      </Card>
    </div>
  )
}
