
"use client"

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Zap, ArrowRight, Loader2, Mail, Trash2, LogOut, Send, ShieldCheck, KeyRound, AlertTriangle } from 'lucide-react'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, useFirestore, useUser } from '@/firebase'
import { signInWithEmailAndPassword, sendEmailVerification, deleteUser, signOut, sendPasswordResetEmail } from 'firebase/auth'
import { doc, getDoc, setDoc, serverTimestamp, deleteDoc } from 'firebase/firestore'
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
  const [resending, setResending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // GLOBAL SELF-HEALING & VERIFICATION CHECK
  useEffect(() => {
    if (mounted && !isUserLoading && user && db && user.emailVerified) {
      const syncProfileAndRedirect = async () => {
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          const role = userDoc.data().role;
          if (role === 'admin') router.push('/admin/dashboard');
          else if (role === 'station_owner') router.push('/owner/dashboard');
          else router.push('/');
        } else {
          // RESTORATION MODE: Account exists in Auth but not Firestore
          const isSystemAdmin = user.email?.toLowerCase() === 'amrutvpatil2005@gmail.com';
          
          await setDoc(userDocRef, {
            id: user.uid,
            email: user.email,
            firstName: user.displayName?.split(' ')[0] || 'Member',
            lastName: user.displayName?.split(' ').slice(1).join(' ') || '',
            role: isSystemAdmin ? 'admin' : 'user',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }, { merge: true });

          if (isSystemAdmin) {
            await setDoc(doc(db, 'user_roles_admins', user.uid), {
              uid: user.uid,
              assignedAt: serverTimestamp(),
            }, { merge: true });
          }

          toast({
            title: isSystemAdmin ? "Admin Credentials Verified" : "Profile Restored",
            description: "Your network profile was synchronized successfully.",
          });

          if (isSystemAdmin) router.push('/admin/dashboard');
          else router.push('/');
        }
      };
      syncProfileAndRedirect();
    }
  }, [mounted, user, isUserLoading, router, db, toast]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db) return;

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error: any) {
      console.error(error);
      let message = "Invalid email or password.";
      if (error.code === 'auth/invalid-credential') {
        message = "The security key or email provided is incorrect. If you forgot your password, please use the 'Reset Key' tool.";
      }
      if (error.code === 'auth/user-not-found') {
        message = "No account found with this identity. Please register to join the network.";
      }
      
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: message,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setResending(true);
    try {
      await sendEmailVerification(user);
      toast({ title: "Link Dispatched", description: "A new verification link is on its way to your inbox." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Action Failed", description: e.message });
    } finally {
      setResending(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email) {
      toast({ variant: "destructive", title: "Email Required", description: "Enter your account email to receive a reset link." });
      return;
    }
    setResetting(true);
    try {
      await sendPasswordResetEmail(auth!, email);
      toast({ title: "Reset Link Sent", description: "Please check your inbox to update your security key." });
    } catch (e: any) {
      toast({ variant: "destructive", title: "Error", description: "Failed to send reset email. Verify your address is correct." });
    } finally {
      setResetting(false);
    }
  };

  const handleResetRegistration = async () => {
    if (!user || !db || !auth) return;
    if (confirm("Permanently delete this unverified account and all associated data? This allows you to register again from scratch with the same email. This action cannot be undone.")) {
      setDeleting(true);
      try {
        const uid = user.uid;
        // 1. Remove from Firestore
        await deleteDoc(doc(db, 'users', uid));
        await deleteDoc(doc(db, 'user_roles_drivers', uid));
        await deleteDoc(doc(db, 'user_roles_station_owners', uid));
        await deleteDoc(doc(db, 'user_roles_admins', uid));
        
        // 2. Remove from Auth
        await deleteUser(user);
        
        toast({ title: "Account Cleared", description: "Identity removed. You can now register again with a fresh configuration." });
        router.push('/register');
      } catch (e: any) {
        console.error(e);
        toast({ variant: "destructive", title: "Action Failed", description: "For security, please sign out and sign in again before deleting your account." });
      } finally {
        setDeleting(false);
      }
    }
  };

  const handleSignOut = async () => {
    if (!auth) return;
    await signOut(auth);
    router.push('/login');
  };

  if (!mounted || isUserLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
      </div>
    );
  }

  // UNVERIFIED STATE HANDLER
  if (user && !user.emailVerified) {
    const isAdminEmail = user.email?.toLowerCase() === 'amrutvpatil2005@gmail.com';
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F1F5F9] p-4">
        <Card className="w-full max-w-md border-none shadow-2xl rounded-[2.5rem] bg-white overflow-hidden">
          <div className={isAdminEmail ? "bg-[#0F172A] p-12 text-center text-white relative" : "bg-amber-500 p-12 text-center text-white relative"}>
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
            {isAdminEmail ? <ShieldCheck className="h-16 w-16 mx-auto mb-6 text-emerald-400" /> : <Mail className="h-16 w-16 mx-auto mb-6 text-white" />}
            <h2 className="text-3xl font-bold font-headline tracking-tight">{isAdminEmail ? "Admin Verification" : "Verify Email"}</h2>
            <p className="text-slate-400 text-sm mt-2 font-medium opacity-90 leading-relaxed px-4">
              Identity found but access is restricted until <br /><strong>{user.email}</strong> is verified.
            </p>
          </div>
          <CardContent className="p-10 space-y-6">
            <div className="space-y-4">
              <Button 
                onClick={handleResendVerification} 
                disabled={resending}
                className="w-full h-14 rounded-2xl bg-[#0F172A] hover:bg-slate-800 text-white font-black uppercase tracking-widest text-xs"
              >
                {resending ? <Loader2 className="animate-spin" /> : <><Send className="mr-2 h-4 w-4" /> Resend Activation Link</>}
              </Button>
              
              <div className="relative py-4">
                <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-slate-100" /></div>
                <div className="relative flex justify-center text-[10px] uppercase font-black tracking-widest text-slate-300 bg-white px-4">STUCK?</div>
              </div>

              <div className="space-y-3 p-6 bg-red-50 rounded-3xl border border-red-100">
                <div className="flex items-center gap-2 mb-2">
                   <AlertTriangle className="h-4 w-4 text-red-500" />
                   <p className="text-[10px] font-black uppercase tracking-widest text-red-600">Account Reset Tool</p>
                </div>
                <p className="text-[11px] text-red-500/80 font-bold leading-relaxed mb-4">
                  Need to change your role or name? Delete this unverified account to register again from scratch.
                </p>
                <Button 
                  variant="outline" 
                  onClick={handleResetRegistration} 
                  disabled={deleting}
                  className="w-full h-12 rounded-xl border-red-200 text-red-600 hover:bg-red-50 font-black uppercase tracking-widest text-[10px]"
                >
                  {deleting ? <Loader2 className="animate-spin h-4 w-4" /> : <><Trash2 className="mr-2 h-4 w-4" /> Clear & Register Again</>}
                </Button>
              </div>
            </div>
          </CardContent>
          <CardFooter className="bg-slate-50/50 p-8 border-t border-slate-100 flex justify-center">
            <Button variant="ghost" onClick={handleSignOut} className="font-bold text-slate-400 hover:text-slate-600">
              <LogOut className="mr-2 h-4 w-4" /> Switch Identity
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // REDIRECTING STATE
  if (user && user.emailVerified) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-emerald-500" />
        <p className="font-black uppercase tracking-widest text-[10px] text-slate-400">Verifying Security Privileges...</p>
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
            <CardDescription className="text-slate-500 font-medium leading-relaxed">
              Authenticate with your network credentials to access the terminal.
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="px-10 pb-8 space-y-6">
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2.5">
              <Label htmlFor="email" className="font-bold text-xs uppercase tracking-widest text-slate-400 ml-1">Identity Email</Label>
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
                <Label htmlFor="password" className="font-bold text-xs uppercase tracking-widest text-slate-400 ml-1">Security Key</Label>
                <Button 
                  variant="link" 
                  type="button" 
                  onClick={handleResetPassword}
                  disabled={resetting}
                  className="px-0 h-auto text-[10px] font-black uppercase tracking-widest text-emerald-600 hover:text-emerald-700"
                >
                  {resetting ? "Dispatching..." : "Reset Key"}
                </Button>
              </div>
              <div className="relative">
                <Input 
                  id="password" 
                  type="password" 
                  required 
                  className="h-14 rounded-2xl border-slate-200 bg-slate-50 focus:bg-white focus:ring-emerald-500/20 px-5 pr-12"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <KeyRound className="absolute right-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
              </div>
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
                  Access Terminal
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          </form>
        </CardContent>
        <CardFooter className="bg-slate-50/50 p-10 flex flex-col space-y-4 border-t border-slate-100">
          <p className="text-center text-sm font-medium text-slate-500">
            Need network access? <Link href="/register" className="text-emerald-600 font-bold hover:underline">Register identity</Link>
          </p>
        </CardFooter>
      </Card>
    </div>
  )
}
