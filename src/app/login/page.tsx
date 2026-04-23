
"use client"

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Zap, ArrowRight, Github, ShieldAlert } from 'lucide-react'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<'user' | 'owner' | 'admin'>('user');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'admin') {
      router.push('/admin/dashboard');
    } else if (role === 'owner') {
      router.push('/owner/dashboard');
    } else {
      router.push('/');
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F1F5F9] p-4 font-body">
      <Card className="w-full max-w-md border-none shadow-[0_32px_64px_-12px_rgba(0,0,0,0.1)] rounded-[2.5rem] bg-white overflow-hidden">
        <CardHeader className="text-center space-y-6 pt-12 pb-6 px-10">
          <div className="flex justify-center">
             <Link href="/" className="flex items-center gap-3 font-headline text-3xl font-black text-slate-900 group">
              <div className="bg-emerald-500 p-2 rounded-2xl group-hover:rotate-12 transition-transform shadow-xl shadow-emerald-500/20">
                <Zap className="h-8 w-8 text-white fill-white" />
              </div>
              <span>ChargeConnect</span>
            </Link>
          </div>
          <div className="space-y-2">
            <CardTitle className="text-3xl font-bold font-headline tracking-tighter">
              {role === 'admin' ? 'Master Access' : 'Welcome back'}
            </CardTitle>
            <CardDescription className="text-slate-500 font-medium">
              {role === 'admin' ? 'System administrator authentication required.' : 'Log in to manage your sustainable journey.'}
            </CardDescription>
          </div>
          
          <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-inner">
            <button 
              className={cn(
                "flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all",
                role === 'user' ? "bg-white shadow-sm text-emerald-600" : "text-slate-400 hover:text-slate-600"
              )}
              onClick={() => setRole('user')}
            >
              Driver
            </button>
            <button 
              className={cn(
                "flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all",
                role === 'owner' ? "bg-white shadow-sm text-emerald-600" : "text-slate-400 hover:text-slate-600"
              )}
              onClick={() => setRole('owner')}
            >
              Owner
            </button>
            <button 
              className={cn(
                "flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2",
                role === 'admin' ? "bg-[#0F172A] shadow-sm text-white" : "text-slate-400 hover:text-slate-600"
              )}
              onClick={() => setRole('admin')}
            >
              <ShieldAlert className="h-3 w-3" />
              Admin
            </button>
          </div>
        </CardHeader>
        <CardContent className="px-10 pb-8 space-y-6">
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2.5">
              <Label htmlFor="email" className="font-bold text-xs uppercase tracking-widest text-slate-400">Account Identity</Label>
              <Input 
                id="email" 
                type="email" 
                placeholder="name@example.com" 
                required 
                className="h-14 rounded-2xl border-slate-200 bg-slate-50 focus:bg-white focus:ring-emerald-500/20 font-medium px-5"
                suppressHydrationWarning
              />
            </div>
            <div className="space-y-2.5">
              <div className="flex justify-between items-center">
                <Label htmlFor="password" className="font-bold text-xs uppercase tracking-widest text-slate-400">Security Key</Label>
                {role !== 'admin' && (
                   <Button variant="link" className="px-0 h-auto text-[10px] font-black uppercase tracking-widest text-emerald-600 hover:text-emerald-700">Reset Password</Button>
                )}
              </div>
              <Input 
                id="password" 
                type="password" 
                required 
                className="h-14 rounded-2xl border-slate-200 bg-slate-50 focus:bg-white focus:ring-emerald-500/20 px-5"
                suppressHydrationWarning
              />
            </div>
            <Button 
              className={cn(
                "w-full h-14 text-lg font-black shadow-2xl rounded-2xl mt-4",
                role === 'admin' ? "bg-[#0F172A] hover:bg-slate-800 shadow-slate-900/30" : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30"
              )} 
              type="submit" 
              suppressHydrationWarning
            >
              {role === 'admin' ? 'Bypass & Authenticate' : 'Access Account'}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </form>

          {role !== 'admin' && (
            <>
              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div>
                <div className="relative flex justify-center text-[10px] uppercase font-black tracking-widest text-slate-400"><span className="bg-white px-4">Social Connect</span></div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Button variant="outline" className="h-12 rounded-2xl font-bold border-slate-200 text-slate-600 hover:bg-slate-50" suppressHydrationWarning>
                  <Github className="mr-2 h-4 w-4" /> Github
                </Button>
                <Button variant="outline" className="h-12 rounded-2xl font-bold border-slate-200 text-slate-600 hover:bg-slate-50" suppressHydrationWarning>
                  Google
                </Button>
              </div>
            </>
          )}
        </CardContent>
        {role !== 'admin' && (
          <CardFooter className="bg-slate-50/50 p-10 flex flex-col space-y-4 border-t border-slate-100">
            <p className="text-center text-sm font-medium text-slate-500">
              Don't have an account? <Link href="/register" className="text-emerald-600 font-bold hover:underline">Create account</Link>
            </p>
          </CardFooter>
        )}
      </Card>
    </div>
  )
}
