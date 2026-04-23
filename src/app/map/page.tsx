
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
  Zap, 
  Fuel as FuelIcon, 
  ChevronRight, 
  Filter, 
  List,
  Map as MapIcon,
  X
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useState, useEffect, useMemo } from 'react'
import { cn } from '@/lib/utils'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import 'leaflet/dist/leaflet.css'

// Dynamically import the Map components to avoid SSR issues with Leaflet
const MapContainer = dynamic(
  () => import('react-leaflet').then((mod) => mod.MapContainer),
  { ssr: false }
)
const TileLayer = dynamic(
  () => import('react-leaflet').then((mod) => mod.TileLayer),
  { ssr: false }
)
const Marker = dynamic(
  () => import('react-leaflet').then((mod) => mod.Marker),
  { ssr: false }
)
const Popup = dynamic(
  () => import('react-leaflet').then((mod) => mod.Popup),
  { ssr: false }
)

export default function MapPage() {
  const [mounted, setMounted] = useState(false);
  const [selectedStation, setSelectedStation] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [L, setL] = useState<any>(null);

  useEffect(() => {
    setMounted(true);
    // Import Leaflet on the client side
    const initLeaflet = async () => {
      const leaflet = await import('leaflet');
      // Fix for default marker icons in Leaflet with Next.js
      delete (leaflet.default.Icon.Default.prototype as any)._getIconUrl;
      leaflet.default.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
      });
      setL(leaflet.default);
    };
    initLeaflet();
  }, []);

  const stations = useMemo(() => [
    { id: 1, name: 'EcoCharge Hub Central', lat: 40.7128, lng: -74.0060, type: 'EV', rating: 4.8, price: '$0.25/kWh', status: 'Available' },
    { id: 2, name: 'FastCNG Express', lat: 40.7300, lng: -73.9950, type: 'CNG', rating: 4.5, price: '$1.15/kg', status: 'Available' },
    { id: 3, name: 'GreenRefuel Plaza', lat: 40.7200, lng: -74.0100, type: 'BOTH', rating: 4.9, price: '$0.30/kWh', status: 'Available' },
    { id: 4, name: 'VoltStream Station', lat: 40.7400, lng: -74.0200, type: 'EV', rating: 4.2, price: '$0.22/kWh', status: 'Full' },
    { id: 5, name: 'Industrial Power', lat: 40.7500, lng: -73.9800, type: 'EV', rating: 4.6, price: '$0.28/kWh', status: 'Maintenance' },
  ], []);

  // Custom Icon generator for Leaflet
  const createCustomIcon = useMemo(() => (station: any) => {
    if (!L) return null;
    
    const color = station.status === 'Available' ? '#10b981' : station.status === 'Full' ? '#f97316' : '#94a3b8';
    const iconHtml = `
      <div class="flex items-center justify-center w-10 h-10 rounded-2xl bg-white border-2 border-white shadow-xl overflow-hidden" style="background-color: ${color}">
        ${station.type === 'EV' ? '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-zap"><path d="M4 14.71 13.06 4.31a1.01 1.01 0 0 1 1.54.13l.31.42a1 1 0 0 1-.13 1.29l-4.5 3.56a1 1 0 0 0-.31.78l.42 6.51a1 1 0 0 1-1.54.13l-.31-.42a1 1 0 0 1 .13-1.29l4.5-3.56a1 1 0 0 0 .31-.78l-.42-6.51z"></path></svg>' : '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-fuel"><line x1="3" x2="15" y1="22" y2="22"></line><line x1="4" x2="14" y1="9" y2="9"></line><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"></path><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"></path></svg>'}
      </div>
    `;

    return new L.DivIcon({
      html: iconHtml,
      className: 'custom-marker',
      iconSize: [40, 40],
      iconAnchor: [20, 40],
    });
  }, [L]);

  if (!mounted || !L) return null;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden" suppressHydrationWarning>
      <UserSidebar />
      
      <main className="flex-1 flex flex-col relative h-full">
        {/* Top Controls Overlay */}
        <div className="absolute top-20 lg:top-6 left-0 right-0 px-4 lg:px-6 z-[1000] pointer-events-none">
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-3 pointer-events-auto">
            {/* Search Bar Group */}
            <div className="flex-1 flex items-center bg-white/95 backdrop-blur-xl border border-slate-200/50 p-1.5 rounded-2xl shadow-2xl">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input 
                  placeholder="Search location or station..." 
                  className="pl-12 h-12 border-none bg-transparent focus-visible:ring-0 text-md placeholder:text-slate-400"
                />
              </div>
              <div className="h-8 w-px bg-slate-200 mx-1 hidden sm:block" />
              <Button variant="ghost" className="rounded-xl h-11 px-4 text-slate-600 font-bold hidden sm:flex items-center gap-2">
                <Filter className="h-4 w-4" />
                Filters
              </Button>
            </div>

            {/* View Toggle */}
            <div className="bg-white/95 backdrop-blur-xl border border-slate-200/50 p-1 rounded-2xl shadow-2xl flex">
              <Button 
                variant={viewMode === 'map' ? 'default' : 'ghost'} 
                size="icon" 
                className={cn("h-12 w-12 rounded-xl transition-all", viewMode === 'map' ? "bg-emerald-500 shadow-lg shadow-emerald-500/20 text-white" : "text-slate-400")}
                onClick={() => setViewMode('map')}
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

        {/* Map API Section */}
        <div className="flex-1 relative bg-slate-100">
          {viewMode === 'map' ? (
            <MapContainer 
              key="chargeconnect-map"
              center={[40.7128, -74.0060]} 
              zoom={13} 
              style={{ height: '100%', width: '100%' }}
              zoomControl={false}
              className="z-10"
            >
              <TileLayer
                url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
              />
              {stations.map((station) => (
                <Marker 
                  key={`marker-${station.id}`} 
                  position={[station.lat, station.lng]} 
                  icon={createCustomIcon(station) as any}
                  eventHandlers={{
                    click: () => setSelectedStation(station),
                  }}
                >
                  <Popup className="custom-popup">
                    <div className="p-1">
                      <p className="font-bold text-slate-900">{station.name}</p>
                      <p className="text-xs text-emerald-600 font-bold">{station.price}</p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </MapContainer>
          ) : (
            <div className="h-full overflow-y-auto pt-40 px-6 max-w-4xl mx-auto space-y-4 pb-12">
               {stations.map((station) => (
                  <Card key={station.id} className="border-none shadow-sm hover:shadow-md transition-all cursor-pointer" onClick={() => setSelectedStation(station)}>
                    <CardContent className="p-6 flex items-center justify-between">
                       <div className="flex items-center gap-4">
                         <div className="h-16 w-16 rounded-2xl bg-slate-100 overflow-hidden">
                            <img src={`https://picsum.photos/seed/list-${station.id}/100/100`} className="w-full h-full object-cover" alt={station.name} />
                         </div>
                         <div>
                            <h4 className="font-bold text-slate-900">{station.name}</h4>
                            <p className="text-sm text-slate-500">{station.type} • {station.status}</p>
                         </div>
                       </div>
                       <Button size="icon" variant="ghost" className="rounded-full">
                         <ChevronRight className="h-5 w-5 text-slate-300" />
                       </Button>
                    </CardContent>
                  </Card>
               ))}
            </div>
          )}
        </div>

        {/* Map Controls */}
        <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-[1000]">
          <Button size="icon" className="h-12 w-12 rounded-2xl bg-white text-slate-600 hover:bg-slate-50 shadow-2xl border border-slate-200">
            <Locate className="h-5 w-5" />
          </Button>
        </div>

        {/* Station Detail Panel */}
        {selectedStation && (
          <div className="absolute bottom-6 left-6 right-6 lg:left-auto lg:right-6 lg:bottom-12 lg:w-[400px] z-[1001] animate-in slide-in-from-bottom-10 duration-500">
            <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.3)] rounded-[2.5rem] overflow-hidden bg-white/95 backdrop-blur-xl">
              <div className="h-44 relative group">
                <img 
                  src={`https://picsum.photos/seed/detail-${selectedStation.id}/800/400`} 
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
                    "border-none font-bold text-white shadow-lg",
                    selectedStation.status === 'Available' ? "bg-emerald-500" : "bg-orange-500"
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
                      <span>0.8 miles away • Downtown</span>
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
                  <Button asChild className="flex-1 bg-emerald-500 hover:bg-emerald-600 rounded-2xl font-bold h-14 text-lg shadow-xl shadow-emerald-500/20 text-white">
                    <Link href={`/stations/st-${selectedStation.id}`}>Book Now</Link>
                  </Button>
                  <Button variant="outline" className="h-14 w-14 rounded-2xl border-slate-200 hover:bg-slate-50">
                    <Navigation className="h-6 w-6 text-emerald-500" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  )
}
