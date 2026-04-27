
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Ticket, 
  Activity, 
  DollarSign, 
  Zap, 
  BrainCircuit, 
  TrendingUp,
  AlertCircle,
  Loader2,
  Download,
  Calendar,
  ArrowUpRight,
  MoreHorizontal
} from 'lucide-react'
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip as ChartTooltip, 
  ResponsiveContainer 
} from 'recharts'
import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { predictStationDemand } from '@/ai/flows/station-demand-prediction-flow'
import { useToast } from '@/hooks/use-toast'
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase'
import { collection, query, where, limit } from 'firebase/firestore'
import { cn } from '@/lib/utils'

const chartData = [
  { name: 'Mon', bookings: 40 },
  { name: 'Tue', bookings: 30 },
  { name: 'Wed', bookings: 65 },
  { name: 'Thu', bookings: 45 },
  { name: 'Fri', bookings: 90 },
  { name: 'Sat', bookings: 85 },
  { name: 'Sun', bookings: 55 },
];

export default function OwnerDashboardPage() {
  const { toast } = useToast();
  const db = useFirestore();
  const { user } = useUser();
  const [predicting, setPredicting] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Removed orderBy to avoid composite index requirement (Missing index error masks as Permission Error)
  const bookingsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'bookings'), 
      where('ownerId', '==', user.uid)
    );
  }, [db, user]);

  const { data: allBookings, isLoading: isBookingsLoading } = useCollection(bookingsQuery);

  // Process and sort in memory
  const processedBookings = useMemo(() => {
    if (!allBookings) return [];
    return [...allBookings].sort((a, b) => {
      const dateA = a.createdAt?.seconds || 0;
      const dateB = b.createdAt?.seconds || 0;
      return dateB - dateA;
    });
  }, [allBookings]);

  const stats = [
    { title: "Network Reservations", value: processedBookings?.length?.toString() || "0", icon: Ticket, sub: "Total volume", trend: "+12.5%", color: "text-emerald-600", bg: "bg-emerald-50" },
    { title: "Active Hardware", value: "3", icon: Activity, sub: "Units online", trend: "Stable", color: "text-blue-600", bg: "bg-blue-50" },
    { title: "Grid Status", value: "Optimal", icon: Zap, sub: "All nodes nominal", trend: "100%", color: "text-amber-600", bg: "bg-amber-50" },
    { title: "Yield (Est.)", value: `₹${((processedBookings?.length || 0) * 12 * 45).toLocaleString()}`, icon: DollarSign, sub: "Gross network revenue", trend: "+8.2%", color: "text-indigo-600", bg: "bg-indigo-50" },
  ];

  const handleAiPrediction = async () => {
    setPredicting(true);
    try {
      const result = await predictStationDemand({
        stationId: 'active-network',
        stationType: 'BOTH',
        currentCapacity: 12,
        historicalBookings: (processedBookings || []).slice(0, 5).map(b => ({
          dateTime: b.dateTime,
          type: b.type,
          status: b.status
        })),
        localEvents: ['Regional Tech Expo'],
        weatherForecast: 'Sunny and warm, high 24°C',
        predictionPeriodStart: new Date().toISOString(),
        predictionPeriodEnd: new Date(Date.now() + 86400000).toISOString(),
      });
      setAiResult(result);
      toast({ title: "Grid Intelligence Sync", description: "AI strategy has been successfully calculated." });
    } catch (error) {
      toast({ title: "Error", description: "Failed to generate prediction.", variant: "destructive" });
    } finally {
      setPredicting(false);
    }
  };

  if (!mounted) return <div className="min-h-screen bg-slate-50/50 flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-emerald-500" /></div>;

  return (
    <div className="space-y-8 animate-in fade-in duration-700 max-w-7xl mx-auto">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">Grid Management Console</span>
          </div>
          <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">Host Terminal</h1>
          <p className="text-slate-500 mt-1 font-medium">Monitoring and optimizing your station infrastructure.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" className="h-11 rounded-xl border-slate-200 bg-white font-bold text-slate-600 hover:bg-slate-50 transition-all">
            <Download className="mr-2 h-4 w-4" /> Export Audit
          </Button>
          <Button 
            onClick={handleAiPrediction} 
            disabled={predicting} 
            className="h-11 rounded-xl px-6 font-black uppercase tracking-widest text-[10px] bg-[#0F172A] hover:bg-slate-800 text-white shadow-xl shadow-slate-900/10 transition-all active:scale-95"
          >
            {predicting ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : <BrainCircuit className="mr-2 h-3.5 w-3.5" />}
            Analyze Strategy
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-none shadow-sm hover:shadow-md transition-all duration-300 rounded-3xl bg-white overflow-hidden group">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className={cn("p-3 rounded-2xl transition-transform group-hover:scale-110 duration-500", stat.bg)}>
                  <stat.icon className={cn("h-5 w-5", stat.color)} />
                </div>
                <div className="flex items-center gap-1 text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                  <ArrowUpRight className="h-3 w-3" /> {stat.trend}
                </div>
              </div>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{stat.title}</p>
              <h3 className="text-3xl font-bold font-headline text-slate-900 tracking-tight">{stat.value}</h3>
              <p className="text-[10px] font-bold text-slate-400 mt-1">{stat.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Utilization Chart */}
        <Card className="lg:col-span-2 border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
          <CardHeader className="p-10 pb-4 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold font-headline text-slate-900">Resource Velocity</CardTitle>
              <CardDescription className="text-slate-500 mt-1 font-medium">Daily booking frequency distribution</CardDescription>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-xl border border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              <Calendar className="h-3 w-3" /> Past 7 Days
            </div>
          </CardHeader>
          <CardContent className="p-10 pt-6">
            <div className="h-[350px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8', fontWeight: 600}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8', fontWeight: 600}} />
                  <ChartTooltip 
                    contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 50px rgba(0,0,0,0.1)', padding: '15px' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="bookings" 
                    stroke="#10b981" 
                    strokeWidth={4} 
                    dot={{r: 6, strokeWidth: 4, fill: '#fff', stroke: '#10b981'}} 
                    activeDot={{r: 8, strokeWidth: 0}}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* AI Insights Panel */}
        <Card className="border-none shadow-sm rounded-[2.5rem] bg-[#0F172A] text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
          <CardHeader className="p-10 relative">
            <div className="flex items-center gap-3 mb-2">
               <div className="p-2 bg-white/5 rounded-xl border border-white/5">
                 <BrainCircuit className="h-6 w-6 text-emerald-400" />
               </div>
               <CardTitle className="text-2xl font-bold font-headline">Smart Grid</CardTitle>
            </div>
            <CardDescription className="text-slate-400 font-medium">Predictive demand and adjustments</CardDescription>
          </CardHeader>
          <CardContent className="p-10 pt-0 space-y-6 relative">
            {aiResult ? (
              <div className="space-y-6 animate-in slide-in-from-right-5 duration-500">
                {aiResult.predictions.slice(0, 2).map((p: any, i: number) => (
                  <div key={i} className="bg-white/5 border border-white/5 p-6 rounded-3xl space-y-4 hover:bg-white/[0.07] transition-all">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">{new Date(p.dateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      <Badge className="bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] px-3 font-black uppercase tracking-widest">{p.demandLevel}</Badge>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-300 font-medium">{p.reasoning}</p>
                    <div className="pt-4 flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400 border-t border-white/5">
                      <TrendingUp className="h-4 w-4" />
                      {p.suggestedAction}
                    </div>
                  </div>
                ))}
                <Button variant="secondary" className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs bg-white text-slate-900 hover:bg-slate-100 shadow-xl transition-all">Full Strategy Report</Button>
              </div>
            ) : (
              <div className="text-center py-16 space-y-8">
                <div className="bg-white/5 h-24 w-24 rounded-[2.5rem] flex items-center justify-center mx-auto border border-white/5 shadow-2xl">
                  <AlertCircle className="h-10 w-10 text-slate-700" />
                </div>
                <div className="space-y-2">
                  <p className="text-white font-bold text-lg">System Idle</p>
                  <p className="text-slate-500 text-sm font-medium px-4">Initialize the AI engine to synchronize with live grid demand patterns.</p>
                </div>
                <Button 
                  variant="outline" 
                  className="bg-transparent border-white/20 text-white hover:bg-white/5 rounded-2xl h-14 px-10 font-black uppercase tracking-widest text-[10px] transition-all"
                  onClick={handleAiPrediction}
                  disabled={predicting}
                >
                  {predicting ? <Loader2 className="animate-spin mr-2" /> : "Bootstrap Intelligence"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Bottom Row Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
          <CardHeader className="p-10 border-b border-slate-50">
            <div className="flex items-center justify-between">
              <CardTitle className="font-headline text-2xl font-bold">Recent Reservations</CardTitle>
              <Button variant="ghost" asChild className="text-[10px] font-black uppercase tracking-widest text-emerald-600">
                <Link href="/owner/bookings">View Ledger</Link>
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-50">
              {isBookingsLoading ? (
                <div className="flex justify-center p-20"><Loader2 className="animate-spin text-emerald-500" /></div>
              ) : (processedBookings || []).length === 0 ? (
                <div className="p-20 text-center text-slate-400">
                  <Ticket className="h-10 w-10 mx-auto mb-4 opacity-10" />
                  <p className="font-bold uppercase tracking-widest text-xs">No active registry entries</p>
                </div>
              ) : (processedBookings || []).slice(0, 4).map((booking) => (
                <div key={booking.id} className="flex items-center justify-between p-8 hover:bg-slate-50/50 transition-all group">
                  <div className="flex items-center gap-5">
                    <div className="h-12 w-12 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center font-black text-emerald-600 shadow-sm transition-transform group-hover:scale-110">
                      {booking.userId.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-black text-slate-900 text-sm tracking-widest">#{booking.uniqueBookingId}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter mt-0.5">{new Date(booking.dateTime).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Badge variant="outline" className="rounded-lg border-slate-100 text-slate-400 font-black text-[9px] uppercase px-3">{booking.type}</Badge>
                    <div className="flex items-center gap-1.5">
                      <div className={cn("h-1.5 w-1.5 rounded-full", booking.status === 'Completed' ? 'bg-slate-400' : 'bg-emerald-500')} />
                      <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{booking.status}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm rounded-[2.5rem] bg-white flex flex-col justify-center items-center text-center p-10 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500" />
           <div className="bg-slate-50 h-24 w-24 rounded-[2.5rem] flex items-center justify-center mb-8 border border-slate-100 shadow-inner">
             <Activity className="h-10 w-10 text-slate-200" />
           </div>
           <h3 className="text-2xl font-bold font-headline text-slate-900 mb-2">Network Diagnostics</h3>
           <p className="text-slate-500 font-medium max-w-xs mb-8 leading-relaxed">System latency, hardware temperature, and load balancing are all within normal operating parameters.</p>
           <div className="flex items-center gap-2 px-6 py-2 bg-emerald-50 rounded-full border border-emerald-100">
             <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
             <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">All Systems Nominal</span>
           </div>
        </Card>
      </div>
    </div>
  )
}
