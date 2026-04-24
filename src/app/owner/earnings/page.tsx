
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  DollarSign, 
  TrendingUp, 
  Calendar, 
  ArrowDownRight, 
  ArrowUpRight,
  Download,
  CreditCard
} from 'lucide-react'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts'

const earningsData = [
  { month: 'Jan', amount: 2400 },
  { month: 'Feb', amount: 1398 },
  { month: 'Mar', amount: 9800 },
  { month: 'Apr', amount: 3908 },
  { month: 'May', amount: 4800 },
  { month: 'Jun', amount: 3800 },
  { month: 'Jul', amount: 4300 },
];

export default function EarningsPage() {
  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold font-headline text-primary">Earnings</h1>
          <p className="text-muted-foreground">Revenue and transaction history</p>
        </div>
        <Button variant="outline">
          <Download className="mr-2 h-4 w-4" />
          Export Data
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-none shadow-sm bg-primary text-primary-foreground">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-white/10 rounded-lg">
                <DollarSign className="h-5 w-5" />
              </div>
              <Badge className="bg-white text-primary">This Month</Badge>
            </div>
            <p className="text-sm opacity-70 uppercase font-bold">Net Revenue</p>
            <h3 className="text-4xl font-bold font-headline mt-1">₹12,840.50</h3>
            <div className="flex items-center gap-1 mt-4 text-secondary font-bold text-sm">
              <TrendingUp className="h-4 w-4" />
              +15.2% from last month
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-accent/50 rounded-lg">
                <CreditCard className="h-5 w-5 text-primary" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground uppercase font-bold">Total Transactions</p>
            <h3 className="text-3xl font-bold font-headline mt-1">1,240</h3>
            <p className="text-xs text-muted-foreground mt-1">Across all 3 stations</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardContent className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="p-2 bg-accent/50 rounded-lg">
                <Calendar className="h-5 w-5 text-primary" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground uppercase font-bold">Poutouts</p>
            <h3 className="text-3xl font-bold font-headline mt-1">₹8,200.00</h3>
            <p className="text-xs text-muted-foreground mt-1">Next: June 15th</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="font-headline">Revenue Trends</CardTitle>
            <CardDescription>Monthly revenue overview</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={earningsData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip cursor={{fill: 'rgba(31,113,173,0.05)'}} />
                  <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="font-headline">Recent Transactions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/50 transition-colors border border-transparent hover:border-muted">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-emerald-500/10 flex items-center justify-center">
                      <ArrowUpRight className="h-5 w-5 text-emerald-500" />
                    </div>
                    <div>
                      <p className="font-bold text-sm">Station Hub Payment</p>
                      <p className="text-xs text-muted-foreground">Today, 02:45 PM</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-primary">+₹45.20</p>
                    <Badge variant="outline" className="text-[10px] py-0">Success</Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
