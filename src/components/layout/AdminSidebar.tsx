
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
  Menu,
  ShieldCheck,
  Database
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
    { name: 'Identity Grid', icon: Users, href: '/admin/users' },
    { name: 'Node Registry', icon: ClipboardCheck, href: '/admin/stations' },
    { name: 'Ledger Audit', icon: CreditCard, href: '/admin/transactions' },
    { name: 'Core Integrity', icon: Activity, href: '/admin/health' },
    { name: 'Security Protocol', icon: ShieldAlert, href: '/admin/security' },
    { name: 'Terminal Config', icon: Settings, href: '/admin/settings' },
  ];

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-[#020617] text-slate-200">
      <div className="p-10 flex items-center justify-between">
        <Link href="/admin/dashboard" className="flex items-center gap-3 font-headline text-2xl font-black text-white tracking-tighter">
          <div className="bg-emerald-500 p-2 rounded-xl shadow-xl shadow-emerald-500/20">
             <Zap className="h-6 w-6 text-white fill-white" />
          </div>
          {(!isCollapsed || pathname.includes('mobile')) && <span>Nexus<span className="text-emerald-400">Admin</span></span>}
        </Link>
      </div>

      <nav className="flex-1 px-6 space-y-2 py-4 overflow-y-auto">
        <div className={cn("mb-6 ml-2", isCollapsed ? "hidden" : "block")}>
          <p className="text-[10px] font-black text-slate-600 uppercase tracking-[0.3em]">System Control</p>
        </div>
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.name} 
              href={item.href}
              className={cn(
                "flex items-center gap-4 px-5 py-4 rounded-2xl transition-all group relative overflow-hidden",
                isActive 
                  ? "bg-emerald-600 text-white shadow-2xl shadow-emerald-600/30" 
                  : "hover:bg-white/5 text-slate-500 hover:text-white"
              )}
            >
              <item.icon className={cn("h-5 w-5 transition-transform duration-300", isActive ? "text-white" : "text-slate-600 group-hover:text-emerald-400 group-hover:scale-110")} />
              {(!isCollapsed || pathname.includes('mobile')) && <span className="font-bold text-[13px] tracking-wide uppercase whitespace-nowrap">{item.name}</span>}
              {isActive && (
                <div className="absolute left-0 top-0 h-full w-1.5 bg-white/20" />
              )}
            </Link>
          )
        })}
      </nav>

      <div className="p-8 border-t border-white/5 bg-white/[0.02]">
        <div className={cn("mb-8", isCollapsed ? "hidden" : "block")}>
          <div className="bg-slate-900/50 p-5 rounded-[2rem] border border-white/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full -mr-10 -mt-10 blur-xl" />
            <div className="flex items-center gap-4 relative z-10">
              <div className="h-12 w-12 rounded-2xl bg-emerald-500 flex items-center justify-center font-black text-white text-lg shadow-xl shadow-emerald-500/20">
                {user?.displayName?.charAt(0) || "A"}
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-black text-white truncate">{user?.displayName || "System Root"}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                   <ShieldCheck className="h-3 w-3 text-emerald-400" />
                   <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Root Authority</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <button 
          onClick={handleLogout}
          className={cn(
            "flex items-center gap-4 px-5 py-4 w-full rounded-2xl text-slate-600 hover:bg-red-500/10 hover:text-red-400 transition-all font-black uppercase tracking-widest text-[11px]",
            isCollapsed ? "justify-center" : ""
          )}
        >
          <LogOut className="h-5 w-5" />
          {!isCollapsed && <span>Terminate Session</span>}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Nav */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-20 bg-white border-b z-40 px-6 flex items-center justify-between gap-4 shadow-sm">
        <Sheet>
          <SheetTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon" 
              className="rounded-2xl hover:bg-slate-50 h-12 w-12 border border-slate-100"
              suppressHydrationWarning
            >
              <Menu className="h-6 w-6 text-slate-900" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-80 border-r-slate-900">
            <SheetHeader className="sr-only">
              <SheetTitle>Administrative Terminal</SheetTitle>
              <SheetDescription>Global command nexus for ChargeConnect</SheetDescription>
            </SheetHeader>
            <SidebarContent />
          </SheetContent>
        </Sheet>
        
        <Link href="/admin/dashboard" className="flex items-center gap-2.5 font-headline text-2xl font-black text-slate-900 flex-1 justify-center tracking-tighter">
          <Zap className="h-6 w-6 text-emerald-500 fill-emerald-500" />
          <span>Nexus<span className="text-emerald-500">Admin</span></span>
        </Link>

        <Avatar className="h-11 w-11 border-2 border-white shadow-xl rounded-2xl ring-1 ring-slate-100">
          <AvatarImage src={user?.photoURL || ""} className="rounded-2xl" />
          <AvatarFallback className="bg-emerald-500 text-white font-black text-sm rounded-2xl">
            {mounted ? (user?.displayName?.charAt(0) || "A") : "..."}
          </AvatarFallback>
        </Avatar>
      </div>

      {/* Desktop Sidebar */}
      <aside className={cn(
        "hidden lg:flex h-screen sticky top-0 bg-[#020617] text-slate-200 transition-all duration-500 flex flex-col z-40 shadow-[32px_0_64px_-12px_rgba(0,0,0,0.5)] border-r border-white/5",
        isCollapsed ? "w-24" : "w-80"
      )}>
        <div className="p-10 flex items-center justify-between">
          {!isCollapsed && (
            <Link href="/admin/dashboard" className="flex items-center gap-3 font-headline text-2xl font-black text-white tracking-tighter">
              <div className="bg-emerald-500 p-2 rounded-xl shadow-xl shadow-emerald-500/20">
                <Zap className="h-6 w-6 text-white fill-white" />
              </div>
              <span>Nexus<span className="text-emerald-400">Admin</span></span>
            </Link>
          )}
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-10 w-10 text-slate-600 hover:text-white hover:bg-white/5 rounded-xl border border-white/5"
            onClick={() => setIsCollapsed(!isCollapsed)}
            suppressHydrationWarning
          >
            {isCollapsed ? <ChevronRight /> : <ChevronLeft />}
          </Button>
        </div>

        <nav className="flex-1 px-6 space-y-2 py-4 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.name} 
                href={item.href}
                className={cn(
                  "flex items-center gap-4 px-5 py-4 rounded-2xl transition-all group relative overflow-hidden",
                  isActive 
                    ? "bg-emerald-600 text-white shadow-2xl shadow-emerald-600/30" 
                    : "hover:bg-white/5 text-slate-500 hover:text-white"
                )}
              >
                <item.icon className={cn("h-5 w-5 transition-transform duration-300", isActive ? "text-white" : "text-slate-600 group-hover:text-emerald-400 group-hover:scale-110")} />
                {!isCollapsed && <span className="font-bold text-[13px] tracking-wide uppercase whitespace-nowrap">{item.name}</span>}
              </Link>
            )
          })}
        </nav>

        <div className="p-8 border-t border-white/5 bg-white/[0.02]">
          <div className={cn("mb-8", isCollapsed ? "hidden" : "block")}>
            <div className="bg-slate-900/50 p-5 rounded-[2.5rem] border border-white/5 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-20 h-20 bg-emerald-500/5 rounded-full -mr-10 -mt-10 blur-xl" />
              <div className="flex items-center gap-4 relative z-10">
                <div className="h-12 w-12 rounded-2xl bg-emerald-500 flex items-center justify-center font-black text-white text-lg shadow-xl shadow-emerald-500/20">
                  {user?.displayName?.charAt(0) || "A"}
                </div>
                <div className="overflow-hidden">
                  <p className="text-sm font-black text-white truncate">{user?.displayName || "System Root"}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                     <ShieldCheck className="h-3 w-3 text-emerald-400" />
                     <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest">Root Authority</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className={cn(
              "flex items-center gap-4 px-5 py-4 w-full rounded-2xl text-slate-600 hover:bg-red-500/10 hover:text-red-400 transition-all font-black uppercase tracking-widest text-[11px]",
              isCollapsed ? "justify-center" : ""
            )}
          >
            <LogOut className="h-5 w-5" />
            {!isCollapsed && <span>Terminate Session</span>}
          </button>
        </div>
      </aside>
    </>
  )
}
