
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
  Loader2,
  TrendingUp,
  Globe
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
  { name: 'Mon', revenue: 4200 },
  { name: 'Tue', revenue: 3800 },
  { name: 'Wed', revenue: 7100 },
  { name: 'Thu', revenue: 5200 },
  { name: 'Fri', revenue: 9800 },
  { name: 'Sat', revenue: 8900 },
  { name: 'Sun', revenue: 6400 },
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
    { title: "Network Capacity", value: users?.length?.toString() || "0", icon: Users, trend: "+12.5%", color: "text-blue-500", bg: "bg-blue-50" },
    { title: "Active Nodes", value: stations?.length?.toString() || "0", icon: Globe, trend: "+4.2%", color: "text-emerald-500", bg: "bg-emerald-50" },
    { title: "Network Revenue", value: `₹${((bookings?.length || 0) * 12 * 45).toLocaleString()}`, icon: DollarSign, trend: "+18.3%", color: "text-purple-500", bg: "bg-purple-50" },
    { title: "Live Sessions", value: bookings?.filter(b => b.status === 'Upcoming' || b.status === 'Checked-in').length.toString() || "0", icon: Activity, trend: "Stable", color: "text-orange-500", bg: "bg-orange-50" },
  ];

  if (!mounted || isUsersLoading || isStationsLoading || isBookingsLoading) {
    return (
      <div className="min-h-[80vh] flex flex-col items-center justify-center gap-6">
        <Loader2 className="h-12 w-12 animate-spin text-emerald-500" />
        <p className="font-black uppercase tracking-widest text-[10px] text-slate-300">Synchronizing Global Nexus...</p>
      </div>
    );
  }

  return (
    <div className="space-y-12 animate-in fade-in duration-1000">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="flex items-center gap-3 mb-3">
             <Badge className="bg-emerald-500/10 text-emerald-600 border-none px-4 py-1.5 font-black uppercase tracking-widest text-[9px] flex items-center gap-2 w-fit">
              <ShieldCheck className="h-3.5 w-3.5" /> Security Context: Root
            </Badge>
            <Badge className="bg-blue-500/10 text-blue-600 border-none px-4 py-1.5 font-black uppercase tracking-widest text-[9px] flex items-center gap-2 w-fit">
              <Activity className="h-3.5 w-3.5" /> Grid Status: Nominal
            </Badge>
          </div>
          <h1 className="text-5xl font-bold font-headline text-slate-900 tracking-tighter">System Terminal</h1>
          <p className="text-slate-500 mt-2 text-xl font-medium">Real-time telemetry and infrastructure control.</p>
        </div>
        <div className="flex gap-4">
          <Button variant="outline" className="rounded-2xl h-14 px-8 font-black uppercase tracking-widest text-[10px] border-slate-200 bg-white shadow-sm hover:shadow-md transition-all">
            Export Analytics
          </Button>
          <Button className="rounded-2xl h-14 px-8 font-black uppercase tracking-widest text-[10px] bg-slate-900 hover:bg-slate-800 shadow-2xl shadow-slate-900/20 text-white transition-all hover:scale-105">
            System Maintenance
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-none shadow-sm hover:shadow-2xl transition-all duration-500 rounded-[3rem] bg-white group overflow-hidden">
            <CardContent className="p-10 relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-16 -mt-16 opacity-50 group-hover:scale-110 transition-transform duration-700" />
              <div className="flex justify-between items-start mb-8 relative z-10">
                <div className={cn("p-5 rounded-[2rem] transition-all group-hover:rotate-6 duration-500", stat.bg)}>
                  <stat.icon className={cn("h-8 w-8", stat.color)} />
                </div>
                <Badge variant="secondary" className="bg-emerald-50 text-emerald-600 border-none font-black text-[10px] px-3 py-1">
                  {stat.trend}
                </Badge>
              </div>
              <div className="relative z-10">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-2">{stat.title}</p>
                <h3 className="text-5xl font-bold font-headline text-slate-900 tracking-tighter">{stat.value}</h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-none shadow-sm rounded-[3rem] bg-white overflow-hidden group">
          <CardHeader className="p-12 pb-0">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="text-3xl font-bold font-headline text-slate-900 tracking-tight">Revenue Velocity</CardTitle>
                <CardDescription className="text-slate-400 text-lg mt-1 font-medium">Network-wide earnings trajectory</CardDescription>
              </div>
              <div className="flex items-center gap-2 text-emerald-600 font-black text-sm bg-emerald-50 px-4 py-2 rounded-2xl">
                 <TrendingUp className="h-4 w-4" /> +14.2%
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-12 pt-10">
            <div className="h-[400px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8', fontWeight: 800}} dy={15} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8', fontWeight: 800}} />
                  <ChartTooltip 
                    contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 32px 64px -12px rgba(0,0,0,0.15)', padding: '20px' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#10b981" 
                    strokeWidth={5} 
                    fillOpacity={1} 
                    fill="url(#colorRevenue)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm rounded-[3rem] bg-[#020617] text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
          <CardHeader className="p-12 relative z-10">
            <CardTitle className="text-3xl font-bold font-headline flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-2xl border border-white/10">
                <AlertTriangle className="h-7 w-7 text-amber-400" />
              </div>
              Alert Nexus
            </CardTitle>
            <CardDescription className="text-slate-500 text-lg font-medium">Security & operations log</CardDescription>
          </CardHeader>
          <CardContent className="p-12 pt-0 space-y-6 relative z-10">
            {[
              { type: 'ID VERIFICATION', detail: 'New Station Entry Approved', time: '2m ago', severity: 'Info' },
              { type: 'SYSTEM AUDIT', detail: 'IAM Roles Re-synchronized', time: '14m ago', severity: 'High' },
              { type: 'NETWORK SYNC', detail: 'Shard 02: Cluster Nominal', time: '1h ago', severity: 'Low' },
              { type: 'SECURITY', detail: 'Auth Ruleset Deployment', time: '3h ago', severity: 'Med' },
            ].map((alert, i) => (
              <div key={i} className="bg-white/5 border border-white/5 p-6 rounded-[2rem] space-y-4 hover:bg-white/10 transition-colors group cursor-default">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400">{alert.type}</span>
                  <Badge variant="outline" className={cn(
                    "border-white/20 text-[9px] font-black uppercase tracking-widest px-3 py-1 rounded-xl",
                    alert.severity === 'High' ? "text-red-400 border-red-400/30" : "text-slate-400"
                  )}>
                    {alert.severity}
                  </Badge>
                </div>
                <p className="font-bold text-base text-slate-200 tracking-tight">{alert.detail}</p>
                <div className="flex items-center gap-2">
                   <div className="h-1 w-1 rounded-full bg-slate-600" />
                   <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{alert.time}</p>
                </div>
              </div>
            ))}
            <Button variant="secondary" className="w-full h-16 rounded-2xl font-black uppercase tracking-widest text-[11px] bg-white text-slate-900 hover:bg-slate-100 shadow-xl transition-all hover:scale-[1.02] mt-4">
              Acknowledge All Events
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
