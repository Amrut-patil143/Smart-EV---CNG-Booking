
"use client"

import { UserSidebar } from '@/components/layout/UserSidebar'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Map as MapIcon, Navigation, Info, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'

export default function MapPage() {
  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <UserSidebar />
      <main className="flex-1 flex flex-col pt-16 lg:pt-0 h-screen overflow-hidden">
        <div className="flex-1 relative bg-slate-200">
          {/* Simulated Map View */}
          <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/map1/1200/800')] bg-cover opacity-50 grayscale" />
          
          {/* Map Overlay Elements */}
          <div className="absolute top-8 left-8 right-8 flex flex-col md:flex-row gap-4">
             <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input placeholder="Search location..." className="pl-10 h-12 rounded-2xl shadow-xl border-none bg-white/90 backdrop-blur-md" />
             </div>
             <Button size="lg" className="rounded-2xl h-12 shadow-xl bg-emerald-500">
               <Navigation className="mr-2 h-4 w-4" /> My Location
             </Button>
          </div>

          {/* Simulated Pins */}
          {[1, 2, 3, 4, 5].map((i) => (
            <div 
              key={i} 
              className="absolute cursor-pointer group" 
              style={{ top: `${20 + i * 12}%`, left: `${30 + i * 8}%` }}
            >
              <div className="h-8 w-8 bg-emerald-500 rounded-full flex items-center justify-center text-white shadow-xl hover:scale-110 transition-transform">
                <MapIcon className="h-4 w-4" />
              </div>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-32 opacity-0 group-hover:opacity-100 transition-opacity bg-white p-2 rounded-lg shadow-xl text-[10px] font-bold">
                Station #{i} Hub
              </div>
            </div>
          ))}

          {/* Map Controls */}
          <div className="absolute bottom-8 right-8 flex flex-col gap-2">
            <Button variant="secondary" size="icon" className="h-10 w-10 rounded-xl shadow-lg bg-white">+</Button>
            <Button variant="secondary" size="icon" className="h-10 w-10 rounded-xl shadow-lg bg-white">-</Button>
          </div>
        </div>
      </main>
    </div>
  )
}
