
"use client"

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { 
  Fuel, 
  Calendar, 
  IndianRupee, 
  Clock, 
  Loader2,
  ChevronRight,
  User as UserIcon
} from 'lucide-react'
import { useState, useEffect, useMemo } from 'react'
import Link from 'next/link'
import { useFirestore, useCollection, useMemoFirebase, useUser, useDoc } from '@/firebase'
import { collection, query, where, doc } from 'firebase/firestore'
import { cn } from '@/lib/utils'

export default function OwnerDashboardPage() {
  const db = useFirestore();
  const { user } = useUser();
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Redundant owner check for safe queries
  const ownerRoleRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'user_roles_station_owners', user.uid);
  }, [db, user]);
  const { data: ownerRole, isLoading: isRoleCheckLoading } = useDoc(ownerRoleRef);

  // Fetch Owner's Stations
  const stationsQuery = useMemoFirebase(() => {
    if (!db || !user || !ownerRole) return null;
    return query(collection(db, 'stations'), where('ownerId', '==', user.uid));
  }, [db, user, ownerRole]);
  const { data: stations, isLoading: isStationsLoading } = useCollection(stationsQuery);

  // Fetch Bookings for these stations
  const bookingsQuery = useMemoFirebase(() => {
    if (!db || !user || !ownerRole) return null;
    return query(collection(db, 'bookings'), where('ownerId', '==', user.uid));
  }, [db, user, ownerRole]);
  const { data: allBookings, isLoading: isBookingsLoading } = useCollection(bookingsQuery);

  const processedBookings = useMemo(() => {
    if (!allBookings) return [];
    return allBookings.map(b => {
      const isExpired = b.status === 'Upcoming' && new Date(b.dateTime) < now;
      // Prioritize the name stored in the reservation document
      const displayIdentity = b.userName || `Identity: ${b.userId?.substring(0, 8)}`;
      return { 
        ...b, 
        effectiveStatus: isExpired ? 'No-show' : b.status,
        displayIdentity
      };
    }).sort((a, b) => {
      const dateA = a.createdAt?.seconds || 0;
      const dateB = b.createdAt?.seconds || 0;
      return dateB - dateA;
    });
  }, [allBookings, now]);

  const stats = useMemo(() => {
    const totalStations = stations?.length || 0;
    const totalBookings = allBookings?.length || 0;
    
    const totalEarnings = (allBookings || [])
      .filter(b => b.status === 'Completed' || b.status === 'Upcoming')
      .reduce((acc, curr) => acc + (20 * 12), 0);

    const avgOccupancy = totalStations > 0 ? 68 : 0;

    return [
      { title: "Total Stations", value: totalStations, icon: Fuel, color: "text-emerald-600", bg: "bg-emerald-50" },
      { title: "Total Bookings", value: totalBookings, icon: Calendar, color: "text-blue-600", bg: "bg-blue-50" },
      { title: "Total Earnings", value: `₹ ${totalEarnings.toLocaleString()}`, icon: IndianRupee, color: "text-amber-600", bg: "bg-amber-50" },
      { title: "Avg. Occupancy", value: `${avgOccupancy}%`, icon: Clock, color: "text-purple-600", bg: "bg-purple-50" },
    ];
  }, [stations, allBookings]);

  if (!mounted || isRoleCheckLoading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
    </div>
  );

  return (
    <div className="space-y-8 max-w-7xl mx-auto p-4 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Welcome back, {user?.displayName?.split(' ')[0] || "Owner"}!</h1>
          <p className="text-slate-500 font-medium mt-1">Here's what's happening at your station.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl shadow-sm text-sm font-bold text-slate-600">
          <Calendar className="h-4 w-4 text-slate-400" />
          {new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
        </div>
      </div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="border-none shadow-sm rounded-2xl bg-white overflow-hidden">
            <CardContent className="p-6 flex items-center gap-5">
              <div className={cn("p-4 rounded-2xl", stat.bg)}>
                <stat.icon className={cn("h-7 w-7", stat.color)} />
              </div>
              <div>
                <h3 className="text-2xl font-bold text-slate-900 leading-none">{stat.value}</h3>
                <p className="text-sm font-bold text-slate-400 mt-2">{stat.title}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Bookings Section */}
        <Card className="lg:col-span-4 border-none shadow-sm rounded-2xl bg-white overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between px-6 py-5 border-b border-slate-50">
            <CardTitle className="text-lg font-bold text-slate-900">Recent Bookings</CardTitle>
            <Button variant="link" asChild className="text-blue-600 font-bold text-sm h-auto p-0">
              <Link href="/owner/bookings">View All</Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-50">
              {isBookingsLoading ? (
                <div className="flex justify-center p-12"><Loader2 className="animate-spin text-slate-200" /></div>
              ) : processedBookings.length === 0 ? (
                <div className="p-12 text-center text-slate-400 font-medium text-sm">No recent bookings found.</div>
              ) : processedBookings.slice(0, 4).map((booking) => (
                <div key={booking.id} className="p-6 flex items-center justify-between group hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <Avatar className="h-10 w-10 border border-slate-100 bg-emerald-50 rounded-full flex items-center justify-center">
                      <AvatarFallback className="bg-emerald-50 text-emerald-600 font-bold text-xs">
                        {(booking.displayIdentity || 'U').charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{booking.displayIdentity}</p>
                      <p className="text-[10px] font-medium text-slate-400 mt-0.5">{booking.userEmail}</p>
                      <p className="text-xs font-medium text-slate-400 mt-0.5">
                        {stations?.find(s => s.id === booking.stationId)?.name || "Station"}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] font-bold text-slate-400">{new Date(booking.dateTime).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}</p>
                    <Badge variant="secondary" className={cn(
                      "mt-1.5 border-none text-[10px] px-3 font-bold uppercase tracking-wider",
                      booking.effectiveStatus === 'Upcoming' ? "bg-emerald-50 text-emerald-600" :
                      booking.effectiveStatus === 'Completed' ? "bg-blue-50 text-blue-600" :
                      booking.effectiveStatus === 'No-show' ? "bg-orange-50 text-orange-600" :
                      "bg-amber-50 text-amber-600"
                    )}>
                      {booking.effectiveStatus === 'Upcoming' ? 'Confirmed' : booking.effectiveStatus === 'No-show' ? 'Expired' : booking.effectiveStatus}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Station Overview Section */}
        <Card className="lg:col-span-8 border-none shadow-sm rounded-2xl bg-white overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between px-8 py-5 border-b border-slate-50">
            <CardTitle className="text-lg font-bold text-slate-900">Station Overview</CardTitle>
            <Button variant="link" asChild className="text-blue-600 font-bold text-sm h-auto p-0">
              <Link href="/owner/stations">View All</Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-50 text-slate-400">
                    <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider">Station Name</th>
                    <th className="py-4 text-xs font-bold uppercase tracking-wider">Type</th>
                    <th className="py-4 text-xs font-bold uppercase tracking-wider text-center">Total Slots</th>
                    <th className="py-4 text-xs font-bold uppercase tracking-wider text-center">Available</th>
                    <th className="py-4 text-xs font-bold uppercase tracking-wider text-center">Occupancy</th>
                    <th className="px-8 py-4 text-xs font-bold uppercase tracking-wider text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {isStationsLoading ? (
                    <tr><td colSpan={6} className="p-12 text-center"><Loader2 className="animate-spin text-slate-200 mx-auto" /></td></tr>
                  ) : !stations || stations.length === 0 ? (
                    <tr><td colSpan={6} className="p-12 text-center text-slate-400 font-medium">No stations registered yet.</td></tr>
                  ) : stations.map((station) => (
                    <tr key={station.id} className="group hover:bg-slate-50 transition-colors">
                      <td className="px-8 py-5 font-bold text-slate-900 text-sm">{station.name}</td>
                      <td className="py-5">
                        <Badge className={cn(
                          "border-none text-[10px] font-bold px-2.5",
                          station.type === 'EV' ? "bg-emerald-50 text-emerald-600" :
                          station.type === 'CNG' ? "bg-blue-50 text-blue-600" :
                          "bg-purple-50 text-purple-600"
                        )}>
                          {station.type}
                        </Badge>
                      </td>
                      <td className="py-5 text-center text-sm font-bold text-slate-600">{station.totalPoints || 10}</td>
                      <td className="py-5 text-center text-sm font-bold text-slate-600">3</td>
                      <td className="py-5 text-center">
                        <span className="text-sm font-bold text-blue-600">70%</span>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <Badge className="bg-emerald-50 text-emerald-600 border-none text-[10px] font-bold px-3">Active</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Simple Footer */}
      <div className="pt-12 text-center">
        <p className="text-xs font-bold text-slate-400">© {new Date().getFullYear()} EV & CNG Station Booking System. All rights reserved.</p>
      </div>
    </div>
  )
}
