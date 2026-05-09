
"use client"

import { Navbar } from '@/components/layout/Navbar'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Calendar, Clock, MapPin, QrCode, Ticket, Loader2, RefreshCcw, User, ShieldCheck } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { useState, useEffect } from 'react'
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase'
import { collection, query, where, doc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { useDoc } from '@/firebase'
import { useToast } from '@/hooks/use-toast'
import Link from 'next/navigation'
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'

function BookingCard({ booking }: { booking: any }) {
  const db = useFirestore();
  const { toast } = useToast();
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const stationRef = useMemoFirebase(() => {
    if (!db) return null;
    return doc(db, 'stations', booking.stationId);
  }, [db, booking.stationId]);

  const { data: station, isLoading } = useDoc(stationRef);
  const bookingDate = new Date(booking.dateTime);
  const isExpired = booking.status === 'Upcoming' && bookingDate < now;
  const effectiveStatus = isExpired ? 'No-show' : booking.status;

  const getStatusConfig = (status: string) => {
    switch(status) {
      case 'Upcoming': return { color: 'bg-emerald-500 text-white', label: 'Confirmed' };
      case 'Checked-in': return { color: 'bg-blue-500 text-white', label: 'Active' };
      case 'Completed': return { color: 'bg-slate-500 text-white', label: 'Finished' };
      case 'Cancelled': return { color: 'bg-red-500 text-white', label: 'Cancelled' };
      case 'No-show': return { color: 'bg-orange-500 text-white', label: 'Expired' };
      default: return { color: 'bg-muted text-muted-foreground', label: status };
    }
  };

  const handleCancel = () => {
    if (!db) return;
    const docRef = doc(db, 'bookings', booking.id);
    const updateData = { status: 'Cancelled', updatedAt: serverTimestamp() };
    updateDoc(docRef, updateData).catch(async (serverError) => {
      const permissionError = new FirestorePermissionError({
        path: docRef.path, operation: 'update', requestResourceData: updateData,
      });
      errorEmitter.emit('permission-error', permissionError);
    });
  };

  const status = getStatusConfig(effectiveStatus);
  if (isLoading) return <div className="h-48 md:h-64 bg-white rounded-[1.5rem] animate-pulse border" />;

  return (
    <Card className="overflow-hidden border-none shadow-sm hover:shadow-xl transition-all duration-500 rounded-[1.5rem] md:rounded-[2.5rem] bg-white group">
      <CardContent className="p-0">
        <div className="flex flex-col md:flex-row items-stretch">
          <div className="md:w-72 lg:w-80 bg-slate-100 relative h-48 md:h-auto overflow-hidden">
            <img 
              src={station?.imageUrl || `https://picsum.photos/seed/${booking.stationId}/800/600`} 
              alt={station?.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            />
            <div className="absolute top-4 left-4 md:top-6 md:left-6">
              <Badge className={`${status.color} border-none font-black px-3 md:px-4 py-1 shadow-xl text-[9px] md:text-[10px] uppercase tracking-widest`}>
                {status.label}
              </Badge>
            </div>
          </div>
          
          <div className="flex-1 p-6 md:p-10">
            <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6 md:mb-10">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2 md:mb-3">
                  <Badge variant="outline" className="rounded-lg text-[8px] md:text-[9px] font-black uppercase tracking-widest border-slate-200 text-slate-400 px-2 md:px-3">
                    {booking.type} UNIT
                  </Badge>
                  <span className="text-[8px] md:text-[10px] font-black text-slate-300 uppercase tracking-widest">#{booking.uniqueBookingId}</span>
                </div>
                <h3 className="text-xl md:text-3xl font-bold font-headline text-slate-900 tracking-tight">{station?.name}</h3>
                <div className="flex items-center text-slate-500 gap-1.5 mt-1.5 md:mt-2 font-medium text-xs md:text-base">
                  <MapPin className="h-3.5 w-3.5 md:h-4 md:w-4 text-emerald-500 shrink-0" />
                  <span className="truncate max-w-[200px] md:max-w-none">{station?.address}</span>
                </div>
              </div>
              <div className="md:text-right">
                <p className="text-xl md:text-3xl font-black text-slate-900 font-headline">₹{(station?.pricePerUnit * 12).toFixed(0)}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 md:gap-8 mb-8 md:mb-10">
              <div className="flex items-center gap-3 md:gap-5">
                <div className="h-10 w-10 md:h-14 md:w-14 rounded-xl md:rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 shadow-inner">
                  <Calendar className="h-5 w-5 md:h-6 md:w-6 text-emerald-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Date</p>
                  <p className="font-bold text-slate-900 text-xs md:text-lg truncate">{bookingDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 md:gap-5">
                <div className="h-10 w-10 md:h-14 md:w-14 rounded-xl md:rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 shadow-inner">
                  <Clock className="h-5 w-5 md:h-6 md:w-6 text-emerald-600" />
                </div>
                <div className="min-w-0">
                  <p className="text-[8px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest mb-0.5">Slot</p>
                  <p className="font-bold text-slate-900 text-xs md:text-lg truncate">{bookingDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-6 md:pt-10 border-t border-slate-50">
              <div className="flex flex-col sm:flex-row gap-2 md:gap-3">
                {effectiveStatus === 'Upcoming' && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="w-full sm:w-auto rounded-xl md:rounded-2xl h-12 md:h-14 px-6 md:px-8 font-black uppercase tracking-widest text-[10px] md:text-[11px] bg-[#0F172A] hover:bg-slate-800 text-white shadow-lg active:scale-95">
                        <QrCode className="mr-2 h-4 w-4 md:h-5 md:w-5" />
                        Access Pass
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md rounded-[2rem] md:rounded-[3rem] p-0 overflow-hidden border-none bg-white">
                      <div className="bg-[#0F172A] p-8 md:p-10 text-center text-white relative">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
                        <DialogHeader>
                          <DialogTitle className="text-2xl md:text-3xl font-bold font-headline text-white text-center tracking-tight">Security Pass</DialogTitle>
                        </DialogHeader>
                        <p className="text-slate-400 text-xs md:text-sm mt-2 font-medium opacity-90">Present this to the station manager</p>
                      </div>
                      <div className="p-8 md:p-12 flex flex-col items-center">
                        <div className="w-full bg-emerald-50/50 rounded-xl md:rounded-2xl p-4 md:p-5 mb-6 md:mb-8 flex items-center gap-4 md:gap-5 border border-emerald-100/50">
                          <div className="h-12 w-12 md:h-14 md:w-14 rounded-xl md:rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-lg">
                             <User className="h-6 w-6 md:h-7 md:w-7" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <ShieldCheck className="h-3 w-3 text-emerald-500" />
                              <p className="text-[9px] font-black uppercase tracking-widest text-emerald-600">Authorized Driver</p>
                            </div>
                            <p className="font-bold text-lg md:text-xl text-slate-900 truncate">{booking.userName || 'Network ID'}</p>
                          </div>
                        </div>

                        <div className="bg-slate-50 p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] border-2 border-dashed border-slate-100 mb-6 md:mb-8">
                          <div className="bg-white p-4 md:p-6 rounded-2xl md:rounded-3xl shadow-2xl">
                             <img src={booking.qrCodeUrl} className="h-40 w-40 md:h-48 md:w-48 object-contain" alt="QR Code" />
                          </div>
                        </div>

                        <div className="text-center space-y-2 md:space-y-3 w-full">
                          <p className="font-black text-xl md:text-2xl text-slate-900 tracking-tight">{station?.name}</p>
                          <div className="pt-4 md:pt-6">
                            <Badge variant="outline" className="font-mono text-xs md:text-sm font-black py-1.5 md:py-2 px-4 md:px-6 border-slate-200 rounded-lg md:rounded-xl bg-slate-50 text-slate-600">
                              {booking.uniqueBookingId}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
                {(effectiveStatus === 'Cancelled' || effectiveStatus === 'No-show') && (
                  <Button asChild className="w-full sm:w-auto rounded-xl md:rounded-2xl h-12 md:h-14 px-6 md:px-8 font-black uppercase tracking-widest text-[10px] md:text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg active:scale-95">
                    <a href={`/stations/${booking.stationId}`}>
                      <RefreshCcw className="mr-2 h-4 w-4 md:h-5 md:w-5" />
                      Book Again
                    </a>
                  </Button>
                )}
              </div>
              <div className="flex justify-center sm:justify-end gap-2 md:gap-4">
                 {effectiveStatus === 'Upcoming' && (
                   <Button 
                    variant="ghost" 
                    className="text-red-500 hover:bg-red-50 font-black uppercase tracking-widest text-[9px] md:text-[10px] h-11 md:h-12 px-4 md:px-6"
                    onClick={handleCancel}
                   >
                     Cancel Reservation
                   </Button>
                 )}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function BookingsPage() {
  const [mounted, setMounted] = useState(false);
  const [activeTab, setActiveTab] = useState('active');
  const [now, setNow] = useState(new Date());
  const db = useFirestore();
  const { user } = useUser();

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const bookingsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'bookings'), where('userId', '==', user.uid));
  }, [db, user]);

  const { data: allBookings, isLoading } = useCollection(bookingsQuery);

  const processedBookings = (allBookings || []).map(b => {
    const isExpired = b.status === 'Upcoming' && new Date(b.dateTime) < now;
    return { ...b, effectiveStatus: isExpired ? 'No-show' : b.status };
  });

  const filteredBookings = processedBookings.filter(b => {
    if (activeTab === 'active') return ['Upcoming', 'Checked-in', 'In Progress'].includes(b.effectiveStatus);
    return ['Completed', 'No-show', 'Cancelled'].includes(b.effectiveStatus);
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 container px-4 py-8 md:py-12 mx-auto max-w-5xl">
        <div className="mb-8 md:mb-12">
          <h1 className="text-3xl md:text-5xl font-bold font-headline text-slate-900 tracking-tighter">Reservations</h1>
          <p className="text-slate-500 mt-1 md:mt-2 text-sm md:text-xl font-medium">Real-time energy session status</p>
        </div>

        <Tabs defaultValue="active" onValueChange={setActiveTab} className="space-y-6 md:space-y-10">
          <TabsList className="bg-slate-100 p-1 rounded-xl md:rounded-2xl inline-flex w-full sm:w-auto border border-slate-200">
            <TabsTrigger value="active" className="flex-1 sm:flex-none px-6 md:px-10 py-2.5 md:py-3 rounded-lg md:rounded-xl font-black uppercase tracking-widest text-[9px] md:text-[10px] data-[state=active]:bg-white data-[state=active]:shadow-lg transition-all">
              Active Reserves
            </TabsTrigger>
            <TabsTrigger value="past" className="flex-1 sm:flex-none px-6 md:px-10 py-2.5 md:py-3 rounded-lg md:rounded-xl font-black uppercase tracking-widest text-[9px] md:text-[10px] data-[state=active]:bg-white data-[state=active]:shadow-lg transition-all">
              History
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-4 md:space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-20 md:py-32 gap-4">
                <Loader2 className="h-10 w-10 md:h-12 md:w-12 text-emerald-500 animate-spin" />
                <p className="font-black uppercase tracking-[0.2em] text-[10px] md:text-xs text-slate-400">Syncing Reserves...</p>
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="text-center py-20 md:py-40 bg-white rounded-[1.5rem] md:rounded-[3rem] border-2 border-dashed border-slate-100 shadow-sm">
                <div className="bg-slate-50 h-16 w-16 md:h-24 md:w-24 rounded-full flex items-center justify-center mx-auto mb-6 md:mb-8 shadow-inner">
                  <Ticket className="h-8 w-8 md:h-12 md:w-12 text-slate-200" />
                </div>
                <h3 className="text-lg md:text-2xl font-bold text-slate-900 tracking-tight">Grid Empty</h3>
                <p className="text-slate-500 text-xs md:text-base mt-2 mb-8 md:mb-10 font-medium">Ready to power up your vehicle?</p>
                <Button asChild size="lg" className="rounded-xl md:rounded-2xl h-14 md:h-16 px-10 md:px-12 font-black uppercase tracking-widest text-[10px] md:text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xl transition-all">
                  <a href="/stations">Explore Network</a>
                </Button>
              </div>
            ) : (
              filteredBookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))
            )}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
