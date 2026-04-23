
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
  ChevronRight
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useState, useEffect } from 'react'

export default function MapPage() {
  const [mounted, setMounted] = useState(false);
  const [selectedStation, setSelectedStation] = useState<any>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const stations = [
    { id: 1, name: 'EcoCharge Hub Central', lat: 35, lng: 40, type: 'EV', rating: 4.8, price: '$0.25/kWh' },
    { id: 2, name: 'FastCNG Express', lat: 55, lng: 45, type: 'CNG', rating: 4.5, price: '$1.15/kg' },
    { id: 3, name: 'GreenRefuel Plaza', lat: 40, lng: 65, type: 'BOTH', rating: 4.9, price: '$0.30/kWh' },
    { id: 4, name: 'VoltStream Station', lat: 70, lng: 30, type: 'EV', rating: 4.7, price: '$0.22/kWh' },
  ];

  if (!mounted) return null;

  return (
    <div className="flex min-h-screen bg-slate-50">
      <UserSidebar />
      <main className="flex-1 flex flex-col pt-16 lg:pt-0 h-screen overflow-hidden relative">
        {/* Map Canvas (Simulated) */}
        <div className="absolute inset-0 z-0 bg-slate-200 overflow-hidden">
          <div 
            className="w-full h-full bg-cover bg-center transition-all duration-1000 grayscale-[0.5] contrast-[1.1]"
            style={{ 
              backgroundImage: `url('https://picsum.photos/seed/map-pro/1600/1200')`,
              backgroundColor: '#e2e8f0'
            }}
          />
          {/* Subtle Grid Overlay for "Map" feel */}
          <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] [background-size:40px_40px] opacity-20" />
        </div>

        {/* Floating Search Bar */}
        <div className="absolute top-6 left-1/2 -translate-x-1/2 w-full max-w-xl px-4 z-20">
          <div className="bg-white/90 backdrop-blur-xl border border-slate-200 p-1.5 rounded-2xl shadow-2xl flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input 
                placeholder="Search by city, station, or address..." 
                className="pl-12 h-12 border-none bg-transparent focus-visible:ring-0 text-lg placeholder:text-slate-400"
              />
            </div>
            <Button size="icon" variant="ghost" className="rounded-xl h-12 w-12 text-slate-500 hover:bg-slate-100">
              <Layers className="h-5 w-5" />
            </Button>
            <Button className="rounded-xl h-12 px-6 bg-emerald-500 hover:bg-emerald-600 shadow-lg shadow-emerald-500/20 font-bold">
              Find
            </Button>
          </div>
        </div>

        {/* Map Pins */}
        {stations.map((station) => (
          <div 
            key={station.id}
            className="absolute z-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer group"
            style={{ top: `${station.lat}%`, left: `${station.lng}%` }}
            onClick={() => setSelectedStation(station)}
          >
            <div className={`
              h-12 w-12 rounded-2xl flex items-center justify-center text-white shadow-xl transition-all duration-300
              ${station.type === 'EV' ? 'bg-primary' : station.type === 'CNG' ? 'bg-orange-500' : 'bg-emerald-500'}
              hover:scale-110 hover:-translate-y-1 hover:ring-4 hover:ring-white/50
              ${selectedStation?.id === station.id ? 'scale-125 ring-4 ring-white shadow-2xl z-20' : ''}
            `}>
              {station.type === 'EV' ? <Zap className="h-6 w-6" /> : <FuelIcon className="h-6 w-6" />}
            </div>
            {/* Minimal Label */}
            <div className="mt-2 bg-white px-3 py-1 rounded-full shadow-lg border border-slate-100 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap font-bold text-xs text-slate-900">
              {station.name}
            </div>
          </div>
        ))}

        {/* Map Controls */}
        <div className="absolute right-6 bottom-32 lg:bottom-12 flex flex-col gap-3 z-20">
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
        </div>

        {/* Station Detail Drawer (Conditional) */}
        {selectedStation && (
          <div className="absolute bottom-6 left-6 right-6 lg:left-auto lg:right-6 lg:bottom-32 lg:w-96 z-30 animate-in slide-in-from-bottom-10 duration-500">
            <Card className="border-none shadow-2xl rounded-3xl overflow-hidden bg-white/95 backdrop-blur-xl">
              <div className="h-32 bg-slate-900 relative overflow-hidden">
                <img 
                  src={`https://picsum.photos/seed/${selectedStation.id}/400/200`} 
                  alt={selectedStation.name}
                  className="w-full h-full object-cover opacity-60"
                />
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="absolute top-2 right-2 h-8 w-8 bg-black/20 text-white hover:bg-black/40 rounded-full"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedStation(null);
                  }}
                >
                  <Plus className="h-4 w-4 rotate-45" />
                </Button>
                <div className="absolute bottom-3 left-4">
                  <Badge className="bg-emerald-500 border-none font-bold">Open Now</Badge>
                </div>
              </div>
              <CardContent className="p-5">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-xl text-slate-900 tracking-tight">{selectedStation.name}</h3>
                  <div className="flex items-center text-amber-500 font-bold text-sm">
                    <Star className="h-3 w-3 fill-amber-500 mr-1" />
                    {selectedStation.rating}
                  </div>
                </div>
                <p className="text-slate-500 text-sm mb-4 flex items-center gap-1">
                  <Navigation className="h-3 w-3" /> 1.2 miles away
                </p>
                
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-2xl mb-6">
                  <div>
                    <p className="text-[10px] font-black uppercase text-slate-400">Current Price</p>
                    <p className="font-bold text-primary">{selectedStation.price}</p>
                  </div>
                  <Badge variant="outline" className="border-slate-200 text-slate-600 font-bold">
                    {selectedStation.type} Unit
                  </Badge>
                </div>

                <div className="flex gap-2">
                  <Button className="flex-1 bg-emerald-500 hover:bg-emerald-600 rounded-xl font-bold h-12 shadow-lg shadow-emerald-500/20">
                    Book Slot
                  </Button>
                  <Button variant="outline" className="h-12 px-4 rounded-xl border-slate-200">
                    <Navigation className="h-5 w-5 text-primary" />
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
