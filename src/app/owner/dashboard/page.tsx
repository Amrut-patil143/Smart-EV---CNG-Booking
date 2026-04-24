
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
  Loader2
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
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { predictStationDemand } from '@/ai/flows/station-demand-prediction-flow'
import { useToast } from '@/hooks/use-toast'
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase'
import { collection, query, where } from 'firebase/firestore'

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

  const bookingsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    // Filtering by ownerId to respect security rules and efficiency
    return query(collection(db, 'bookings'), where('ownerId', '==', user.uid));
  }, [db, user]);

  const { data: bookings, isLoading: isBookingsLoading } = useCollection(bookingsQuery);

  const stats = [
    { title: "Total Bookings", value: bookings?.length?.toString() || "0", icon: Ticket, sub: "My Network", trend: "+12%" },
    { title: "Active Units", value: "3", icon: Activity, sub: "Running now", trend: "+1" },
    { title: "Network Status", value: "Online", icon: Zap, sub: "Optimal", trend: "0%" },
    { title: "Est. Revenue", value: `₹${((bookings?.length || 0) * 12 * 45).toFixed(0)}`, icon: DollarSign, sub: "My Stations", trend: "+8.5%" },
  ];

  const handleAiPrediction = async () => {
    setPredicting(true);
    try {
      const result = await predictStationDemand({
        stationId: 'active-network',
        stationType: 'BOTH',
        currentCapacity: 12,
        historicalBookings: (bookings || []).slice(0, 5).map(b => ({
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
      toast({ title: "Prediction Ready", description: "AI analysis completed successfully." });
    } catch (error) {
      toast({ title: "Error", description: "Failed to generate prediction.", variant: "destructive" });
    } finally {
      setPredicting(false);
    }
  };

  if (!mounted) return <div className="p-8 bg-slate-50 min-h-screen animate-pulse rounded-[3rem]" />;

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <Badge className="mb-4 bg-emerald-500/10 text-emerald-600 border-none px-4 py-1.5 font-black uppercase tracking-widest text-[10px]">
            Network Terminal: Active
          </Badge>
          <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">Host Terminal</h1>
          <p className="text-slate-500 mt-2 text-lg">Manage and optimize your station infrastructure.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-2xl h-12 px-6 font-bold border-slate-200 bg-white">
            Download Report
          </Button>
          <Button 
            onClick={handleAiPrediction} 
            disabled={predicting} 
            className="rounded-2xl h-12 px-6 font-bold bg-[#0F172A] hover:bg-slate-800 text-white shadow-xl shadow-slate-900/10"
          >
            {predicting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <BrainCircuit className="mr-2 h-4 w-4" />
            )}
            Run AI Strategy
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-none shadow-sm hover:shadow-2xl transition-all duration-500 rounded-[2.5rem] bg-white group">
            <CardContent className="p-8">
              <div className="flex justify-between items-start mb-6">
                <div className="p-4 rounded-3xl bg-slate-50 transition-transform group-hover:scale-110 duration-500">
                  <stat.icon className="h-7 w-7 text-emerald-600" />
                </div>
                <Badge variant="secondary" className="bg-emerald-50 text-emerald-600 border-none font-black text-[10px] px-3">
                  {stat.trend}
                </Badge>
              </div>
              <div>
                <p className="text-xs font-black text-slate-400 uppercase tracking-widest mb-1">{stat.title}</p>
                <h3 className="text-4xl font-bold font-headline text-slate-900 tracking-tighter">{stat.value}</h3>
                <p className="text-[10px] font-black text-slate-400 uppercase mt-2 tracking-tighter">{stat.sub}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="lg:col-span-2 border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
          <CardHeader className="p-10 pb-0">
            <CardTitle className="text-2xl font-bold font-headline text-slate-900">Platform Utilization</CardTitle>
            <CardDescription className="text-slate-500 mt-1">Booking velocity overview</CardDescription>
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

        <Card className="border-none shadow-sm rounded-[2.5rem] bg-[#0F172A] text-white overflow-hidden relative">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
          <CardHeader className="p-10 relative">
            <CardTitle className="text-2xl font-bold font-headline flex items-center gap-3">
              <BrainCircuit className="h-7 w-7 text-emerald-400" />
              Smart Insights
            </CardTitle>
            <CardDescription className="text-slate-400">AI strategy & demand prediction</CardDescription>
          </CardHeader>
          <CardContent className="p-10 pt-0 space-y-6 relative">
            {aiResult ? (
              <div className="space-y-6">
                {aiResult.predictions.slice(0, 2).map((p: any, i: number) => (
                  <div key={i} className="bg-white/5 border border-white/5 p-6 rounded-[2rem] space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400">{new Date(p.dateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      <Badge className="bg-emerald-500 text-white text-[9px] border-none px-3 font-black uppercase tracking-widest">{p.demandLevel}</Badge>
                    </div>
                    <p className="text-sm leading-relaxed text-slate-300 font-medium">{p.reasoning}</p>
                    <div className="pt-4 flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.2em] text-emerald-400 border-t border-white/5">
                      <TrendingUp className="h-4 w-4" />
                      {p.suggestedAction}
                    </div>
                  </div>
                ))}
                <Button variant="secondary" className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs bg-white text-slate-900 hover:bg-slate-100">Full Strategy Report</Button>
              </div>
            ) : (
              <div className="text-center py-12 space-y-6">
                <div className="bg-white/5 h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-4 border border-white/5">
                  <AlertCircle className="h-10 w-10 text-slate-600" />
                </div>
                <p className="text-slate-400 font-medium text-lg">No strategy run recently.</p>
                <Button 
                  variant="outline" 
                  className="bg-transparent border-white/20 text-white hover:bg-white/5 rounded-2xl h-14 px-10 font-black uppercase tracking-widest text-[10px]"
                  onClick={handleAiPrediction}
                  disabled={predicting}
                >
                  {predicting ? <Loader2 className="animate-spin" /> : "Initiate Strategy AI"}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-none shadow-sm rounded-[2.5rem] bg-white">
          <CardHeader className="p-10">
            <CardTitle className="font-headline text-2xl">Recent Reservations</CardTitle>
          </CardHeader>
          <CardContent className="px-10 pb-10">
            <div className="space-y-4">
              {isBookingsLoading ? (
                <div className="flex justify-center p-10"><Loader2 className="animate-spin text-emerald-500" /></div>
              ) : (bookings || []).length === 0 ? (
                <p className="text-center text-slate-400 py-10 font-bold uppercase tracking-widest text-xs">No activity yet</p>
              ) : (bookings || []).slice(0, 4).map((booking) => (
                <div key={booking.id} className="flex items-center justify-between p-5 rounded-3xl bg-slate-50/50 border border-slate-50 hover:bg-slate-50 transition-all">
                  <div className="flex items-center gap-4">
                    <div className="h-12 w-12 rounded-2xl bg-white flex items-center justify-center font-black text-emerald-600 shadow-sm border border-slate-100">
                      {booking.userId.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-black text-slate-900 text-sm">#{booking.uniqueBookingId}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">{new Date(booking.dateTime).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className="mb-2 rounded-lg border-slate-200 text-slate-500 font-black text-[9px] px-3">{booking.type}</Badge>
                    <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">{booking.status}</p>
                  </div>
                </div>
              ))}
              <Button variant="link" className="w-full text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-emerald-600 transition-colors pt-6" asChild>
                <Link href="/owner/bookings">View My Ledger</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm rounded-[2.5rem] bg-white">
          <CardHeader className="p-10">
            <CardTitle className="font-headline text-2xl">Network Alert Centers</CardTitle>
          </CardHeader>
          <CardContent className="px-10 pb-10">
             <div className="p-10 bg-slate-50 rounded-[2rem] text-center border-2 border-dashed border-slate-100">
               <Activity className="h-12 w-12 text-slate-200 mx-auto mb-6" />
               <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">All network systems nominal</p>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
