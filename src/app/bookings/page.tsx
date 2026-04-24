
"use client"

import { Navbar } from '@/components/layout/Navbar'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { MOCK_BOOKINGS, MOCK_STATIONS } from '@/app/lib/mock-data'
import { Calendar, Clock, MapPin, QrCode, Ticket, ExternalLink, ChevronRight } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useState, useEffect } from 'react'

export default function BookingsPage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('active');

  useEffect(() => {
    setMounted(true);
  }, []);

  const getStatusConfig = (status: string) => {
    switch(status) {
      case 'Upcoming': return { color: 'bg-blue-500 text-white', label: 'Confirmed' };
      case 'Checked-in': return { color: 'bg-secondary text-white', label: 'Active' };
      case 'Completed': return { color: 'bg-slate-500 text-white', label: 'Finished' };
      case 'Cancelled': return { color: 'bg-destructive text-white', label: 'Cancelled' };
      default: return { color: 'bg-muted text-muted-foreground', label: status };
    }
  };

  const filteredBookings = MOCK_BOOKINGS.filter(b => {
    if (activeTab === 'active') return ['Upcoming', 'Checked-in', 'In Progress'].includes(b.status);
    return ['Completed', 'No-show', 'Cancelled'].includes(b.status);
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 container px-4 py-12 mx-auto max-w-5xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">My Reservations</h1>
            <p className="text-slate-500 mt-2 text-lg">Manage and track your energy booking history</p>
          </div>
          <Button variant="outline" className="rounded-xl font-bold border-slate-200">
            Download Invoice Report
          </Button>
        </div>

        <Tabs defaultValue="active" onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="bg-slate-100 p-1.5 rounded-xl inline-flex w-auto border">
            <TabsTrigger value="active" className="px-8 py-2 rounded-lg font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm">
              Active <Badge variant="secondary" className="ml-2 scale-75">1</Badge>
            </TabsTrigger>
            <TabsTrigger value="past" className="px-8 py-2 rounded-lg font-bold data-[state=active]:bg-white data-[state=active]:shadow-sm">
              History
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-6">
            {filteredBookings.length === 0 ? (
              <div className="text-center py-32 bg-white rounded-3xl border border-dashed border-slate-200 shadow-sm">
                <div className="bg-slate-50 h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Ticket className="h-10 w-10 text-slate-300" />
                </div>
                <h3 className="text-xl font-bold text-slate-900">No active bookings</h3>
                <p className="text-slate-500 mt-1 mb-8">Ready to power up? Find a station nearby.</p>
                <Button asChild size="lg" className="rounded-xl font-bold">
                  <a href="/">Explore Stations</a>
                </Button>
              </div>
            ) : (
              filteredBookings.map((booking) => {
                const station = MOCK_STATIONS.find(s => s.id === booking.stationId);
                const bookingDate = new Date(booking.dateTime);
                const status = getStatusConfig(booking.status);
                
                return (
                  <Card key={booking.id} className="overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-all rounded-2xl bg-white group">
                    <CardContent className="p-0">
                      <div className="md:flex items-stretch">
                        <div className="md:w-64 bg-slate-100 relative h-48 md:h-auto overflow-hidden">
                          <img 
                            src={`https://picsum.photos/seed/${booking.stationId}/800/600`} 
                            alt={station?.name}
                            data-ai-hint="ev charging"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute top-4 left-4">
                            <Badge className={`${status.color} border-none font-bold px-3 py-1 shadow-sm`}>
                              {status.label}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="flex-1 p-8">
                          <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-8">
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <Badge variant="outline" className="rounded-full text-[10px] font-black uppercase tracking-widest border-slate-200 text-slate-400">
                                  {booking.type} Unit
                                </Badge>
                                <span className="text-[10px] font-bold text-slate-300">ID: {booking.id}</span>
                              </div>
                              <h3 className="text-2xl font-bold font-headline text-slate-900">{station?.name}</h3>
                              <div className="flex items-center text-sm text-slate-500 gap-1.5 mt-1">
                                <MapPin className="h-4 w-4 text-primary" />
                                <span>{station?.location}</span>
                              </div>
                            </div>
                            
                            <div className="text-right flex flex-col items-end">
                              <p className="text-2xl font-black text-slate-900 font-headline">₹{station?.price ? (station.price * 12).toFixed(2) : '0.00'}</p>
                              <p className="text-xs font-bold text-slate-400 uppercase tracking-tighter">Estimated Total</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-8">
                            <div className="flex items-center gap-4">
                              <div className="h-12 w-12 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100">
                                <Calendar className="h-6 w-6 text-primary" />
                              </div>
                              <div>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Appointment Date</p>
                                <p className="font-bold text-slate-900">{mounted ? bookingDate.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' }) : 'Loading...'}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-4">
                              <div className="h-12 w-12 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100">
                                <Clock className="h-6 w-6 text-primary" />
                              </div>
                              <div>
                                <p className="text-xs font-black text-slate-400 uppercase tracking-widest">Time Slot</p>
                                <p className="font-bold text-slate-900">{mounted ? bookingDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true }) : 'Loading...'}</p>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-4 pt-8 border-t border-slate-100">
                            <div className="flex gap-2">
                              {booking.status === 'Upcoming' && (
                                <Dialog>
                                  <DialogTrigger asChild>
                                    <Button className="rounded-xl h-11 px-6 font-bold shadow-lg shadow-primary/10">
                                      <QrCode className="mr-2 h-4 w-4" />
                                      View Digital Pass
                                    </Button>
                                  </DialogTrigger>
                                  <DialogContent className="sm:max-w-md rounded-3xl p-0 overflow-hidden border-none">
                                    <div className="bg-primary p-8 text-center text-white">
                                      <DialogHeader>
                                        <DialogTitle className="text-2xl font-bold font-headline text-white text-center">Reservation Pass</DialogTitle>
                                      </DialogHeader>
                                      <p className="opacity-80 text-sm mt-1">Scan at the station entry point</p>
                                    </div>
                                    <div className="p-10 flex flex-col items-center bg-white">
                                      <div className="bg-slate-50 p-6 rounded-3xl border-2 border-dashed border-slate-200 mb-8">
                                        <div className="bg-white p-4 rounded-2xl shadow-inner">
                                           <QrCode className="h-40 w-40 text-slate-900" />
                                        </div>
                                      </div>
                                      <div className="text-center space-y-2">
                                        <p className="font-black text-xl text-slate-900">{station?.name}</p>
                                        <p className="text-slate-500 font-medium">
                                          {mounted ? `${bookingDate.toLocaleDateString()} at ${bookingDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : '...'}
                                        </p>
                                        <div className="pt-4">
                                          <Badge variant="outline" className="font-mono text-xs font-bold py-1 px-3 border-slate-200">
                                            {booking.qrCode}
                                          </Badge>
                                        </div>
                                      </div>
                                    </div>
                                    <div className="bg-slate-50 p-6 flex justify-center">
                                      <Button variant="ghost" className="font-bold text-slate-500">Add to Wallet</Button>
                                    </div>
                                  </DialogContent>
                                </Dialog>
                              )}
                              <Button variant="outline" className="rounded-xl h-11 px-6 font-bold border-slate-200">
                                Details
                              </Button>
                            </div>
                            <div className="flex gap-2">
                               <Button variant="ghost" className="text-slate-400 hover:text-slate-600 font-bold h-11 px-4">
                                 Need Help?
                               </Button>
                               {booking.status === 'Upcoming' && (
                                 <Button variant="ghost" className="text-destructive hover:bg-destructive/5 font-bold h-11 px-4">
                                   Cancel Booking
                                 </Button>
                               )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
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
