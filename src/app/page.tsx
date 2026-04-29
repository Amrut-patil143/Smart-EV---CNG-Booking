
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

  // 1. Fetch user role to determine if they should be on this page
  const userDocRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'users', user.uid);
  }, [db, user]);
  
  const { data: userProfile, isLoading: isRoleLoading } = useDoc(userDocRef);

  useEffect(() => {
    setMounted(true);
  }, []);

  // 2. Guest Redirection: If no user identity is found, route to login immediately
  useEffect(() => {
    if (mounted && !isUserLoading && !user) {
      router.replace('/login');
    }
  }, [mounted, user, isUserLoading, router]);

  // 3. Role-Based Redirection: Send admins and owners to their respective terminals
  useEffect(() => {
    if (mounted && !isUserLoading && user && userProfile && !isRoleLoading) {
      if (userProfile.role === 'admin') {
        router.replace('/admin/dashboard');
      } else if (userProfile.role === 'station_owner') {
        router.replace('/owner/dashboard');
      }
      // Note: Regular 'user' (drivers) stay on this Discovery Dashboard
    }
  }, [mounted, user, userProfile, isRoleLoading, isUserLoading, router]);

  const stationsQuery = useMemoFirebase(() => {
    // Only fetch stations if we've confirmed this is a driver and they are authorized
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

  // 4. Global Security Gate: Show loader while verifying identity and role
  // This prevents any "flash" of the driver dashboard for guests, admins, or owners
  if (!mounted || isUserLoading || (user && isRoleLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
      </div>
    );
  }

  // If redirecting a non-driver, continue showing loader
  if (user && userProfile?.role && userProfile.role !== 'user') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-emerald-500" />
        <p className="font-black uppercase tracking-widest text-[10px] text-slate-400">Rerouting to your terminal...</p>
      </div>
    );
  }

  // If unauthenticated, the useEffect will trigger router.replace('/login')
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
        <section className="relative mb-10 overflow-hidden rounded-[2rem] shadow-2xl">
          <div className="absolute inset-0 gradient-header opacity-90" />
          <div className="absolute top-0 right-0 w-1/2 h-full bg-[url('https://picsum.photos/seed/bg/800/400')] bg-cover opacity-20 mix-blend-overlay" />
          
          <div className="relative p-8 lg:p-12 text-white">
            <Badge className="mb-4 bg-white/20 hover:bg-white/30 text-white border-none backdrop-blur-md">
              <TrendingUp className="mr-2 h-3 w-3" /> System Optimized
            </Badge>
            <h1 className="text-4xl lg:text-5xl font-bold font-headline mb-4">
              Welcome Back, <span className="text-emerald-300">{user?.displayName?.split(' ')[0] || "Driver"}</span>
            </h1>
            <p className="text-blue-50 text-lg max-w-xl mb-8 opacity-90">
              Your network is ready. Explore approved high-speed energy stations near you.
            </p>
            <Button 
              size="lg" 
              className="rounded-xl bg-white text-blue-600 hover:bg-blue-50 font-bold px-8 shadow-xl" 
              onClick={handleFindNearest}
              disabled={isLocating}
            >
              {isLocating ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Navigation className="mr-2 h-5 w-5" />}
              Find Nearest
            </Button>
          </div>
        </section>

        <section className="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((stat, idx) => (
            <Card key={idx} className="border-none shadow-sm hover:shadow-md transition-all rounded-[1.5rem]">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className={cn("p-3 rounded-2xl bg-slate-50", stat.color)}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                </div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{stat.title}</p>
                <h3 className="text-2xl font-bold font-headline mt-1 text-slate-900">{stat.value}</h3>
              </CardContent>
            </Card>
          ))}
        </section>

        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold font-headline text-slate-900">Approved Stations</h2>
            <Button variant="ghost" asChild className="text-emerald-600 font-bold hover:bg-emerald-50">
              <Link href="/stations">
                View All <ChevronRight className="ml-1 h-4 w-4" />
              </Link>
            </Button>
          </div>
          
          {isStationsLoading ? (
            <div className="flex justify-center py-10"><Loader2 className="animate-spin text-primary" /></div>
          ) : stations?.length === 0 ? (
            <div className="bg-white p-12 rounded-[2rem] text-center border">
              <p className="text-slate-500 font-medium">No approved stations available in your area yet.</p>
            </div>
          ) : (
            <div className="flex gap-6 overflow-x-auto pb-6 hide-scrollbar -mx-4 px-4 lg:-mx-0 lg:px-0">
              {stations?.map((station) => (
                <Card key={station.id} className="min-w-[300px] lg:min-w-[350px] overflow-hidden border-none shadow-md hover:shadow-xl transition-all duration-300 group rounded-[2rem]">
                  <div className="h-48 relative">
                    <img 
                      src={station.imageUrl || `https://picsum.photos/seed/${station.id}/800/600`} 
                      alt={station.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-4 left-4">
                      <Badge className="bg-emerald-500/90 backdrop-blur-md text-white border-none font-bold">
                        {station.type} Unit
                      </Badge>
                    </div>
                  </div>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-xl text-slate-900 truncate pr-2">{station.name}</h3>
                      <div className="flex items-center text-amber-500 font-bold text-sm">
                        <Star className="h-3 w-3 fill-amber-500 mr-1" />
                        4.8
                      </div>
                    </div>
                    <p className="text-slate-500 text-sm flex items-center gap-1 mb-6">
                      <MapPin className="h-3 w-3 text-emerald-500" />
                      {station.address}
                    </p>
                    
                    <div className="flex gap-3">
                      <Button asChild className="flex-1 bg-emerald-500 hover:bg-emerald-600 rounded-xl font-bold shadow-lg shadow-emerald-500/20">
                        <Link href={`/stations/${station.id}`}>Book Now</Link>
                      </Button>
                      <Button variant="outline" className="flex-1 rounded-xl font-bold border-slate-200">
                        Rate
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="border-none shadow-sm rounded-[2rem] bg-emerald-50/50">
            <CardContent className="p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="p-3 bg-white rounded-2xl shadow-sm text-emerald-500">
                  <ShieldCheck className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">Verified Safety</h3>
                  <p className="text-slate-500 text-sm">Every station is approved by administrators.</p>
                </div>
              </div>
              <p className="text-slate-600 leading-relaxed text-sm">
                ChargeConnect ensuring every live station meets our rigorous standards. We verify equipment status and location accuracy before any station becomes public.
              </p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm rounded-[2rem]">
            <CardContent className="p-8">
              <h3 className="text-xl font-bold text-slate-900 mb-6">Active Session</h3>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="flex items-center gap-4">
                  <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center">
                    <Zap className="h-5 w-5 text-emerald-600 animate-pulse" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">In Progress</p>
                    <p className="font-bold text-slate-900">Waiting for check-in</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-bold text-emerald-600 font-headline">0%</p>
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
