"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Users, 
  MapPin, 
  Activity, 
  DollarSign, 
  Zap, 
  AlertTriangle,
  TrendingUp,
  ArrowUpRight,
  MoreHorizontal,
  ChevronRight
} from 'lucide-react'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts'
import { useState, useEffect } from 'react'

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

  useEffect(() => {
    setMounted(true);
  }, []);

  const stats = [
    { title: "Total Users", value: "2,543", icon: Users, trend: "+12.5%", color: "text-blue-500", bg: "bg-blue-50" },
    { title: "Active Stations", value: "142", icon: MapPin, trend: "+4.2%", color: "text-emerald-500", bg: "bg-emerald-50" },
    { title: "System Revenue", value: "$42,850", icon: DollarSign, trend: "+18.3%", color: "text-purple-500", bg: "bg-purple-50" },
    { title: "Active Sessions", value: "84", icon: Activity, trend: "+6", color: "text-orange-500", bg: "bg-orange-50" },
  ];

  if (!mounted) return <div className="animate-pulse bg-slate-100 h-screen rounded-3xl" />;

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <Badge className="mb-4 bg-emerald-500/10 text-emerald-600 border-none px-4 py-1.5 font-black uppercase tracking-widest text-[10px]">
            System Status: Healthy
          </Badge>
          <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">Global Dashboard</h1>
          <p className="text-slate-500 mt-2 text-lg">Real-time oversight of the ChargeConnect network.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-2xl h-12 px-6 font-bold border-slate-200">
            Export Analytics
          </Button>
          <Button className="rounded-2xl h-12 px-6 font-bold bg-emerald-600 hover:bg-emerald-700 shadow-xl shadow-emerald-600/20">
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
                <CardDescription className="text-slate-500 mt-1">Network-wide earnings over the last 7 days</CardDescription>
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
              System Alerts
            </CardTitle>
            <CardDescription className="text-slate-400">Critical items requiring attention</CardDescription>
          </CardHeader>
          <CardContent className="p-10 pt-0 space-y-6">
            {[
              { type: 'Station Offline', detail: 'VoltStream Riverside (#st-3)', time: '12m ago', severity: 'High' },
              { type: 'Payment Failed', detail: 'User #4829 - Stripe Error 402', time: '45m ago', severity: 'Med' },
              { type: 'Capacity Warning', detail: 'EcoCharge Hub Central at 95%', time: '1h ago', severity: 'Low' },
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
              Resolve All Issues
            </Button>
          </CardContent>
        </Card>
      </div>

      <section>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold font-headline text-slate-900">Recent Network Activity</h2>
          <Button variant="ghost" className="font-black text-emerald-600 uppercase tracking-widest text-xs">
            View System Log <ChevronRight className="ml-1 h-4 w-4" />
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="border-none shadow-sm rounded-[2.5rem] bg-white p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="h-14 w-14 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100">
                  <TrendingUp className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900">New Station Verified</h4>
                  <p className="text-xs text-slate-500 font-medium">By Admin Team • 2h ago</p>
                </div>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed mb-6 font-medium">
                "GreenRefuel Plaza" has completed its safety audit and is now live on the public network map.
              </p>
              <Button variant="outline" className="w-full rounded-2xl h-12 font-bold border-slate-200">
                Audit Record
              </Button>
            </Card>
          ))}
        </div>
      </section>
    </div>
  )
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
