
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Activity, User, Zap, Clock, StopCircle, Loader2, Cpu } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase'
import { collection, query, where, doc, updateDoc, serverTimestamp, getDoc, setDoc } from 'firebase/firestore'
import { useToast } from '@/hooks/use-toast'

export default function OwnerSessionsPage() {
  const [mounted, setMounted] = useState(false);
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Use a single filter query to avoid composite index requirements
  const ownerBookingsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'bookings'), 
      where('ownerId', '==', user.uid)
    );
  }, [db, user]);

  const { data: allBookings, isLoading } = useCollection(ownerBookingsQuery);
  
  // Filter for active (Checked-in) sessions in memory to bypass composite index needs
  const sessions = allBookings?.filter(b => b.status === 'Checked-in');

  const handleEndSession = async (session: any) => {
    if (!db) return;
    try {
      await updateDoc(doc(db, 'bookings', session.id), {
        status: 'Completed',
        updatedAt: serverTimestamp(),
        checkOutTime: new Date().toISOString()
      });

      // Fetch user profile and station name for notification
      const stationDoc = await getDoc(doc(db, 'stations', session.stationId));
      const stationName = stationDoc.data()?.name || "Station";

      // Create notification for user
      const notificationId = doc(collection(db, 'users', session.userId, 'notifications')).id;
      await setDoc(doc(db, 'users', session.userId, 'notifications', notificationId), {
        id: notificationId,
        userId: session.userId,
        title: "Session Completed",
        message: `Your fueling session at ${stationName} is complete. Thank you for using ChargeConnect!`,
        type: 'completion',
        sentToPhone: session.userPhone || 'Not provided',
        status: 'unread',
        createdAt: new Date().toISOString()
      });

      toast({ title: "Session Completed", description: "Energy delivery finalized." });
    } catch (e) {
      toast({ variant: "destructive", title: "Error ending session" });
    }
  };

  if (!mounted) return <div className="p-8 bg-slate-50 min-h-screen animate-pulse rounded-[3rem]" />;

  return (
    <div className="space-y-12 animate-in fade-in duration-700">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">Live Power Grid</h1>
          <p className="text-slate-500 mt-2 text-lg">Real-time monitoring of specific hardware units.</p>
        </div>
        <Button variant="outline" className="rounded-2xl h-12 px-6 font-bold border-slate-200 bg-white">
          Archive
        </Button>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
          <p className="text-xs font-black uppercase tracking-widest text-slate-300">Syncing Live Grid...</p>
        </div>
      ) : (sessions || []).length === 0 ? (
        <div className="p-32 text-center bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
           <Activity className="h-12 w-12 text-slate-100 mx-auto mb-6" />
           <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No active energy delivery sessions</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {sessions?.map((session) => (
            <Card key={session.id} className="border-none shadow-sm hover:shadow-xl transition-all duration-500 rounded-[2.5rem] bg-white group overflow-hidden relative">
              <div className="absolute top-0 left-0 w-2 h-full bg-emerald-500" />
              <CardHeader className="p-10 pb-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <Activity className="h-5 w-5 text-emerald-500 animate-pulse" />
                    <CardTitle className="text-xl font-bold font-headline">{session.type} Charging Point</CardTitle>
                  </div>
                  <Badge className="bg-emerald-500 text-white border-none font-black text-[9px] px-4 py-1.5 uppercase tracking-widest">Active</Badge>
                </div>
                <div className="flex items-center gap-2 mt-2">
                   <Cpu className="h-3 w-3 text-slate-400" />
                   <CardDescription className="text-emerald-600 font-black text-[10px] uppercase tracking-widest">Assigned Hardware: {session.assignedPort || 'Detecting...'}</CardDescription>
                </div>
              </CardHeader>
              <CardContent className="p-10 pt-0 space-y-8">
                <div className="grid grid-cols-2 gap-6">
                  <div className="p-5 bg-slate-50 rounded-3xl border border-slate-100">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Consumer</p>
                    <p className="font-bold flex items-center gap-2 text-slate-900 truncate">
                      <User className="h-4 w-4 text-emerald-500" /> {session.userName || 'Identity Encrypted'}
                    </p>
                  </div>
                  <div className="p-5 bg-slate-50 rounded-3xl border border-slate-100">
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Pass ID</p>
                    <p className="font-bold flex items-center gap-2 text-slate-900">
                      #{session.uniqueBookingId}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-8 border-t border-slate-50">
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-14 rounded-2xl bg-emerald-50 flex items-center justify-center shadow-inner">
                      <Zap className="h-7 w-7 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Current Power</p>
                      <p className="text-2xl font-black text-emerald-600 font-headline">Fast Charge</p>
                    </div>
                  </div>
                  <Button 
                    variant="destructive" 
                    className="rounded-2xl h-14 px-8 font-black uppercase tracking-widest text-[10px] shadow-xl shadow-red-500/10"
                    onClick={() => handleEndSession(session)}
                  >
                    <StopCircle className="mr-2 h-5 w-5" /> Finalize Delivery
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
