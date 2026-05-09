
"use client"

import { UserSidebar } from '@/components/layout/UserSidebar'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Search, MapPin, Zap, Star, Filter, Loader2, Fuel as FuelIcon, Navigation } from 'lucide-react'
import { useState, useEffect, Suspense, useMemo, use } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase'
import { collection, query, where } from 'firebase/firestore'
import { calculateDistance } from '@/lib/utils'

function StationsListContent({ searchParams }: { searchParams: Promise<{ lat?: string, lng?: string, maxDist?: string }> }) {
  const db = useFirestore();
  const router = useRouter();
  const params = use(searchParams);
  const { user, isUserLoading } = useUser();
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'EV' | 'CNG'>('ALL');
  const [currentCoords, setCurrentCoords] = useState<{lat: number, lng: number} | null>(null);

  const userLatParam = params.lat;
  const userLngParam = params.lng;
  const maxDist = params.maxDist;

  useEffect(() => {
    setMounted(true);
    // Attempt to get user location for distance calculation even if not in proximity mode
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setCurrentCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => console.log("Location access denied for distance calculations.")
      );
    }
  }, []);

  useEffect(() => {
    if (mounted && !isUserLoading && !user) {
      router.push('/login');
    }
  }, [mounted, user, isUserLoading, router]);

  const stationsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'stations'), where('approvalStatus', '==', 'approved'));
  }, [db]);

  const { data: stations, isLoading } = useCollection(stationsQuery);

  // Determine the reference point for distance calculations
  const refLat = userLatParam ? Number(userLatParam) : currentCoords?.lat;
  const refLng = userLngParam ? Number(userLngParam) : currentCoords?.lng;

  const filteredStations = useMemo(() => {
    if (!stations) return [];
    
    return stations.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            s.address.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'ALL' || s.type === filterType || s.type === 'BOTH';
      
      let matchesProximity = true;
      if (userLatParam && userLngParam && maxDist) {
        const dist = calculateDistance(Number(userLatParam), Number(userLngParam), s.latitude, s.longitude);
        matchesProximity = dist <= Number(maxDist);
      }

      return matchesSearch && matchesType && matchesProximity;
    }).map(s => {
      // Inject distance for UI
      const dist = (refLat && refLng) ? calculateDistance(refLat, refLng, s.latitude, s.longitude) : null;
      return { ...s, distance: dist };
    });
  }, [stations, searchTerm, filterType, userLatParam, userLngParam, maxDist, refLat, refLng]);

  if (!mounted || isUserLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <UserSidebar />
      <main className="flex-1 p-4 lg:p-8 pt-20 lg:pt-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold font-headline text-slate-900">Energy Stations</h1>
              <p className="text-slate-500">
                {userLatParam && userLngParam ? `Showing hubs within ${maxDist}km of your location` : 'Find and book the nearest available charging or fueling point'}
              </p>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto">
              <div className="relative flex-1 md:w-80">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  placeholder="Search stations..." 
                  className="pl-10 rounded-xl"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              {userLatParam && (
                <Button 
                  variant="outline" 
                  className="rounded-xl border-emerald-200 text-emerald-600 bg-emerald-50"
                  onClick={() => router.push('/stations')}
                >
                  Clear Nearby
                </Button>
              )}
            </div>
          </div>

          <div className="flex gap-2 pb-2 overflow-x-auto hide-scrollbar">
            {(['ALL', 'EV', 'CNG'] as const).map((type) => (
              <Button 
                key={type}
                variant={filterType === type ? 'default' : 'outline'}
                className="rounded-full px-6 font-bold"
                onClick={() => setFilterType(type)}
              >
                {type === 'ALL' ? 'All Types' : type === 'EV' ? 'EV Charging' : 'CNG Fueling'}
              </Button>
            ))}
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
              <p className="text-slate-400 font-bold animate-pulse">Syncing Network...</p>
            </div>
          ) : !filteredStations || filteredStations.length === 0 ? (
            <div className="bg-white p-20 rounded-[3rem] text-center border-2 border-dashed border-slate-100">
               <MapPin className="h-12 w-12 text-slate-200 mx-auto mb-4" />
               <p className="text-slate-500 font-bold">No approved stations matching your criteria.</p>
               {userLatParam && <Button onClick={() => router.push('/stations')} variant="link" className="mt-2 text-emerald-600 font-bold">Show global network</Button>}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredStations.map((station) => (
                <Card key={station.id} className="overflow-hidden border-none shadow-sm hover:shadow-2xl transition-all duration-500 group rounded-[2.5rem] bg-white">
                  <div className="h-56 relative overflow-hidden">
                    <img 
                      src={station.imageUrl || `https://picsum.photos/seed/${station.id}/800/600`} 
                      alt={station.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute top-4 left-4 flex flex-col gap-2">
                      <Badge className="bg-white/90 backdrop-blur-md text-slate-900 border-none font-black px-4 py-1.5 uppercase tracking-widest text-[10px] w-fit">
                        {station.type === 'BOTH' ? 'Hybrid Hub' : station.type === 'EV' ? 'EV Power' : 'CNG Station'}
                      </Badge>
                      {station.distance !== null && (
                        <Badge className="bg-emerald-500/90 backdrop-blur-md text-white border-none font-black px-3 py-1 text-[9px] uppercase tracking-widest flex items-center gap-1 w-fit shadow-lg">
                          <Navigation className="h-2.5 w-2.5" />
                          {station.distance.toFixed(1)} KM
                        </Badge>
                      )}
                    </div>
                  </div>
                  <CardContent className="p-8">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="font-bold text-2xl text-slate-900 tracking-tight leading-tight group-hover:text-emerald-600 transition-colors">{station.name}</h3>
                      <div className="flex items-center text-amber-500 font-black text-sm bg-amber-50 px-2 py-1 rounded-lg">
                        <Star className="h-3.5 w-3.5 fill-amber-500 mr-1" />
                        4.8
                      </div>
                    </div>
                    <p className="text-slate-500 text-sm flex items-center gap-2 mb-8 font-medium">
                      <MapPin className="h-4 w-4 text-emerald-500" />
                      {station.address}
                    </p>
                    
                    <div className="flex gap-3">
                      <Button asChild className="flex-1 bg-[#0F172A] hover:bg-emerald-600 rounded-2xl font-black uppercase tracking-widest text-[10px] h-12 shadow-xl shadow-slate-900/10 text-white transition-all duration-300">
                        <Link href={`/stations/${station.id}`}>Book Slot</Link>
                      </Button>
                      <Button asChild variant="outline" className="flex-1 rounded-2xl font-black uppercase tracking-widest text-[10px] h-12 border-slate-200 hover:bg-slate-50">
                        <Link href={`/stations/${station.id}`}>View Info</Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default function StationsListPage({ searchParams }: { searchParams: Promise<{ lat?: string, lng?: string, maxDist?: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 className="h-10 w-10 animate-spin text-emerald-500" /></div>}>
      <StationsListContent searchParams={searchParams} />
    </Suspense>
  )
}
