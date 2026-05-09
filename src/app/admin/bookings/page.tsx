
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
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
  Search, 
  Filter, 
  Loader2, 
  Ticket, 
  Building2, 
  MoreHorizontal
} from 'lucide-react'
import { useState, useMemo, useEffect } from 'react'
import { useFirestore, useCollection, useMemoFirebase, useUser, useDoc } from '@/firebase'
import { collection, query, where, doc } from 'firebase/firestore'
import { cn } from '@/lib/utils'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export default function AdminBookingsAuditPage() {
  const db = useFirestore();
  const { user } = useUser();
  const [selectedStationId, setSelectedStationId] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Redundant admin check inside the component for safety
  const adminRoleRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'user_roles_admins', user.uid);
  }, [db, user]);
  const { data: adminRole, isLoading: isAdminCheckLoading } = useDoc(adminRoleRef);

  // 1. Fetch all approved stations for the selector
  const stationsQuery = useMemoFirebase(() => {
    if (!db || !user || !adminRole) return null;
    return query(collection(db, 'stations'), where('approvalStatus', '==', 'approved'));
  }, [db, user, adminRole]);
  const { data: stations, isLoading: isStationsLoading } = useCollection(stationsQuery);

  // 2. Fetch bookings
  const bookingsQuery = useMemoFirebase(() => {
    if (!db || !user || !adminRole) return null;
    if (selectedStationId === 'all') {
      return collection(db, 'bookings');
    }
    return query(
      collection(db, 'bookings'), 
      where('stationId', '==', selectedStationId)
    );
  }, [db, user, adminRole, selectedStationId]);
  const { data: allBookings, isLoading: isBookingsLoading } = useCollection(bookingsQuery);

  // 3. Fetch Users for identity lookup (Admins only)
  const usersQuery = useMemoFirebase(() => {
    if (!db || !user || !adminRole) return null;
    return collection(db, 'users');
  }, [db, user, adminRole]);
  const { data: users } = useCollection(usersQuery);

  // 4. Process data in memory (Filter + Sort + Expiry Check)
  const filteredBookings = useMemo(() => {
    if (!allBookings) return [];
    
    const processed = allBookings.map(b => {
      const isExpired = b.status === 'Upcoming' && new Date(b.dateTime) < now;
      const associatedUser = users?.find(u => u.id === b.userId);
      const displayName = associatedUser 
        ? `${associatedUser.firstName} ${associatedUser.lastName}` 
        : (b.userName || `User ${b.userId?.substring(0, 8)}`);
      
      return { 
        ...b, 
        effectiveStatus: isExpired ? 'No-show' : b.status,
        displayIdentity: displayName
      };
    });

    // Filter
    const results = processed.filter(b => {
      const bId = b.uniqueBookingId?.toLowerCase() || '';
      const uName = b.displayIdentity?.toLowerCase() || '';
      const uId = b.userId?.toLowerCase() || '';
      const term = searchTerm.toLowerCase();
      return bId.includes(term) || uId.includes(term) || uName.includes(term);
    });

    // Sort in memory by createdAt desc
    return results.sort((a, b) => {
      const dateA = a.createdAt?.seconds || 0;
      const dateB = b.createdAt?.seconds || 0;
      return dateB - dateA;
    });
  }, [allBookings, users, searchTerm, now]);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Upcoming': return 'bg-blue-100 text-blue-600 border-none';
      case 'Checked-in': return 'bg-emerald-100 text-emerald-600 border-none';
      case 'Completed': return 'bg-slate-100 text-slate-600 border-none';
      case 'Cancelled': return 'bg-red-100 text-red-600 border-none';
      case 'No-show': return 'bg-orange-100 text-orange-600 border-none';
      default: return 'bg-orange-100 text-orange-600 border-none';
    }
  };

  const formatSafeDate = (dateVal: any) => {
    if (!dateVal) return 'N/A';
    try {
      const d = new Date(dateVal);
      return isNaN(d.getTime()) ? 'N/A' : d.toLocaleDateString();
    } catch (e) {
      return 'N/A';
    }
  };

  const formatSafeTime = (dateVal: any) => {
    if (!dateVal) return 'N/A';
    try {
      const d = new Date(dateVal);
      return isNaN(d.getTime()) ? 'N/A' : d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    } catch (e) {
      return 'N/A';
    }
  };

  if (isAdminCheckLoading) {
    return (
      <div className="flex items-center justify-center p-20">
        <Loader2 className="h-8 w-8 animate-spin text-slate-300" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight font-headline">Network Bookings Audit</h1>
          <p className="text-slate-500 text-sm font-medium">Global oversight of all energy reservations</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="lg:col-span-1 border-none shadow-sm rounded-xl overflow-hidden bg-white">
          <CardHeader className="p-6 border-b bg-slate-50/50">
            <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-400">Audit Scope</CardTitle>
            <CardDescription className="text-xs">Select a node to inspect</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Node Hub</label>
              <Select value={selectedStationId} onValueChange={setSelectedStationId}>
                <SelectTrigger className="h-11 rounded-lg border-slate-200 bg-slate-50/50 font-bold text-xs">
                  <SelectValue placeholder="All Stations" />
                </SelectTrigger>
                <SelectContent className="rounded-xl shadow-2xl">
                  <SelectItem value="all" className="font-bold text-xs py-3 cursor-pointer">Global Network (All)</SelectItem>
                  {stations?.map((s) => (
                    <SelectItem key={s.id} value={s.id} className="font-bold text-xs py-3 cursor-pointer">
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="pt-4 border-t border-slate-100">
               <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                 <div className="flex items-center gap-2 mb-2">
                   <Ticket className="h-4 w-4 text-blue-600" />
                   <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">Context</span>
                 </div>
                 <p className="text-[11px] text-blue-500 font-medium leading-relaxed">
                   Showing {filteredBookings.length} results for {selectedStationId === 'all' ? 'the entire network' : 'the selected node'}.
                 </p>
               </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 border-none shadow-sm rounded-xl overflow-hidden bg-white">
          <div className="p-4 border-b flex flex-col md:flex-row gap-4 items-center justify-between">
             <div className="relative flex-1 max-w-md">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
               <Input 
                 placeholder="Search by ID or User Identity..." 
                 className="pl-9 h-11 rounded-lg border-slate-200 bg-slate-50/50 font-medium"
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
               />
             </div>
             <div className="flex items-center gap-2">
               <Button variant="outline" size="sm" className="h-11 rounded-lg text-slate-500 px-4 font-bold border-slate-200">
                 <Filter className="mr-2 h-4 w-4" /> All Status
               </Button>
             </div>
          </div>

          <CardContent className="p-0">
            {isBookingsLoading ? (
              <div className="p-20 flex flex-col items-center justify-center gap-4">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Scanning Grid Ledger...</p>
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="p-20 text-center">
                 <Building2 className="h-12 w-12 text-slate-100 mx-auto mb-4" />
                 <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">No matching reservations found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/50 hover:bg-slate-50/50 border-slate-100">
                      <TableHead className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">Booking ID</TableHead>
                      <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">User Profile</TableHead>
                      <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Station Node</TableHead>
                      <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Schedule</TableHead>
                      <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Service</TableHead>
                      <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Status</TableHead>
                      <TableHead className="px-6 py-4 text-right text-[10px] font-black uppercase text-slate-400">Audit</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBookings.map((booking) => (
                      <TableRow key={booking.id} className="hover:bg-slate-50 transition-colors border-slate-50">
                        <TableCell className="px-6 py-4">
                          <div className="flex flex-col">
                            <span className="font-black text-blue-600 text-xs">#{booking.uniqueBookingId || 'N/A'}</span>
                            <span className="text-[9px] text-slate-300 font-bold font-mono">ID: {booking.id.substring(0, 8)}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="flex items-center gap-2">
                             <div className="h-7 w-7 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-black text-[9px] text-blue-600 shadow-sm">
                               {(booking.displayIdentity || '?').charAt(0).toUpperCase()}
                             </div>
                             <div className="flex flex-col">
                               <span className="text-xs font-bold text-slate-700">{booking.displayIdentity}</span>
                               <span className="text-[9px] text-slate-400">ID: {(booking.userId || '').substring(0, 8)}</span>
                             </div>
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                           <div className="flex items-center gap-1.5">
                             <Building2 className="h-3 w-3 text-slate-300" />
                             <span className="text-xs font-medium text-slate-600 truncate max-w-[120px]">
                               {stations?.find(s => s.id === booking.stationId)?.name || 'Unknown Node'}
                             </span>
                           </div>
                        </TableCell>
                        <TableCell className="py-4">
                          <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-slate-900">{formatSafeDate(booking.dateTime)}</span>
                            <span className="text-[9px] font-black text-slate-400 uppercase">{formatSafeTime(booking.dateTime)}</span>
                          </div>
                        </TableCell>
                        <TableCell className="py-4">
                           <Badge variant="outline" className="rounded-md border-slate-100 text-slate-400 font-black text-[9px] uppercase px-2 py-0.5">
                             {booking.type || 'N/A'}
                           </Badge>
                        </TableCell>
                        <TableCell className="py-4">
                          <Badge className={cn("rounded-md font-black text-[9px] uppercase px-2 py-0.5 shadow-sm", getStatusColor(booking.effectiveStatus))}>
                            {booking.effectiveStatus === 'No-show' ? 'Expired' : (booking.status || 'N/A')}
                          </Badge>
                        </TableCell>
                        <TableCell className="px-6 py-4 text-right">
                           <button className="h-8 w-8 rounded-lg text-slate-300 hover:text-slate-900 transition-all flex items-center justify-center">
                             <MoreHorizontal className="h-4 w-4" />
                           </button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
          <div className="p-4 border-t flex items-center justify-between bg-slate-50/50">
             <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Grid Registry Overview</p>
             <div className="flex items-center gap-1.5">
               <Button variant="outline" size="sm" className="h-8 rounded-lg text-xs font-bold border-slate-200">Export Ledger</Button>
             </div>
          </div>
        </Card>
      </div>
    </div>
  )
}
