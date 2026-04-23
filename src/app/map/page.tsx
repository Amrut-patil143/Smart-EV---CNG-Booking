
"use client"

import { UserSidebar } from '@/components/layout/UserSidebar'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Map as MapIcon, 
  Navigation, 
  Search, 
  Layers, 
  Locate, 
  Plus, 
  Minus,
  Star,
  Zap,
  Fuel as FuelIcon,
  ChevronRight,
  Filter,
  List
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils'

export default function MapPage() {
  const [mounted, setMounted] = useState(false);
  const [selectedStation, setSelectedStation] = useState<any>(null);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  useEffect(() => {
    setMounted(true);
  }, []);

  const stations = [
    { id: 1, name: 'EcoCharge Hub Central', lat: 42, lng: 38, type: 'EV', rating: 4.8, price: '$0.25/kWh', status: 'Available' },
    { id: 2, name: 'FastCNG Express', lat: 58, lng: 45, type: 'CNG', rating: 4.5, price: '$1.15/kg', status: 'Available' },
    { id: 3, name: 'GreenRefuel Plaza', lat: 35, lng: 62, type: 'BOTH', rating: 4.9, price: '$0.30/kWh', status: 'Available' },
    { id: 4, name: 'VoltStream Station', lat: 65, lng: 28, type: 'EV', rating: 4.2, price: '$0.22/kWh', status: 'Full' },
    { id: 5, name: 'Industrial Power', lat: 72, lng: 55, type: 'EV', rating: 4.6, price: '$0.28/kWh', status: 'Maintenance' },
  ];

  if (!mounted) return null;

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      <UserSidebar />
      
      <main className="flex-1 flex flex-col relative h-full">
        {/* Top Controls Overlay */}
        <div className="absolute top-20 lg:top-6 left-0 right-0 px-4 lg:px-6 z-20 pointer-events-none">
          <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-3 pointer-events-auto">
            {/* Search Bar Group */}
            <div className="flex-1 flex items-center bg-white/90 backdrop-blur-xl border border-slate-200/50 p-1.5 rounded-2xl shadow-2xl">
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
            <div className="bg-white/90 backdrop-blur-xl border border-slate-200/50 p-1 rounded-2xl shadow-2xl flex">
              <Button 
                variant={viewMode === 'map' ? 'default' : 'ghost'} 
                size="icon" 
                className={cn("h-12 w-12 rounded-xl transition-all", viewMode === 'map' ? "bg-emerald-500 shadow-lg shadow-emerald-500/20" : "")}
                onClick={() => setViewMode('map')}
              >
                <MapIcon className="h-5 w-5" />
              </Button>
              <Button 
                variant={viewMode === 'list' ? 'default' : 'ghost'} 
                size="icon" 
                className={cn("h-12 w-12 rounded-xl transition-all", viewMode === 'list' ? "bg-emerald-500 shadow-lg shadow-emerald-500/20" : "")}
                onClick={() => setViewMode('list')}
              >
                <List className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Map Canvas Area */}
        <div className="flex-1 relative bg-slate-200">
          <div 
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-700"
            style={{ 
              backgroundImage: `url('https://picsum.photos/seed/ev-map-dark/1920/1080')`,
              filter: 'brightness(0.9) contrast(1.1)'
            }}
          />
          {/* Subtle Grid Overlay */}
          <div className="absolute inset-0 bg-[radial-gradient(#94a3b8_1px,transparent_1px)] [background-size:60px_60px] opacity-10" />

          {/* User Location Pulse */}
          <div className="absolute top-[50%] left-[50%] -translate-x-1/2 -translate-y-1/2 z-10">
            <div className="relative">
              <div className="absolute inset-0 h-8 w-8 bg-blue-500/30 rounded-full animate-ping" />
              <div className="h-8 w-8 bg-blue-500 rounded-full border-4 border-white shadow-xl flex items-center justify-center">
                <div className="h-2 w-2 bg-white rounded-full" />
              </div>
            </div>
          </div>

          {/* Map Pins */}
          {viewMode === 'map' && stations.map((station) => (
            <div 
              key={station.id}
              className="absolute z-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 group"
              style={{ top: `${station.lat}%`, left: `${station.lng}%` }}
              onClick={() => setSelectedStation(station)}
            >
              <div className={cn(
                "h-12 w-12 rounded-2xl flex items-center justify-center text-white shadow-2xl transition-all duration-500 border-2 border-white",
                station.status === 'Available' ? "bg-emerald-500" : station.status === 'Full' ? "bg-orange-500" : "bg-slate-400",
                selectedStation?.id === station.id ? "scale-125 ring-4 ring-emerald-500/30 -translate-y-2" : "hover:scale-110 hover:-translate-y-1"
              )}>
                {station.type === 'EV' ? <Zap className="h-6 w-6" /> : <FuelIcon className="h-6 w-6" />}
              </div>
              {/* Tooltip Label */}
              <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                <div className="bg-slate-900 text-white text-[10px] font-bold px-2 py-1 rounded shadow-xl whitespace-nowrap">
                  {station.name}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Map Controls (Floating Sidebar style) */}
        <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col gap-3 z-20">
          <div className="flex flex-col bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden">
            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-none hover:bg-slate-50 border-b">
              <Plus className="h-5 w-5 text-slate-600" />
            </Button>
            <Button variant="ghost" size="icon" className="h-12 w-12 rounded-none hover:bg-slate-50">
              <Minus className="h-5 w-5 text-slate-600" />
            </Button>
          </div>
          <Button size="icon" className="h-12 w-12 rounded-2xl bg-white text-slate-600 hover:bg-slate-50 shadow-2xl border border-slate-200">
            <Locate className="h-5 w-5" />
          </Button>
          <Button size="icon" className="h-12 w-12 rounded-2xl bg-white text-slate-600 hover:bg-slate-50 shadow-2xl border border-slate-200">
            <Layers className="h-5 w-5" />
          </Button>
        </div>

        {/* Station Detail Panel (Responsive) */}
        {selectedStation && (
          <div className="absolute bottom-6 left-6 right-6 lg:left-auto lg:right-6 lg:bottom-12 lg:w-[400px] z-30 animate-in slide-in-from-bottom-10 duration-500">
            <Card className="border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.3)] rounded-[2.5rem] overflow-hidden bg-white/95 backdrop-blur-xl">
              <div className="h-40 relative group">
                <img 
                  src={`https://picsum.photos/seed/${selectedStation.id}/800/400`} 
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
                  <Plus className="h-6 w-6 rotate-45" />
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
                  <Button asChild className="flex-1 bg-emerald-500 hover:bg-emerald-600 rounded-2xl font-bold h-14 text-lg shadow-xl shadow-emerald-500/20">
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

        {/* Mobile Station Slider (Bottom Sheet Simulation) */}
        {!selectedStation && viewMode === 'map' && (
          <div className="absolute bottom-6 left-6 right-6 lg:hidden z-20">
             <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2">
                {stations.slice(0, 3).map((station) => (
                  <Card 
                    key={station.id} 
                    className="min-w-[280px] border-none shadow-2xl rounded-[2rem] overflow-hidden bg-white/95 backdrop-blur-md cursor-pointer active:scale-95 transition-transform"
                    onClick={() => setSelectedStation(station)}
                  >
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className="h-16 w-16 rounded-2xl bg-slate-100 flex-shrink-0 overflow-hidden">
                        <img src={`https://picsum.photos/seed/thumb-${station.id}/100/100`} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-slate-900 truncate">{station.name}</h4>
                        <p className="text-xs text-emerald-600 font-bold">{station.price}</p>
                      </div>
                      <Button size="icon" variant="ghost" className="rounded-full">
                        <ChevronRight className="h-5 w-5 text-slate-300" />
                      </Button>
                    </CardContent>
                  </Card>
                ))}
             </div>
          </div>
        )}
      </main>
    </div>
  )
}

function Link({ href, children, ...props }: any) {
  return <a href={href} {...props}>{children}</a>
}
