
"use client"

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Zap, ArrowRight, User, Store, Mail, Phone, Loader2, ShieldCheck, AlertCircle } from 'lucide-react'
import Link from 'next/link'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth, useFirestore } from '@/firebase'
import { createUserWithEmailAndPassword, sendEmailVerification, updateProfile } from 'firebase/auth'
import { doc, setDoc, serverTimestamp, getDocs, collection, query, where } from 'firebase/firestore'
import { useToast } from '@/hooks/use-toast'

export default function RegisterPage() {
  const router = useRouter();
  const auth = useAuth();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [role, setRole] = useState<'user' | 'owner'>('user');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [isVerificationSent, setIsVerificationSent] = useState(false);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    password: '',
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth || !db) return;

    const emailLower = formData.email.toLowerCase();
    
    if (!emailLower.endsWith('@gmail.com')) {
      toast({
        variant: "destructive",
        title: "Invalid Email Format",
        description: "Only @gmail.com email addresses are permitted for registration.",
      });
      return;
    }
    
    setLoading(true);
    try {
      // 1. Create the user in Auth
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      // 2. Check phone number uniqueness ONLY if provided (authenticated query)
      if (formData.phoneNumber) {
        const phoneQuery = query(collection(db, 'users'), where('phoneNumber', '==', formData.phoneNumber));
        const phoneSnapshot = await getDocs(phoneQuery);
        
        if (!phoneSnapshot.empty) {
          throw new Error('This phone number is already registered to another account.');
        }
      }

      // 3. Update profile and send verification
      await updateProfile(user, {
        displayName: `${formData.firstName} ${formData.lastName}`,
      });

      await sendEmailVerification(user);

      const isSystemAdmin = emailLower === 'amrutvpatil2005@gmail.com';

      // 4. Create User Profile
      await setDoc(doc(db, 'users', user.uid), {
        id: user.uid,
        email: formData.email,
        phoneNumber: formData.phoneNumber || null,
        firstName: formData.firstName,
        lastName: formData.lastName,
        role: isSystemAdmin ? 'admin' : (role === 'owner' ? 'station_owner' : 'user'),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // 5. Assign Role Document for Firestore Rules access
      if (isSystemAdmin) {
        await setDoc(doc(db, 'user_roles_admins', user.uid), {
          uid: user.uid,
          assignedAt: serverTimestamp(),
        });
      } else if (role === 'owner') {
        await setDoc(doc(db, 'user_roles_station_owners', user.uid), {
          uid: user.uid,
          assignedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'user_roles_drivers', user.uid), {
          uid: user.uid,
          assignedAt: serverTimestamp(),
        });
      }

      setIsVerificationSent(true);
      toast({
        title: isSystemAdmin ? "Admin Account Initialized" : "Account Created",
        description: "A verification email has been dispatched. Please check your inbox.",
      });

    } catch (error: any) {
      console.error(error);
      let errorMessage = error.message;
      let title = "Registration Failed";

      if (error.code === 'auth/email-already-in-use') {
        title = "Account Already Exists";
        errorMessage = 'This email is already in the security system. If you have not verified your email, please Sign In to resend the link or reset your registration.';
      }
      
      toast({
        variant: "destructive",
        title: title,
        description: errorMessage || "Something went wrong. Please verify your details.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  if (isVerificationSent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-body">
        <Card className="w-full max-w-md text-center p-12 rounded-[2.5rem] shadow-2xl bg-white border-none">
          <div className="bg-emerald-50 h-24 w-24 rounded-3xl flex items-center justify-center mx-auto mb-8 text-emerald-500 shadow-inner">
            <Mail className="h-12 w-12" />
          </div>
          <CardTitle className="text-3xl font-bold font-headline mb-4 text-slate-900 tracking-tight">Verify Your Email</CardTitle>
          <CardDescription className="text-lg mb-10 text-slate-500 leading-relaxed">
            We've sent a link to <br /><strong className="text-slate-900">{formData.email}</strong>. <br />Activate your account to access the network.
          </CardDescription>
          <Button asChild className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-xs bg-[#0F172A] hover:bg-slate-800 shadow-xl shadow-slate-900/20 text-white">
            <Link href="/login">Return to Login Terminal</Link>
          </Button>
        </Card>
      </div>
    );
  }

  const isEmailAdmin = formData.email.toLowerCase() === 'amrutvpatil2005@gmail.com';

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 font-body">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-slate-100">
        <div className="hidden lg:flex flex-col justify-between p-12 bg-[#0F172A] text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -ml-32 -mb-32" />
          
          <div className="relative">
            <Link href="/" className="flex items-center gap-3 font-headline text-3xl font-black">
              <div className="bg-emerald-500 p-2 rounded-2xl">
                 <Zap className="h-7 w-7 text-white fill-white" />
              </div>
              <span>ChargeConnect</span>
            </Link>
            
            <div className="mt-24 space-y-8">
              <h1 className="text-5xl font-bold font-headline leading-[1.1] tracking-tighter">
                {isEmailAdmin ? "System" : "Join the"} <br />
                <span className="text-emerald-400">{isEmailAdmin ? "Control Center." : "future of energy."}</span>
              </h1>
              <p className="text-slate-400 text-lg leading-relaxed max-w-xs">
                {isEmailAdmin 
                  ? "Administer the global ChargeConnect network from this terminal."
                  : "Sustainable charging for everyone. Find your next charge in seconds."}
              </p>
            </div>
          </div>

          <div className="relative pt-10 border-t border-slate-800">
            <div className="flex -space-x-3 mb-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-12 w-12 rounded-2xl border-4 border-[#0F172A] overflow-hidden bg-slate-700 shadow-xl">
                  <img 
                    src={`https://picsum.photos/seed/user-${i}/100/100`} 
                    alt="user" 
                    data-ai-hint="user avatar"
                  />
                </div>
              ))}
            </div>
            <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">Network Community</p>
          </div>
        </div>

        <div className="p-8 lg:p-14 bg-white">
          <div className="mb-10">
            <h2 className="text-3xl font-bold font-headline text-slate-900 tracking-tight">
              {isEmailAdmin ? "Admin Initialization" : "Create Account"}
            </h2>
            <p className="text-slate-500 mt-2 font-medium">
              {isEmailAdmin ? "Setting up root system access." : "Join our energy network today."}
            </p>
          </div>

          {isEmailAdmin ? (
             <div className="mb-10 p-5 bg-emerald-50 border border-emerald-100 rounded-[1.5rem] flex items-center gap-4 animate-in zoom-in-95 duration-500">
               <div className="p-3 bg-emerald-500 rounded-2xl shadow-lg shadow-emerald-500/20">
                 <ShieldCheck className="h-6 w-6 text-white" />
               </div>
               <div>
                 <p className="text-xs font-black uppercase text-emerald-600 tracking-widest">Admin Bootstrap Mode</p>
                 <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-tighter">Email Reserved for Root Privileges</p>
               </div>
             </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 mb-10 p-1.5 bg-slate-100 rounded-2xl border border-slate-200 shadow-inner">
              <button 
                type="button"
                className={`flex items-center justify-center gap-2 py-3.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${role === 'user' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-400 hover:text-slate-600'}`}
                onClick={() => setRole('user')}
                suppressHydrationWarning
              >
                <User className="h-4 w-4" />
                Driver
              </button>
              <button 
                type="button"
                className={`flex items-center justify-center gap-2 py-3.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${role === 'owner' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-400 hover:text-slate-600'}`}
                onClick={() => setRole('owner')}
                suppressHydrationWarning
              >
                <Store className="h-4 w-4" />
                Host
              </button>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2.5">
                <Label htmlFor="firstName" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">First Name</Label>
                <Input 
                  id="firstName" 
                  placeholder="John" 
                  required 
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 focus:bg-white focus:ring-emerald-500/20 px-5 font-medium"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  suppressHydrationWarning
                />
              </div>
              <div className="space-y-2.5">
                <Label htmlFor="lastName" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Last Name</Label>
                <Input 
                  id="lastName" 
                  placeholder="Doe" 
                  required 
                  className="h-12 rounded-2xl border-slate-200 bg-slate-50 focus:bg-white focus:ring-emerald-500/20 px-5 font-medium"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  suppressHydrationWarning
                />
              </div>
            </div>
            
            <div className="space-y-2.5">
              <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Account Email (@gmail.com)</Label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="name@gmail.com" 
                  required 
                  className="h-12 rounded-2xl pl-12 pr-5 border-slate-200 bg-slate-50 focus:bg-white focus:ring-emerald-500/20 font-medium"
                  value={formData.email}
                  onChange={handleInputChange}
                  suppressHydrationWarning
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <Label htmlFor="phoneNumber" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Mobile Number (Verified)</Label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  id="phoneNumber" 
                  type="tel" 
                  placeholder="1234567890" 
                  className="h-12 rounded-2xl pl-12 pr-5 border-slate-200 bg-slate-50 focus:bg-white focus:ring-emerald-500/20 font-medium"
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                  suppressHydrationWarning
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <Label htmlFor="password" className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Security Password</Label>
              <Input 
                id="password" 
                type="password" 
                placeholder="••••••••" 
                required 
                className="h-12 rounded-2xl border-slate-200 bg-slate-50 focus:bg-white focus:ring-emerald-500/20 px-5 font-medium"
                value={formData.password}
                onChange={handleInputChange}
                suppressHydrationWarning
              />
            </div>

            <div className="flex items-start space-x-3 pt-3">
              <Checkbox id="terms" required className="mt-1 rounded-md border-slate-300" suppressHydrationWarning />
              <Label htmlFor="terms" className="text-[11px] leading-relaxed text-slate-500 font-medium">
                I accept the <span className="text-emerald-600 font-bold">Network Terms</span> and <span className="text-emerald-600 font-bold">Data Policy</span>.
              </Label>
            </div>

            <Button 
              className="w-full h-14 text-sm font-black uppercase tracking-[0.2em] shadow-2xl rounded-2xl mt-6 bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30 text-white" 
              type="submit"
              disabled={loading}
              suppressHydrationWarning
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <>
                  {isEmailAdmin ? "Initialize Admin" : "Create Account"}
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>

          <p className="text-center text-sm font-medium text-slate-500 mt-10">
            Already have an account? <Link href="/login" className="text-emerald-600 font-bold hover:underline">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
