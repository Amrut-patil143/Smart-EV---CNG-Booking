
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  Plus, 
  MapPin, 
  Trash2, 
  Zap, 
  Fuel as FuelIcon, 
  Edit3,
  Loader2,
  Clock,
  Locate,
  Navigation,
  Image as ImageIcon
} from 'lucide-react'
import { useState, useEffect } from 'react'
import dynamic from 'next/dynamic'
import { useFirestore, useUser, useCollection, useMemoFirebase } from '@/firebase'
import { collection, query, where, doc, setDoc, serverTimestamp, deleteDoc, updateDoc } from 'firebase/firestore'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'
import Link from 'next/link'
import { errorEmitter } from '@/firebase/error-emitter'
import { FirestorePermissionError } from '@/firebase/errors'

const LocationPickerMap = dynamic(
  () => import('./location-picker-map'),
  { 
    ssr: false,
    loading: () => <div className="h-48 w-full bg-slate-100 animate-pulse rounded-xl flex items-center justify-center text-slate-400 text-xs">Loading Location Picker...</div>
  }
)

export default function OwnerStationsPage() {
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [editingStationId, setEditingStationId] = useState<string | null>(null);

  const stationsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'stations'), where('ownerId', '==', user.uid));
  }, [db, user]);

  const { data: stations, isLoading } = useCollection(stationsQuery);

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    imageUrl: '',
    type: 'EV',
    totalPoints: '4',
    pricePerUnit: '20',
    latitude: 20.5937,
    longitude: 78.9629
  });

  const resetForm = () => {
    setFormData({ 
      name: '', 
      address: '', 
      imageUrl: '',
      type: 'EV', 
      totalPoints: '4', 
      pricePerUnit: '20',
      latitude: 20.5937,
      longitude: 78.9629 
    });
    setEditingStationId(null);
  };

  const handleOpenAdd = () => {
    resetForm();
    setIsAddOpen(true);
  };

  const handleEdit = (station: any) => {
    setEditingStationId(station.id);
    setFormData({
      name: station.name || '',
      address: station.address || '',
      imageUrl: station.imageUrl || '',
      type: station.type || 'EV',
      totalPoints: (station.totalPoints || 4).toString(),
      pricePerUnit: (station.pricePerUnit || 20).toString(),
      latitude: station.latitude || 20.5937,
      longitude: station.longitude || 78.9629
    });
    setIsAddOpen(true);
  };

  const handleAddStation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !user) return;

    setIsSubmitting(true);
    
    try {
      const stationData = {
        name: formData.name,
        address: formData.address,
        imageUrl: formData.imageUrl || `https://picsum.photos/seed/${editingStationId || Date.now()}/800/600`,
        type: formData.type,
        totalPoints: parseInt(formData.totalPoints),
        pricePerUnit: parseFloat(formData.pricePerUnit),
        latitude: formData.latitude,
        longitude: formData.longitude,
        updatedAt: serverTimestamp(),
      };

      if (editingStationId) {
        await updateDoc(doc(db, 'stations', editingStationId), stationData);
        toast({ title: "Station Updated", description: "Node parameters have been synchronized." });
      } else {
        const stationId = doc(collection(db, 'stations')).id;
        await setDoc(doc(db, 'stations', stationId), {
          ...stationData,
          id: stationId,
          ownerId: user.uid,
          status: 'Active',
          approvalStatus: 'pending',
          createdAt: serverTimestamp(),
        });
        toast({ title: "Station Added", description: "Your station has been submitted for administrative approval." });
      }
      
      setIsAddOpen(false);
      resetForm();
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Operation Failed",
        description: error.message || "Failed to save station details.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({ variant: "destructive", title: "Geolocation Not Supported" });
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setFormData(prev => ({
          ...prev,
          latitude,
          longitude
        }));

        try {
          // Attempt reverse geocoding via OpenStreetMap Nominatim
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await response.json();
          if (data && data.display_name) {
            setFormData(prev => ({
              ...prev,
              address: data.display_name
            }));
          }
        } catch (err) {
          console.error("Reverse geocoding failed", err);
        }

        setIsLocating(false);
        toast({ title: "Location Sync Complete", description: "Coordinates and address have been updated from your GPS." });
      },
      (error) => {
        setIsLocating(false);
        toast({ variant: "destructive", title: "Error Accessing Location", description: error.message });
      }
    );
  };

  const handleDelete = (id: string) => {
    if (!db) return;
    if (!confirm("Are you sure you want to decommission this station node? This cannot be undone.")) return;
    
    const docRef = doc(db, 'stations', id);
    deleteDoc(docRef)
      .then(() => {
        toast({ title: "Station Decommissioned" });
      })
      .catch(async (serverError) => {
        const permissionError = new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete',
        });
        errorEmitter.emit('permission-error', permissionError);
      });
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">Host Network</h1>
          <p className="text-slate-500 mt-2 text-lg">Manage your fueling infrastructure and submissions.</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={(open) => {
          setIsAddOpen(open);
          if (!open) resetForm();
        }}>
          <DialogTrigger asChild>
            <Button onClick={handleOpenAdd} className="rounded-2xl h-12 px-8 font-bold bg-[#0F172A] hover:bg-[#1E293B] shadow-xl shadow-slate-900/10 text-white">
              <Plus className="mr-2 h-5 w-5" />
              Provision New Station
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[600px] rounded-[2.5rem] p-0 overflow-hidden border-none bg-white">
            <form onSubmit={handleAddStation}>
              <div className="bg-[#0F172A] p-10 text-white relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
                <DialogHeader>
                  <DialogTitle className="text-3xl font-bold font-headline text-white tracking-tight leading-none">
                    {editingStationId ? "Manage Station" : "Register Station"}
                  </DialogTitle>
                  <DialogDescription className="text-slate-400 font-medium text-base mt-2">
                    {editingStationId ? "Update existing node parameters and coordinates." : "Enter details and select precise location for your new hub."}
                  </DialogDescription>
                </DialogHeader>
              </div>
              
              <div className="p-10 space-y-6 max-h-[60vh] overflow-y-auto hide-scrollbar">
                <div className="space-y-2.5">
                  <Label htmlFor="name" className="text-[10px] font-black uppercase tracking-widest text-slate-400">Station Identity</Label>
                  <Input 
                    id="name" 
                    placeholder="e.g. GreenVolt Downtown" 
                    required 
                    className="h-12 rounded-xl border-slate-200 bg-slate-50 focus:bg-white px-5 font-bold"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>

                <div className="space-y-2.5">
                  <Label htmlFor="imageUrl" className="text-[10px] font-black uppercase tracking-widest text-slate-400">Hub Visual (URL)</Label>
                  <div className="relative">
                    <ImageIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input 
                      id="imageUrl" 
                      placeholder="https://images.unsplash.com/..." 
                      className="h-12 rounded-xl pl-12 border-slate-200 bg-slate-50 focus:bg-white px-5 font-bold"
                      value={formData.imageUrl}
                      onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                    />
                  </div>
                </div>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-end">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Geospatial Coordinates</Label>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      className="h-8 rounded-lg text-[10px] font-black uppercase tracking-widest text-emerald-600 hover:bg-emerald-50"
                      onClick={handleGetCurrentLocation}
                      disabled={isLocating}
                    >
                      {isLocating ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Locate className="h-3 w-3 mr-1" />}
                      Sync Coordinates
                    </Button>
                  </div>
                  <div className="h-64 rounded-2xl overflow-hidden border-2 border-slate-100 shadow-inner">
                    <LocationPickerMap 
                      lat={formData.latitude} 
                      lng={formData.longitude} 
                      onChange={(lat, lng) => setFormData(prev => ({ ...prev, latitude: lat, longitude: lng }))}
                    />
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div className="flex justify-between items-center mb-1">
                    <Label htmlFor="address" className="text-[10px] font-black uppercase tracking-widest text-slate-400">Physical Address</Label>
                    <Button 
                      type="button" 
                      variant="ghost" 
                      size="sm" 
                      className="h-7 rounded-lg text-[9px] font-black uppercase tracking-widest text-emerald-600 hover:bg-emerald-50 px-2"
                      onClick={handleGetCurrentLocation}
                      disabled={isLocating}
                    >
                      {isLocating ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : <Locate className="h-3 w-3 mr-1" />}
                      Autofill from GPS
                    </Button>
                  </div>
                  <Input 
                    id="address" 
                    placeholder="123 Energy Way, Metro City" 
                    required 
                    className="h-12 rounded-xl border-slate-200 bg-slate-50 focus:bg-white px-5 font-bold"
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                  />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2.5">
                    <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Resource Category</Label>
                    <Select value={formData.type} onValueChange={v => setFormData({...formData, type: v})}>
                      <SelectTrigger className="h-12 rounded-xl border-slate-200 bg-slate-50 font-bold">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-xl">
                        <SelectItem value="EV" className="font-bold">EV Charging</SelectItem>
                        <SelectItem value="CNG" className="font-bold">CNG Fueling</SelectItem>
                        <SelectItem value="BOTH" className="font-bold">Hybrid Node</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2.5">
                    <Label htmlFor="points" className="text-[10px] font-black uppercase tracking-widest text-slate-400">Service Units</Label>
                    <Input 
                      id="points" 
                      type="number" 
                      required 
                      className="h-12 rounded-xl border-slate-200 bg-slate-50 px-5 font-bold"
                      value={formData.totalPoints}
                      onChange={e => setFormData({...formData, totalPoints: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2.5">
                  <Label htmlFor="price" className="text-[10px] font-black uppercase tracking-widest text-slate-400">Unit Network Fee (₹)</Label>
                  <Input 
                    id="price" 
                    type="number" 
                    step="0.01" 
                    required 
                    className="h-12 rounded-xl border-slate-200 bg-slate-50 px-5 font-bold"
                    value={formData.pricePerUnit}
                    onChange={e => setFormData({...formData, pricePerUnit: e.target.value})}
                  />
                </div>
              </div>
              <div className="p-10 bg-slate-50 border-t border-slate-100">
                <Button type="submit" disabled={isSubmitting} className="w-full h-14 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black uppercase tracking-widest text-xs shadow-xl shadow-emerald-600/20">
                  {isSubmitting ? <Loader2 className="h-6 w-6 animate-spin" /> : editingStationId ? "Save Changes" : "Deploy to Grid"}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-32 gap-4">
          <Loader2 className="h-12 w-12 text-emerald-500 animate-spin" />
          <p className="font-black uppercase tracking-widest text-xs text-slate-300">Syncing Node Registry...</p>
        </div>
      ) : stations?.length === 0 ? (
        <Card className="p-32 text-center border-dashed border-4 border-slate-100 rounded-[3rem] bg-white shadow-inner">
          <MapPin className="h-16 w-16 text-slate-100 mx-auto mb-8" />
          <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Infrastructure Void</h3>
          <p className="text-slate-400 mt-2 mb-10 font-medium">Provision your first node to start serving the grid.</p>
          <Button onClick={handleOpenAdd} variant="outline" className="rounded-2xl h-14 px-10 font-bold border-slate-200">Initialize First Station</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {stations?.map((station) => (
            <Card key={station.id} className="overflow-hidden border-none shadow-sm hover:shadow-2xl transition-all duration-500 rounded-[2.5rem] bg-white group">
              <div className="h-56 bg-slate-100 relative overflow-hidden">
                <img 
                  src={station.imageUrl || `https://picsum.photos/seed/${station.id}/800/600`} 
                  alt={station.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute top-6 right-6 flex gap-2">
                  <Button size="icon" variant="destructive" className="h-10 w-10 rounded-xl shadow-2xl opacity-0 group-hover:opacity-100 transition-all hover:scale-110" onClick={() => handleDelete(station.id)}>
                    <Trash2 className="h-5 w-5" />
                  </Button>
                </div>
                <div className="absolute top-6 left-6">
                  <Badge className={cn(
                    "border-none font-black px-4 py-1.5 shadow-xl text-[9px] uppercase tracking-widest",
                    station.approvalStatus === 'approved' ? "bg-emerald-500 text-white" :
                    station.approvalStatus === 'rejected' ? "bg-red-500 text-white" :
                    "bg-amber-500 text-white"
                  )}>
                    {station.approvalStatus === 'approved' ? "Live" :
                     station.approvalStatus === 'pending' ? "In Review" : "Rejected"}
                  </Badge>
                </div>
              </div>
              <CardHeader className="p-8 pb-4">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-2xl font-bold font-headline tracking-tight">{station.name}</CardTitle>
                    <p className="text-xs text-slate-400 font-bold flex items-center gap-1.5 mt-2">
                      <MapPin className="h-3.5 w-3.5 text-emerald-500" /> {station.address}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="px-8 pb-8 space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-4 rounded-[1.5rem] border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Type</p>
                    <div className="flex items-center gap-2">
                      {station.type === 'EV' ? <Zap className="h-4 w-4 text-emerald-500" /> : <FuelIcon className="h-4 w-4 text-orange-500" />}
                      <span className="font-bold text-slate-900 text-sm">{station.type}</span>
                    </div>
                  </div>
                  <div className="bg-slate-50 p-4 rounded-[1.5rem] border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Capacity</p>
                    <p className="font-bold text-slate-900 text-sm">{station.totalPoints} Units</p>
                  </div>
                </div>
                <div className="flex justify-between items-center pt-4 border-t border-slate-50">
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Network Price</span>
                  <span className="text-xl font-black text-emerald-600 font-headline">₹{station.pricePerUnit} / unit</span>
                </div>
              </CardContent>
              <CardFooter className="bg-slate-50/50 p-4 flex gap-3 border-t border-slate-100">
                <Button onClick={() => handleEdit(station)} variant="ghost" size="sm" className="flex-1 rounded-xl font-black uppercase tracking-widest text-[9px] h-11 hover:bg-white hover:shadow-sm transition-all">
                  <Edit3 className="mr-2 h-4 w-4" />
                  Configure
                </Button>
                <Button asChild variant="ghost" size="sm" className="flex-1 rounded-xl font-black uppercase tracking-widest text-[9px] h-11 hover:bg-white hover:shadow-sm transition-all">
                  <Link href="/owner/slots">
                    <Clock className="mr-2 h-4 w-4" />
                    Schedules
                  </Link>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
