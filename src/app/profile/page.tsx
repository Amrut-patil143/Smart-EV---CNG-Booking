
"use client"

import { Navbar } from '@/components/layout/Navbar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase'
import { User, Mail, Loader2, Save, Trash2, Phone, Car, Plus, Award } from 'lucide-react'
import { useState, useEffect } from 'react'
import { doc, getDoc, updateDoc, serverTimestamp, setDoc, deleteDoc, collection, query, where } from 'firebase/firestore'
import { updateProfile } from 'firebase/auth'
import { useToast } from '@/hooks/use-toast'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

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

  // Vehicle form state
  const [vehicleForm, setVehicleForm] = useState({
    vehicleNumber: '',
    type: 'Car',
    fuelType: 'EV'
  });
  const [addingVehicle, setAddingVehicle] = useState(false);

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

  const vehiclesQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return collection(db, 'users', user.uid, 'vehicles');
  }, [db, user]);

  const { data: vehicles, isLoading: isVehiclesLoading } = useCollection(vehiclesQuery);

  // Simplified query to avoid composite index requirements which can cause permission-error crashes
  const bookingsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'bookings'), where('userId', '==', user.uid));
  }, [db, user]);

  const { data: allBookings, isLoading: isBookingsLoading } = useCollection(bookingsQuery);

  // In-memory sort for display efficiency
  const bookings = (allBookings || []).sort((a, b) => {
    const dateA = a.createdAt?.seconds || 0;
    const dateB = b.createdAt?.seconds || 0;
    return dateB - dateA;
  });

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) return;

    setLoading(true);
    try {
      await updateProfile(user, {
        displayName: `${profileData.firstName} ${profileData.lastName}`
      });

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

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) return;

    setAddingVehicle(true);
    try {
      const vehicleId = doc(collection(db, 'users', user.uid, 'vehicles')).id;
      await setDoc(doc(db, 'users', user.uid, 'vehicles', vehicleId), {
        id: vehicleId,
        userId: user.uid,
        ...vehicleForm,
        createdAt: serverTimestamp()
      });
      setVehicleForm({ vehicleNumber: '', type: 'Car', fuelType: 'EV' });
      toast({ title: "Vehicle Registered", description: "Successfully added to your profile." });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Action Failed", description: error.message });
    } finally {
      setAddingVehicle(false);
    }
  };

  const handleDeleteVehicle = async (vehicleId: string) => {
    if (!user || !db) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'vehicles', vehicleId));
      toast({ title: "Vehicle Removed" });
    } catch (error: any) {
      toast({ variant: "destructive", title: "Action Failed" });
    }
  };

  const formatSafeDate = (dateVal: any) => {
    if (!dateVal) return 'N/A';
    try {
      const d = dateVal.toDate ? dateVal.toDate() : new Date(dateVal);
      if (isNaN(d.getTime())) return 'N/A';
      return `${d.toLocaleDateString()} | ${d.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`;
    } catch (e) {
      return 'N/A';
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

  if (!user) return null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 container px-4 py-12 mx-auto max-w-7xl">
        <div className="mb-12 text-center animate-in fade-in slide-in-from-bottom-5 duration-700">
          <div className="flex items-center justify-center gap-3 mb-3">
             <User className="h-8 w-8 text-primary" />
             <h1 className="text-5xl font-bold font-headline text-slate-900 tracking-tighter">My Profile</h1>
          </div>
          <p className="text-slate-500 text-xl font-medium">Manage your account and vehicles</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* Profile Information Column */}
          <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden h-full">
            <CardHeader className="bg-primary/10 p-8 flex flex-row items-center gap-4 border-b border-primary/5">
              <User className="h-6 w-6 text-primary" />
              <CardTitle className="text-xl font-bold font-headline text-primary">Profile Information</CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="flex flex-col items-center mb-8">
                <Avatar className="h-32 w-32 mb-6 border-[8px] border-white shadow-2xl rounded-[3rem]">
                  <AvatarImage src={user?.photoURL || ""} />
                  <AvatarFallback className="text-4xl font-black bg-slate-50 text-slate-300">
                    {profileData.firstName?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">{profileData.firstName} {profileData.lastName}</h3>
                <p className="text-sm font-medium text-slate-400">{user.email}</p>
                <Badge variant="secondary" className="mt-4 bg-emerald-50 text-emerald-600 border-none font-black uppercase text-[10px] tracking-widest px-4">
                  {profileData.role?.replace('_', ' ')}
                </Badge>
              </div>

              <form onSubmit={handleUpdate} className="space-y-6">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">First Name</Label>
                  <Input 
                    value={profileData.firstName} 
                    onChange={e => setProfileData({...profileData, firstName: e.target.value})}
                    className="h-12 rounded-xl border-slate-100 bg-slate-50 focus:bg-white px-5 font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Last Name</Label>
                  <Input 
                    value={profileData.lastName} 
                    onChange={e => setProfileData({...profileData, lastName: e.target.value})}
                    className="h-12 rounded-xl border-slate-100 bg-slate-50 focus:bg-white px-5 font-bold" 
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-1">Phone Number</Label>
                  <Input 
                    value={profileData.phoneNumber} 
                    onChange={e => setProfileData({...profileData, phoneNumber: e.target.value})}
                    className="h-12 rounded-xl border-slate-100 bg-slate-50 focus:bg-white px-5 font-bold" 
                  />
                </div>
                <Button 
                  type="submit" 
                  disabled={loading} 
                  className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-primary/20"
                >
                  {loading ? <Loader2 className="animate-spin h-5 w-5" /> : (
                    <>
                      <Save className="mr-2 h-4 w-4" />
                      Sync Profile Changes
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* My Vehicles Column */}
          <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden h-full">
            <CardHeader className="bg-primary/10 p-8 flex flex-row items-center gap-4 border-b border-primary/5">
              <Car className="h-6 w-6 text-primary" />
              <CardTitle className="text-xl font-bold font-headline text-primary">My Vehicles</CardTitle>
            </CardHeader>
            <CardContent className="p-8 space-y-8">
              <div className="space-y-4">
                {isVehiclesLoading ? (
                  <div className="flex justify-center p-8"><Loader2 className="animate-spin text-primary h-8 w-8" /></div>
                ) : !vehicles || vehicles.length === 0 ? (
                  <div className="text-center py-10 bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">
                    <Car className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">No vehicles added</p>
                  </div>
                ) : (
                  vehicles.map((vehicle) => (
                    <div key={vehicle.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between group hover:bg-white hover:shadow-lg transition-all duration-300">
                      <div>
                        <p className="text-lg font-black text-slate-900 tracking-tighter">{vehicle.vehicleNumber}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{vehicle.type}</span>
                          <span className="h-1 w-1 rounded-full bg-slate-300" />
                          <Badge variant="outline" className="h-5 px-2 text-[8px] font-black bg-white border-primary/20 text-primary uppercase">
                            {vehicle.fuelType}
                          </Badge>
                        </div>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-10 w-10 rounded-full text-red-400 hover:text-red-600 hover:bg-red-50"
                        onClick={() => handleDeleteVehicle(vehicle.id)}
                      >
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </div>
                  ))
                )}
              </div>

              <div className="pt-8 border-t border-slate-100">
                <p className="text-xs font-black uppercase tracking-widest text-primary mb-6 flex items-center gap-2">
                  <Plus className="h-3 w-3" /> Add New Vehicle
                </p>
                <form onSubmit={handleAddVehicle} className="space-y-4">
                  <Input 
                    placeholder="Vehicle Number (e.g., KA 23 DH 2342)" 
                    required
                    value={vehicleForm.vehicleNumber}
                    onChange={e => setVehicleForm({...vehicleForm, vehicleNumber: e.target.value})}
                    className="h-12 rounded-xl border-slate-200 bg-white shadow-sm"
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Select value={vehicleForm.type} onValueChange={v => setVehicleForm({...vehicleForm, type: v})}>
                      <SelectTrigger className="h-12 rounded-xl border-slate-200">
                        <SelectValue placeholder="Vehicle Type" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {['Car', 'Bike', 'Auto', 'Other'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    <Select value={vehicleForm.fuelType} onValueChange={v => setVehicleForm({...vehicleForm, fuelType: v})}>
                      <SelectTrigger className="h-12 rounded-xl border-slate-200">
                        <SelectValue placeholder="Fuel Type" />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        {['EV', 'CNG'].map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button 
                    type="submit" 
                    disabled={addingVehicle} 
                    className="w-full h-14 rounded-2xl bg-[#0EA5E9] hover:bg-sky-600 text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-sky-500/20"
                  >
                    {addingVehicle ? <Loader2 className="animate-spin h-5 w-5" /> : "Register Vehicle"}
                  </Button>
                </form>
              </div>
            </CardContent>
          </Card>

          {/* Booking History Column */}
          <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden h-full">
            <CardHeader className="bg-primary/10 p-8 flex flex-row items-center gap-4 border-b border-primary/5">
              <Award className="h-6 w-6 text-primary" />
              <CardTitle className="text-xl font-bold font-headline text-primary">Booking History</CardTitle>
            </CardHeader>
            <CardContent className="p-8">
               <div className="space-y-4 max-h-[800px] overflow-y-auto pr-2 hide-scrollbar">
                  {isBookingsLoading ? (
                    <div className="flex justify-center p-8"><Loader2 className="animate-spin text-primary h-8 w-8" /></div>
                  ) : bookings.length === 0 ? (
                    <div className="text-center py-20 bg-slate-50 rounded-[2rem] border border-dashed border-slate-200">
                      <p className="text-slate-400 text-xs font-black uppercase tracking-widest">No reservations yet</p>
                    </div>
                  ) : (
                    bookings.map((booking) => (
                      <div key={booking.id} className="p-6 rounded-2xl bg-white border border-slate-100 shadow-sm hover:border-primary/20 transition-all">
                        <div className="flex justify-between items-start mb-4">
                           <div>
                              <p className="font-black text-slate-900">{booking.userName || profileData.firstName || 'Driver'}</p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                                {formatSafeDate(booking.dateTime)}
                              </p>
                           </div>
                           <Badge className={cn(
                             "rounded-full px-3 py-1 font-black text-[8px] uppercase tracking-widest border-none text-white",
                             booking.status === 'Completed' ? "bg-emerald-500" :
                             booking.status === 'Cancelled' ? "bg-red-500" :
                             booking.status === 'Upcoming' ? "bg-blue-500" : "bg-primary"
                           )}>
                             {booking.status}
                           </Badge>
                        </div>
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-300 uppercase tracking-widest border-t border-slate-50 pt-4">
                           <span>#{booking.uniqueBookingId}</span>
                           <span className="h-1 w-1 rounded-full bg-slate-200" />
                           <span>{booking.type} SERVICE</span>
                        </div>
                      </div>
                    ))
                  )}
               </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
