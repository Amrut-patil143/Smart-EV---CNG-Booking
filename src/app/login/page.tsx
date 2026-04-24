
"use client"

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Zap, ArrowRight, Github, Loader2, ShieldCheck } from 'lucide-react'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, useFirestore, useUser } from '@/firebase'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { useToast } from '@/hooks/use-toast'

export default function LoginPage() {
  const router = useRouter();
  const auth = useAuth();
  const db = useFirestore();
  const { user, isUserLoading } = useUser();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted && !isUserLoading && user) {
      const checkRoleAndRedirect = async () => {
        if (!db || !user) return;
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const role = userDoc.data().role;
          if (role === 'admin') router.push('/admin/dashboard');
          else if (role === 'station_owner') router.push('/owner/dashboard');
          else router.push('/');
        }
      };
      checkRoleAndRedirect();
    }
  }, [mounted, user, isUserLoading, router, db]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db) return;

    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const authUser = userCredential.user;

      // Self-healing for Admin role if logging in with the specific admin email
      if (email.toLowerCase() === 'admin@gmail.com') {
        const adminDoc = await getDoc(doc(db, 'user_roles_admins', authUser.uid));
        if (!adminDoc.exists()) {
          // Provision the admin role document if it's missing (e.g. created before logic was added)
          await setDoc(doc(db, 'user_roles_admins', authUser.uid), {
            uid: authUser.uid,
            assignedAt: serverTimestamp(),
          });
          // Also update the main user profile to reflect the admin role
          await setDoc(doc(db, 'users', authUser.uid), {
            role: 'admin',
            updatedAt: serverTimestamp()
          }, { merge: true });
        }
      }

      const userDoc = await getDoc(doc(db, 'users', authUser.uid));
      
      let actualRole = 'user';
      let userName = 'User';

      if (userDoc.exists()) {
        const userData = userDoc.data();
        actualRole = userData.role;
        userName = userData.firstName || 'User';
      } else if (email.toLowerCase() === 'admin@gmail.com') {
        actualRole = 'admin';
      } else {
        throw new Error("Account profile not found. Please register a profile.");
      }

      if (actualRole === 'admin') {
        router.push('/admin/dashboard');
      } else if (actualRole === 'station_owner') {
        router.push('/owner/dashboard');
      } else {
        router.push('/');
      }

      toast({
        title: "Login Successful",
        description: `Welcome back, ${userName}!`,
      });

    } catch (error: any) {
      console.error(error);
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

  const handleAdminShortcut = () => {
    setEmail('admin@gmail.com');
    setPassword('admin123');
    toast({
      title: "Admin Credentials Set",
      description: "Click 'Access Account' to enter the System Controller.",
    });
  };

  if (!mounted || isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
      </div>
    );
  }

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
              Secure Access
            </CardTitle>
            <CardDescription className="text-slate-500 font-medium">
              Log in to your energy dashboard.
            </CardDescription>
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
                <Button variant="link" type="button" className="px-0 h-auto text-[10px] font-black uppercase tracking-widest text-emerald-600 hover:text-emerald-700">Reset Password</Button>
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
              className="w-full h-14 text-lg font-black shadow-2xl rounded-2xl mt-4 bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30 text-white" 
              type="submit" 
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                <>
                  Access Account
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          </form>

          <div className="relative py-4">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div>
            <div className="relative flex justify-center text-[10px] uppercase font-black tracking-widest text-slate-400"><span className="bg-white px-4">Administration</span></div>
          </div>

          <Button 
            variant="outline" 
            className="w-full h-12 rounded-2xl font-bold border-slate-200 text-slate-600 hover:bg-slate-50 flex items-center justify-center gap-2"
            onClick={handleAdminShortcut}
          >
            <ShieldCheck className="h-4 w-4" />
            Admin Credentials Shortcut
          </Button>
        </CardContent>
        <CardFooter className="bg-slate-50/50 p-10 flex flex-col space-y-4 border-t border-slate-100">
          <p className="text-center text-sm font-medium text-slate-500">
            Don't have an account? <Link href="/register" className="text-emerald-600 font-bold hover:underline">Create account</Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
