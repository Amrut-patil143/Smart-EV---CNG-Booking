
"use client"

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Zap, ArrowRight, Github, ShieldAlert, Loader2 } from 'lucide-react'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useAuth, useFirestore } from '@/firebase'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { useToast } from '@/hooks/use-toast'

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [roleSelection, setRoleSelection] = useState<'user' | 'owner' | 'admin'>('user');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db) return;

    setLoading(true);
    try {
      // 1. Authenticate with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // 2. Fetch User Profile to determine role
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (!userDoc.exists()) {
        // Check if it's a legacy or admin account not in the 'users' collection
        // For simplicity in this MVP, we check specific role collections if profile is missing
        const adminDoc = await getDoc(doc(db, 'user_roles_admins', user.uid));
        if (adminDoc.exists()) {
          router.push('/admin/dashboard');
          return;
        }
        
        throw new Error("Account profile not found. Please contact support.");
      }

      const userData = userDoc.data();
      const actualRole = userData.role;

      // 3. Redirect based on actual database role
      if (actualRole === 'admin') {
        router.push('/admin/dashboard');
      } else if (actualRole === 'station_owner') {
        router.push('/owner/dashboard');
      } else {
        router.push('/');
      }

      toast({
        title: "Login Successful",
        description: `Welcome back, ${userData.firstName || 'User'}!`,
      });

    } catch (error: any) {
      let message = "Invalid email or password.";
      if (error.code === 'auth/user-not-found') message = "No account found with this email.";
      if (error.code === 'auth/wrong-password') message = "Incorrect password.";
      
      toast({
        variant: "destructive",
        title: "Authentication Failed",
        description: error.message || message,
      });
    } finally {
      setLoading(false);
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
              {roleSelection === 'admin' ? 'Master Access' : 'Welcome back'}
            </CardTitle>
            <CardDescription className="text-slate-500 font-medium">
              {roleSelection === 'admin' ? 'System administrator authentication required.' : 'Log in to manage your sustainable journey.'}
            </CardDescription>
          </div>
          
          <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-inner">
            <button 
              className={cn(
                "flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all",
                roleSelection === 'user' ? "bg-white shadow-sm text-emerald-600" : "text-slate-400 hover:text-slate-600"
              )}
              onClick={() => setRoleSelection('user')}
              type="button"
            >
              Driver
            </button>
            <button 
              className={cn(
                "flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all",
                roleSelection === 'owner' ? "bg-white shadow-sm text-emerald-600" : "text-slate-400 hover:text-slate-600"
              )}
              onClick={() => setRoleSelection('owner')}
              type="button"
            >
              Owner
            </button>
            <button 
              className={cn(
                "flex-1 py-3 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2",
                roleSelection === 'admin' ? "bg-[#0F172A] shadow-sm text-white" : "text-slate-400 hover:text-slate-600"
              )}
              onClick={() => setRoleSelection('admin')}
              type="button"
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
                placeholder="name@gmail.com" 
                required 
                className="h-14 rounded-2xl border-slate-200 bg-slate-50 focus:bg-white focus:ring-emerald-500/20 font-medium px-5"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="space-y-2.5">
              <div className="flex justify-between items-center">
                <Label htmlFor="password" className="font-bold text-xs uppercase tracking-widest text-slate-400">Security Key</Label>
                {roleSelection !== 'admin' && (
                   <Button variant="link" className="px-0 h-auto text-[10px] font-black uppercase tracking-widest text-emerald-600 hover:text-emerald-700">Reset Password</Button>
                )}
              </div>
              <Input 
                id="password" 
                type="password" 
                required 
                className="h-14 rounded-2xl border-slate-200 bg-slate-50 focus:bg-white focus:ring-emerald-500/20 px-5"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <Button 
              className={cn(
                "w-full h-14 text-lg font-black shadow-2xl rounded-2xl mt-4",
                roleSelection === 'admin' ? "bg-[#0F172A] hover:bg-slate-800 shadow-slate-900/30" : "bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30"
              )} 
              type="submit" 
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                <>
                  {roleSelection === 'admin' ? 'Bypass & Authenticate' : 'Access Account'}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          </form>

          {roleSelection !== 'admin' && (
            <>
              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div>
                <div className="relative flex justify-center text-[10px] uppercase font-black tracking-widest text-slate-400"><span className="bg-white px-4">Social Connect</span></div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Button variant="outline" className="h-12 rounded-2xl font-bold border-slate-200 text-slate-600 hover:bg-slate-50">
                  <Github className="mr-2 h-4 w-4" /> Github
                </Button>
                <Button variant="outline" className="h-12 rounded-2xl font-bold border-slate-200 text-slate-600 hover:bg-slate-50">
                  Google
                </Button>
              </div>
            </>
          )}
        </CardContent>
        {roleSelection !== 'admin' && (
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
