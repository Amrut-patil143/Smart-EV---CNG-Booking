"use client"

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Zap, Fuel, ArrowRight, Github } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<'user' | 'owner'>('user');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (role === 'owner') {
      router.push('/owner/dashboard');
    } else {
      router.push('/');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-accent/20 p-4">
      <Card className="w-full max-w-md border-none shadow-2xl">
        <CardHeader className="text-center space-y-4 pb-2">
          <div className="flex justify-center">
             <Link href="/" className="flex items-center gap-2 font-headline text-3xl font-bold text-primary">
              <Zap className="h-8 w-8 text-secondary" />
              <span>ChargeConnect</span>
            </Link>
          </div>
          <div className="space-y-1">
            <CardTitle className="text-2xl font-headline">Welcome Back</CardTitle>
            <CardDescription>Securely login to your energy account</CardDescription>
          </div>
          
          <div className="flex bg-muted p-1 rounded-lg">
            <button 
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${role === 'user' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground'}`}
              onClick={() => setRole('user')}
            >
              User
            </button>
            <button 
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${role === 'owner' ? 'bg-white shadow-sm text-primary' : 'text-muted-foreground'}`}
              onClick={() => setRole('owner')}
            >
              Station Owner
            </button>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input id="email" type="email" placeholder="name@example.com" required />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="password">Password</Label>
                <Button variant="link" className="px-0 h-auto text-xs">Forgot password?</Button>
              </div>
              <Input id="password" type="password" required />
            </div>
            <Button className="w-full h-12 text-lg font-bold shadow-lg shadow-primary/20" type="submit">
              Sign In
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t" /></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">Or continue with</span></div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Button variant="outline" className="w-full"><Github className="mr-2 h-4 w-4" /> Github</Button>
            <Button variant="outline" className="w-full">Google</Button>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <p className="text-center text-sm text-muted-foreground">
            Don't have an account? <Link href="/register" className="text-primary font-bold hover:underline">Sign up for free</Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}