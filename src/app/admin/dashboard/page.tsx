
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Users, 
  UserCheck, 
  MapPin, 
  Ticket, 
  DollarSign, 
  TrendingUp, 
  Zap,
  MoreHorizontal,
  Search,
  Calendar,
  Loader2
} from 'lucide-react'
import { 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  Tooltip as ChartTooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts'
import { useState, useEffect, useMemo } from 'react'
import { useFirestore, useCollection, useMemoFirebase, useUser, useDoc } from '@/firebase'
import { collection, query, limit, orderBy, doc } from 'firebase/firestore'
import { cn } from '@/lib/utils'

const bookingsTrend = [
  { name: 'Mon', count: 400 },
  { name: 'Tue', count: 300 },
  { name: 'Wed', count: 600 },
  { name: 'Thu', count: 450 },
  { name: 'Fri', count: 800 },
  { name: 'Sat', count: 700 },
  { name: 'Sun', count: 500 },
];

const bookingsByType = [
  { name: 'EV', value: 70, color: '#3b82f6' },
  { name: 'CNG', value: 20, color: '#10b981' },
  { name: 'Both', value: 10, color: '#f59e0b' },
];

const earningsOverview = [
  { name: 'Mon', amount: 2000 },
  { name: 'Tue', amount: 1500 },
  { name: 'Wed', amount: 3500 },
  { name: 'Thu', amount: 2500 },
  { name: 'Fri', amount: 4500 },
  { name: 'Sat', amount: 4000 },
  { name: 'Sun', amount: 3000 },
];

export default function AdminDashboardPage() {
  const [mounted, setMounted] = useState(false);
  const db = useFirestore();
  const { user } = useUser();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Redundant role verification for safe query construction
  const adminRoleRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'user_roles_admins', user.uid);
  }, [db, user]);
  const { data: adminRole, isLoading: isAdminCheckLoading } = useDoc(adminRoleRef);

  const usersQuery = useMemoFirebase(() => {
    if (!db || !user || !adminRole) return null;
    return collection(db, 'users');
  }, [db, user, adminRole]);

  const stationsQuery = useMemoFirebase(() => {
    if (!db || !user || !adminRole) return null;
    return collection(db, 'stations');
  }, [db, user, adminRole]);

  const bookingsQuery = useMemoFirebase(() => {
    if (!db || !user || !adminRole) return null;
    return collection(db, 'bookings');
  }, [db, user, adminRole]);

  const { data: users, isLoading: isUsersLoading } = useCollection(usersQuery);
  const { data: stations, isLoading: isStationsLoading } = useCollection(stationsQuery);
  const { data: allBookings, isLoading: isBookingsLoading } = useCollection(bookingsQuery);

  // In-memory sort for recent bookings with Identity Lookup
  const recentBookings = useMemo(() => {
    if (!allBookings) return [];
    return [...allBookings].sort((a, b) => {
      const dateA = a.createdAt?.seconds || 0;
      const dateB = b.createdAt?.seconds || 0;
      return dateB - dateA;
    }).slice(0, 3).map(b => {
      const associatedUser = users?.find(u => u.id === b.userId);
      const displayName = associatedUser 
        ? `${associatedUser.firstName} ${associatedUser.lastName}` 
        : (b.userName || `User ${b.userId?.substring(0, 8)}`);
      return { ...b, displayIdentity: displayName };
    });
  }, [allBookings, users]);

  const stats = [
    { title: "Total Users", value: users?.length || "...", icon: Users, color: "text-blue-500", bg: "bg-blue-50" },
    { title: "Station Owners", value: users?.filter(u => u.role === 'station_owner').length || "...", icon: UserCheck, color: "text-emerald-500", bg: "bg-emerald-50" },
    { title: "Total Stations", value: stations?.length || "...", icon: MapPin, color: "text-purple-500", bg: "bg-purple-50" },
    { title: "Total Bookings", value: allBookings?.length || "...", icon: Ticket, color: "text-orange-500", bg: "bg-orange-50" },
    { title: "Total Earnings", value: "₹2,45,680", sub: "+18.7% from last week", icon: DollarSign, color: "text-blue-600", bg: "bg-blue-100" },
  ];

  if (!mounted || isAdminCheckLoading) return (
     <div className="flex items-center justify-center p-20">
        <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
     </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-slate-500 text-sm">Welcome back, Admin!</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-white border rounded-lg shadow-sm text-xs font-medium text-slate-500">
             <Calendar className="h-3.5 w-3.5" />
             {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} - {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
          </div>
          <Button size="sm" className="bg-blue-600 hover:bg-blue-700">Export Report</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((stat, i) => (
          <Card key={i} className="border-none shadow-sm rounded-xl overflow-hidden">
            <CardContent className="p-5">
              <div className="flex justify-between items-start mb-4">
                <div className={cn("p-2.5 rounded-lg", stat.bg)}>
                  <stat.icon className={cn("h-5 w-5", stat.color)} />
                </div>
              </div>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">{stat.title}</p>
              <h3 className="text-2xl font-black text-slate-900">{stat.value}</h3>
              <p className={cn("text-[10px] mt-2 font-bold", i === stats.length-1 ? "text-emerald-600" : "text-emerald-500")}>
                <TrendingUp className="h-3 w-3 inline mr-1" /> {stat.sub || "+12.5% vs LW"}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="border-none shadow-sm rounded-xl overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
             <CardTitle className="text-sm font-bold">Bookings Overview</CardTitle>
             <Badge variant="outline" className="text-[10px] font-bold">This Week</Badge>
          </CardHeader>
          <CardContent className="h-[250px] p-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={bookingsTrend}>
                <defs>
                  <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                <ChartTooltip />
                <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorCount)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm rounded-xl overflow-hidden">
          <CardHeader className="pb-2">
             <CardTitle className="text-sm font-bold">Bookings by Type</CardTitle>
          </CardHeader>
          <CardContent className="h-[250px] p-4 flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={bookingsByType}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {bookingsByType.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <ChartTooltip />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex gap-4 mt-2">
               {bookingsByType.map(t => (
                 <div key={t.name} className="flex items-center gap-1.5">
                    <div className="h-2 w-2 rounded-full" style={{backgroundColor: t.color}} />
                    <span className="text-[10px] font-bold text-slate-500 uppercase">{t.name}</span>
                 </div>
               ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm rounded-xl overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
             <CardTitle className="text-sm font-bold">Earnings Overview</CardTitle>
             <Badge variant="outline" className="text-[10px] font-bold">This Week</Badge>
          </CardHeader>
          <CardContent className="h-[250px] p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={earningsOverview}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fontSize: 10, fill: '#94a3b8'}} />
                <ChartTooltip />
                <Bar dataKey="amount" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-none shadow-sm rounded-xl overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-bold">Recent Bookings</CardTitle>
            <Button variant="ghost" size="sm" asChild className="text-xs font-bold text-blue-600 cursor-pointer">
              <a href="/admin/bookings">View All</a>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
             <div className="overflow-x-auto">
               <table className="w-full text-left text-sm">
                 <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400">
                   <tr>
                     <th className="px-6 py-4">Booking ID</th>
                     <th className="px-6 py-4">User Profile</th>
                     <th className="px-6 py-4">Status</th>
                     <th className="px-6 py-4 text-right">Actions</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y border-t">
                   {isBookingsLoading ? (
                      <tr><td colSpan={4} className="p-10 text-center text-slate-300"><Loader2 className="animate-spin h-5 w-5 mx-auto" /></td></tr>
                   ) : recentBookings.length === 0 ? (
                      <tr><td colSpan={4} className="p-10 text-center text-slate-300">No recent reservations</td></tr>
                   ) : recentBookings.map((b) => (
                     <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                       <td className="px-6 py-4 font-bold text-xs">#{b.uniqueBookingId || b.id.substring(0,6)}</td>
                       <td className="px-6 py-4">
                         <div className="flex items-center gap-2">
                           <div className="h-6 w-6 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-[8px] text-blue-600">
                             {(b.displayIdentity || '?').charAt(0).toUpperCase()}
                           </div>
                           <div className="flex flex-col">
                             <span className="font-bold text-xs text-slate-700">{b.displayIdentity}</span>
                             <span className="text-[8px] text-slate-400">ID: {b.userId?.substring(0,8)}</span>
                           </div>
                         </div>
                       </td>
                       <td className="px-6 py-4">
                         <Badge variant="outline" className="rounded-md border-slate-100 text-[9px] font-black uppercase">{b.status}</Badge>
                       </td>
                       <td className="px-6 py-4 text-right">
                         <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm rounded-xl overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-bold">Station Network</CardTitle>
            <Button variant="ghost" size="sm" asChild className="text-xs font-bold text-blue-600 cursor-pointer">
              <a href="/admin/stations">View All</a>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
             <div className="overflow-x-auto">
               <table className="w-full text-left text-sm">
                 <thead className="bg-slate-50 text-[10px] font-black uppercase text-slate-400">
                   <tr>
                     <th className="px-6 py-4">Station</th>
                     <th className="px-6 py-4">Type</th>
                     <th className="px-6 py-4">Status</th>
                     <th className="px-6 py-4 text-right">Actions</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y border-t">
                   {isStationsLoading ? (
                      <tr><td colSpan={4} className="p-10 text-center text-slate-300"><Loader2 className="animate-spin h-5 w-5 mx-auto" /></td></tr>
                   ) : (stations || []).slice(0, 3).map((s) => (
                     <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                       <td className="px-6 py-4">
                         <div className="flex items-center gap-3">
                           <div className="h-8 w-8 rounded-lg bg-slate-100 flex items-center justify-center font-bold text-xs uppercase overflow-hidden">
                             <img src={s.imageUrl || `https://picsum.photos/seed/${s.id}/100/100`} className="object-cover w-full h-full" alt="" />
                           </div>
                           <p className="font-bold text-xs truncate max-w-[120px]">{s.name}</p>
                         </div>
                       </td>
                       <td className="px-6 py-4 font-black text-xs text-slate-400">{s.type}</td>
                       <td className="px-6 py-4">
                         <Badge className={cn("rounded-md border-none text-[9px] font-black uppercase px-2 py-0.5", s.approvalStatus === 'approved' ? "bg-emerald-50 text-emerald-600" : "bg-orange-50 text-orange-600")}>
                           {s.approvalStatus}
                         </Badge>
                       </td>
                       <td className="px-6 py-4 text-right">
                         <Button variant="ghost" size="icon" className="h-8 w-8"><MoreHorizontal className="h-4 w-4" /></Button>
                       </td>
                     </tr>
                   ))}
                 </tbody>
               </table>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
