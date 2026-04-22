
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Activity, User, Zap, Clock, MoreVertical, StopCircle } from 'lucide-react'
import { useState, useEffect } from 'react'
import { MOCK_SESSIONS } from '@/app/lib/mock-data'

export default function OwnerSessionsPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold font-headline text-primary">Active Sessions</h1>
          <p className="text-muted-foreground">Real-time monitoring of energy delivery</p>
        </div>
        <Button variant="outline" className="rounded-xl">History</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {MOCK_SESSIONS.map((session) => (
          <Card key={session.id} className="border-none shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-1 h-full bg-secondary group-hover:w-2 transition-all" />
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-secondary animate-pulse" />
                  <CardTitle className="text-lg font-headline">{session.point}</CardTitle>
                </div>
                <Badge className="bg-secondary text-white">Live</Badge>
              </div>
              <CardDescription>Session ID: {session.id}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-50 rounded-xl">
                  <p className="text-[10px] font-black uppercase text-slate-400">User</p>
                  <p className="font-bold flex items-center gap-2 mt-1">
                    <User className="h-3 w-3" /> {session.userName}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl">
                  <p className="text-[10px] font-black uppercase text-slate-400">Duration</p>
                  <p className="font-bold flex items-center gap-2 mt-1">
                    <Clock className="h-3 w-3" /> 24m 12s
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Zap className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-400">Current Power</p>
                    <p className="font-black text-primary">22.4 kW</p>
                  </div>
                </div>
                <Button variant="destructive" size="sm" className="rounded-full">
                  <StopCircle className="mr-2 h-4 w-4" /> End
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
