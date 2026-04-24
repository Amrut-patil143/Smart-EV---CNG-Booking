
"use client"

import { 
  LayoutDashboard, 
  MapPin, 
  Clock, 
  Ticket, 
  Scan, 
  Activity, 
  DollarSign, 
  Settings, 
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

export function OwnerSidebar() {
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
    { name: 'Dashboard', icon: LayoutDashboard, href: '/owner/dashboard' },
    { name: 'My Stations', icon: MapPin, href: '/owner/stations' },
    { name: 'Slots', icon: Clock, href: '/owner/slots' },
    { name: 'Bookings', icon: Ticket, href: '/owner/bookings' },
    { name: 'QR Scanner', icon: Scan, href: '/owner/scanner' },
    { name: 'Active Sessions', icon: Activity, href: '/owner/sessions' },
    { name: 'Earnings', icon: DollarSign, href: '/owner/earnings' },
    { name: 'Settings', icon: Settings, href: '/owner/settings' },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-sidebar text-sidebar-foreground">
      <div className="p-6 flex items-center justify-between">
        <Link href="/owner/dashboard" className="flex items-center gap-2 font-headline text-xl font-bold text-white">
          <Zap className="h-6 w-6 text-secondary" />
          <span>ChargeConnect</span>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-1 py-4 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.name} 
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-3 rounded-lg transition-all group",
                isActive ? "bg-primary text-white shadow-lg shadow-primary/20" : "hover:bg-white/10 text-white/70"
              )}
            >
              <item.icon className={cn("h-5 w-5", isActive ? "text-white" : "text-white/50 group-hover:text-white")} />
              {(!isCollapsed || pathname === '/owner/dashboard') && <span className="font-medium">{item.name}</span>}
            </Link>
          )
        })}
      </nav>

      <div className="p-4 border-t border-white/10">
        <button 
          onClick={handleLogout}
          className={cn(
            "flex items-center gap-3 px-3 py-3 w-full rounded-lg text-white/70 hover:bg-destructive/20 hover:text-destructive-foreground transition-all",
            isCollapsed ? "justify-center" : ""
          )}
        >
          <LogOut className="h-5 w-5" />
          {!isCollapsed && <span className="font-medium">Logout</span>}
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
              <SheetTitle>Host Menu</SheetTitle>
              <SheetDescription>Station management and earnings</SheetDescription>
            </SheetHeader>
            <SidebarContent />
          </SheetContent>
        </Sheet>
        
        <Link href="/owner/dashboard" className="flex items-center gap-2 font-headline text-lg font-bold text-slate-900 flex-1 justify-center">
          <Zap className="h-5 w-5 text-secondary fill-secondary" />
          <span>Host Terminal</span>
        </Link>

        <Link href="/profile">
          <Avatar className="h-9 w-9 border border-slate-200 shadow-sm">
            <AvatarImage src={user?.photoURL || ""} />
            <AvatarFallback className="bg-primary text-white font-bold text-xs">
              {mounted ? (user?.displayName?.charAt(0) || "H") : "..."}
            </AvatarFallback>
          </Avatar>
        </Link>
      </div>

      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden lg:flex h-screen sticky top-0 bg-sidebar text-sidebar-foreground transition-all duration-300 flex flex-col z-40 shadow-2xl",
        isCollapsed ? "w-20" : "w-64"
      )}>
        <div className="p-6 flex items-center justify-between">
          {!isCollapsed && (
            <Link href="/owner/dashboard" className="flex items-center gap-2 font-headline text-xl font-bold text-white">
              <Zap className="h-6 w-6 text-secondary" />
              <span>ChargeConnect</span>
            </Link>
          )}
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-white/60 hover:text-white hover:bg-white/10"
            onClick={() => setIsCollapsed(!isCollapsed)}
            suppressHydrationWarning
          >
            {isCollapsed ? <ChevronRight /> : <ChevronLeft />}
          </Button>
        </div>

        <nav className="flex-1 px-4 space-y-1 py-4 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.name} 
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3 py-3 rounded-lg transition-all group",
                  isActive ? "bg-primary text-white shadow-lg shadow-primary/20" : "hover:bg-white/10 text-white/70"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive ? "text-white" : "text-white/50 group-hover:text-white")} />
                {!isCollapsed && <span className="font-medium">{item.name}</span>}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button 
            onClick={handleLogout}
            className={cn(
              "flex items-center gap-3 px-3 py-3 w-full rounded-lg text-white/70 hover:bg-destructive/20 hover:text-destructive-foreground transition-all",
              isCollapsed ? "justify-center" : ""
            )}
          >
            <LogOut className="h-5 w-5" />
            {!isCollapsed && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </aside>
    </>
  )
}
