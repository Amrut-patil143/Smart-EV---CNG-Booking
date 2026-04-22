"use client"

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Zap, ArrowRight, Github, User, Store } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole] = useState<'user' | 'owner'>('user');
  const [loading, setLoading] = useState(false);

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulate registration
    setTimeout(() => {
      setLoading(false);
      if (role === 'owner') {
        router.push('/owner/dashboard');
      } else {
        router.push('/');
      }
    }, 1500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
        
        {/* Left Side: Information */}
        <div className="hidden lg:flex flex-col justify-between p-12 bg-slate-900 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/20 rounded-full blur-3xl -mr-32 -mt-32" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-secondary/10 rounded-full blur-3xl -ml-32 -mb-32" />
          
          <div className="relative">
            <Link href="/" className="flex items-center gap-2 font-headline text-2xl font-bold">
              <Zap className="h-8 w-8 text-secondary" />
              <span>ChargeConnect</span>
            </Link>
            
            <div className="mt-20 space-y-6">
              <h1 className="text-4xl font-bold font-headline leading-tight">
                Join the future of <br />
                <span className="text-secondary">sustainable energy.</span>
              </h1>
              <p className="text-slate-400 text-lg leading-relaxed">
                Whether you're a driver looking for reliable charging or a station owner looking to scale, we have the tools for you.
              </p>
            </div>
          </div>

          <div className="relative pt-10 border-t border-slate-800">
            <div className="flex -space-x-3 mb-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-10 w-10 rounded-full border-2 border-slate-900 overflow-hidden bg-slate-700">
                  <img src={`https://picsum.photos/seed/user-${i}/100/100`} alt="user" />
                </div>
              ))}
              <div className="h-10 w-10 rounded-full border-2 border-slate-900 bg-primary flex items-center justify-center text-[10px] font-bold">
                +2k
              </div>
            </div>
            <p className="text-sm font-medium text-slate-400">Join over 2,500+ active energy enthusiasts worldwide.</p>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="p-8 lg:p-12 bg-white">
          <div className="mb-8">
            <h2 className="text-3xl font-bold font-headline text-slate-900">Create Account</h2>
            <p className="text-slate-500 mt-2">Get started with your personalized dashboard</p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8 p-1 bg-slate-100 rounded-2xl border">
            <button 
              className={`flex items-center justify-center gap-2 py-3 text-sm font-bold rounded-xl transition-all ${role === 'user' ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700'}`}
              onClick={() => setRole('user')}
            >
              <User className="h-4 w-4" />
              Driver
            </button>
            <button 
              className={`flex items-center justify-center gap-2 py-3 text-sm font-bold rounded-xl transition-all ${role === 'owner' ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700'}`}
              onClick={() => setRole('owner')}
            >
              <Store className="h-4 w-4" />
              Station Owner
            </button>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" placeholder="John" required className="h-11 rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input id="lastName" placeholder="Doe" required className="h-11 rounded-xl" />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" placeholder="john@example.com" required className="h-11 rounded-xl" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" placeholder="••••••••" required className="h-11 rounded-xl" />
              <p className="text-[10px] text-slate-400">Must be at least 8 characters with one special symbol.</p>
            </div>

            <div className="flex items-start space-x-2 pt-2">
              <Checkbox id="terms" required className="mt-1" />
              <Label htmlFor="terms" className="text-xs leading-relaxed text-slate-500 font-normal">
                I agree to the <Link href="/" className="text-primary hover:underline font-bold">Terms of Service</Link> and <Link href="/" className="text-primary hover:underline font-bold">Privacy Policy</Link>.
              </Label>
            </div>

            <Button 
              className="w-full h-12 text-lg font-bold shadow-lg shadow-primary/20 rounded-xl mt-4" 
              type="submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Sign Up"}
              {!loading && <ArrowRight className="ml-2 h-5 w-5" />}
            </Button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div>
            <div className="relative flex justify-center text-[10px] uppercase tracking-widest font-bold text-slate-400">
              <span className="bg-white px-4">Or sign up with</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button variant="outline" className="w-full h-11 rounded-xl font-bold border-slate-200">
              <Github className="mr-2 h-4 w-4" /> Github
            </Button>
            <Button variant="outline" className="w-full h-11 rounded-xl font-bold border-slate-200">
              Google
            </Button>
          </div>

          <p className="text-center text-sm text-slate-500 mt-8">
            Already have an account? <Link href="/login" className="text-primary font-bold hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
