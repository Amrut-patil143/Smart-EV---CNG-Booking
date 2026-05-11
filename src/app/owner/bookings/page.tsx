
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
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select'
import { Search, Filter, MoreVertical, Loader2, AlertCircle, Building2 } from 'lucide-react'
import { useState, useEffect, useMemo } from 'react'
import { useFirestore, useCollection, useMemoFirebase, useUser, useDoc } from '@/firebase'
import { collection, query, where, doc } from 'firebase/firestore'
import { cn } from '@/lib/utils'

export default function OwnerBookingsPage() {
  const [mounted, setMounted] = useState(false);
  const [filter, setFilter] = useState('All');
  const [selectedStationId, setSelectedStationId] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [now, setNow] = useState(new Date());
  const db = useFirestore();
  const { user } = useUser();

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Redundant owner check
  const ownerRoleRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'user_roles_station_owners', user.uid);
  }, [db, user]);
  const { data: ownerRole, isLoading: isRoleCheckLoading } = useDoc(ownerRoleRef);

  // Fetch Owner's Stations for the filter dropdown
  const stationsQuery = useMemoFirebase(() => {
    if (!db || !user || !ownerRole) return null;
    return query(collection(db, 'stations'), where('ownerId', '==', user.uid));
  }, [db, user, ownerRole]);
  const { data: stations } = useCollection(stationsQuery);

  const bookingsQuery = useMemoFirebase(() => {
    if (!db || !user || !ownerRole) return null;
    return query(collection(db, 'bookings'), where('ownerId', '==', user.uid));
  }, [db, user, ownerRole]);

  const { data: allBookings, isLoading } = useCollection(bookingsQuery);

  const filteredBookings = useMemo(() => {
    if (!allBookings) return [];
    
    return allBookings.map(b => {
      const isExpired = b.status === 'Upcoming' && new Date(b.dateTime) < now;
      // Prioritize the name stored in the reservation document
      const displayIdentity = b.userName || `Identity: ${b.userId?.substring(0, 8)}`;
      return { 
        ...b, 
        effectiveStatus: isExpired ? 'No-show' : b.status,
        displayIdentity
      };
    }).filter(b => {
      const matchesStatus = filter === 'All' || b.effectiveStatus === filter;
      const matchesStation = selectedStationId === 'all' || b.stationId === selectedStationId;
      const matchesSearch = 
        (b.uniqueBookingId || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
        (b.displayIdentity || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (b.userEmail || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (b.userId || '').toLowerCase().includes(searchTerm.toLowerCase());
      return matchesStatus && matchesStation && matchesSearch;
    }).sort((a, b) => {
      const dateA = a.createdAt?.seconds || 0;
      const dateB = b.createdAt?.seconds || 0;
      return dateB - dateA;
    });
  }, [allBookings, filter, selectedStationId, searchTerm, now]);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Upcoming': return 'bg-emerald-50 text-emerald-600 border-none';
      case 'Checked-in': return 'bg-blue-50 text-blue-600 border-none';
      case 'Completed': return 'bg-slate-50 text-slate-600 border-none';
      case 'Cancelled': return 'bg-red-50 text-red-600 border-none';
      case 'No-show': return 'bg-orange-50 text-orange-600 border-none';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const formatSafeDate = (dateVal: any) => {
    if (!dateVal) return 'N/A';
    try {
      const d = dateVal.toDate ? dateVal.toDate() : new Date(dateVal);
      return isNaN(d.getTime()) ? 'N/A' : d.toLocaleDateString();
    } catch (e) {
      return 'N/A';
    }
  };

  const formatSafeTime = (dateVal: any) => {
    if (!dateVal) return 'N/A';
    try {
      const d = dateVal.toDate ? dateVal.toDate() : new Date(dateVal);
      return isNaN(d.getTime()) ? 'N/A' : d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    } catch (e) {
      return 'N/A';
    }
  };

  if (!mounted || isRoleCheckLoading) return (
    <div className="p-32 flex flex-col items-center justify-center gap-4">
      <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
      <p className="text-xs font-black uppercase tracking-widest text-slate-300">Synchronizing Identity...</p>
    </div>
  );

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
           <div className="flex items-center gap-2 mb-2">
             <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
             <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">Operations Control</span>
          </div>
          <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">Network Bookings</h1>
          <p className="text-slate-500 mt-2 text-lg">Real-time oversight of customer reservations.</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="flex gap-2">
            <Select value={selectedStationId} onValueChange={setSelectedStationId}>
              <SelectTrigger className="h-14 w-full sm:w-[200px] rounded-2xl border-none bg-white shadow-sm font-bold text-xs uppercase tracking-widest px-6">
                <SelectValue placeholder="All Stations" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="all" className="font-bold text-xs py-3">Network (Global)</SelectItem>
                {stations?.map(s => (
                  <SelectItem key={s.id} value={s.id} className="font-bold text-xs py-3">{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input 
              placeholder="Search ID, Name..." 
              className="pl-12 h-14 w-full md:w-[280px] rounded-2xl border-none bg-white shadow-sm font-medium" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-4 hide-scrollbar">
        {['All', 'Upcoming', 'Checked-in', 'Completed', 'Cancelled', 'No-show'].map((status) => (
          <Button 
            key={status} 
            variant={filter === status ? 'default' : 'outline'} 
            size="sm"
            onClick={() => setFilter(status)}
            className={cn(
              "rounded-full px-8 h-10 font-black uppercase tracking-widest text-[9px] transition-all",
              filter === status ? "bg-[#0F172A] text-white shadow-xl shadow-slate-900/20" : "bg-white border-slate-200 text-slate-400 hover:text-slate-900"
            )}
          >
            {status}
          </Button>
        ))}
      </div>

      <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-32 flex flex-col items-center justify-center gap-4">
              <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
              <p className="text-xs font-black uppercase tracking-widest text-slate-300">Syncing Ledger...</p>
            </div>
          ) : filteredBookings.length === 0 ? (
            <div className="p-32 text-center">
               <AlertCircle className="h-12 w-12 text-slate-100 mx-auto mb-4" />
               <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No reservations matching criteria</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-none">
                  <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Identity</TableHead>
                  <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">User Profile</TableHead>
                  <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Station Node</TableHead>
                  <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Schedule</TableHead>
                  <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Service Type</TableHead>
                  <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</TableHead>
                  <TableHead className="px-10 py-6 text-right text-[10px] font-black uppercase tracking-widest text-slate-400">Controls</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredBookings.map((booking) => (
                  <TableRow key={booking.id} className="group hover:bg-slate-50/50 transition-colors border-slate-50">
                    <TableCell className="px-10 py-6">
                      <div className="flex flex-col">
                        <span className="font-black text-emerald-600 text-xs tracking-widest">#{booking.uniqueBookingId}</span>
                        <span className="text-[9px] text-slate-300 font-bold font-mono">ID: {booking.id.substring(0, 8)}...</span>
                      </div>
                    </TableCell>
                    <TableCell className="py-6">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-black text-blue-600 text-xs shadow-sm">
                          {(booking.displayIdentity || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-slate-700 text-sm">{booking.displayIdentity}</span>
                          <span className="text-[9px] text-slate-400 truncate max-w-[120px]">{booking.userEmail}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-6">
                      <div className="flex items-center gap-1.5">
                        <Building2 className="h-3 w-3 text-slate-300" />
                        <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tighter">
                          {stations?.find(s => s.id === booking.stationId)?.name || 'Unknown Node'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-6">
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900 text-sm">{formatSafeDate(booking.dateTime)}</span>
                        <span className="text-[10px] text-slate-400 font-bold uppercase tracking-tighter">{formatSafeTime(booking.dateTime)}</span>
                      </div>
                    </TableCell>
                    <TableCell className="py-6">
                      <Badge variant="outline" className="rounded-lg border-slate-100 text-slate-400 font-black text-[9px] uppercase tracking-widest px-3 py-1">
                        {booking.type} SERVICE
                      </Badge>
                    </TableCell>
                    <TableCell className="py-6">
                      <Badge className={cn("rounded-full px-4 py-1.5 font-black text-[9px] uppercase tracking-widest", getStatusColor(booking.effectiveStatus))}>
                        {booking.effectiveStatus === 'No-show' ? 'Expired' : booking.effectiveStatus}
                      </Badge>
                    </TableCell>
                    <TableCell className="px-10 py-6 text-right">
                      <Button variant="ghost" size="icon" className="rounded-full text-slate-300 group-hover:text-slate-900 transition-colors"><MoreVertical className="h-5 w-5" /></Button>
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
