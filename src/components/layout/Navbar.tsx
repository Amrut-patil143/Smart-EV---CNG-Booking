
"use client"

import Link from 'next/link'
import { Zap, LogOut, Menu, Bell, User as UserIcon, Ticket, MapPin, Map as MapIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger, 
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu'
import { 
  Sheet, 
  SheetContent, 
  SheetTrigger, 
  SheetHeader, 
  SheetTitle, 
  SheetDescription 
} from '@/components/ui/sheet'
import { useState, useEffect } from 'react'
import { useAuth, useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase'
import { signOut } from 'firebase/auth'
import { useRouter, usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { collection, query, where } from 'firebase/firestore'

export function Navbar() {
  const auth = useAuth()
  const db = useFirestore()
  const { user, isUserLoading } = useUser()
  const router = useRouter()
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const unreadNotificationsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(
      collection(db, 'users', user.uid, 'notifications'),
      where('status', '==', 'unread')
    );
  }, [db, user]);

  const { data: unreadNotifications } = useCollection(unreadNotificationsQuery);
  const unreadCount = unreadNotifications?.length || 0;

  const handleLogout = async () => {
    try {
      await signOut(auth)
      router.push('/login')
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  const navLinks = [
    { name: 'Stations', href: '/stations', icon: MapPin },
    { name: 'Map View', href: '/map', icon: MapIcon },
    { name: 'Bookings', href: '/bookings', icon: Ticket },
  ]

  if (!mounted) return null

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-xl border-b h-16 md:h-20">
      <div className="container flex h-full items-center justify-between px-4 mx-auto">
        <div className="flex items-center gap-3 md:gap-4">
          <Sheet>
            <SheetTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="md:hidden rounded-xl hover:bg-slate-100 h-10 w-10"
              >
                <Menu className="h-5 w-5 text-slate-600" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72 border-r-slate-200">
              <SheetHeader className="p-6 border-b text-left bg-slate-50/50">
                <SheetTitle className="flex items-center gap-2 font-headline text-xl font-bold">
                  <Zap className="h-5 w-5 text-emerald-500 fill-emerald-500" />
                  ChargeConnect
                </SheetTitle>
                <SheetDescription className="text-xs font-bold uppercase tracking-widest text-slate-400">Network Terminal</SheetDescription>
              </SheetHeader>
              <div className="flex flex-col p-4 gap-2">
                {navLinks.map((link) => (
                  <Button 
                    key={link.name} 
                    variant="ghost" 
                    className={cn(
                      "justify-start h-14 rounded-xl font-bold text-sm",
                      pathname === link.href ? "bg-emerald-50 text-emerald-600" : "text-slate-600"
                    )}
                    asChild
                  >
                    <Link href={link.href}>
                      <link.icon className="mr-3 h-5 w-5" />
                      {link.name}
                    </Link>
                  </Button>
                ))}
                {user && (
                  <>
                    <div className="h-px bg-slate-100 my-4 mx-2" />
                    <Button 
                      variant="ghost" 
                      className={cn(
                        "justify-start h-14 rounded-xl font-bold text-sm",
                        pathname === '/notifications' ? "bg-emerald-50 text-emerald-600" : "text-slate-600"
                      )}
                      asChild
                    >
                      <Link href="/notifications" className="relative flex items-center justify-between w-full">
                        <div className="flex items-center">
                          <Bell className="mr-3 h-5 w-5" />
                          Alert Center
                        </div>
                        {unreadCount > 0 && (
                          <span className="bg-red-500 text-white text-[10px] font-black h-5 w-5 flex items-center justify-center rounded-full">
                            {unreadCount}
                          </span>
                        )}
                      </Link>
                    </Button>
                    <Button 
                      variant="ghost" 
                      className="justify-start h-14 rounded-xl font-bold text-sm text-destructive hover:bg-destructive/5"
                      onClick={handleLogout}
                    >
                      <LogOut className="mr-3 h-5 w-5" />
                      Logout Node
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>

          <Link href="/" className="flex items-center gap-2 font-headline text-xl md:text-2xl font-bold text-slate-900 group">
            <div className="bg-primary p-1.5 rounded-lg group-hover:rotate-12 transition-transform shadow-lg shadow-primary/20">
              <Zap className="h-4 w-4 md:h-6 md:w-6 text-white" />
            </div>
            <span className="tracking-tight hidden xs:inline">ChargeConnect</span>
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              href={link.href} 
              className={cn(
                "text-sm font-bold transition-colors relative py-1",
                pathname === link.href ? "text-primary after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-primary after:rounded-full" : "text-slate-600 hover:text-primary"
              )}
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          {user ? (
            <>
              <Button asChild variant="ghost" size="icon" className="text-slate-400 hover:text-primary h-10 w-10 rounded-xl hidden sm:flex relative">
                <Link href="/notifications">
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[8px] font-black h-4 w-4 flex items-center justify-center rounded-full border-2 border-white">
                      {unreadCount}
                    </span>
                  )}
                </Link>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="rounded-xl flex items-center gap-2 pl-1.5 pr-1.5 md:pr-4 border h-10 hover:bg-slate-50 transition-all active:scale-95">
                    <div className="h-7 w-7 md:h-8 md:w-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary font-bold text-[10px] md:text-xs border border-primary/20 shrink-0">
                      {user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}
                    </div>
                    <span className="text-xs font-bold text-slate-700 hidden md:inline truncate max-w-[100px]">{user.displayName || 'Driver'}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl mt-2">
                  <div className="px-2 py-3 mb-1">
                    <p className="text-sm font-bold truncate">{user.displayName || 'Member'}</p>
                    <p className="text-[10px] text-slate-400 font-medium truncate uppercase tracking-tighter">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className="rounded-lg py-2.5 font-bold text-xs cursor-pointer">
                    <Link href="/profile" className="flex items-center">
                      <UserIcon className="mr-2 h-4 w-4 text-slate-400" /> Identity Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="rounded-lg py-2.5 font-bold text-xs cursor-pointer">
                    <Link href="/bookings" className="flex items-center">
                      <Ticket className="mr-2 h-4 w-4 text-slate-400" /> Reserves Ledger
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="rounded-lg py-2.5 font-bold text-xs cursor-pointer sm:hidden">
                    <Link href="/notifications" className="flex items-center">
                      <Bell className="mr-2 h-4 w-4 text-slate-400" /> Notifications
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    className="text-destructive font-bold text-xs rounded-lg py-2.5 cursor-pointer focus:bg-destructive/5"
                    onClick={handleLogout}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout Node
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" asChild className="font-bold rounded-lg text-xs h-9"><Link href="/login">Login</Link></Button>
              <Button size="sm" asChild className="font-bold rounded-lg text-xs h-9 shadow-md"><Link href="/register">Join</Link></Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
