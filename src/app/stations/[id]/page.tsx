
"use client"

import { useParams, useRouter } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar } from '@/components/ui/calendar'
import { MapPin, Zap, Fuel, ArrowLeft, Clock, ShieldCheck, Loader2, AlertCircle, Car } from 'lucide-react'
import { useState, useEffect, useMemo, use } from 'react'
import Link from 'next/link'
import { useToast } from '@/hooks/use-toast'
import { useFirestore, useDoc, useMemoFirebase, useUser, useCollection } from '@/firebase'
import { doc, setDoc, serverTimestamp, collection, getDoc } from 'firebase/firestore'
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'
import { cn } from '@/lib/utils'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

const ALL_SLOTS = ["09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM", "06:00 PM"];

export default function StationDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();
  const { user } = useUser();
  
  const stationRef = useMemoFirebase(() => {
    if (!db || !id) return null;
    return doc(db, 'stations', id);
  }, [db, id]);

  const { data: station, isLoading } = useDoc(stationRef);

  const vehiclesQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return collection(db, 'users', user.uid, 'vehicles');
  }, [db, user]);

  const { data: vehicles, isLoading: isVehiclesLoading } = useCollection(vehiclesQuery);
  
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [slot, setSlot] = useState<string>("");
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>("");
  const [bookingLoading, setBookingLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const availableSlots = useMemo(() => {
    if (!date) return ALL_SLOTS;
    
    const now = new Date();
    // Compare dates ignoring time
    const selectedDate = new Date(date);
    selectedDate.setHours(0,0,0,0);
    const today = new Date();
    today.setHours(0,0,0,0);

    if (selectedDate > today) return ALL_SLOTS;
    if (selectedDate < today) return []; // Should not happen with disabled dates

    return ALL_SLOTS.filter(slotTimeStr => {
      const [time, period] = slotTimeStr.split(' ');
      let [hours, minutes] = time.split(':').map(Number);
      
      if (period === 'PM' && hours !== 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;

      const slotDateTime = new Date(date);
      slotDateTime.setHours(hours, minutes, 0, 0);

      // Buffer of 5 minutes for booking overhead
      return slotDateTime.getTime() > (now.getTime() + 300000);
    });
  }, [date]);

  // Auto-reset slot if date changes and current selection is no longer valid
  useEffect(() => {
    if (slot && !availableSlots.includes(slot)) {
      setSlot("");
    }
  }, [availableSlots, slot]);

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 className="h-10 w-10 animate-spin text-emerald-500" /></div>;
  if (!station) return <div className="min-h-screen flex items-center justify-center bg-slate-50 font-bold text-slate-400">Station not found</div>;

  const handleBooking = async () => {
    if (!slot || !date || !db || !user || !selectedVehicleId) {
      toast({
        title: "Selection Required",
        description: "Please complete all steps including vehicle selection to continue.",
        variant: "destructive"
      });
      return;
    }

    setBookingLoading(true);
    
    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      const userData = userDoc.data();

      // PARSE SLOT TIME AND MERGE WITH SELECTED DATE
      const [timeStr, period] = slot.split(' ');
      let [hours, minutes] = timeStr.split(':').map(Number);
      if (period === 'PM' && hours !== 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;

      const finalBookingDateTime = new Date(date);
      finalBookingDateTime.setHours(hours, minutes, 0, 0);

      const bookingId = doc(collection(db, 'bookings')).id;
      const uniqueId = `CC-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      
      const bookingData = {
        id: bookingId,
        userId: user.uid,
        userName: userData ? `${userData.firstName} ${userData.lastName}` : (user.displayName || 'Unknown Driver'),
        userEmail: user.email,
        userPhone: userData?.phoneNumber || 'Not provided',
        userJoined: userData?.createdAt || null,
        ownerId: station.ownerId,
        stationId: station.id,
        slotId: slot.replace(/\s/g, '-').toLowerCase(),
        vehicleId: selectedVehicleId,
        uniqueBookingId: uniqueId,
        qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${uniqueId}`,
        status: 'Upcoming',
        isPrepaid: false,
        amountDue: station.pricePerUnit * 12,
        dateTime: finalBookingDateTime.toISOString(), 
        type: station.type === 'BOTH' ? 'EV' : station.type,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'bookings', bookingId), bookingData);

      const notificationId = doc(collection(db, 'users', user.uid, 'notifications')).id;
      await setDoc(doc(db, 'users', user.uid, 'notifications', notificationId), {
        id: notificationId,
        userId: user.uid,
        title: "Booking Confirmed",
        message: `Your reservation at ${station.name} is confirmed for ${date.toLocaleDateString()} at ${slot}.`,
        type: 'confirmation',
        sentToPhone: userData?.phoneNumber || 'Not provided',
        status: 'unread',
        createdAt: new Date().toISOString()
      });

      toast({
        title: "Booking Confirmed",
        description: `Reservation ${uniqueId} has been created successfully.`,
      });
      router.push('/bookings');
    } catch (error: any) {
      const permissionError = new FirestorePermissionError({
        path: `bookings`,
        operation: 'create',
      });
      errorEmitter.emit('permission-error', permissionError);
    } finally {
      setBookingLoading(false);
    }
  };

  const isDateDisabled = (day: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const maxDays = new Date(today);
    maxDays.setDate(today.getDate() + 14);
    return day < today || day > maxDays;
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 container px-4 py-6 md:py-8 mx-auto max-w-6xl">
        <Link href="/stations" className="inline-flex items-center text-sm font-bold text-slate-400 hover:text-emerald-600 mb-6 md:mb-8 transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to List
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-10">
          <div className="lg:col-span-7 space-y-6 md:space-y-8">
            <div className="relative h-[240px] md:h-[450px] rounded-[1.5rem] md:rounded-[3rem] overflow-hidden shadow-2xl group">
              <img 
                src={station.imageUrl || `https://picsum.photos/seed/${station.id}/1200/800`} 
                alt={station.name}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-5 md:p-12 text-white">
                <div className="flex gap-2 md:gap-3 mb-3 md:mb-6">
                  <Badge className="bg-emerald-500 text-white border-none font-black px-3 md:px-5 py-1 md:py-2 uppercase tracking-widest text-[8px] md:text-[10px] shadow-lg">
                    {station.type} UNIT
                  </Badge>
                  <Badge variant="outline" className="text-white border-white/40 font-black px-3 md:px-5 py-1 md:py-2 uppercase tracking-widest text-[8px] md:text-[10px] backdrop-blur-md">
                    {station.status}
                  </Badge>
                </div>
                <h1 className="text-2xl md:text-5xl font-bold font-headline mb-1 md:mb-3 tracking-tighter leading-none">{station.name}</h1>
                <p className="flex items-center text-white/80 font-medium text-xs md:text-lg">
                  <MapPin className="mr-1.5 h-3.5 w-3.5 md:h-5 md:w-5 text-emerald-400 shrink-0" /> 
                  <span className="truncate">{station.address}</span>
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-6">
              {[
                { label: 'Capacity', value: `${station.totalPoints} Units`, icon: Zap },
                { label: 'Price', value: `₹${station.pricePerUnit}`, sub: '/unit', icon: Clock },
                { label: 'Status', value: 'Verified', icon: ShieldCheck }
              ].map((item, i) => (
                <Card key={i} className={cn(
                  "border-none shadow-sm bg-white rounded-[1.25rem] md:rounded-[2rem]",
                  i === 2 ? "col-span-2 md:col-span-1" : ""
                )}>
                  <CardContent className="p-4 md:p-8 flex flex-col items-center text-center">
                    <div className="bg-slate-50 p-2.5 md:p-4 rounded-xl md:rounded-[1.5rem] mb-2 md:mb-4 text-emerald-600">
                      <item.icon className="h-5 w-5 md:h-7 md:w-7" />
                    </div>
                    <p className="text-[9px] md:text-[10px] text-slate-400 uppercase font-black tracking-widest mb-1">{item.label}</p>
                    <p className="text-base md:text-2xl font-black text-slate-900 font-headline leading-tight">
                      {item.value}
                      {item.sub && <span className="text-[10px] font-normal text-slate-400 ml-0.5">{item.sub}</span>}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="border-none shadow-sm rounded-[1.5rem] md:rounded-[2.5rem] bg-white">
              <CardHeader className="p-6 md:p-12 pb-2 md:pb-6">
                <CardTitle className="font-headline text-xl md:text-3xl font-black text-slate-900 tracking-tight">Intelligence</CardTitle>
                <CardDescription className="text-slate-500 font-medium text-sm md:text-lg mt-1 md:mt-2">
                  Premium Experience at {station.name}.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6 md:p-12 pt-4 md:pt-0 space-y-4 md:space-y-8">
                <p className="text-slate-600 leading-relaxed text-sm md:text-lg">
                  facility monitored 24/7 for optimal energy delivery and safety compliance. Reliable charging for the modern driver.
                </p>
                <div className="flex flex-wrap gap-2">
                  {['Verified', '24/7 Secure', 'Fast', 'Easy Access'].map(tag => (
                    <Badge key={tag} variant="secondary" className="bg-slate-50 text-slate-500 border border-slate-100 font-bold px-3 py-1.5 rounded-lg text-[9px] uppercase tracking-wider">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-5 pb-10">
            <Card className="sticky top-24 md:top-28 shadow-2xl border-none rounded-[1.5rem] md:rounded-[3rem] bg-white overflow-hidden">
              <CardHeader className="p-6 md:p-10 pb-4 bg-slate-50/50">
                <CardTitle className="font-headline text-lg md:text-2xl font-black text-slate-900">Reserve Unit</CardTitle>
                <CardDescription className="font-medium text-xs md:text-base text-slate-500">Select date and energy slot</CardDescription>
              </CardHeader>
              <CardContent className="p-5 md:p-10 space-y-6 md:space-y-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 block px-1">1. Choose Date</label>
                  <div className="border border-slate-100 rounded-[1.25rem] md:rounded-[2rem] p-1.5 md:p-4 bg-slate-50/30 flex justify-center scale-95 md:scale-100">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      className="rounded-xl"
                      disabled={isDateDisabled}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 block px-1">2. Select Time</label>
                  <div className="grid grid-cols-3 gap-2">
                    {availableSlots.length > 0 ? (
                      availableSlots.map((s) => (
                        <Button
                          key={s}
                          variant={slot === s ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSlot(s)}
                          className={cn(
                            "h-10 md:h-12 rounded-xl font-bold transition-all border-slate-100 text-[10px]",
                            slot === s 
                              ? "bg-emerald-600 shadow-lg text-white border-transparent" 
                              : "text-slate-600 bg-white"
                          )}
                        >
                          {s}
                        </Button>
                      ))
                    ) : (
                      <div className="col-span-full p-4 bg-slate-50 rounded-xl text-center">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          {date ? "No future slots today" : "Choose a date first"}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 block px-1">3. Vehicle Profile</label>
                  {isVehiclesLoading ? (
                    <div className="flex justify-center h-12"><Loader2 className="animate-spin text-primary" /></div>
                  ) : !vehicles || vehicles.length === 0 ? (
                    <div className="p-5 bg-red-50 rounded-[1rem] border border-red-100 text-center">
                       <Car className="h-5 w-5 text-red-400 mx-auto mb-1.5" />
                       <p className="text-[9px] font-black uppercase tracking-widest text-red-600">No vehicles found</p>
                       <Button asChild variant="link" className="h-auto p-0 mt-0.5 text-[10px] font-bold text-red-500">
                          <Link href="/profile">Register Now</Link>
                       </Button>
                    </div>
                  ) : (
                    <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
                      <SelectTrigger className="h-12 md:h-14 rounded-xl md:rounded-2xl border-slate-200 bg-slate-50 px-4 md:px-6 font-bold">
                        <SelectValue placeholder="Identify Vehicle" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                        {vehicles.map((v) => (
                          <SelectItem key={v.id} value={v.id} className="rounded-xl py-3">
                            <div className="flex items-center gap-2">
                               <span className="font-black text-xs">{v.vehicleNumber}</span>
                               <span className="text-[8px] font-bold text-slate-400 uppercase">({v.type})</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div className="pt-4 md:pt-6 border-t border-slate-100">
                  <Button 
                    className={cn(
                      "w-full h-14 md:h-18 text-base md:text-xl font-black rounded-2xl transition-all duration-500 uppercase tracking-[0.15em]",
                      !date || !slot || !selectedVehicleId
                        ? "bg-slate-100 text-slate-300 cursor-not-allowed" 
                        : "bg-[#0F172A] hover:bg-emerald-600 text-white shadow-2xl active:scale-95"
                    )}
                    onClick={handleBooking}
                    disabled={bookingLoading || !date || !slot || !selectedVehicleId}
                  >
                    {bookingLoading ? (
                      <Loader2 className="h-6 w-6 animate-spin" />
                    ) : (
                      "Confirm Reserve"
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
