"use client"

import { useParams, useRouter } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar } from '@/components/ui/calendar'
import { MapPin, Zap, Fuel, ArrowLeft, Clock, ShieldCheck, Loader2 } from 'lucide-react'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useToast } from '@/hooks/use-toast'
import { useFirestore, useDoc, useMemoFirebase, useUser } from '@/firebase'
import { doc, setDoc, serverTimestamp, collection } from 'firebase/firestore'
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'
import { cn } from '@/lib/utils'

export default function StationDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();
  const { user } = useUser();
  
  const stationRef = useMemoFirebase(() => {
    if (!db || !id) return null;
    return doc(db, 'stations', id as string);
  }, [db, id]);

  const { data: station, isLoading } = useDoc(stationRef);
  
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [slot, setSlot] = useState<string>("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setDate(new Date());
  }, []);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-emerald-500" /></div>;
  if (!station) return <div className="min-h-screen flex items-center justify-center">Station not found</div>;

  const handleBooking = async () => {
    if (!slot || !date || !db || !user) {
      toast({
        title: "Selection Required",
        description: "Please select a date and a time slot.",
        variant: "destructive"
      });
      return;
    }

    setBookingLoading(true);
    
    const bookingId = doc(collection(db, 'bookings')).id;
    const uniqueId = `CC-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    
    const bookingData = {
      id: bookingId,
      userId: user.uid,
      stationId: station.id,
      slotId: slot.replace(/\s/g, '-').toLowerCase(),
      uniqueBookingId: uniqueId,
      qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${uniqueId}`,
      status: 'Upcoming',
      isPrepaid: false,
      dateTime: date.toISOString(),
      type: station.type === 'BOTH' ? 'EV' : station.type,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    setDoc(doc(db, 'bookings', bookingId), bookingData)
      .then(() => {
        toast({
          title: "Booking Confirmed",
          description: `Reservation ${uniqueId} has been created successfully.`,
        });
        router.push('/bookings');
      })
      .catch((error) => {
        const permissionError = new FirestorePermissionError({
          path: `bookings/${bookingId}`,
          operation: 'create',
          requestResourceData: bookingData,
        });
        errorEmitter.emit('permission-error', permissionError);
      })
      .finally(() => {
        setBookingLoading(false);
      });
  };

  const slots = ["09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"];

  const isDateDisabled = (day: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const sevenDaysFromNow = new Date(today);
    sevenDaysFromNow.setDate(today.getDate() + 14);
    return day < today || day > sevenDaysFromNow;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 container px-4 py-8 mx-auto max-w-5xl">
        <Link href="/stations" className="inline-flex items-center text-sm font-bold text-slate-500 hover:text-emerald-600 mb-6 transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Explore Other Hubs
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="relative h-96 rounded-[2.5rem] overflow-hidden shadow-2xl">
              <img 
                src={station.imageUrl || `https://picsum.photos/seed/${station.id}/1200/800`} 
                alt={station.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-10 text-white">
                <div className="flex gap-3 mb-4">
                  <Badge className="bg-emerald-500 text-white border-none font-black px-4 py-1.5 uppercase tracking-widest text-[10px]">
                    {station.type} UNIT
                  </Badge>
                  <Badge variant="outline" className="text-white border-white/40 font-bold px-4 py-1.5 uppercase tracking-widest text-[10px]">
                    {station.status}
                  </Badge>
                </div>
                <h1 className="text-4xl font-bold font-headline mb-2 tracking-tight">{station.name}</h1>
                <p className="flex items-center text-white/70 font-medium">
                  <MapPin className="mr-2 h-5 w-5 text-emerald-400" /> 
                  {station.address}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              <Card className="border-none shadow-sm bg-white rounded-[1.5rem]">
                <CardContent className="p-6 flex flex-col items-center text-center">
                  <div className="bg-emerald-50 p-3 rounded-2xl mb-4">
                    {station.type.includes('EV') ? <Zap className="h-6 w-6 text-emerald-600" /> : <Fuel className="h-6 w-6 text-orange-600" />}
                  </div>
                  <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Total Capacity</p>
                  <p className="text-2xl font-bold text-slate-900">{station.totalPoints} Units</p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm bg-white rounded-[1.5rem]">
                <CardContent className="p-6 flex flex-col items-center text-center">
                  <div className="bg-emerald-50 p-3 rounded-2xl mb-4">
                    <Clock className="h-6 w-6 text-emerald-600" />
                  </div>
                  <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Network Price</p>
                  <p className="text-2xl font-bold text-slate-900">₹{station.pricePerUnit}<span className="text-sm font-normal text-slate-400">/unit</span></p>
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm bg-white rounded-[1.5rem]">
                <CardContent className="p-6 flex flex-col items-center text-center">
                  <div className="bg-emerald-50 p-3 rounded-2xl mb-4">
                    <ShieldCheck className="h-6 w-6 text-emerald-600" />
                  </div>
                  <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">Status</p>
                  <p className="text-2xl font-bold text-slate-900">Verified</p>
                </CardContent>
              </Card>
            </div>

            <Card className="border-none shadow-sm rounded-[2rem] bg-white">
              <CardHeader className="p-10 pb-4">
                <CardTitle className="font-headline text-2xl">Station Overview</CardTitle>
                <CardDescription className="text-slate-500 font-medium text-lg">Experience premium fueling services at {station.name}.</CardDescription>
              </CardHeader>
              <CardContent className="p-10 pt-0 space-y-6">
                <p className="text-slate-600 leading-relaxed text-lg">
                  Conveniently located at {station.address}, this hub offers top-of-the-line {station.type === 'BOTH' ? 'charging and CNG pumps' : station.type === 'EV' ? 'EV chargers' : 'CNG pumps'}. Open 24/7 with round-the-clock security, clean amenities, and high-speed delivery.
                </p>
                <div className="flex flex-wrap gap-3">
                  {['CCTV Monitored', 'Cafeteria Nearby', 'Restrooms', 'Fast Charging', '24/7 Access'].map(tag => (
                    <Badge key={tag} variant="secondary" className="bg-slate-50 text-slate-600 border-none font-bold px-4 py-2 rounded-xl">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-28 shadow-2xl border-none rounded-[2.5rem] bg-white overflow-hidden">
              <CardHeader className="p-8 pb-4 bg-slate-50/50">
                <CardTitle className="font-headline text-2xl">Reserve a Slot</CardTitle>
                <CardDescription className="font-medium">Select your preferred window</CardDescription>
              </CardHeader>
              <CardContent className="p-8 space-y-8">
                <div>
                  <label className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 block">1. Select Date</label>
                  <div className="border border-slate-100 rounded-3xl p-2 bg-slate-50/30">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      className="rounded-md"
                      disabled={isDateDisabled}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-black uppercase tracking-widest text-slate-400 mb-4 block">2. Available Windows</label>
                  <div className="grid grid-cols-2 gap-3">
                    {slots.map((s) => (
                      <Button
                        key={s}
                        variant={slot === s ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSlot(s)}
                        className={cn(
                          "h-12 rounded-xl font-bold transition-all",
                          slot === s ? "bg-emerald-600 shadow-lg shadow-emerald-600/20 text-white" : "border-slate-100 text-slate-600 hover:bg-slate-50"
                        )}
                      >
                        {s}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="pt-8 border-t border-slate-50">
                  <div className="flex justify-between items-end mb-6">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Estimated Total</p>
                      <span className="text-3xl font-black font-headline text-slate-900">₹{(station.pricePerUnit * 12).toFixed(2)}</span>
                    </div>
                    <Badge className="bg-emerald-50 text-emerald-600 border-none font-black px-3 py-1 text-[10px]">BEST PRICE</Badge>
                  </div>
                  <Button 
                    className="w-full h-16 text-lg font-black rounded-2xl bg-[#0F172A] hover:bg-slate-800 text-white shadow-xl shadow-slate-900/10" 
                    onClick={handleBooking}
                    disabled={bookingLoading}
                  >
                    {bookingLoading ? (
                      <Loader2 className="h-6 w-6 animate-spin" />
                    ) : (
                      "Confirm Reservation"
                    )}
                  </Button>
                  <p className="text-[10px] text-center text-slate-400 mt-4 font-bold uppercase tracking-tighter">
                    Standard no-show and cancellation policies apply.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
