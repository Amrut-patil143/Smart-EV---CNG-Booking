
"use client"

import { UserSidebar } from '@/components/layout/UserSidebar'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Navigation, 
  Search, 
  Locate, 
  Star, 
  ChevronRight, 
  Filter, 
  List,
  Map as MapIcon,
  X,
  Loader2
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useState, useMemo, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase'
import { collection, query, where } from 'firebase/firestore'
import { useToast } from '@/hooks/use-toast'

// Dynamically import the Map logic to isolate Leaflet.
const MapInstance = dynamic(
  () => import('./map-instance'),
  { 
    ssr: false,
    loading: () => <div className="h-full w-full bg-slate-100 animate-pulse flex items-center justify-center text-slate-400">Loading Map...</div>
  }
)

export default function MapPage() {
  const db = useFirestore();
  const { toast } = useToast();
  const [selectedStation, setSelectedStation] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [mounted, setMounted] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [mapCenter, setMapCenter] = useState<[number, number]>([20.5937, 78.9629]);
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const stationsQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'stations'), where('approvalStatus', '==', 'approved'));
  }, [db]);

  const { data: stations, isLoading } = useCollection(stationsQuery);

  // Map markers expect lat/lng
  const mapStations = useMemo(() => {
    const filtered = stations?.filter(s => 
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      s.address.toLowerCase().includes(searchTerm.toLowerCase())
    ) || [];

    return filtered.map(s => ({
      ...s,
      lat: s.latitude,
      lng: s.longitude,
      price: `₹${s.pricePerUnit}/unit`,
      status: s.status || 'Available',
      rating: 4.8 // Mock rating for UI consistency
    }));
  }, [stations, searchTerm]);

  // Stable callback to prevent MapInstance remounts
  const handleSelectStation = useCallback((station: any) => {
    setSelectedStation(station);
    if (station) {
      // Center map on the selected station
      setMapCenter([station.latitude, station.longitude]);
    }
  }, []);

  // Handle external navigation launch
  const handleLaunchNavigation = () => {
    if (!selectedStation) return;
    const url = `https://www.google.com/maps/dir/?api=1&destination=${selectedStation.latitude},${selectedStation.longitude}`;
    window.open(url, '_blank');
    toast({
      title: "Opening Directions",
      description: "Launching external navigation to station location."
    });
  };

  // Handle real-time user location fetch
  const handleLocateUser = () => {
    if (!navigator.geolocation) {
      toast({
        variant: "destructive",
        title: "Geolocation Error",
        description: "Your browser doesn't support geolocation services."
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords: [number, number] = [position.coords.latitude, position.coords.longitude];
        setMapCenter(coords);
        setUserLocation(coords);
        toast({
          title: "Location Verified",
          description: "Centering grid on your current coordinates."
        });
      },
      (error) => {
        toast({
          variant: "destructive",
          title: "Access Restricted",
          description: "Please enable location permissions to use this feature."
        });
      }
    );
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <UserSidebar />
      
      <main className="flex-1 flex flex-col relative h-full">
        {mounted ? (
          <>
            {/* Persistent Map Layer: Stays mounted in a stable container */}
            <div className="absolute inset-0 z-0">
              <MapInstance 
                stations={mapStations} 
                onSelectStation={handleSelectStation} 
                center={mapCenter}
                userLocation={userLocation}
              />
            </div>

            {/* Top Controls Overlay */}
            <div className="absolute top-20 lg:top-6 left-0 right-0 px-4 lg:px-6 z-[1001] pointer-events-none">
              <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-3 pointer-events-auto">
                <div className="flex-1 flex items-center bg-white/95 backdrop-blur-xl border border-slate-200/50 p-1.5 rounded-2xl shadow-2xl">
                  <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                    <Input 
                      placeholder="Search location or station..." 
                      className="pl-12 h-12 border-none bg-transparent focus-visible:ring-0 text-md placeholder:text-slate-400"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <div className="h-8 w-px bg-slate-200 mx-1 hidden sm:block" />
                  <Button 
                    variant="ghost" 
                    className="rounded-xl h-11 px-4 text-slate-600 font-bold hidden sm:flex items-center gap-2"
                  >
                    <Filter className="h-4 w-4" />
                    Filters
                  </Button>
                </div>

                <div className="bg-white/95 backdrop-blur-xl border border-slate-200/50 p-1 rounded-2xl shadow-2xl flex">
                  <Button 
                    variant={viewMode === 'map' ? 'default' : 'ghost'} 
                    size="icon" 
                    className={cn("h-12 w-12 rounded-xl transition-all", viewMode === 'map' ? "bg-emerald-500 shadow-lg shadow-emerald-500/20 text-white" : "text-slate-400")}
                    onClick={() => {
                      setViewMode('map');
                      if (selectedStation) {
                         setMapCenter([selectedStation.latitude, selectedStation.longitude]);
                      }
                    }}
                  >
                    <MapIcon className="h-5 w-5" />
                  </Button>
                  <Button 
                    variant={viewMode === 'list' ? 'default' : 'ghost'} 
                    size="icon" 
                    className={cn("h-12 w-12 rounded-xl transition-all", viewMode === 'list' ? "bg-emerald-500 shadow-lg shadow-emerald-500/20 text-white" : "text-slate-400")}
                    onClick={() => setViewMode('list')}
                  >
                    <List className="h-5 w-5" />
                  </Button>
                </div>
              </div>
            </div>

            {/* List View Overlay */}
            {viewMode === 'list' && (
              <div className="absolute inset-0 z-[1002] bg-slate-50 overflow-y-auto pt-40 px-6 pb-12 animate-in fade-in duration-300">
                <div className="max-w-4xl mx-auto space-y-4">
                  {isLoading ? (
                    <div className="flex flex-col items-center py-20 gap-4">
                      <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
                      <p className="font-bold text-slate-400 uppercase tracking-widest text-xs">Syncing Registry...</p>
                    </div>
                  ) : mapStations.length === 0 ? (
                    <div className="bg-white p-12 rounded-3xl text-center shadow-sm">
                      <MapIcon className="h-12 w-12 text-slate-200 mx-auto mb-4" />
                      <p className="font-bold text-slate-500">No approved stations found.</p>
                    </div>
                  ) : (
                    mapStations.map((station) => (
                      <Card key={station.id} className="border-none shadow-sm hover:shadow-md transition-all cursor-pointer rounded-2xl bg-white overflow-hidden group" onClick={() => {
                        handleSelectStation(station);
                        setViewMode('map');
                      }}>
                        <CardContent className="p-4 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <div className="h-16 w-16 rounded-xl bg-slate-100 overflow-hidden shadow-inner group-hover:scale-105 transition-transform duration-500">
                              <img 
                                src={station.imageUrl || `https://picsum.photos/seed/${station.id}/100/100`} 
                                className="w-full h-full object-cover" 
                                alt={station.name} 
                              />
                            </div>
                            <div>
                              <h4 className="font-bold text-slate-900 leading-tight">{station.name}</h4>
                              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600 mt-1">{station.type} • {station.status}</p>
                            </div>
                          </div>
                          <Button size="icon" variant="ghost" className="rounded-full text-slate-300">
                            <ChevronRight className="h-5 w-5" />
                          </Button>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </div>
            )}

            {/* Floating Controls */}
            {viewMode === 'map' && (
              <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-[1001]">
                <Button 
                  size="icon" 
                  className="h-12 w-12 rounded-2xl bg-white text-slate-600 hover:bg-slate-50 shadow-2xl border border-slate-200"
                  onClick={handleLocateUser}
                >
                  <Locate className="h-5 w-5" />
                </Button>
              </div>
            )}

            {/* Station Detail Panel */}
            {selectedStation && (
              <div className="absolute bottom-6 left-6 right-6 lg:left-auto lg:right-6 lg:bottom-12 lg:w-[400px] z-[1003] animate-in slide-in-from-bottom-10 duration-500">
                <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.3)] rounded-[2.5rem] overflow-hidden bg-white/95 backdrop-blur-xl">
                  <div className="h-44 relative group">
                    <img 
                      src={selectedStation.imageUrl || `https://picsum.photos/seed/${selectedStation.id}/800/400`} 
                      alt={selectedStation.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="absolute top-4 right-4 h-10 w-10 bg-black/20 backdrop-blur-md text-white hover:bg-black/40 rounded-full"
                      onClick={() => setSelectedStation(null)}
                    >
                      <X className="h-5 w-5" />
                    </Button>
                    <div className="absolute bottom-4 left-6">
                      <Badge className={cn(
                        "border-none font-black uppercase tracking-widest text-[9px] text-white shadow-lg px-3 py-1",
                        selectedStation.status === 'Active' || selectedStation.status === 'Available' ? "bg-emerald-500" : "bg-orange-500"
                      )}>
                        {selectedStation.status}
                      </Badge>
                    </div>
                  </div>

                  <CardContent className="p-8">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="font-bold text-2xl text-slate-900 tracking-tight leading-tight">{selectedStation.name}</h3>
                        <div className="flex items-center gap-1.5 mt-2 text-slate-500 text-sm font-medium">
                          <Navigation className="h-4 w-4 text-emerald-500" />
                          <span className="truncate max-w-[200px]">{selectedStation.address}</span>
                        </div>
                      </div>
                      <div className="flex items-center bg-amber-50 px-3 py-1.5 rounded-xl border border-amber-100 text-amber-600 font-bold text-sm">
                        <Star className="h-4 w-4 fill-amber-600 mr-1.5" />
                        {selectedStation.rating}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 mb-8">
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Pricing</p>
                        <p className="font-black text-emerald-600 text-lg">{selectedStation.price}</p>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                        <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Power</p>
                        <p className="font-black text-slate-900 text-lg">150 kW</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <Button asChild className="flex-1 bg-emerald-500 hover:bg-emerald-600 rounded-2xl font-black uppercase tracking-widest text-[11px] h-14 shadow-xl shadow-emerald-500/20 text-white">
                        <Link href={`/stations/${selectedStation.id}`}>Book Now</Link>
                      </Button>
                      <Button 
                        variant="outline" 
                        title="Get Directions"
                        className="h-14 w-14 rounded-2xl border-slate-200 hover:bg-slate-50" 
                        onClick={handleLaunchNavigation}
                      >
                        <Navigation className="h-6 w-6 text-emerald-500" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </>
        ) : (
          <div className="flex-1 bg-slate-100 animate-pulse flex items-center justify-center text-slate-400">
            Initializing interactive interface...
          </div>
        )}
      </main>
    </div>
  )
}
