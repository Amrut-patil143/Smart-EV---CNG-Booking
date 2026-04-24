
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
import { useAuth, useUser } from '@/firebase'
import { signOut } from 'firebase/auth'
import { useRouter, usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'

export function Navbar() {
  const auth = useAuth()
  const { user, isUserLoading } = useUser()
  const router = useRouter()
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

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
    { name: 'Reservations', href: '/bookings', icon: Ticket },
    { name: 'Host a Station', href: '/owner/dashboard', icon: Zap },
  ]

  if (!mounted) return null

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b">
      <div className="container flex h-20 items-center justify-between px-4 mx-auto">
        <div className="flex items-center gap-4">
          <Sheet>
            <SheetTrigger asChild>
              <Button 
                variant="ghost" 
                size="icon" 
                className="md:hidden rounded-full hover:bg-slate-100"
                suppressHydrationWarning
              >
                <Menu className="h-6 w-6 text-slate-600" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="p-0 w-72">
              <SheetHeader className="p-6 border-b text-left">
                <SheetTitle className="flex items-center gap-2 font-headline text-xl">
                  <Zap className="h-5 w-5 text-emerald-500 fill-emerald-500" />
                  ChargeConnect
                </SheetTitle>
                <SheetDescription>Smart energy network</SheetDescription>
              </SheetHeader>
              <div className="flex flex-col p-4 gap-2">
                {navLinks.map((link) => (
                  <Button 
                    key={link.name} 
                    variant="ghost" 
                    className={cn(
                      "justify-start h-12 rounded-xl font-bold",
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
                    <div className="h-px bg-slate-100 my-2" />
                    <Button 
                      variant="ghost" 
                      className="justify-start h-12 rounded-xl font-bold text-destructive hover:text-destructive hover:bg-destructive/5"
                      onClick={handleLogout}
                    >
                      <LogOut className="mr-3 h-5 w-5" />
                      Logout
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>

          <Link href="/" className="flex items-center gap-2.5 font-headline text-2xl font-bold text-slate-900 group">
            <div className="bg-primary p-1.5 rounded-lg group-hover:rotate-12 transition-transform shadow-lg shadow-primary/20">
              <Zap className="h-6 w-6 text-white" />
            </div>
            <span className="tracking-tight hidden sm:inline">ChargeConnect</span>
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => (
            <Link 
              key={link.name} 
              href={link.href} 
              className={cn(
                "text-sm font-bold transition-colors",
                pathname === link.href ? "text-primary" : "text-slate-600 hover:text-primary"
              )}
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Button variant="ghost" size="icon" className="text-slate-500 hover:text-primary hidden sm:flex">
                <Bell className="h-5 w-5" />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="rounded-full flex items-center gap-2 pl-2 pr-4 border hover:bg-slate-50">
                    <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs border border-primary/20">
                      {user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}
                    </div>
                    <span className="text-xs font-bold text-slate-700 hidden sm:inline">{user.displayName || 'User'}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl">
                  <div className="px-2 py-3 mb-1">
                    <p className="text-sm font-bold">{user.displayName || 'Member'}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild className="rounded-lg py-2.5 font-medium cursor-pointer">
                    <Link href="/profile">
                      <UserIcon className="mr-2 h-4 w-4" /> Profile Settings
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="rounded-lg py-2.5 font-medium cursor-pointer">
                    <Link href="/bookings">
                      <Ticket className="mr-2 h-4 w-4" /> My Reservations
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    className="text-destructive rounded-lg py-2.5 font-medium cursor-pointer"
                    onClick={handleLogout}
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex gap-2">
              <Button variant="ghost" asChild className="font-bold"><Link href="/login">Sign In</Link></Button>
              <Button asChild className="font-bold shadow-md"><Link href="/register">Get Started</Link></Button>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
