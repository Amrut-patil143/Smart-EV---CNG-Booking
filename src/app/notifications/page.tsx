
"use client"

import { UserSidebar } from '@/components/layout/UserSidebar'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Bell, CheckCircle2, Clock, Zap, Loader2, Trash2, Mail } from 'lucide-react'
import { useState, useEffect } from 'react'
import { useFirestore, useCollection, useMemoFirebase, useUser } from '@/firebase'
import { collection, query, orderBy, doc, updateDoc, deleteDoc, writeBatch } from 'firebase/firestore'
import { cn } from '@/lib/utils'

export default function NotificationsPage() {
  const [mounted, setMounted] = useState(false);
  const db = useFirestore();
  const { user } = useUser();

  useEffect(() => {
    setMounted(true);
  }, []);

  const notificationsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'notifications'),
      orderBy('createdAt', 'desc')
    );
  }, [db, user]);

  const { data: notifications, isLoading } = useCollection(notificationsQuery);

  const handleMarkAsRead = async (id: string) => {
    if (!db || !user) return;
    await updateDoc(doc(db, 'users', user.uid, 'notifications', id), {
      status: 'read'
    });
  };

  const handleClearAll = async () => {
    if (!db || !user || !notifications) return;
    const batch = writeBatch(db);
    notifications.forEach((n) => {
      batch.delete(doc(db, 'users', user.uid, 'notifications', n.id));
    });
    await batch.commit();
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'confirmation': return <CheckCircle2 className="h-5 w-5 text-emerald-500" />;
      case 'reminder': return <Clock className="h-5 w-5 text-blue-500" />;
      case 'completion': return <Zap className="h-5 w-5 text-orange-500" />;
      default: return <Bell className="h-5 w-5 text-slate-500" />;
    }
  };

  const formatSafeTime = (dateVal: any) => {
    if (!dateVal) return '...';
    try {
      const d = dateVal.toDate ? dateVal.toDate() : new Date(dateVal);
      return isNaN(d.getTime()) ? '...' : d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    } catch (e) {
      return '...';
    }
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <UserSidebar />
      <main className="flex-1 p-4 lg:p-12 pt-24 lg:pt-12">
        <div className="max-w-3xl mx-auto">
          <div className="flex justify-between items-end mb-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Bell className="h-4 w-4 text-emerald-600" />
                <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Network Alerts</span>
              </div>
              <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">Notification Center</h1>
              <p className="text-slate-500 mt-2 font-medium">Platform confirmations and session updates.</p>
            </div>
            {notifications && notifications.length > 0 && (
              <Button 
                variant="ghost" 
                onClick={handleClearAll}
                className="text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-red-500 transition-colors"
              >
                <Trash2 className="mr-2 h-4 w-4" /> Clear History
              </Button>
            )}
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="h-10 w-10 text-emerald-500 animate-spin" />
              <p className="text-xs font-black uppercase tracking-widest text-slate-300">Synchronizing Alerts...</p>
            </div>
          ) : !notifications || notifications.length === 0 ? (
            <div className="text-center py-40 bg-white rounded-[3rem] border-2 border-dashed border-slate-100 shadow-inner">
               <Bell className="h-16 w-16 text-slate-100 mx-auto mb-6" />
               <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">No active notifications</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((n) => (
                <Card 
                  key={n.id} 
                  className={cn(
                    "border-none shadow-sm transition-all duration-300 rounded-[2rem] overflow-hidden group",
                    n.status === 'unread' ? "bg-white ring-1 ring-emerald-500/20 shadow-emerald-500/5" : "bg-white/60 opacity-80"
                  )}
                  onClick={() => n.status === 'unread' && handleMarkAsRead(n.id)}
                >
                  <CardContent className="p-8 flex items-start gap-6">
                    <div className={cn(
                      "p-4 rounded-2xl transition-transform group-hover:scale-110 duration-500 shadow-inner",
                      n.status === 'unread' ? "bg-emerald-50" : "bg-slate-50"
                    )}>
                      {getIcon(n.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-bold text-lg text-slate-900 tracking-tight">{n.title}</h3>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                          {mounted ? formatSafeTime(n.createdAt) : '...'}
                        </span>
                      </div>
                      <p className="text-slate-500 font-medium text-sm leading-relaxed">{n.message}</p>
                      {n.sentToPhone && (
                        <div className="mt-4 flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-emerald-600/60 bg-emerald-50/50 w-fit px-3 py-1 rounded-full">
                          <Mail className="h-3 w-3" /> Sent to +91 {n.sentToPhone.slice(-4).padStart(10, '*')}
                        </div>
                      )}
                    </div>
                    {n.status === 'unread' && (
                      <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse mt-3" />
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
