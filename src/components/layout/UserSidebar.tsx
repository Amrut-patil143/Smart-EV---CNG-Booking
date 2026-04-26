
"use client"

import { 
  LayoutDashboard, 
  MapPin, 
  Map as MapIcon,
  Ticket, 
  User as UserIcon,
  Zap,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  Bell
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useState, useEffect } from 'react'
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useUser, useAuth, useFirestore, useCollection, useMemoFirebase } from '@/firebase'
import { signOut } from 'firebase/auth'
import { collection, query, where } from 'firebase/firestore'

export function UserSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const db = useFirestore();
  const { user } = useUser();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const unreadNotificationsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'notifications'),
      where('status', '==', 'unread')
    );
  }, [db, user]);

  const { data: unreadNotifications } = useCollection(unreadNotificationsQuery);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/' },
    { name: 'Stations', icon: MapPin, href: '/stations' },
    { name: 'Map View', icon: MapIcon, href: '/map' },
    { name: 'My Bookings', icon: Ticket, href: '/bookings' },
    { name: 'Alerts', icon: Bell, href: '/notifications', count: unreadNotifications?.length || 0 },
    { name: 'Profile', icon: UserIcon, href: '/profile' },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0F172A] text-slate-200">
      <div className="p-6 flex items-center justify-between">
        {(!isCollapsed || pathname === '/') && (
          <Link href="/" className="flex items-center gap-2 font-headline text-xl font-bold text-white">
            <Zap className="h-6 w-6 text-emerald-400 fill-emerald-400" />
            <span>ChargeConnect</span>
          </Link>
        )}
      </div>

      <nav className="flex-1 px-4 space-y-2 py-4">
        {menuItems.map((item) => {
          const isActive = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          return (
            <Link 
              key={item.name} 
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-3 rounded-xl transition-all group relative",
                isActive 
                  ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/20" 
                  : "hover:bg-slate-800 text-slate-400 hover:text-white"
              )}
            >
              <item.icon className={cn("h-5 w-5", isActive ? "text-white" : "text-slate-500 group-hover:text-emerald-400")} />
              {(!isCollapsed || pathname === '/') && <span className="font-semibold">{item.name}</span>}
              {item.count > 0 && !isCollapsed && (
                <span className="ml-auto bg-red-500 text-white text-[10px] font-black h-5 w-5 flex items-center justify-center rounded-full">
                  {item.count}
                </span>
              )}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-slate-800 space-y-2">
        <button 
          onClick={handleLogout}
          className="flex items-center gap-3 px-3 py-3 w-full rounded-xl text-slate-400 hover:bg-destructive/10 hover:text-destructive transition-all"
        >
          <LogOut className="h-5 w-5" />
          {(!isCollapsed || pathname === '/') && <span className="font-semibold">Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Nav */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b z-40 px-4 flex items-center justify-between gap-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon" 
              className="rounded-full hover:bg-slate-100"
              suppressHydrationWarning
            >
              <Menu className="h-6 w-6 text-slate-600" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72 border-r-slate-800">
            <SheetHeader className="sr-only">
              <SheetTitle>Navigation Menu</SheetTitle>
              <SheetDescription>
                Access your dashboard, stations, map, bookings, and profile settings.
              </SheetDescription>
            </SheetHeader>
            <SidebarContent />
          </SheetContent>
        </Sheet>
        
        <Link href="/" className="flex items-center gap-2 font-headline text-lg font-bold text-slate-900 flex-1 justify-center">
          <Zap className="h-5 w-5 text-emerald-500 fill-emerald-500" />
          <span>ChargeConnect</span>
        </Link>

        <Link href="/profile" suppressHydrationWarning>
          <Avatar className="h-9 w-9 border border-slate-200 shadow-sm transition-transform active:scale-95">
            <AvatarImage src={user?.photoURL || ""} />
            <AvatarFallback className="bg-primary/10 text-primary font-bold text-xs uppercase">
              {mounted ? (user?.displayName?.charAt(0) || user?.email?.charAt(0) || "U") : "..."}
            </AvatarFallback>
          </Avatar>
        </Link>
      </div>

      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden lg:flex h-screen sticky top-0 transition-all duration-300 flex-col z-40 shadow-2xl",
        isCollapsed ? "w-20" : "w-64"
      )}>
        <SidebarContent />
        <Button 
          variant="secondary" 
          size="icon" 
          className="absolute -right-3 top-20 h-6 w-6 rounded-full border shadow-sm z-50"
          onClick={() => setIsCollapsed(!isCollapsed)}
          suppressHydrationWarning
        >
          {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
        </Button>
      </aside>
    </>
  )
}
