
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

  const allSlots = ["09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM", "06:00 PM"];

  const availableSlots = useMemo(() => {
    if (!date) return allSlots;
    
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();

    if (!isToday) return allSlots;

    return allSlots.filter(slotTimeStr => {
      const [time, period] = slotTimeStr.split(' ');
      let [hours, minutes] = time.split(':').map(Number);
      
      if (period === 'PM' && hours !== 12) hours += 12;
      if (period === 'AM' && hours === 12) hours = 0;

      const slotDateTime = new Date(date);
      slotDateTime.setHours(hours, minutes, 0, 0);

      // Slots must be in the future
      return slotDateTime > now;
    });
  }, [date]);

  // Reset selected slot if it's no longer available in the filtered list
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
      // Fetch user profile to get details for the booking record
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      const userData = userDoc.data();

      const bookingId = doc(collection(db, 'bookings')).id;
      const uniqueId = `CC-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      
      const bookingData = {
        id: bookingId,
        userId: user.uid,
        userName: userData ? `${userData.firstName} ${userData.lastName}` : (user.displayName || 'Unknown Driver'),
        userEmail: user.email,
        userPhone: userData?.phoneNumber || 'Not provided', // Denormalized for scanner access
        userJoined: userData?.createdAt || null, // Denormalized for scanner access
        ownerId: station.ownerId,
        stationId: station.id,
        slotId: slot.replace(/\s/g, '-').toLowerCase(),
        vehicleId: selectedVehicleId,
        uniqueBookingId: uniqueId,
        qrCodeUrl: `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${uniqueId}`,
        status: 'Upcoming',
        isPrepaid: false,
        amountDue: station.pricePerUnit * 12, // Standard reservation estimate
        dateTime: date.toISOString(),
        type: station.type === 'BOTH' ? 'EV' : station.type,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await setDoc(doc(db, 'bookings', bookingId), bookingData);

      // Create notification record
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
      <main className="flex-1 container px-4 py-8 mx-auto max-w-6xl">
        <Link href="/stations" className="inline-flex items-center text-sm font-bold text-slate-400 hover:text-emerald-600 mb-8 transition-colors">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Station List
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-7 space-y-8">
            <div className="relative h-[300px] md:h-[450px] rounded-[2rem] md:rounded-[3rem] overflow-hidden shadow-2xl group">
              <img 
                src={station.imageUrl || `https://picsum.photos/seed/${station.id}/1200/800`} 
                alt={station.name}
                className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-12 text-white">
                <div className="flex gap-3 mb-4 md:mb-6">
                  <Badge className="bg-emerald-500 text-white border-none font-black px-4 md:px-5 py-1.5 md:py-2 uppercase tracking-widest text-[9px] md:text-[10px] shadow-lg">
                    {station.type} UNIT
                  </Badge>
                  <Badge variant="outline" className="text-white border-white/40 font-black px-4 md:px-5 py-1.5 md:py-2 uppercase tracking-widest text-[9px] md:text-[10px] backdrop-blur-md">
                    {station.status}
                  </Badge>
                </div>
                <h1 className="text-3xl md:text-5xl font-bold font-headline mb-2 md:mb-3 tracking-tighter leading-none">{station.name}</h1>
                <p className="flex items-center text-white/80 font-medium text-base md:text-lg">
                  <MapPin className="mr-2 h-4 w-4 md:h-5 md:w-5 text-emerald-400" /> 
                  {station.address}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              {[
                { label: 'Total Capacity', value: `${station.totalPoints} Units`, icon: station.type.includes('EV') ? Zap : Fuel, color: 'emerald' },
                { label: 'Network Price', value: `₹${station.pricePerUnit}`, sub: '/unit', icon: Clock, color: 'emerald' },
                { label: 'Platform Status', value: 'Verified', icon: ShieldCheck, color: 'emerald' }
              ].map((item, i) => (
                <Card key={i} className="border-none shadow-sm bg-white rounded-[2rem] hover:shadow-md transition-shadow">
                  <CardContent className="p-6 md:p-8 flex flex-col items-center text-center">
                    <div className="bg-slate-50 p-4 rounded-[1.5rem] mb-4 text-emerald-600">
                      <item.icon className="h-6 w-6 md:h-7 md:w-7" />
                    </div>
                    <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-2">{item.label}</p>
                    <p className="text-xl md:text-2xl font-black text-slate-900 font-headline">
                      {item.value}
                      {item.sub && <span className="text-xs font-normal text-slate-400 ml-1">{item.sub}</span>}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Card className="border-none shadow-sm rounded-[2.5rem] bg-white">
              <CardHeader className="p-8 md:p-12 pb-4 md:pb-6">
                <CardTitle className="font-headline text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Station Intelligence</CardTitle>
                <CardDescription className="text-slate-500 font-medium text-base md:text-lg mt-2">
                  Premium {station.type === 'BOTH' ? 'hybrid fueling' : station.type} experience at {station.name}.
                </CardDescription>
              </CardHeader>
              <CardContent className="p-8 md:p-12 pt-0 space-y-6 md:space-y-8">
                <p className="text-slate-600 leading-relaxed text-base md:text-lg">
                  This state-of-the-art facility provides reliable {station.type === 'BOTH' ? 'charging and CNG services' : station.type === 'EV' ? 'EV fast-charging' : 'high-pressure CNG'}. Our systems are monitored 24/7 for optimal energy delivery and safety compliance.
                </p>
                <div className="flex wrap gap-2 md:gap-3">
                  {['Verified Equipment', '24/7 Security', 'Clean Amenities', 'High Speed', 'Easy Access', 'Maintenance History'].map(tag => (
                    <Badge key={tag} variant="secondary" className="bg-slate-50 text-slate-500 border border-slate-100 font-bold px-3 md:px-5 py-1.5 md:py-2.5 rounded-xl md:rounded-2xl text-[9px] md:text-[11px] uppercase tracking-wider">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-5">
            <Card className="sticky top-28 shadow-2xl border-none rounded-[2.5rem] md:rounded-[3rem] bg-white overflow-hidden">
              <CardHeader className="p-8 md:p-10 pb-6 bg-slate-50/50">
                <CardTitle className="font-headline text-xl md:text-2xl font-black text-slate-900">Reserve Unit</CardTitle>
                <CardDescription className="font-medium text-slate-500">Configure your energy window below</CardDescription>
              </CardHeader>
              <CardContent className="p-6 md:p-10 space-y-6 md:space-y-8">
                <div className="space-y-4">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Step 1: Calendar Date</label>
                    {date && (
                      <Badge className="bg-emerald-50 text-emerald-600 border-none font-black text-[10px]">
                        {date.toLocaleDateString()}
                      </Badge>
                    )}
                  </div>
                  <div className="border border-slate-100 rounded-[2rem] p-2 md:p-4 bg-slate-50/30 flex justify-center overflow-hidden">
                    <Calendar
                      mode="single"
                      selected={date}
                      onSelect={setDate}
                      className="rounded-xl w-full"
                      disabled={isDateDisabled}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Step 2: Available Slots</label>
                    {slot && (
                      <Badge className="bg-emerald-50 text-emerald-600 border-none font-black text-[10px]">
                        {slot}
                      </Badge>
                    )}
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 md:gap-3">
                    {availableSlots.length > 0 ? (
                      availableSlots.map((s) => (
                        <Button
                          key={s}
                          variant={slot === s ? "default" : "outline"}
                          size="sm"
                          onClick={() => setSlot(s)}
                          className={cn(
                            "h-10 md:h-12 rounded-xl md:rounded-2xl font-bold transition-all border-slate-100 text-[10px] md:text-[11px]",
                            slot === s 
                              ? "bg-emerald-600 shadow-xl shadow-emerald-600/20 text-white border-transparent" 
                              : "text-slate-600 hover:bg-slate-50 hover:border-slate-200"
                          )}
                        >
                          {s}
                        </Button>
                      ))
                    ) : (
                      <div className="col-span-full p-4 bg-slate-50 rounded-xl text-center">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">No slots remaining for today</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between items-center px-1">
                    <label className="text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Step 3: Select Vehicle</label>
                  </div>
                  {isVehiclesLoading ? (
                    <div className="flex justify-center h-12"><Loader2 className="animate-spin text-primary" /></div>
                  ) : !vehicles || vehicles.length === 0 ? (
                    <div className="p-6 bg-red-50 rounded-[1.5rem] border border-red-100 text-center">
                       <Car className="h-6 w-6 text-red-400 mx-auto mb-2" />
                       <p className="text-[10px] font-black uppercase tracking-widest text-red-600">No vehicles registered</p>
                       <Button asChild variant="link" className="h-auto p-0 mt-1 text-[10px] font-bold text-red-500">
                          <Link href="/profile">Add vehicle in Profile</Link>
                       </Button>
                    </div>
                  ) : (
                    <Select value={selectedVehicleId} onValueChange={setSelectedVehicleId}>
                      <SelectTrigger className="h-12 md:h-14 rounded-xl md:rounded-2xl border-slate-200 bg-slate-50 px-4 md:px-6 font-bold shadow-inner">
                        <SelectValue placeholder="Choose a vehicle" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl">
                        {vehicles.map((v) => (
                          <SelectItem key={v.id} value={v.id} className="rounded-xl py-3">
                            <div className="flex items-center gap-2">
                               <span className="font-black">{v.vehicleNumber}</span>
                               <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">({v.type})</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                </div>

                <div className="pt-6 md:pt-10 border-t border-slate-100">
                  {!date || !slot || !selectedVehicleId ? (
                    <div className="mb-4 md:mb-6 p-4 bg-amber-50 rounded-2xl flex items-center gap-3 border border-amber-100/50">
                      <AlertCircle className="h-5 w-5 text-amber-500" />
                      <p className="text-[10px] md:text-[11px] font-bold text-amber-600 uppercase tracking-tight">Complete steps 1, 2 & 3 to unlock reservation</p>
                    </div>
                  ) : null}

                  <Button 
                    className={cn(
                      "w-full h-14 md:h-18 text-lg md:text-xl font-black rounded-[1.25rem] md:rounded-[1.5rem] transition-all duration-500 uppercase tracking-[0.15em]",
                      !date || !slot || !selectedVehicleId
                        ? "bg-slate-100 text-slate-300 cursor-not-allowed" 
                        : "bg-[#0F172A] hover:bg-emerald-600 text-white shadow-2xl shadow-slate-900/20"
                    )}
                    onClick={handleBooking}
                    disabled={bookingLoading || !date || !slot || !selectedVehicleId}
                  >
                    {bookingLoading ? (
                      <Loader2 className="h-7 w-7 animate-spin" />
                    ) : (
                      "Confirm Reservation"
                    )}
                  </Button>
                  <p className="text-[9px] md:text-[10px] text-center text-slate-400 mt-4 md:mt-6 font-bold uppercase tracking-widest opacity-60">
                    By confirming, you agree to our network usage and cancellation policy.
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
