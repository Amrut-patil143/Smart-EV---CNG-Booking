"use client"

import { Navbar } from '@/components/layout/Navbar'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Search, MapPin, Zap, Filter, Fuel as FuelIcon, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { MOCK_STATIONS, StationType } from '@/app/lib/mock-data'
import Link from 'next/link'

export default function HomePage() {
  const [filter, setFilter] = useState<StationType | 'ALL'>('ALL');
  const [search, setSearch] = useState('');

  const filteredStations = MOCK_STATIONS.filter(s => {
    const matchesFilter = filter === 'ALL' || s.type === filter || (s.type === 'BOTH');
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) || 
                          s.location.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      
      <main className="flex-1 container px-4 py-8 mx-auto">
        <section className="mb-12 text-center">
          <h1 className="text-4xl md:text-5xl font-bold font-headline mb-4 text-primary leading-tight">
            Fuel Your Journey <br />
            <span className="text-secondary">With Confidence</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto mb-8">
            Find and book the nearest EV charging and CNG refueling stations in seconds. Reliable energy, just a click away.
          </p>
          
          <div className="max-w-2xl mx-auto flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder="Search by city or station name..." 
                className="pl-10 h-12"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Button size="lg" className="h-12 px-8">Find Stations</Button>
          </div>
        </section>

        <section className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <h2 className="text-2xl font-bold font-headline">Recommended Stations</h2>
            <div className="flex gap-2">
              {(['ALL', 'EV', 'CNG'] as const).map((t) => (
                <Button 
                  key={t}
                  variant={filter === t ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setFilter(t)}
                  className="rounded-full"
                >
                  {t === 'ALL' ? 'All Types' : t}
                </Button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStations.map((station) => (
              <Card key={station.id} className="overflow-hidden group hover:shadow-xl transition-all duration-300 border-none shadow-md">
                <div className="h-48 bg-muted relative overflow-hidden">
                  <img 
                    src={`https://picsum.photos/seed/${station.id}/800/600`} 
                    alt={station.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3 flex gap-2">
                    <Badge className={station.status === 'Active' ? 'bg-secondary text-secondary-foreground' : 'bg-destructive text-destructive-foreground'}>
                      {station.status}
                    </Badge>
                  </div>
                </div>
                <CardHeader className="pb-2">
                  <div className="flex justify-between items-start mb-1">
                    <CardTitle className="text-xl font-headline group-hover:text-primary transition-colors">{station.name}</CardTitle>
                    <div className="flex gap-1">
                      {station.type === 'BOTH' ? (
                        <>
                          <Zap className="h-4 w-4 text-primary" />
                          <FuelIcon className="h-4 w-4 text-secondary" />
                        </>
                      ) : station.type === 'EV' ? (
                        <Zap className="h-4 w-4 text-primary" />
                      ) : (
                        <FuelIcon className="h-4 w-4 text-secondary" />
                      )}
                    </div>
                  </div>
                  <div className="flex items-center text-sm text-muted-foreground gap-1">
                    <MapPin className="h-3 w-3" />
                    <span>{station.location}</span>
                  </div>
                </CardHeader>
                <CardContent className="pb-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-accent/50 p-2 rounded-lg">
                      <p className="text-[10px] uppercase font-bold text-muted-foreground">Available</p>
                      <p className="text-lg font-bold">{station.availablePoints} / {station.totalPoints}</p>
                    </div>
                    <div className="bg-accent/50 p-2 rounded-lg">
                      <p className="text-[10px] uppercase font-bold text-muted-foreground">Starting From</p>
                      <p className="text-lg font-bold">${station.price}<span className="text-xs font-normal">/unit</span></p>
                    </div>
                  </div>
                </CardContent>
                <CardFooter>
                  <Button asChild className="w-full group" variant="outline">
                    <Link href={`/stations/${station.id}`}>
                      Book a Slot
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          {filteredStations.length === 0 && (
            <div className="text-center py-20 bg-muted/30 rounded-2xl border-2 border-dashed">
              <p className="text-muted-foreground">No stations found matching your criteria.</p>
              <Button variant="link" onClick={() => {setFilter('ALL'); setSearch('')}}>Clear filters</Button>
            </div>
          )}
        </section>
      </main>
      
      <footer className="bg-primary text-primary-foreground py-12">
        <div className="container px-4 mx-auto text-center">
          <div className="flex items-center justify-center gap-2 font-headline text-2xl font-bold mb-4">
            <FuelIcon className="h-8 w-8 text-secondary" />
            <span>ChargeConnect</span>
          </div>
          <p className="text-primary-foreground/70 mb-8">© 2024 ChargeConnect Inc. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}