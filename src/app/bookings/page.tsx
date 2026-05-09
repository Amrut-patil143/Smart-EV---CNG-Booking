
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
import Link from 'next/link'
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
  
  // Determine if the booking has expired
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
    const updateData = {
      status: 'Cancelled',
      updatedAt: serverTimestamp()
    };

    updateDoc(docRef, updateData)
      .then(() => {
        toast({
          title: "Reservation Cancelled",
          description: "Your energy window has been released back to the grid."
        });
      })
      .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: updateData,
        });
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  const status = getStatusConfig(effectiveStatus);

  if (isLoading) return <div className="h-64 bg-white rounded-3xl animate-pulse border" />;

  return (
    <Card className="overflow-hidden border-none shadow-sm hover:shadow-xl transition-all duration-500 rounded-[2.5rem] bg-white group">
      <CardContent className="p-0">
        <div className="md:flex items-stretch">
          <div className="md:w-80 bg-slate-100 relative h-64 md:h-auto overflow-hidden">
            <img 
              src={station?.imageUrl || `https://picsum.photos/seed/${booking.stationId}/800/600`} 
              alt={station?.name}
              className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
            />
            <div className="absolute top-6 left-6">
              <Badge className={`${status.color} border-none font-black px-4 py-1.5 shadow-xl text-[10px] uppercase tracking-widest`}>
                {status.label}
              </Badge>
            </div>
          </div>
          
          <div className="flex-1 p-10">
            <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-10">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <Badge variant="outline" className="rounded-xl text-[9px] font-black uppercase tracking-widest border-slate-200 text-slate-400 px-3">
                    {booking.type} UNIT
                  </Badge>
                  <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">#{booking.uniqueBookingId}</span>
                  <div className="flex items-center gap-1.5 ml-2">
                    <div className="h-4 w-4 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center font-bold text-[8px] text-emerald-600">
                      {(booking.userName || 'D').charAt(0).toUpperCase()}
                    </div>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{booking.userName || 'Driver Identity'}</span>
                  </div>
                </div>
                <h3 className="text-3xl font-bold font-headline text-slate-900 tracking-tight">{station?.name}</h3>
                <div className="flex items-center text-slate-500 gap-2 mt-2 font-medium">
                  <MapPin className="h-4 w-4 text-emerald-500" />
                  <span>{station?.address}</span>
                </div>
              </div>
              
              <div className="text-right flex flex-col items-end">
                <p className="text-3xl font-black text-slate-900 font-headline">₹{(station?.pricePerUnit * 12).toFixed(2)}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-10">
              <div className="flex items-center gap-5">
                <div className="h-14 w-14 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 shadow-inner">
                  <Calendar className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Appointment</p>
                  <p className="font-bold text-slate-900 text-lg">{bookingDate.toLocaleDateString('en-US', { weekday: 'short', month: 'long', day: 'numeric' })}</p>
                </div>
              </div>
              <div className="flex items-center gap-5">
                <div className="h-14 w-14 rounded-2xl bg-slate-50 flex items-center justify-center border border-slate-100 shadow-inner">
                  <Clock className="h-6 w-6 text-emerald-600" />
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Reserved Slot</p>
                  <p className="font-bold text-slate-900 text-lg">{bookingDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true })}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-6 pt-10 border-t border-slate-50">
              <div className="flex gap-3">
                {effectiveStatus === 'Upcoming' && (
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button className="rounded-2xl h-14 px-8 font-black uppercase tracking-widest text-[11px] bg-[#0F172A] hover:bg-slate-800 text-white shadow-xl shadow-slate-900/10">
                        <QrCode className="mr-2 h-5 w-5" />
                        View Access Pass
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-md rounded-[3rem] p-0 overflow-hidden border-none bg-white">
                      <div className="bg-[#0F172A] p-10 text-center text-white relative">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
                        <DialogHeader>
                          <DialogTitle className="text-3xl font-bold font-headline text-white text-center tracking-tight">Security Pass</DialogTitle>
                        </DialogHeader>
                        <p className="text-slate-400 text-sm mt-2 font-medium opacity-90">Scan this at the station entry gate</p>
                      </div>
                      <div className="p-12 flex flex-col items-center">
                        <div className="w-full bg-emerald-50/50 rounded-2xl p-5 mb-8 flex items-center gap-5 border border-emerald-100/50">
                          <div className="h-14 w-14 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20">
                             <User className="h-7 w-7" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 mb-0.5">
                              <ShieldCheck className="h-3 w-3 text-emerald-500" />
                              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Authorized Driver</p>
                            </div>
                            <p className="font-bold text-xl text-slate-900 truncate">{booking.userName || 'Network Identity'}</p>
                          </div>
                        </div>

                        <div className="bg-slate-50 p-8 rounded-[2.5rem] border-2 border-dashed border-slate-100 mb-8 shadow-inner">
                          <div className="bg-white p-6 rounded-3xl shadow-2xl">
                             <img src={booking.qrCodeUrl} className="h-48 w-48 object-contain" alt="QR Access Code" />
                          </div>
                        </div>

                        <div className="text-center space-y-3 w-full">
                          <p className="font-black text-2xl text-slate-900 tracking-tight">{station?.name}</p>
                          <p className="text-slate-500 font-bold uppercase tracking-widest text-xs">
                            {bookingDate.toLocaleDateString()} • {bookingDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </p>
                          <div className="pt-6">
                            <Badge variant="outline" className="font-mono text-sm font-black py-2 px-6 border-slate-200 rounded-xl bg-slate-50 text-slate-600">
                              {booking.uniqueBookingId}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="bg-slate-50/50 p-8 flex justify-center border-t border-slate-100">
                        <Button variant="ghost" className="font-black uppercase tracking-widest text-[10px] text-slate-400 hover:text-emerald-600">Save to Cloud Wallet</Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                )}
                {(effectiveStatus === 'Cancelled' || effectiveStatus === 'No-show') && (
                  <Button asChild className="rounded-2xl h-14 px-8 font-black uppercase tracking-widest text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-500/20">
                    <Link href={`/stations/${booking.stationId}`}>
                      <RefreshCcw className="mr-2 h-5 w-5" />
                      Book Again
                    </Link>
                  </Button>
                )}
              </div>
              <div className="flex gap-4">
                 <Button variant="ghost" className="text-slate-400 hover:text-slate-600 font-black uppercase tracking-widest text-[10px] h-12 px-6">
                   Get Help
                 </Button>
                 {effectiveStatus === 'Upcoming' && (
                   <Button 
                    variant="ghost" 
                    className="text-red-500 hover:bg-red-50 font-black uppercase tracking-widest text-[10px] h-12 px-6"
                    onClick={handleCancel}
                   >
                     Cancel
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
      <main className="flex-1 container px-4 py-12 mx-auto max-w-5xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
          <div>
            <h1 className="text-5xl font-bold font-headline text-slate-900 tracking-tighter">My Reservations</h1>
            <p className="text-slate-500 mt-2 text-xl font-medium">Real-time status of your energy bookings</p>
          </div>
        </div>

        <Tabs defaultValue="active" onValueChange={setActiveTab} className="space-y-10">
          <TabsList className="bg-slate-100 p-1.5 rounded-2xl inline-flex w-auto border border-slate-200">
            <TabsTrigger value="active" className="px-10 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] data-[state=active]:bg-white data-[state=active]:shadow-xl transition-all">
              Active Reserves {processedBookings.filter(b => ['Upcoming', 'Checked-in'].includes(b.effectiveStatus)).length > 0 && (
                <Badge className="ml-2 bg-emerald-500 text-white border-none h-5 w-5 p-0 flex items-center justify-center text-[8px] rounded-full">
                  {processedBookings.filter(b => ['Upcoming', 'Checked-in'].includes(b.effectiveStatus)).length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="past" className="px-10 py-3 rounded-xl font-black uppercase tracking-widest text-[10px] data-[state=active]:bg-white data-[state=active]:shadow-xl transition-all">
              Platform History
            </TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="space-y-8 animate-in fade-in slide-in-from-bottom-5 duration-500">
            {isLoading ? (
              <div className="flex flex-col items-center justify-center py-32 gap-4">
                <Loader2 className="h-12 w-12 text-emerald-500 animate-spin" />
                <p className="font-black uppercase tracking-[0.2em] text-xs text-slate-400">Syncing Reservations...</p>
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="text-center py-40 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 shadow-sm">
                <div className="bg-slate-50 h-24 w-24 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
                  <Ticket className="h-12 w-12 text-slate-200" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Empty Energy Vault</h3>
                <p className="text-slate-500 mt-2 mb-10 font-medium">No active bookings found. Ready to power up?</p>
                <Button asChild size="lg" className="rounded-2xl h-16 px-12 font-black uppercase tracking-widest text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xl shadow-emerald-500/20 transition-all hover:scale-105">
                  <Link href="/stations">Explore Network</Link>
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
