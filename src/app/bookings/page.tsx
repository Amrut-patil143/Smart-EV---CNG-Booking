"use client"

import { Navbar } from '@/components/layout/Navbar'
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MOCK_BOOKINGS, MOCK_STATIONS } from '@/app/lib/mock-data'
import { Calendar, Clock, MapPin, QrCode, Ticket, CheckCircle2, XCircle } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useState, useEffect } from 'react'

export default function BookingsPage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('active');

  useEffect(() => {
    setMounted(true);
  }, []);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Upcoming': return 'bg-primary text-primary-foreground';
      case 'Checked-in': return 'bg-secondary text-secondary-foreground';
      case 'Completed': return 'bg-emerald-500 text-white';
      case 'Cancelled': return 'bg-destructive text-destructive-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const filteredBookings = MOCK_BOOKINGS.filter(b => {
    if (activeTab === 'active') return ['Upcoming', 'Checked-in', 'In Progress'].includes(b.status);
    return ['Completed', 'No-show', 'Cancelled'].includes(b.status);
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container px-4 py-8 mx-auto max-w-4xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold font-headline text-primary">My Bookings</h1>
            <p className="text-muted-foreground">Manage your refueling reservations</p>
          </div>
          <Button variant="outline" className="rounded-full">History</Button>
        </div>

        <Tabs defaultValue="active" onValueChange={setActiveTab}>
          <TabsList className="grid w-full max-w-md grid-cols-2 mb-8">
            <TabsTrigger value="active">Active Bookings</TabsTrigger>
            <TabsTrigger value="past">Past History</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-4">
            {filteredBookings.length === 0 ? (
              <div className="text-center py-20 bg-muted/30 rounded-2xl border-2 border-dashed">
                <Ticket className="mx-auto h-12 w-12 text-muted-foreground/30 mb-4" />
                <p className="text-muted-foreground">No bookings found in this category.</p>
              </div>
            ) : (
              filteredBookings.map((booking) => {
                const station = MOCK_STATIONS.find(s => s.id === booking.stationId);
                const bookingDate = new Date(booking.dateTime);
                
                return (
                  <Card key={booking.id} className="overflow-hidden border-none shadow-md">
                    <div className="md:flex">
                      <div className="md:w-1/3 bg-muted relative h-48 md:h-auto overflow-hidden">
                         <img 
                          src={`https://picsum.photos/seed/${booking.stationId}/800/600`} 
                          alt={station?.name}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3">
                          <Badge className={getStatusColor(booking.status)}>{booking.status}</Badge>
                        </div>
                      </div>
                      <CardContent className="md:w-2/3 p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="text-xl font-bold font-headline mb-1">{station?.name}</h3>
                            <div className="flex items-center text-sm text-muted-foreground gap-1">
                              <MapPin className="h-3 w-3" />
                              <span>{station?.location}</span>
                            </div>
                          </div>
                          <Badge variant="outline">{booking.type}</Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-6">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-primary" />
                            <div className="text-sm">
                              <p className="font-medium">{mounted ? bookingDate.toLocaleDateString() : 'Loading date...'}</p>
                              <p className="text-xs text-muted-foreground">Date</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4 text-primary" />
                            <div className="text-sm">
                              <p className="font-medium">{mounted ? bookingDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Loading time...'}</p>
                              <p className="text-xs text-muted-foreground">Time Slot</p>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-4 border-t">
                          {booking.status === 'Upcoming' && (
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button className="flex-1">
                                  <QrCode className="mr-2 h-4 w-4" />
                                  Show QR Code
                                </Button>
                              </DialogTrigger>
                              <DialogContent className="sm:max-w-md">
                                <DialogHeader>
                                  <DialogTitle className="text-center font-headline">Your Booking Pass</DialogTitle>
                                </DialogHeader>
                                <div className="flex flex-col items-center py-6">
                                  <div className="bg-white p-6 rounded-2xl shadow-inner mb-4 border-4 border-primary/10">
                                    <div className="w-48 h-48 bg-slate-100 flex items-center justify-center border-2 border-dashed border-slate-300">
                                      <div className="text-center px-4">
                                        <QrCode className="h-24 w-24 mx-auto text-primary mb-2" />
                                        <p className="text-[10px] font-mono font-bold break-all">{booking.qrCode}</p>
                                      </div>
                                    </div>
                                  </div>
                                  <div className="text-center">
                                    <p className="font-bold text-lg">{station?.name}</p>
                                    <p className="text-sm text-muted-foreground">
                                      {mounted ? `${bookingDate.toLocaleDateString()} at ${bookingDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Loading details...'}
                                    </p>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                          )}
                          <Button variant="outline" className={booking.status === 'Upcoming' ? 'flex-1' : 'w-full'}>Details</Button>
                          {booking.status === 'Upcoming' && <Button variant="ghost" className="text-destructive hover:bg-destructive/10">Cancel</Button>}
                        </div>
                      </CardContent>
                    </div>
                  </Card>
                )
              })
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
