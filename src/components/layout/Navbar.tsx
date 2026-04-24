"use client"

import Link from 'next/link'
import { Zap, User, LogOut, Menu, Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu'
import { useState, useEffect } from 'react'
import { useAuth, useUser } from '@/firebase'
import { signOut } from 'firebase/auth'
import { useRouter } from 'next/navigation'

export function Navbar() {
  const auth = useAuth()
  const { user, isUserLoading } = useUser()
  const router = useRouter()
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

  if (!mounted) return null

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b">
      <div className="container flex h-20 items-center justify-between px-4 mx-auto">
        <Link href="/" className="flex items-center gap-2.5 font-headline text-2xl font-bold text-slate-900 group">
          <div className="bg-primary p-1.5 rounded-lg group-hover:rotate-12 transition-transform">
            <Zap className="h-6 w-6 text-white" />
          </div>
          <span className="tracking-tight">ChargeConnect</span>
        </Link>

        <div className="hidden md:flex items-center gap-8">
          <Link href="/" className="text-sm font-bold text-slate-600 hover:text-primary transition-colors">Stations</Link>
          <Link href="/bookings" className="text-sm font-bold text-slate-600 hover:text-primary transition-colors">Reservations</Link>
          <Link href="/owner/dashboard" className="text-sm font-bold text-slate-600 hover:text-primary transition-colors">Host a Station</Link>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Button variant="ghost" size="icon" className="text-slate-500 hover:text-primary">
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
                    <Link href="/profile">Profile Settings</Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="rounded-lg py-2.5 font-medium cursor-pointer">
                    <Link href="/bookings">My Reservations</Link>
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
          <Button variant="ghost" size="icon" className="md:hidden">
            <Menu className="h-6 w-6" />
          </Button>
        </div>
      </div>
    </nav>
  )
}
