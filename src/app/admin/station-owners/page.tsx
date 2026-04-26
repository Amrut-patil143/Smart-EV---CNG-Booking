"use client"

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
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
  Search, 
  Filter, 
  Loader2, 
  Eye,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Building2,
  Mail,
  Phone,
  ShieldCheck
} from 'lucide-react'
import { useState } from 'react'
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase'
import { collection, query, orderBy } from 'firebase/firestore'
import { cn } from '@/lib/utils'

export default function AdminStationOwnersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const db = useFirestore();
  const { user: currentUser } = useUser();

  const usersQuery = useMemoFirebase(() => {
    if (!db || !currentUser) return null;
    return query(collection(db, 'users'), orderBy('createdAt', 'desc'));
  }, [db, currentUser]);

  const { data: users, isLoading } = useCollection(usersQuery);

  const owners = users?.filter(u => {
    const isOwner = u.role === 'station_owner';
    const s = searchTerm.toLowerCase();
    const matches = (
      (u.firstName || '').toLowerCase().includes(s) || 
      (u.lastName || '').toLowerCase().includes(s) ||
      (u.email || '').toLowerCase().includes(s)
    );
    return isOwner && matches;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight font-headline">Station Owners</h1>
          <p className="text-slate-500 text-sm">Review and manage verified station partners</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="rounded-lg h-10 px-4 font-bold border-slate-200">
            Export Partners
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card className="border-none shadow-sm rounded-xl bg-blue-50/50">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-100 rounded-xl text-blue-600">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Total Owners</p>
                <h3 className="text-2xl font-black text-slate-900">{users?.filter(u => u.role === 'station_owner').length || 0}</h3>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm rounded-xl bg-emerald-50/50">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-100 rounded-xl text-emerald-600">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Active Status</p>
                <h3 className="text-2xl font-black text-slate-900">100%</h3>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm rounded-xl bg-purple-50/50">
          <CardContent className="p-6">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-purple-100 rounded-xl text-purple-600">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Verified Nodes</p>
                <h3 className="text-2xl font-black text-slate-900">Active</h3>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-sm rounded-xl overflow-hidden bg-white">
        <div className="p-4 border-b flex flex-col md:flex-row gap-4 items-center justify-between">
           <div className="relative flex-1 max-w-md">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
             <Input 
               placeholder="Search partner by identity or email..." 
               className="pl-9 h-10 rounded-lg border-slate-200 bg-slate-50/50"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
           </div>
           <div className="flex items-center gap-2">
             <Button variant="outline" size="sm" className="h-10 rounded-lg text-slate-500 px-4">
               All Regions <Filter className="ml-2 h-3.5 w-3.5" />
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
              <p className="text-xs font-bold text-slate-400">Scanning partner network...</p>
            </div>
          ) : !owners || owners.length === 0 ? (
            <div className="p-20 text-center">
              <Building2 className="h-12 w-12 text-slate-200 mx-auto mb-4" />
              <p className="text-slate-500 font-bold">No station owners found in the registry.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                  <TableHead className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">Partner Identity</TableHead>
                  <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Contact</TableHead>
                  <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Stations</TableHead>
                  <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Status</TableHead>
                  <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Joined</TableHead>
                  <TableHead className="px-6 py-4 text-right text-[10px] font-black uppercase text-slate-400">Controls</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {owners.map((owner) => (
                  <TableRow key={owner.id} className="hover:bg-slate-50 transition-colors border-slate-50">
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-blue-600 text-xs uppercase shadow-sm">
                          {owner.firstName?.charAt(0) || owner.email?.charAt(0) || '?'}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-xs">{owner.firstName} {owner.lastName}</p>
                          <p className="text-[10px] text-slate-400 font-medium">Partner ID: {owner.id.substring(0, 8)}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <div className="space-y-1">
                        <p className="text-[11px] text-slate-600 flex items-center gap-1.5 font-medium">
                          <Mail className="h-3 w-3 text-slate-400" /> {owner.email || 'N/A'}
                        </p>
                        <p className="text-[11px] text-slate-600 flex items-center gap-1.5 font-medium">
                          <Phone className="h-3 w-3 text-slate-400" /> {owner.phoneNumber || '—'}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <Badge variant="outline" className="bg-slate-50 text-slate-600 border-slate-200 text-[10px] font-black">
                        Manage Stations
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4">
                      <Badge className="bg-emerald-100 text-emerald-600 border-none text-[9px] font-black uppercase px-2 py-0.5 rounded-md">Verified partner</Badge>
                    </TableCell>
                    <TableCell className="py-4">
                       <span className="text-[10px] text-slate-400 font-bold">{owner.createdAt ? new Date(owner.createdAt).toLocaleDateString() : '—'}</span>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-right">
                       <div className="flex justify-end gap-1.5">
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all"><Eye className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all"><Edit2 className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"><Trash2 className="h-4 w-4" /></Button>
                       </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
        <div className="p-4 border-t flex items-center justify-between bg-slate-50/50">
           <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Showing {owners?.length || 0} partners</p>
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
