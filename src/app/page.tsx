
"use client"

import { UserSidebar } from '@/components/layout/UserSidebar'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Zap, 
  MapPin, 
  Ticket, 
  Clock, 
  Navigation, 
  Star, 
  ShieldCheck, 
  TrendingUp,
  ChevronRight,
  Loader2
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { cn } from '@/lib/utils'
import { useFirestore, useCollection, useMemoFirebase, useUser, useDoc } from '@/firebase'
import { collection, query, where, limit, doc } from 'firebase/firestore'
import { useToast } from '@/hooks/use-toast'

export default function UserDashboard() {
  const [mounted, setMounted] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const router = useRouter();
  const db = useFirestore();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);
  
  const { data: userProfile, isLoading: isRoleLoading } = useDoc(userDocRef);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !isUserLoading && !user) {
      router.replace('/login');
    }
  }, [mounted, user, isUserLoading, router]);

  useEffect(() => {
    if (mounted && !isUserLoading && user && userProfile && !isRoleLoading) {
      if (userProfile.role === 'admin') {
        router.replace('/admin/dashboard');
      } else if (userProfile.role === 'station_owner') {
        router.replace('/owner/dashboard');
      }
    }
  }, [mounted, user, userProfile, isRoleLoading, isUserLoading, router]);

  const stationsQuery = useMemoFirebase(() => {
    if (!db || !user || (userProfile && userProfile.role !== 'user')) return null;
    return query(
      collection(db, 'stations'), 
      where('approvalStatus', '==', 'approved'),
      limit(5)
    );
  }, [db, user, userProfile]);

  const { data: stations, isLoading: isStationsLoading } = useCollection(stationsQuery);

  const handleFindNearest = () => {
    if (!navigator.geolocation) {
      toast({
        variant: "destructive",
        title: "Geolocation Error",
        description: "Your browser doesn't support location services."
      });
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setIsLocating(false);
        router.push(`/stations?lat=${pos.coords.latitude}&lng=${pos.coords.longitude}&maxDist=60`);
      },
      (err) => {
        setIsLocating(false);
        toast({
          variant: "destructive",
          title: "Access Restricted",
          description: "Please allow location permissions to find nearby hubs."
        });
      }
    );
  };

  if (!mounted || isUserLoading || (user && isRoleLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (user && userProfile?.role && userProfile.role !== 'user') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-emerald-500" />
        <p className="font-black uppercase tracking-widest text-[10px] text-slate-400">Rerouting to your terminal...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
      </div>
    );
  }

  const stats = [
    { title: "Nearby Hubs", value: stations?.length?.toString() || "0", icon: MapPin, color: "text-blue-500" },
    { title: "Active Bookings", value: "2", icon: Ticket, color: "text-purple-500" },
    { title: "Fuel Type", value: "EV", icon: Zap, color: "text-emerald-500" },
    { title: "Availability", value: "24/7", icon: Clock, color: "text-orange-500" },
  ];

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <UserSidebar />
      
      <main className="flex-1 p-4 lg:p-8 pt-20 lg:pt-8 overflow-x-hidden">
        <section className="relative mb-8 md:mb-10 overflow-hidden rounded-[1.5rem] md:rounded-[2rem] shadow-2xl">
          <div className="absolute inset-0 gradient-header opacity-90" />
          <div className="absolute top-0 right-0 w-1/2 h-full bg-[url('https://picsum.photos/seed/bg/800/400')] bg-cover opacity-20 mix-blend-overlay" />
          
          <div className="relative p-6 md:p-12 text-white">
            <Badge className="mb-4 bg-white/20 hover:bg-white/30 text-white border-none backdrop-blur-md text-[10px] md:text-xs">
              <TrendingUp className="mr-2 h-3 w-3" /> System Optimized
            </Badge>
            <h1 className="text-3xl md:text-5xl font-bold font-headline mb-4 tracking-tight">
              Welcome Back, <br className="md:hidden" />
              <span className="text-emerald-300">{user?.displayName?.split(' ')[0] || "Driver"}</span>
            </h1>
            <p className="text-blue-50 text-base md:text-lg max-w-xl mb-8 opacity-90">
              Your network is ready. Explore approved high-speed energy stations near you.
            </p>
            <Button 
              size="lg" 
              className="w-full md:w-auto rounded-xl bg-white text-blue-600 hover:bg-blue-50 font-bold px-8 shadow-xl h-14 md:h-12" 
              onClick={handleFindNearest}
              disabled={isLocating}
            >
              {isLocating ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Navigation className="mr-2 h-5 w-5" />}
              Find Nearest Hub
            </Button>
          </div>
        </section>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6 mb-10 md:mb-12">
          {stats.map((stat, idx) => (
            <Card key={idx} className="border-none shadow-sm hover:shadow-md transition-all rounded-[1.25rem] md:rounded-[1.5rem]">
              <CardContent className="p-4 md:p-6">
                <div className="flex justify-between items-start mb-3 md:mb-4">
                  <div className={cn("p-2.5 md:p-3 rounded-xl md:rounded-2xl bg-slate-50", stat.color)}>
                    <stat.icon className="h-5 w-5 md:h-6 md:w-6" />
                  </div>
                </div>
                <p className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.title}</p>
                <h3 className="text-xl md:text-2xl font-bold font-headline mt-1 text-slate-900">{stat.value}</h3>
              </CardContent>
            </Card>
          ))}
        </section>

        <section className="mb-10 md:mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl md:text-2xl font-bold font-headline text-slate-900">Approved Stations</h2>
            <Button variant="ghost" asChild className="text-emerald-600 font-bold hover:bg-emerald-50 h-10 px-3">
              <Link href="/stations">
                View All <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
          
          {isStationsLoading ? (
            <div className="flex justify-center py-10"><Loader2 className="animate-spin text-primary" /></div>
          ) : stations?.length === 0 ? (
            <div className="bg-white p-12 rounded-[1.5rem] md:rounded-[2rem] text-center border">
              <p className="text-slate-500 font-medium">No approved stations available yet.</p>
            </div>
          ) : (
            <div className="flex gap-4 md:gap-6 overflow-x-auto pb-6 hide-scrollbar -mx-4 px-4 lg:-mx-0 lg:px-0">
              {stations?.map((station) => (
                <Card key={station.id} className="min-w-[280px] md:min-w-[350px] overflow-hidden border-none shadow-md hover:shadow-xl transition-all duration-300 group rounded-[1.5rem] md:rounded-[2rem]">
                  <div className="h-40 md:h-48 relative">
                    <img 
                      src={station.imageUrl || `https://picsum.photos/seed/${station.id}/800/600`} 
                      alt={station.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3">
                      <Badge className="bg-emerald-500/90 backdrop-blur-md text-white border-none font-bold text-[9px] md:text-[10px]">
                        {station.type} Unit
                      </Badge>
                    </div>
                  </div>
                  <CardContent className="p-5 md:p-6">
                    <div className="flex justify-between items-start mb-1 md:mb-2">
                      <h3 className="font-bold text-lg md:text-xl text-slate-900 truncate pr-2">{station.name}</h3>
                      <div className="flex items-center text-amber-500 font-bold text-xs md:text-sm">
                        <Star className="h-3 w-3 fill-amber-500 mr-1" />
                        4.8
                      </div>
                    </div>
                    <p className="text-slate-500 text-xs md:text-sm flex items-center gap-1 mb-5 md:mb-6">
                      <MapPin className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      <span className="truncate">{station.address}</span>
                    </p>
                    
                    <div className="flex gap-2 md:gap-3">
                      <Button asChild className="flex-1 bg-emerald-500 hover:bg-emerald-600 rounded-xl font-bold h-11 md:h-12 shadow-lg shadow-emerald-500/20 text-xs md:text-sm">
                        <Link href={`/stations/${station.id}`}>Book Now</Link>
                      </Button>
                      <Button asChild variant="outline" className="flex-1 rounded-xl font-bold border-slate-200 h-11 md:h-12 text-xs md:text-sm">
                        <Link href={`/stations/${station.id}`}>Details</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-8">
          <Card className="border-none shadow-sm rounded-[1.5rem] md:rounded-[2rem] bg-emerald-50/50">
            <CardContent className="p-6 md:p-8">
              <div className="flex items-center gap-4 mb-4 md:mb-6">
                <div className="p-3 bg-white rounded-2xl shadow-sm text-emerald-500">
                  <ShieldCheck className="h-6 w-6 md:h-8 md:w-8" />
                </div>
                <div>
                  <h3 className="text-lg md:text-xl font-bold text-slate-900">Verified Safety</h3>
                  <p className="text-slate-500 text-xs md:text-sm">Approved by ChargeConnect Admin</p>
                </div>
              </div>
              <p className="text-slate-600 leading-relaxed text-xs md:text-sm">
                Every station meets our rigorous equipment standards and location accuracy before becoming live on the grid.
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm rounded-[1.5rem] md:rounded-[2rem]">
            <CardContent className="p-6 md:p-8">
              <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-4 md:mb-6">Active Session Status</h3>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-3 md:gap-4">
                  <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                    <Zap className="h-5 w-5 text-emerald-600 animate-pulse" />
                  </div>
                  <div>
                    <p className="text-[10px] md:text-xs font-bold text-slate-400 uppercase tracking-widest">Session Grid</p>
                    <p className="font-bold text-sm md:text-base text-slate-900">No active delivery</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-lg md:text-xl font-bold text-emerald-600 font-headline">0%</p>
                  <p className="text-[10px] text-slate-400">Ready</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  )
}
