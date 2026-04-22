"use client"

import { Navbar } from '@/components/layout/Navbar'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Search, MapPin, Zap, Fuel as FuelIcon, ArrowRight, Star, ShieldCheck, Globe } from 'lucide-react'
import { useState, useEffect } from 'react'
import { MOCK_STATIONS, StationType } from '@/app/lib/mock-data'
import Link from 'next/link'

export default function HomePage() {
  const [filter, setFilter] = useState<StationType | 'ALL'>('ALL');
  const [search, setSearch] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const filteredStations = MOCK_STATIONS.filter(s => {
    const matchesFilter = filter === 'ALL' || s.type === filter || (s.type === 'BOTH');
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) || 
                          s.location.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative py-24 overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 -z-10" />
          <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-secondary/10 to-transparent -z-10" />
          
          <div className="container px-4 mx-auto text-center max-w-4xl">
            <Badge variant="outline" className="mb-6 px-4 py-1 border-primary/20 text-primary bg-primary/5 rounded-full font-medium">
              Next-Gen Energy Booking
            </Badge>
            <h1 className="text-5xl md:text-7xl font-bold font-headline mb-6 text-slate-900 tracking-tight leading-[1.1]">
              Reliable Energy for <br />
              <span className="gradient-text">Every Journey</span>
            </h1>
            <p className="text-slate-600 text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
              Find, book, and refuel at the highest-rated EV and CNG stations. Smart scheduling for modern drivers.
            </p>
            
            <div className="max-w-3xl mx-auto p-2 bg-white rounded-2xl shadow-2xl border flex flex-col md:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input 
                  placeholder="Where are you heading?" 
                  className="pl-12 h-14 border-none shadow-none focus-visible:ring-0 text-lg"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Button size="lg" className="h-14 px-10 rounded-xl font-bold text-lg shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]">
                Search Stations
              </Button>
            </div>
            
            <div className="mt-12 flex flex-wrap justify-center gap-8 text-slate-400 font-medium text-sm">
              <div className="flex items-center gap-2"><Globe className="h-4 w-4" /> 500+ Locations</div>
              <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4" /> Verified Quality</div>
              <div className="flex items-center gap-2"><Star className="h-4 w-4 fill-secondary text-secondary" /> 4.9/5 User Rating</div>
            </div>
          </div>
        </section>

        {/* Filters and Grid */}
        <section className="container px-4 py-16 mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-10">
            <div>
              <h2 className="text-3xl font-bold font-headline text-slate-900">Available Stations</h2>
              <p className="text-slate-500 mt-1">Real-time availability for your location</p>
            </div>
            <div className="flex bg-slate-100 p-1.5 rounded-xl border">
              {(['ALL', 'EV', 'CNG'] as const).map((t) => (
                <button 
                  key={t}
                  onClick={() => setFilter(t)}
                  className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                    filter === t 
                    ? 'bg-white text-primary shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {t === 'ALL' ? 'All Units' : t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredStations.map((station) => (
              <Card key={station.id} className="overflow-hidden border-none shadow-sm hover:shadow-2xl transition-all duration-500 group bg-white rounded-2xl">
                <div className="h-56 relative overflow-hidden">
                  <img 
                    src={`https://picsum.photos/seed/${station.id}/800/600`} 
                    alt={station.name}
                    data-ai-hint="gas station"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute top-4 right-4">
                    <Badge className={station.status === 'Active' ? 'bg-secondary/90 backdrop-blur-md text-white border-none px-3' : 'bg-destructive text-white border-none'}>
                      {station.status}
                    </Badge>
                  </div>
                  <div className="absolute bottom-4 left-4 flex gap-2">
                    <div className="bg-white/90 backdrop-blur-md p-2 rounded-lg shadow-sm">
                       {station.type === 'BOTH' ? (
                        <div className="flex gap-1.5">
                          <Zap className="h-4 w-4 text-primary" />
                          <FuelIcon className="h-4 w-4 text-secondary" />
                        </div>
                      ) : station.type === 'EV' ? (
                        <Zap className="h-4 w-4 text-primary" />
                      ) : (
                        <FuelIcon className="h-4 w-4 text-secondary" />
                      )}
                    </div>
                  </div>
                </div>
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-2xl font-bold font-headline text-slate-900">{station.name}</CardTitle>
                    <div className="flex items-center gap-1 text-amber-500 font-bold text-sm">
                      <Star className="h-4 w-4 fill-amber-500" />
                      4.8
                    </div>
                  </div>
                  <div className="flex items-center text-slate-500 text-sm gap-1.5 mt-1">
                    <MapPin className="h-4 w-4" />
                    <span>{station.location}</span>
                  </div>
                </CardHeader>
                <CardContent className="pb-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <p className="text-[10px] uppercase tracking-widest font-black text-slate-400 mb-1">Available</p>
                      <p className="text-xl font-bold text-slate-900">{station.availablePoints} <span className="text-sm font-normal text-slate-500">Units</span></p>
                    </div>
                    <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <p className="text-[10px] uppercase tracking-widest font-black text-slate-400 mb-1">Pricing</p>
                      <p className="text-xl font-bold text-slate-900">${station.price}<span className="text-sm font-normal text-slate-500">/unit</span></p>
                    </div>
                  </div>
                </CardContent>
                <CardFooter className="pt-0">
                  <Button asChild className="w-full h-12 rounded-xl group font-bold text-primary" variant="outline">
                    <Link href={`/stations/${station.id}`}>
                      Book Reservation
                      <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>

          {filteredStations.length === 0 && (
            <div className="text-center py-32 bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
              <div className="bg-slate-200 h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-4">
                 <Search className="h-8 w-8 text-slate-400" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">No stations found</h3>
              <p className="text-slate-500 mb-6">Try adjusting your filters or search keywords.</p>
              <Button variant="outline" onClick={() => {setFilter('ALL'); setSearch('')}}>Reset View</Button>
            </div>
          )}
        </section>
      </main>
      
      <footer className="bg-slate-900 text-white py-20">
        <div className="container px-4 mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-10">
            <div className="text-center md:text-left">
              <Link href="/" className="flex items-center justify-center md:justify-start gap-2 font-headline text-3xl font-bold mb-4">
                <Zap className="h-8 w-8 text-secondary" />
                <span>ChargeConnect</span>
              </Link>
              <p className="text-slate-400 max-w-sm">The world's most reliable network for EV and CNG vehicle refueling. Powering your next destination.</p>
            </div>
            <div className="flex gap-12">
              <div className="space-y-4">
                <h4 className="font-bold uppercase tracking-wider text-sm text-slate-500">Service</h4>
                <ul className="space-y-2 text-slate-300">
                  <li><Link href="/" className="hover:text-white transition-colors">Stations</Link></li>
                  <li><Link href="/bookings" className="hover:text-white transition-colors">Bookings</Link></li>
                  <li><Link href="/owner/dashboard" className="hover:text-white transition-colors">Owners</Link></li>
                </ul>
              </div>
              <div className="space-y-4">
                <h4 className="font-bold uppercase tracking-wider text-sm text-slate-500">Legal</h4>
                <ul className="space-y-2 text-slate-300">
                  <li><Link href="/" className="hover:text-white transition-colors">Privacy</Link></li>
                  <li><Link href="/" className="hover:text-white transition-colors">Terms</Link></li>
                  <li><Link href="/" className="hover:text-white transition-colors">Support</Link></li>
                </ul>
              </div>
            </div>
          </div>
          <div className="mt-20 pt-8 border-t border-slate-800 text-center text-slate-500 text-sm">
            © {mounted ? new Date().getFullYear() : '2025'} ChargeConnect Inc. Built for a sustainable future.
          </div>
        </div>
      </footer>
    </div>
  )
}