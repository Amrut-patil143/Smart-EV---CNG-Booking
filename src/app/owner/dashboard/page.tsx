
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Ticket, 
  Activity, 
  DollarSign, 
  Zap, 
  Clock, 
  BrainCircuit, 
  TrendingUp,
  AlertCircle
} from 'lucide-react'
import { MOCK_BOOKINGS, MOCK_SESSIONS } from '@/app/lib/mock-data'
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
  const [predicting, setPredicting] = useState(false);
  const [aiResult, setAiResult] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const stats = [
    { title: "Total Bookings", value: "48", icon: Ticket, sub: "Today", trend: "+12%" },
    { title: "Active Sessions", value: "3", icon: Activity, sub: "Running now", trend: "+1" },
    { title: "Available Units", value: "12 / 24", icon: Zap, sub: "50% occupied", trend: "0%" },
    { title: "Today's Earnings", value: "₹420.50", icon: DollarSign, sub: "Real-time", trend: "+8.5%" },
  ];

  const handleAiPrediction = async () => {
    setPredicting(true);
    try {
      const result = await predictStationDemand({
        stationId: 'st-1',
        stationType: 'BOTH',
        currentCapacity: 12,
        historicalBookings: [
          { dateTime: '2024-01-01T10:00:00Z', type: 'EV', status: 'Completed' },
          { dateTime: '2024-01-01T11:00:00Z', type: 'EV', status: 'Completed' },
          { dateTime: '2024-01-01T14:00:00Z', type: 'CNG', status: 'Completed' },
        ],
        localEvents: ['Regional Tech Expo at Grand Hall'],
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

  if (!mounted) return <div className="p-8 bg-slate-50 min-h-screen animate-pulse" />;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold font-headline text-primary">Overview</h1>
          <p className="text-muted-foreground">Welcome back, EcoCharge Admin</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" suppressHydrationWarning>Download Report</Button>
          <Button onClick={handleAiPrediction} disabled={predicting} suppressHydrationWarning>
            {predicting ? (
              <Activity className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <BrainCircuit className="mr-2 h-4 w-4" />
            )}
            Run AI Analysis
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.title} className="border-none shadow-sm hover:shadow-md transition-all">
            <CardContent className="p-6">
              <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-primary/5 rounded-lg">
                  <stat.icon className="h-5 w-5 text-primary" />
                </div>
                <Badge variant="secondary" className="bg-secondary/10 text-secondary border-none">
                  {stat.trend}
                </Badge>
              </div>
              <div>
                <p className="text-sm text-muted-foreground font-medium uppercase tracking-wider">{stat.title}</p>
                <h3 className="text-3xl font-bold font-headline mt-1">{stat.value}</h3>
                <p className="text-xs text-muted-foreground mt-1">{stat.sub}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 border-none shadow-sm">
          <CardHeader>
            <CardTitle className="font-headline flex items-center justify-between">
              Booking Trends
              <div className="flex items-center gap-2 text-xs font-normal">
                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-primary" /> Bookings</div>
              </div>
            </CardTitle>
            <CardDescription>7-day activity overview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#888'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#888'}} />
                  <ChartTooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="bookings" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3} 
                    dot={{r: 4, strokeWidth: 2, fill: '#fff'}} 
                    activeDot={{r: 6}}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-primary text-primary-foreground">
          <CardHeader>
            <CardTitle className="font-headline flex items-center gap-2">
              <BrainCircuit className="h-5 w-5" />
              Smart Insights
            </CardTitle>
            <CardDescription className="text-primary-foreground/70">AI powered utilization strategy</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {aiResult ? (
              <div className="space-y-4">
                {aiResult.predictions.slice(0, 2).map((p: any, i: number) => (
                  <div key={i} className="bg-white/10 p-4 rounded-xl space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold">{new Date(p.dateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      <Badge className="bg-secondary text-secondary-foreground text-[10px]">{p.demandLevel} Demand</Badge>
                    </div>
                    <p className="text-xs leading-relaxed opacity-90">{p.reasoning}</p>
                    <div className="pt-2 flex items-center gap-2 text-[10px] font-bold text-secondary">
                      <TrendingUp className="h-3 w-3" />
                      {p.suggestedAction}
                    </div>
                  </div>
                ))}
                <Button variant="secondary" className="w-full bg-white text-primary hover:bg-white/90" suppressHydrationWarning>View Full Analysis</Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <AlertCircle className="h-10 w-10 mx-auto opacity-20 mb-3" />
                <p className="text-sm opacity-70 mb-4">No analysis performed recently.</p>
                <Button 
                  variant="outline" 
                  className="bg-transparent border-white/30 text-white hover:bg-white/10"
                  onClick={handleAiPrediction}
                  disabled={predicting}
                  suppressHydrationWarning
                >
                  Start Optimization
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="font-headline">Recent Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {MOCK_BOOKINGS.slice(0, 4).map((booking) => (
                <div key={booking.id} className="flex items-center justify-between p-3 rounded-xl border border-muted hover:bg-muted/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                      {booking.userId.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="font-bold text-sm">Booking #{booking.id}</p>
                      <p className="text-xs text-muted-foreground">{new Date(booking.dateTime).toLocaleString()}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className="mb-1">{booking.type}</Badge>
                    <p className="text-xs font-medium text-primary">Confirmed</p>
                  </div>
                </div>
              ))}
              <Button variant="link" className="w-full text-xs" asChild suppressHydrationWarning>
                <Link href="/owner/bookings">View all bookings</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="font-headline">Active Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {MOCK_SESSIONS.map((sess) => (
                <div key={sess.id} className="p-4 rounded-xl bg-accent/30 space-y-3">
                  <div className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4 text-secondary animate-pulse" />
                      <span className="font-bold text-sm">{sess.point}</span>
                    </div>
                    <Badge className="bg-emerald-500">Live</Badge>
                  </div>
                  <div className="flex justify-between items-end">
                    <div>
                      <p className="text-xs text-muted-foreground">User: {sess.userName}</p>
                      <p className="text-xl font-mono font-bold mt-1">20:45 <span className="text-sm font-normal text-muted-foreground">mins</span></p>
                    </div>
                    <Button size="sm" variant="destructive" suppressHydrationWarning>End Session</Button>
                  </div>
                </div>
              ))}
              <Button variant="outline" className="w-full text-xs" asChild suppressHydrationWarning>
                <Link href="/owner/sessions">Manage all sessions</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
