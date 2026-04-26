
"use client"

import { 
  LayoutDashboard, 
  Users, 
  Building2, 
  MapPin, 
  Ticket, 
  Activity, 
  CreditCard, 
  DollarSign, 
  FileBarChart, 
  Bell, 
  Settings, 
  Database,
  LogOut,
  Zap,
  ChevronLeft,
  ChevronRight,
  Menu
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useState, useEffect } from 'react'
import { useAuth, useUser } from '@/firebase'
import { signOut } from 'firebase/auth'
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const { user } = useUser();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, href: '/admin/dashboard' },
    { name: 'Users', icon: Users, href: '/admin/users' },
    { name: 'Station Owners', icon: Building2, href: '/admin/station-owners' },
    { name: 'Stations', icon: MapPin, href: '/admin/stations' },
    { name: 'Bookings', icon: Ticket, href: '/admin/bookings' },
    { name: 'Sessions', icon: Activity, href: '/admin/sessions' },
    { name: 'Payments', icon: CreditCard, href: '/admin/payments' },
    { name: 'Earnings', icon: DollarSign, href: '/admin/earnings' },
    { name: 'Reports', icon: FileBarChart, href: '/admin/reports' },
    { name: 'Notifications', icon: Bell, href: '/admin/notifications' },
    { name: 'Settings', icon: Settings, href: '/admin/settings' },
    { name: 'System Logs', icon: Database, href: '/admin/logs' },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#0F172A] text-slate-300">
      <div className="p-6 flex items-center gap-3">
        <div className="bg-emerald-500 p-1.5 rounded-lg shadow-lg">
           <Zap className="h-6 w-6 text-white fill-white" />
        </div>
        {!isCollapsed && (
          <div className="flex flex-col">
            <span className="font-headline text-lg font-bold text-white tracking-tight leading-none">EcoCharge</span>
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mt-1">Admin Panel</span>
          </div>
        )}
      </div>

      <nav className="flex-1 px-4 space-y-1 py-4 overflow-y-auto hide-scrollbar">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.name} 
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group",
                isActive 
                  ? "bg-blue-600 text-white shadow-lg" 
                  : "hover:bg-white/5 text-slate-400 hover:text-white"
              )}
            >
              <item.icon className={cn("h-4.5 w-4.5", isActive ? "text-white" : "text-slate-500 group-hover:text-blue-400")} />
              {!isCollapsed && <span className="text-sm font-medium">{item.name}</span>}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-white/5">
        <button 
          onClick={handleLogout}
          className={cn(
            "flex items-center gap-3 px-3 py-3 w-full rounded-lg text-slate-500 hover:bg-red-500/10 hover:text-red-400 transition-all font-bold text-sm",
            isCollapsed ? "justify-center" : ""
          )}
        >
          <LogOut className="h-5 w-5" />
          {!isCollapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b z-40 px-4 flex items-center justify-between shadow-sm">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="rounded-xl">
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-72 border-r-slate-800">
            <SheetHeader className="sr-only">
              <SheetTitle>Admin Navigation</SheetTitle>
              <SheetDescription>Global network controls and user management</SheetDescription>
            </SheetHeader>
            <SidebarContent />
          </SheetContent>
        </Sheet>
        <span className="font-headline font-bold">Admin Panel</span>
        <Avatar className="h-8 w-8">
          <AvatarImage src={user?.photoURL || ""} />
          <AvatarFallback>{mounted ? user?.displayName?.charAt(0) : "A"}</AvatarFallback>
        </Avatar>
      </div>

      <aside className={cn(
        "hidden lg:flex h-screen sticky top-0 bg-[#0F172A] transition-all duration-300 flex flex-col z-40 shadow-2xl",
        isCollapsed ? "w-20" : "w-64"
      )}>
        <SidebarContent />
        <Button 
          variant="ghost" 
          size="icon" 
          className="absolute -right-3 top-20 h-6 w-6 rounded-full border bg-white shadow-sm z-50 text-slate-400"
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
        </Button>
      </aside>
    </>
  )
}
