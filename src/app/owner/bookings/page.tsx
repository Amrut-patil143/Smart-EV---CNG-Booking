"use client"

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { Search, Filter, MoreVertical, Calendar } from 'lucide-react'
import { MOCK_BOOKINGS } from '@/app/lib/mock-data'
import { useState, useEffect } from 'react'

export default function OwnerBookingsPage() {
  const [mounted, setMounted] = useState(false);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    setMounted(true);
  }, []);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Upcoming': return 'bg-blue-500/10 text-blue-500 hover:bg-blue-500/20';
      case 'Checked-in': return 'bg-secondary/10 text-secondary hover:bg-secondary/20';
      case 'Completed': return 'bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20';
      case 'Cancelled': return 'bg-destructive/10 text-destructive hover:bg-destructive/20';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline text-primary">Bookings</h1>
          <p className="text-muted-foreground">Monitor all customer reservations</p>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search bookings..." className="pl-9 w-[250px]" />
          </div>
          <Button variant="outline"><Filter className="mr-2 h-4 w-4" /> Filter</Button>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2">
        {['All', 'Upcoming', 'Checked-in', 'Completed', 'Cancelled'].map((status) => (
          <Button 
            key={status} 
            variant={filter === status ? 'default' : 'ghost'} 
            size="sm"
            onClick={() => setFilter(status)}
            className="rounded-full"
          >
            {status}
          </Button>
        ))}
      </div>

      <Card className="border-none shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-[100px]">ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Station</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_BOOKINGS.map((booking) => (
                <TableRow key={booking.id}>
                  <TableCell className="font-mono text-xs font-bold text-primary">{booking.id}</TableCell>
                  <TableCell>
                    <div className="font-medium">User #{booking.userId.split('-')[1]}</div>
                  </TableCell>
                  <TableCell>EcoCharge Central</TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="text-sm">{mounted ? new Date(booking.dateTime).toLocaleDateString() : '...'}</span>
                      <span className="text-xs text-muted-foreground">{mounted ? new Date(booking.dateTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '...'}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{booking.type}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={getStatusColor(booking.status)} variant="outline">
                      {booking.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="icon"><MoreVertical className="h-4 w-4" /></Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
