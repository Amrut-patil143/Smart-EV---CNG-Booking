
"use client"

import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Zap, ArrowRight, Github, User, Store, Mail, Phone } from 'lucide-react'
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

    // Strict Email Format Validation
    if (!formData.email.toLowerCase().endsWith('@gmail.com')) {
      toast({
        variant: "destructive",
        title: "Invalid Email Format",
        description: "Only @gmail.com email addresses are permitted for registration.",
      });
      return;
    }
    
    setLoading(true);
    try {
      // 1. Uniqueness Check for Phone Number in Firestore
      const phoneQuery = query(collection(db, 'users'), where('phoneNumber', '==', formData.phoneNumber));
      const phoneSnapshot = await getDocs(phoneQuery);
      
      if (!phoneSnapshot.empty) {
        throw new Error('This phone number is already registered to another account.');
      }

      // 2. Create User with Firebase Auth (Handles Email Uniqueness automatically)
      const userCredential = await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      const user = userCredential.user;

      // 3. Update Auth Profile
      await updateProfile(user, {
        displayName: `${formData.firstName} ${formData.lastName}`,
      });

      // 4. Send Email Verification
      await sendEmailVerification(user);
      setIsVerificationSent(true);

      // 5. Save Extended User Profile to Firestore
      await setDoc(doc(db, 'users', user.uid), {
        id: user.uid,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        firstName: formData.firstName,
        lastName: formData.lastName,
        role: role === 'owner' ? 'station_owner' : 'user',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      // 6. Assign Role in DBAC Collections
      if (role === 'owner') {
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

      toast({
        title: "Account Created",
        description: "Please check your email to verify your account before logging in.",
      });

    } catch (error: any) {
      let errorMessage = error.message;
      if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'This email address is already in use by another account.';
      }
      
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: errorMessage || "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  if (isVerificationSent) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <Card className="w-full max-w-md text-center p-8 rounded-3xl shadow-2xl">
          <div className="bg-primary/10 h-20 w-20 rounded-full flex items-center justify-center mx-auto mb-6 text-primary">
            <Mail className="h-10 w-10" />
          </div>
          <CardTitle className="text-3xl font-bold font-headline mb-4">Verify Your Email</CardTitle>
          <CardDescription className="text-lg mb-8">
            We've sent a verification link to <strong>{formData.email}</strong>. Please click the link to activate your account.
          </CardDescription>
          <Button asChild className="w-full h-12 rounded-xl font-bold">
            <Link href="/login">Return to Login</Link>
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200">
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
                  <img 
                    src={`https://picsum.photos/seed/user-${i}/100/100`} 
                    alt="user" 
                    data-ai-hint="user avatar"
                  />
                </div>
              ))}
              <div className="h-10 w-10 rounded-full border-2 border-slate-900 bg-primary flex items-center justify-center text-[10px] font-bold">
                +2k
              </div>
            </div>
            <p className="text-sm font-medium text-slate-400">Join over 2,500+ active energy enthusiasts worldwide.</p>
          </div>
        </div>

        <div className="p-8 lg:p-12 bg-white">
          <div className="mb-8">
            <h2 className="text-3xl font-bold font-headline text-slate-900">Create Account</h2>
            <p className="text-slate-500 mt-2">Get started with your personalized dashboard</p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-8 p-1 bg-slate-100 rounded-2xl border">
            <button 
              className={`flex items-center justify-center gap-2 py-3 text-sm font-bold rounded-xl transition-all ${role === 'user' ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700'}`}
              onClick={() => setRole('user')}
              suppressHydrationWarning
            >
              <User className="h-4 w-4" />
              Driver
            </button>
            <button 
              className={`flex items-center justify-center gap-2 py-3 text-sm font-bold rounded-xl transition-all ${role === 'owner' ? 'bg-white shadow-md text-primary' : 'text-slate-500 hover:text-slate-700'}`}
              onClick={() => setRole('owner')}
              suppressHydrationWarning
            >
              <Store className="h-4 w-4" />
              Station Owner
            </button>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input 
                  id="firstName" 
                  placeholder="John" 
                  required 
                  className="h-11 rounded-xl"
                  value={formData.firstName}
                  onChange={handleInputChange}
                  suppressHydrationWarning
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input 
                  id="lastName" 
                  placeholder="Doe" 
                  required 
                  className="h-11 rounded-xl"
                  value={formData.lastName}
                  onChange={handleInputChange}
                  suppressHydrationWarning
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  id="email" 
                  type="email" 
                  placeholder="john@gmail.com" 
                  required 
                  className="h-11 rounded-xl pl-10"
                  value={formData.email}
                  onChange={handleInputChange}
                  suppressHydrationWarning
                />
              </div>
              <p className="text-[10px] text-slate-400">Must end with @gmail.com.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phoneNumber">Phone Number</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <Input 
                  id="phoneNumber" 
                  type="tel" 
                  placeholder="+1234567890" 
                  required 
                  className="h-11 rounded-xl pl-10"
                  value={formData.phoneNumber}
                  onChange={handleInputChange}
                  suppressHydrationWarning
                />
              </div>
              <p className="text-[10px] text-slate-400">Must be a unique mobile number.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input 
                id="password" 
                type="password" 
                placeholder="••••••••" 
                required 
                className="h-11 rounded-xl"
                value={formData.password}
                onChange={handleInputChange}
                suppressHydrationWarning
              />
              <p className="text-[10px] text-slate-400">Must be at least 8 characters.</p>
            </div>

            <div className="flex items-start space-x-2 pt-2">
              <Checkbox id="terms" required className="mt-1" suppressHydrationWarning />
              <Label htmlFor="terms" className="text-xs leading-relaxed text-slate-500 font-normal">
                I agree to the <Link href="#" className="text-primary hover:underline font-bold">Terms of Service</Link> and <Link href="#" className="text-primary hover:underline font-bold">Privacy Policy</Link>.
              </Label>
            </div>

            <Button 
              className="w-full h-12 text-lg font-bold shadow-lg shadow-primary/20 rounded-xl mt-4" 
              type="submit"
              disabled={loading}
              suppressHydrationWarning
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
            <Button variant="outline" className="w-full h-11 rounded-xl font-bold border-slate-200" suppressHydrationWarning>
              <Github className="mr-2 h-4 w-4" /> Github
            </Button>
            <Button variant="outline" className="w-full h-11 rounded-xl font-bold border-slate-200" suppressHydrationWarning>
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
