
"use client"

import { 
  LayoutDashboard, 
  Users, 
  Activity, 
  ShieldAlert, 
  Settings, 
  LogOut,
  Zap,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  ClipboardCheck,
  Menu
} from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { useState, useEffect } from 'react'
import { useAuth } from '@/firebase'
import { signOut } from 'firebase/auth'
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useUser } from '@/firebase'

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
    { name: 'Global Overview', icon: LayoutDashboard, href: '/admin/dashboard' },
    { name: 'User Management', icon: Users, href: '/admin/users' },
    { name: 'Station Registry', icon: ClipboardCheck, href: '/admin/stations' },
    { name: 'Transactions', icon: CreditCard, href: '/admin/transactions' },
    { name: 'System Health', icon: Activity, href: '/admin/health' },
    { name: 'Security Audit', icon: ShieldAlert, href: '/admin/security' },
    { name: 'System Settings', icon: Settings, href: '/admin/settings' },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#020617] text-slate-200">
      <div className="p-8 flex items-center justify-between">
        <Link href="/admin/dashboard" className="flex items-center gap-2.5 font-headline text-2xl font-bold text-white tracking-tight">
          <Zap className="h-7 w-7 text-emerald-400 fill-emerald-400" />
          <span>Admin<span className="text-emerald-400">Panel</span></span>
        </Link>
      </div>

      <nav className="flex-1 px-4 space-y-2 py-4 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.name} 
              href={item.href}
              className={cn(
                "flex items-center gap-3.5 px-4 py-3.5 rounded-2xl transition-all group",
                isActive 
                  ? "bg-emerald-600 text-white shadow-xl shadow-emerald-600/20" 
                  : "hover:bg-white/5 text-slate-400 hover:text-white"
              )}
            >
              <item.icon className={cn("h-5 w-5", isActive ? "text-white" : "text-slate-500 group-hover:text-emerald-400")} />
              {(!isCollapsed || pathname === '/admin/dashboard') && <span className="font-bold text-sm tracking-wide">{item.name}</span>}
            </Link>
          )
        })}
      </nav>

      <div className="p-6 border-t border-slate-800 bg-[#020617]/50">
        <div className={cn("mb-6", isCollapsed ? "hidden" : "block")}>
          <div className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/5">
            <div className="h-10 w-10 rounded-xl bg-emerald-500 flex items-center justify-center font-black text-white text-xs">
              {user?.displayName?.charAt(0) || "A"}
            </div>
            <div>
              <p className="text-xs font-black text-white">{user?.displayName || "System Admin"}</p>
              <p className="text-[10px] text-slate-500 font-bold">Root Privileges</p>
            </div>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className={cn(
            "flex items-center gap-3 px-4 py-3.5 w-full rounded-2xl text-slate-400 hover:bg-destructive/10 hover:text-destructive transition-all font-bold text-sm",
            isCollapsed ? "justify-center" : ""
          )}
        >
          <LogOut className="h-5 w-5" />
          {!isCollapsed && <span>Sign Out</span>}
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
              <SheetTitle>Admin Menu</SheetTitle>
              <SheetDescription>System controls and oversight</SheetDescription>
            </SheetHeader>
            <SidebarContent />
          </SheetContent>
        </Sheet>
        
        <Link href="/admin/dashboard" className="flex items-center gap-2 font-headline text-lg font-bold text-slate-900 flex-1 justify-center">
          <Zap className="h-5 w-5 text-emerald-500 fill-emerald-500" />
          <span>System Controller</span>
        </Link>

        <Avatar className="h-9 w-9 border border-slate-200 shadow-sm">
          <AvatarImage src={user?.photoURL || ""} />
          <AvatarFallback className="bg-emerald-500 text-white font-bold text-xs">
            {mounted ? (user?.displayName?.charAt(0) || "A") : "..."}
          </AvatarFallback>
        </Avatar>
      </div>

      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden lg:flex h-screen sticky top-0 bg-[#020617] text-slate-200 transition-all duration-300 flex flex-col z-40 shadow-2xl border-r border-slate-800",
        isCollapsed ? "w-20" : "w-72"
      )}>
        <div className="p-8 flex items-center justify-between">
          {!isCollapsed && (
            <Link href="/admin/dashboard" className="flex items-center gap-2.5 font-headline text-2xl font-bold text-white tracking-tight">
              <Zap className="h-7 w-7 text-emerald-400 fill-emerald-400" />
              <span>Admin<span className="text-emerald-400">Panel</span></span>
            </Link>
          )}
          <Button 
            variant="ghost" 
            size="icon" 
            className="text-slate-400 hover:text-white hover:bg-white/5"
            onClick={() => setIsCollapsed(!isCollapsed)}
            suppressHydrationWarning
          >
            {isCollapsed ? <ChevronRight /> : <ChevronLeft />}
          </Button>
        </div>

        <nav className="flex-1 px-4 space-y-2 py-4 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.name} 
                href={item.href}
                className={cn(
                  "flex items-center gap-3.5 px-4 py-3.5 rounded-2xl transition-all group",
                  isActive 
                    ? "bg-emerald-600 text-white shadow-xl shadow-emerald-600/20" 
                    : "hover:bg-white/5 text-slate-400 hover:text-white"
                )}
              >
                <item.icon className={cn("h-5 w-5", isActive ? "text-white" : "text-slate-500 group-hover:text-emerald-400")} />
                {!isCollapsed && <span className="font-bold text-sm tracking-wide">{item.name}</span>}
              </Link>
            )
          })}
        </nav>

        <div className="p-6 border-t border-slate-800 bg-[#020617]/50">
          <div className={cn("mb-6", isCollapsed ? "hidden" : "block")}>
            <div className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/5">
              <div className="h-10 w-10 rounded-xl bg-emerald-500 flex items-center justify-center font-black text-white text-xs">
                {user?.displayName?.charAt(0) || "A"}
              </div>
              <div>
                <p className="text-xs font-black text-white">{user?.displayName || "System Admin"}</p>
                <p className="text-[10px] text-slate-500 font-bold">Full Access</p>
              </div>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className={cn(
              "flex items-center gap-3 px-4 py-3.5 w-full rounded-2xl text-slate-400 hover:bg-destructive/10 hover:text-destructive transition-all font-bold text-sm",
              isCollapsed ? "justify-center" : ""
            )}
          >
            <LogOut className="h-5 w-5" />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>
    </>
  )
}
