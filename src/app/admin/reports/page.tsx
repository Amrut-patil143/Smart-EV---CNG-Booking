
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  FileText, 
  Download, 
  Users, 
  MapPin, 
  Ticket, 
  DollarSign, 
  Loader2,
  Calendar
} from 'lucide-react'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { useState, useMemo, useEffect } from 'react'
import { useFirestore, useCollection, useMemoFirebase, useUser, useDoc } from '@/firebase'
import { collection, query, orderBy, doc } from 'firebase/firestore'
import { cn } from '@/lib/utils'

export default function AdminReportsPage() {
  const [mounted, setMounted] = useState(false);
  const db = useFirestore();
  const { user } = useUser();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Redundant role verification
  const adminRoleRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'user_roles_admins', user.uid);
  }, [db, user]);
  const { data: adminRole, isLoading: isAdminCheckLoading } = useDoc(adminRoleRef);

  // Fetching data - Removed orderBy from queries to prevent composite index requirements
  const bookingsQuery = useMemoFirebase(() => {
    if (!db || !user || !adminRole) return null;
    return collection(db, 'bookings');
  }, [db, user, adminRole]);

  const stationsQuery = useMemoFirebase(() => {
    if (!db || !user || !adminRole) return null;
    return collection(db, 'stations');
  }, [db, user, adminRole]);

  const usersQuery = useMemoFirebase(() => {
    if (!db || !user || !adminRole) return null;
    return collection(db, 'users');
  }, [db, user, adminRole]);

  const { data: bookings, isLoading: isBookingsLoading } = useCollection(bookingsQuery);
  const { data: stations, isLoading: isStationsLoading } = useCollection(stationsQuery);
  const { data: users, isLoading: isUsersLoading } = useCollection(usersQuery);

  // Derived Analytics + In-Memory Sorting
  const reportsData = useMemo(() => {
    if (!bookings || !stations || !users) return null;

    const sortedBookings = [...bookings].sort((a, b) => {
      const dateA = a.createdAt?.seconds || 0;
      const dateB = b.createdAt?.seconds || 0;
      return dateB - dateA;
    });

    const statusCounts = sortedBookings.reduce((acc: any, curr: any) => {
      const status = curr.status || 'Unknown';
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    const pieData = Object.entries(statusCounts).map(([name, value]) => ({ name, value }));

    const estimatedRevenue = sortedBookings.reduce((acc: number, b: any) => {
      if (b.status === 'Completed' || b.status === 'Upcoming') {
        const station = stations.find(s => s.id === b.stationId);
        const price = station?.pricePerUnit || 20;
        return acc + (price * 12); 
      }
      return acc;
    }, 0);

    return { pieData, estimatedRevenue, sortedBookings };
  }, [bookings, stations, users]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  if (!mounted || isAdminCheckLoading || isBookingsLoading || isStationsLoading || isUsersLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
        <p className="text-xs font-black uppercase tracking-widest text-slate-400">Compiling Analytics Ledger...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
           <div className="flex items-center gap-2 mb-2">
             <FileText className="h-4 w-4 text-blue-600" />
             <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">Network Intelligence</span>
          </div>
          <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">System Reports</h1>
          <p className="text-slate-500 mt-2 text-lg">Comprehensive audit of grid activity and resource utilization.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="h-12 rounded-xl border-slate-200 bg-white font-bold">
            <Calendar className="mr-2 h-4 w-4" /> Custom Period
          </Button>
          <Button className="h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-blue-500/20">
            <Download className="mr-2 h-4 w-4" /> Export Audit PDF
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Bookings', value: bookings?.length || 0, icon: Ticket, color: 'text-blue-500', bg: 'bg-blue-50' },
          { label: 'Verified Stations', value: stations?.length || 0, icon: MapPin, color: 'text-emerald-500', bg: 'bg-emerald-50' },
          { label: 'Identity Registry', value: users?.length || 0, icon: Users, color: 'text-purple-500', bg: 'bg-purple-50' },
          { label: 'Est. Grid Revenue', value: `₹${reportsData?.estimatedRevenue?.toLocaleString()}`, icon: DollarSign, color: 'text-amber-500', bg: 'bg-amber-50' },
        ].map((stat, i) => (
          <Card key={i} className="border-none shadow-sm rounded-3xl bg-white overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className={cn("p-3 rounded-2xl transition-transform group-hover:scale-110", stat.bg)}>
                  <stat.icon className={cn("h-6 w-6", stat.color)} />
                </div>
                <Badge variant="outline" className="text-[9px] font-black uppercase border-slate-100">Live</Badge>
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">{stat.label}</p>
              <h3 className="text-2xl font-black text-slate-900">{stat.value}</h3>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
          <CardHeader className="p-10 pb-4">
            <CardTitle className="text-2xl font-bold font-headline">Service Lifecycle Audit</CardTitle>
            <CardDescription>Status distribution across all energy reservations</CardDescription>
          </CardHeader>
          <CardContent className="p-10 pt-0 h-[400px]">
             <ResponsiveContainer width="100%" height="100%">
               <BarChart data={reportsData?.pieData}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                 <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8', fontWeight: 600}} dy={10} />
                 <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8', fontWeight: 600}} />
                 <ChartTooltip 
                   contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)', padding: '15px' }}
                 />
                 <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} barSize={60} />
               </BarChart>
             </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm rounded-[2.5rem] bg-[#0F172A] text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
          <CardHeader className="p-10 pb-4 relative">
            <CardTitle className="text-2xl font-bold font-headline">Mix Analysis</CardTitle>
            <CardDescription className="text-slate-400">Energy type distribution</CardDescription>
          </CardHeader>
          <CardContent className="p-10 pt-0 h-[300px] flex flex-col items-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={reportsData?.pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {reportsData?.pieData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                  ))}
                </Pie>
                <ChartTooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-4 justify-center mt-6">
               {reportsData?.pieData.map((t: any, i: number) => (
                 <div key={t.name} className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full" style={{backgroundColor: COLORS[i % COLORS.length]}} />
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-tighter">{t.name}</span>
                 </div>
               ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
        <CardHeader className="p-10 border-b bg-slate-50/50">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-2xl font-bold font-headline">Resource Performance</CardTitle>
              <CardDescription>Most utilized energy nodes in the network</CardDescription>
            </div>
            <Button variant="ghost" className="text-xs font-black uppercase tracking-widest text-blue-600">Full Node Ledger</Button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/50 text-[10px] font-black uppercase tracking-widest text-slate-400 border-b">
                <tr>
                  <th className="px-10 py-6">Station Identity</th>
                  <th className="py-6">Type</th>
                  <th className="py-6 text-center">Audit Volume</th>
                  <th className="py-6">Grid Status</th>
                  <th className="px-10 py-6 text-right">Yield (Est)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {stations?.slice(0, 5).map((station) => {
                  const stationBookings = bookings?.filter(b => b.stationId === station.id) || [];
                  const yieldEst = stationBookings.length * (station.pricePerUnit || 0) * 12;
                  return (
                    <tr key={station.id} className="group hover:bg-slate-50/50 transition-colors">
                      <td className="px-10 py-6">
                        <div className="flex items-center gap-3">
                           <div className="h-10 w-10 rounded-xl bg-slate-100 overflow-hidden shadow-inner">
                              <img src={station.imageUrl || `https://picsum.photos/seed/${station.id}/100/100`} className="w-full h-full object-cover" alt="" />
                           </div>
                           <span className="font-bold text-slate-900">{station.name || 'Unnamed Station'}</span>
                        </div>
                      </td>
                      <td className="py-6">
                        <Badge variant="outline" className="rounded-lg border-slate-100 text-[10px] font-black uppercase text-slate-400">
                          {station.type || 'N/A'}
                        </Badge>
                      </td>
                      <td className="py-6 text-center">
                        <span className="text-sm font-black text-slate-700">{stationBookings.length}</span>
                      </td>
                      <td className="py-6">
                         <div className="flex items-center gap-2">
                           <div className={cn("h-2 w-2 rounded-full", station.approvalStatus === 'approved' ? 'bg-emerald-500' : 'bg-amber-500')} />
                           <span className="text-xs font-bold text-slate-500 capitalize">{station.approvalStatus || 'pending'}</span>
                         </div>
                      </td>
                      <td className="px-10 py-6 text-right font-black text-blue-600">
                        ₹{yieldEst.toLocaleString()}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
        <div className="p-6 text-center bg-slate-50/30 border-t">
           <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">End of Audit Ledger</p>
        </div>
      </Card>
    </div>
  )
}
