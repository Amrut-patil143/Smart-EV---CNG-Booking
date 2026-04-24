
"use client"

import { Navbar } from '@/components/layout/Navbar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useUser, useFirestore } from '@/firebase'
import { User, Mail, Shield, Bell, Settings, Loader2, Save, Trash2, Phone } from 'lucide-react'
import { useState, useEffect } from 'react'
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { updateProfile } from 'firebase/auth'
import { useToast } from '@/hooks/use-toast'

export default function ProfilePage() {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  
  const [loading, setLoading] = useState(false);
  const [fetchingProfile, setFetchingProfile] = useState(true);
  const [profileData, setProfileData] = useState({
    firstName: '',
    lastName: '',
    phoneNumber: '',
    email: '',
    role: ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user || !db) return;
      try {
        const docRef = doc(db, 'users', user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProfileData({
            firstName: data.firstName || '',
            lastName: data.lastName || '',
            phoneNumber: data.phoneNumber || '',
            email: user.email || '',
            role: data.role || 'user'
          });
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setFetchingProfile(false);
      }
    };
    fetchProfile();
  }, [user, db]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) return;

    setLoading(true);
    try {
      // 1. Update Firebase Auth Profile (Display Name)
      await updateProfile(user, {
        displayName: `${profileData.firstName} ${profileData.lastName}`
      });

      // 2. Update Firestore document
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        phoneNumber: profileData.phoneNumber,
        updatedAt: serverTimestamp()
      });

      toast({
        title: "Profile Synchronized",
        description: "Your information has been updated across the network.",
      });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: error.message || "Failed to sync profile changes.",
      });
    } finally {
      setLoading(false);
    }
  };

  if (isUserLoading || fetchingProfile) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#F8FAFC] gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-emerald-500" />
        <p className="font-black uppercase tracking-widest text-[10px] text-slate-400">Syncing Identity Grid...</p>
      </div>
    );
  }

  if (!user) {
    return null; // Redirects handled by layout logic usually
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 container px-4 py-12 mx-auto max-w-5xl">
        <div className="mb-12 animate-in fade-in slide-in-from-bottom-5 duration-700">
           <div className="flex items-center gap-2 mb-2">
             <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
             <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">Identity Control</span>
          </div>
          <h1 className="text-4xl lg:text-5xl font-bold font-headline text-slate-900 tracking-tight">Account Profile</h1>
          <p className="text-slate-500 mt-2 text-lg font-medium">Manage your personal credentials and platform role.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-in fade-in duration-1000">
          <div className="lg:col-span-4 space-y-6">
            <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden group">
              <div className="h-28 bg-gradient-to-r from-emerald-500 to-blue-600 relative overflow-hidden">
                 <div className="absolute inset-0 bg-black/10" />
                 <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -mr-16 -mt-16" />
              </div>
              <CardContent className="pt-0 pb-10 text-center -mt-14 relative">
                <Avatar className="h-28 w-28 mx-auto mb-6 border-[8px] border-white shadow-2xl rounded-[2.5rem] transition-transform group-hover:scale-105 duration-500">
                  <AvatarImage src={user?.photoURL || ""} />
                  <AvatarFallback className="text-3xl font-black bg-slate-50 text-slate-300 rounded-[2rem]">
                    {profileData.firstName?.charAt(0) || user?.email?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                <div className="px-6">
                  <h3 className="font-bold text-2xl text-slate-900 tracking-tight leading-tight">{profileData.firstName} {profileData.lastName}</h3>
                  <p className="text-xs font-bold text-slate-400 truncate mb-8">{user?.email}</p>
                  
                  <div className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-50 rounded-2xl border border-emerald-100 mb-10">
                    <Shield className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">{profileData.role?.replace('_', ' ')} Access</span>
                  </div>
                  
                  <Button variant="outline" className="w-full rounded-2xl h-14 font-black uppercase tracking-widest text-[10px] border-slate-100 bg-slate-50/50 hover:bg-white hover:border-slate-200 shadow-inner">
                    Configure Avatar
                  </Button>
                </div>
              </CardContent>
            </Card>

            <div className="bg-white rounded-[2.5rem] p-4 shadow-sm border border-slate-50 space-y-2">
              {[
                { name: 'Personal Details', icon: User, active: true },
                { name: 'Security Hub', icon: Shield, active: false },
                { name: 'Alert Settings', icon: Bell, active: false },
                { name: 'System Config', icon: Settings, active: false },
              ].map((item) => (
                <button
                  key={item.name}
                  className={`w-full flex items-center justify-between px-6 py-4 rounded-[1.5rem] text-[11px] font-black uppercase tracking-widest transition-all group ${
                    item.active 
                      ? 'bg-[#0F172A] text-white shadow-2xl shadow-slate-900/20' 
                      : 'text-slate-400 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <item.icon className={`h-4 w-4 ${item.active ? 'text-emerald-400' : 'text-slate-300 group-hover:text-slate-600'}`} />
                    {item.name}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8 space-y-8">
            <form onSubmit={handleUpdate}>
              <Card className="border-none shadow-sm rounded-[3rem] bg-white overflow-hidden">
                <CardHeader className="p-10 pb-4 bg-slate-50/30">
                  <CardTitle className="font-headline text-3xl font-black text-slate-900 tracking-tight">Identity Details</CardTitle>
                  <CardDescription className="text-slate-500 font-medium text-lg">Update your secure profile identity on the network.</CardDescription>
                </CardHeader>
                <CardContent className="p-10 space-y-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label htmlFor="firstName" className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Legal First Name</Label>
                      <Input 
                        id="firstName" 
                        value={profileData.firstName} 
                        onChange={(e) => setProfileData({...profileData, firstName: e.target.value})}
                        className="h-14 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white focus:ring-emerald-500/20 px-6 font-bold text-slate-900 text-lg shadow-inner" 
                      />
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor="lastName" className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Legal Last Name</Label>
                      <Input 
                        id="lastName" 
                        value={profileData.lastName} 
                        onChange={(e) => setProfileData({...profileData, lastName: e.target.value})}
                        className="h-14 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white focus:ring-emerald-500/20 px-6 font-bold text-slate-900 text-lg shadow-inner" 
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-3">
                      <Label htmlFor="email" className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Account Entity</Label>
                      <div className="relative">
                         <Mail className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
                         <Input 
                           id="email" 
                           type="email" 
                           value={profileData.email} 
                           disabled 
                           className="h-14 rounded-2xl border-none bg-slate-100/50 pl-14 pr-6 font-bold text-slate-400 cursor-not-allowed text-lg" 
                         />
                      </div>
                    </div>
                    <div className="space-y-3">
                      <Label htmlFor="phoneNumber" className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Secure Mobile Node</Label>
                      <div className="relative">
                         <Phone className="absolute left-6 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-300" />
                         <Input 
                           id="phoneNumber" 
                           placeholder="Enter phone number"
                           value={profileData.phoneNumber} 
                           onChange={(e) => setProfileData({...profileData, phoneNumber: e.target.value})}
                           className="h-14 rounded-2xl border-slate-100 bg-slate-50 focus:bg-white focus:ring-emerald-500/20 pl-14 pr-6 font-bold text-slate-900 text-lg shadow-inner" 
                         />
                      </div>
                    </div>
                  </div>

                  <div className="pt-10 border-t border-slate-50">
                    <Button 
                      type="submit"
                      disabled={loading} 
                      className="rounded-2xl h-16 px-12 font-black uppercase tracking-[0.2em] text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xl shadow-emerald-500/30 transition-all hover:scale-[1.02]"
                    >
                      {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : <><Save className="mr-3 h-5 w-5" /> Sync Profile Changes</>}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </form>

            <Card className="border-none shadow-sm rounded-[3rem] bg-[#0F172A] text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/5 rounded-full blur-3xl -mr-32 -mt-32" />
              <CardHeader className="p-12 relative">
                <CardTitle className="font-headline text-3xl font-black flex items-center gap-4">
                  <Shield className="h-8 w-8 text-red-500" />
                  Terminal Access Control
                </CardTitle>
                <CardDescription className="text-slate-400 text-lg font-medium mt-2">Irreversible account termination logic.</CardDescription>
              </CardHeader>
              <CardContent className="p-12 pt-0 relative space-y-10">
                <div className="p-8 bg-white/5 rounded-[2rem] border border-white/5 shadow-inner">
                   <p className="text-lg leading-relaxed text-slate-300 font-medium">
                     Deleting your account will purge your entire reservation history, grid identity, and station mapping (if applicable) from the ChargeConnect global ledger.
                   </p>
                </div>
                <Button variant="destructive" className="rounded-2xl h-16 px-10 font-black uppercase tracking-[0.2em] text-[11px] bg-red-600/90 hover:bg-red-600 shadow-2xl shadow-red-900/30">
                  <Trash2 className="mr-3 h-5 w-5" /> Deactivate Grid Account
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
