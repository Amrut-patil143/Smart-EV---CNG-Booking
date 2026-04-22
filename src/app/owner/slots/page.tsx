
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Clock, Plus, Calendar as CalendarIcon, Filter, MoreHorizontal } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function OwnerSlotsPage() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const mockSlots = [
    { id: '1', time: '09:00 AM - 10:00 AM', status: 'Available', capacity: '12/12', station: 'EcoCharge Central' },
    { id: '2', time: '10:00 AM - 11:00 AM', status: 'Partially Booked', capacity: '5/12', station: 'EcoCharge Central' },
    { id: '3', time: '11:00 AM - 12:00 PM', status: 'Full', capacity: '0/12', station: 'EcoCharge Central' },
    { id: '4', time: '01:00 PM - 02:00 PM', status: 'Available', capacity: '8/8', station: 'FastCNG Express' },
  ];

  if (!mounted) return null;

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold font-headline text-primary">Time Slots</h1>
          <p className="text-muted-foreground">Manage availability across your stations</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="rounded-xl">
            <Filter className="mr-2 h-4 w-4" /> Filter
          </Button>
          <Button size="sm" className="rounded-xl">
            <Plus className="mr-2 h-4 w-4" /> Add Slot
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {mockSlots.map((slot) => (
          <Card key={slot.id} className="border-none shadow-sm hover:shadow-md transition-all">
            <CardContent className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="h-12 w-12 rounded-2xl bg-primary/5 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{slot.time}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-sm text-muted-foreground">{slot.station}</span>
                    <span className="text-slate-300">•</span>
                    <span className="text-sm font-medium text-slate-500">{slot.capacity} Available</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <Badge 
                  variant={slot.status === 'Full' ? 'destructive' : slot.status === 'Available' ? 'secondary' : 'default'}
                  className="rounded-full px-3"
                >
                  {slot.status}
                </Badge>
                <Button variant="ghost" size="icon" className="rounded-full">
                  <MoreHorizontal className="h-5 w-5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
