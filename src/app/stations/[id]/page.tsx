
"use client"

import { useParams, useRouter } from 'next/navigation'
import { Navbar } from '@/components/layout/Navbar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar } from '@/components/ui/calendar'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { MapPin, Zap, Fuel, ArrowLeft, Clock, ShieldCheck, ChevronRight, Loader2 } from 'lucide-react'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useToast } from '@/hooks/use-toast'
import { useFirestore, useDoc, useMemoFirebase } from '@/firebase'
import { doc } from 'firebase/firestore'

export default function StationDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { toast } = useToast();
  const db = useFirestore();
  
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

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-primary" /></div>;
  if (!station) return <div className="min-h-screen flex items-center justify-center">Station not found</div>;

  const handleBooking = async () => {
    if (!slot || !date) {
      toast({
        title: "Error",
        description: "Please select a date and a time slot.",
        variant: "destructive"
      });
      return;
    }

    setBookingLoading(true);
    setTimeout(() => {
      setBookingLoading(false);
      toast({
        title: "Success",
        description: "Booking confirmed! Redirecting to your bookings...",
      });
      router.push('/bookings');
    }, 1500);
  };

  const slots = ["09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM"];

  const isDateDisabled = (day: Date) => {
    if (!mounted) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const sevenDaysFromNow = new Date(today);
    sevenDaysFromNow.setDate(today.getDate() + 7);
    return day < today || day > sevenDaysFromNow;
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 container px-4 py-8 mx-auto max-w-5xl">
        <Link href="/" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to stations
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="relative h-80 rounded-2xl overflow-hidden shadow-lg">
              <img 
                src={station.imageUrl || `https://picsum.photos/seed/${station.id}/1200/800`} 
                alt={station.name}
                className="w-full h-full object-cover"
              />
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-6 text-white">
                <div className="flex gap-2 mb-2">
                  <Badge variant="secondary" className="bg-secondary text-secondary-foreground">{station.type}</Badge>
                  <Badge variant="outline" className="text-white border-white/40">{station.status}</Badge>
                </div>
                <h1 className="text-3xl font-bold font-headline mb-1">{station.name}</h1>
                <p className="flex items-center text-white/80"><MapPin className="mr-1 h-4 w-4" /> {station.address}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <Card className="bg-primary/5 border-none shadow-sm">
                <CardContent className="p-4 flex flex-col items-center text-center">
                  <div className="bg-primary/10 p-2 rounded-full mb-2">
                    {station.type.includes('EV') ? <Zap className="h-6 w-6 text-primary" /> : <Fuel className="h-6 w-6 text-secondary" />}
                  </div>
                  <p className="text-xs text-muted-foreground uppercase font-bold">Capacity</p>
                  <p className="text-xl font-bold">{station.totalPoints} Slots</p>
                </CardContent>
              </Card>
              <Card className="bg-secondary/5 border-none shadow-sm">
                <CardContent className="p-4 flex flex-col items-center text-center">
                  <div className="bg-secondary/10 p-2 rounded-full mb-2">
                    <Clock className="h-6 w-6 text-secondary" />
                  </div>
                  <p className="text-xs text-muted-foreground uppercase font-bold">Price</p>
                  <p className="text-xl font-bold">${station.pricePerUnit}<span className="text-sm font-normal">/unit</span></p>
                </CardContent>
              </Card>
              <Card className="bg-accent border-none shadow-sm">
                <CardContent className="p-4 flex flex-col items-center text-center">
                  <div className="bg-primary/10 p-2 rounded-full mb-2">
                    <ShieldCheck className="h-6 w-6 text-primary" />
                  </div>
                  <p className="text-xs text-muted-foreground uppercase font-bold">Verified</p>
                  <p className="text-xl font-bold">Premium</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="font-headline">About this Station</CardTitle>
                <CardDescription>Experience premium refueling services at {station.name}.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-muted-foreground">
                  Conveniently located at {station.address}, this station offers top-of-the-line {station.type === 'BOTH' ? 'charging and CNG pumps' : station.type === 'EV' ? 'EV chargers' : 'CNG pumps'}. Open 24/7 with round-the-clock security and clean amenities.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline">CCTV Monitored</Badge>
                  <Badge variant="outline">Cafeteria Nearby</Badge>
                  <Badge variant="outline">Restrooms</Badge>
                  <Badge variant="outline">Fast Charging</Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="sticky top-24 shadow-xl border-primary/20">
              <CardHeader>
                <CardTitle className="font-headline">Reserve a Slot</CardTitle>
                <CardDescription>Select your preferred time</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="text-sm font-medium mb-2 block">Choose Date</label>
                  <div className="border rounded-md p-1">
                    {mounted ? (
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={setDate}
                        className="rounded-md"
                        disabled={isDateDisabled}
                      />
                    ) : (
                      <div className="h-[300px] flex items-center justify-center text-slate-400">Loading calendar...</div>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Available Time Slots</label>
                  <div className="grid grid-cols-2 gap-2">
                    {slots.map((s) => (
                      <Button
                        key={s}
                        variant={slot === s ? "default" : "outline"}
                        size="sm"
                        onClick={() => setSlot(s)}
                        className="text-xs"
                        suppressHydrationWarning
                      >
                        {s}
                      </Button>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-sm text-muted-foreground">Estimated Total</span>
                    <span className="text-2xl font-bold font-headline text-primary">${(station.pricePerUnit * 10).toFixed(2)}</span>
                  </div>
                  <Button 
                    className="w-full h-12 text-lg font-bold" 
                    onClick={handleBooking}
                    disabled={bookingLoading || !mounted}
                    suppressHydrationWarning
                  >
                    {bookingLoading ? "Confirming..." : "Book Now"}
                  </Button>
                  <p className="text-[10px] text-center text-muted-foreground mt-2">
                    By clicking book, you agree to our terms of service and no-show policy.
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
