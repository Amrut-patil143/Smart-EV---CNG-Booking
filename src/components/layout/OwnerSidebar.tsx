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
  ChevronRight
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { useAuth } from '@/firebase'
import { signOut } from 'firebase/auth'

export function OwnerSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const auth = useAuth();
  const [isCollapsed, setIsCollapsed] = useState(false);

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

  return (
    <aside className={cn(
      "h-screen sticky top-0 bg-sidebar text-sidebar-foreground transition-all duration-300 flex flex-col z-40 shadow-2xl",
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
  )
}
