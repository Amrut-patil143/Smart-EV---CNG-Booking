
"use client"

import { UserSidebar } from '@/components/layout/UserSidebar'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Search, MapPin, Zap, Star, Filter, ChevronRight } from 'lucide-react'
import { MOCK_STATIONS } from '@/app/lib/mock-data'
import { useState } from 'react'
import Link from 'next/link'

export default function StationsListPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'EV' | 'CNG'>('ALL');

  const filteredStations = MOCK_STATIONS.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          s.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'ALL' || s.type === filterType || s.type === 'BOTH';
    return matchesSearch && matchesType;
  });

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <UserSidebar />
      <main className="flex-1 p-4 lg:p-8 pt-20 lg:pt-8">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-3xl font-bold font-headline text-slate-900">Energy Stations</h1>
              <p className="text-slate-500">Find and book the nearest available charging or fueling point</p>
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
              <Button variant="outline" className="rounded-xl">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex gap-2 pb-2 overflow-x-auto hide-scrollbar">
            {['ALL', 'EV', 'CNG'].map((type) => (
              <Button 
                key={type}
                variant={filterType === type ? 'default' : 'outline'}
                className="rounded-full px-6 font-bold"
                onClick={() => setFilterType(type as any)}
              >
                {type === 'ALL' ? 'All Types' : type === 'EV' ? 'EV Charging' : 'CNG Fueling'}
              </Button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStations.map((station) => (
              <Card key={station.id} className="overflow-hidden border-none shadow-md hover:shadow-xl transition-all group rounded-[2rem]">
                <div className="h-48 relative">
                  <img 
                    src={`https://picsum.photos/seed/${station.id}/800/600`} 
                    alt={station.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <Badge className="bg-emerald-500/90 backdrop-blur-md text-white border-none font-bold">
                      {station.type === 'BOTH' ? 'Hybrid Hub' : station.type === 'EV' ? 'EV Power' : 'CNG Station'}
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
                    {station.location}
                  </p>
                  
                  <div className="flex gap-3">
                    <Button asChild className="flex-1 bg-emerald-500 hover:bg-emerald-600 rounded-xl font-bold shadow-lg shadow-emerald-500/20">
                      <Link href={`/stations/${station.id}`}>Book Now</Link>
                    </Button>
                    <Button variant="outline" className="flex-1 rounded-xl font-bold border-slate-200">
                      Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
