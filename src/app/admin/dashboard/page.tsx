
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Users, 
  MapPin, 
  Activity, 
  DollarSign, 
  AlertTriangle,
  MoreHorizontal,
  ShieldCheck,
  Loader2
} from 'lucide-react'
import { 
  CartesianGrid, 
  XAxis, 
  YAxis, 
  Tooltip as ChartTooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts'
import { useState, useEffect } from 'react'
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase'
import { collection } from 'firebase/firestore'
import { cn } from '@/lib/utils'

const revenueData = [
  { name: 'Mon', revenue: 4000 },
  { name: 'Tue', revenue: 3000 },
  { name: 'Wed', revenue: 6500 },
  { name: 'Thu', revenue: 4500 },
  { name: 'Fri', revenue: 9000 },
  { name: 'Sat', revenue: 8500 },
  { name: 'Sun', revenue: 5500 },
];

export default function AdminDashboardPage() {
  const [mounted, setMounted] = useState(false);
  const db = useFirestore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const usersQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, 'users');
  }, [db]);

  const stationsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, 'stations');
  }, [db]);

  const bookingsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return collection(db, 'bookings');
  }, [db]);

  const { data: users, isLoading: isUsersLoading } = useCollection(usersQuery);
  const { data: stations, isLoading: isStationsLoading } = useCollection(stationsQuery);
  const { data: bookings, isLoading: isBookingsLoading } = useCollection(bookingsQuery);

  const stats = [
    { title: "Network Users", value: users?.length?.toString() || "0", icon: Users, trend: "+12.5%", color: "text-blue-500", bg: "bg-blue-50" },
    { title: "Online Stations", value: stations?.length?.toString() || "0", icon: MapPin, trend: "+4.2%", color: "text-emerald-500", bg: "bg-emerald-50" },
    { title: "Total Revenue", value: `₹${((bookings?.length || 0) * 12 * 45).toLocaleString()}`, icon: DollarSign, trend: "+18.3%", color: "text-purple-500", bg: "bg-purple-50" },
    { title: "Active Bookings", value: bookings?.filter(b => b.status === 'Upcoming' || b.status === 'Checked-in').length.toString() || "0", icon: Activity, trend: "+6", color: "text-orange-500", bg: "bg-orange-50" },
  ];

  if (!mounted || isUsersLoading || isStationsLoading || isBookingsLoading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-6">
        <Loader2 className="h-12 w-12 animate-spin text-emerald-500" />
        <p className="font-black uppercase tracking-widest text-xs text-slate-300">Synchronizing Global Ledger...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <Badge className="mb-4 bg-emerald-500/10 text-emerald-600 border-none px-4 py-1.5 font-black uppercase tracking-widest text-[10px] flex items-center gap-2 w-fit">
            <ShieldCheck className="h-3 w-3" /> System Integrity: Optimal
          </Badge>
          <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">System Controller</h1>
          <p className="text-slate-500 mt-2 text-lg">Centralized oversight of the ChargeConnect ecosystem.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-2xl h-12 px-6 font-bold border-slate-200">
            Export Logs
          </Button>
          <Button className="rounded-2xl h-12 px-6 font-bold bg-[#0F172A] hover:bg-[#1E293B] shadow-xl shadow-slate-900/10 text-white">
            System Maintenance
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-none shadow-sm hover:shadow-2xl transition-all duration-500 rounded-[2.5rem] bg-white group">
            <CardContent className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div className={cn("p-4 rounded-3xl transition-transform group-hover:scale-110 duration-500", stat.bg)}>
                  <stat.icon className={cn("h-7 w-7", stat.color)} />
                </div>
                <Badge variant="secondary" className="bg-emerald-50 text-emerald-600 border-none font-black text-[10px] px-3">
                  {stat.trend}
                </Badge>
              </div>
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{stat.title}</p>
                <h3 className="text-4xl font-bold font-headline text-slate-900 tracking-tighter">{stat.value}</h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
          <CardHeader className="p-10 pb-0">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-2xl font-bold font-headline text-slate-900">Revenue Velocity</CardTitle>
                <CardDescription className="text-slate-500 mt-1">Global earnings trajectory</CardDescription>
              </div>
              <Button variant="ghost" size="icon" className="rounded-full"><MoreHorizontal /></Button>
            </div>
          </CardHeader>
          <CardContent className="p-10 pt-6">
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8', fontWeight: 600}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8', fontWeight: 600}} />
                  <ChartTooltip 
                    contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)', padding: '15px' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#10b981" 
                    strokeWidth={4} 
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm rounded-[2.5rem] bg-[#0F172A] text-white">
          <CardHeader className="p-10">
            <CardTitle className="text-2xl font-bold font-headline flex items-center gap-3">
              <AlertTriangle className="h-7 w-7 text-amber-400" />
              Alert Center
            </CardTitle>
            <CardDescription className="text-slate-400">Security and network events</CardDescription>
          </CardHeader>
          <CardContent className="p-10 pt-0 space-y-6">
            {[
              { type: 'Identity Verification', detail: 'New Owner Registered', time: 'Just now', severity: 'Info' },
              { type: 'System Audit', detail: 'Security Rules Deployed', time: '12m ago', severity: 'Med' },
              { type: 'Network Sync', detail: 'Live Grid Optimal', time: '1h ago', severity: 'Low' },
            ].map((alert, i) => (
              <div key={i} className="bg-white/5 border border-white/5 p-5 rounded-3xl space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-black uppercase tracking-widest text-emerald-400">{alert.type}</span>
                  <Badge variant="outline" className="border-white/20 text-white text-[10px] font-bold">
                    {alert.severity}
                  </Badge>
                </div>
                <p className="font-bold text-sm text-slate-200">{alert.detail}</p>
                <p className="text-[10px] font-bold text-slate-500 uppercase">{alert.time}</p>
              </div>
            ))}
            <Button variant="secondary" className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs">
              Acknowledge All
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
