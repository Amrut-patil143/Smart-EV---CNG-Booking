
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { 
  Plus, 
  MapPin, 
  Settings2, 
  Trash2, 
  Zap, 
  Fuel as FuelIcon, 
  Power,
  Edit3,
  Loader2,
  Clock
} from 'lucide-react'
import { useState, useMemo } from 'react'
import { useFirestore, useUser, useCollection, useMemoFirebase } from '@/firebase'
import { collection, query, where, doc, setDoc, serverTimestamp, deleteDoc } from 'firebase/firestore'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'

export default function OwnerStationsPage() {
  const db = useFirestore();
  const { user } = useUser();
  const { toast } = useToast();
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const stationsQuery = useMemoFirebase(() => {
    if (!db || !user) return null;
    return query(collection(db, 'stations'), where('ownerId', '==', user.uid));
  }, [db, user]);

  const { data: stations, isLoading } = useCollection(stationsQuery);

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    type: 'EV',
    totalPoints: '4',
    pricePerUnit: '0.25'
  });

  const handleAddStation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!db || !user) return;

    setIsSubmitting(true);
    const stationId = doc(collection(db, 'stations')).id;
    
    try {
      await setDoc(doc(db, 'stations', stationId), {
        id: stationId,
        ownerId: user.uid,
        name: formData.name,
        address: formData.address,
        type: formData.type,
        totalPoints: parseInt(formData.totalPoints),
        pricePerUnit: parseFloat(formData.pricePerUnit),
        status: 'Active',
        approvalStatus: 'pending',
        latitude: 40.7128 + (Math.random() - 0.5) * 0.1, // Simulated random coords near NYC
        longitude: -74.0060 + (Math.random() - 0.5) * 0.1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      toast({
        title: "Station Added",
        description: "Your station has been submitted for administrative approval.",
      });
      setIsAddOpen(false);
      setFormData({ name: '', address: '', type: 'EV', totalPoints: '4', pricePerUnit: '0.25' });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to add station. Please check permissions.",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!db) return;
    try {
      await deleteDoc(doc(db, 'stations', id));
      toast({ title: "Station Deleted" });
    } catch (e) {
      toast({ variant: "destructive", title: "Error", description: "Delete failed." });
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold font-headline text-primary">My Stations</h1>
          <p className="text-muted-foreground">Manage your fueling network and submissions</p>
        </div>
        
        <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-full px-6">
              <Plus className="mr-2 h-4 w-4" />
              Add New Station
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px] rounded-[2rem]">
            <form onSubmit={handleAddStation}>
              <DialogHeader>
                <DialogTitle className="font-headline text-2xl">Register Station</DialogTitle>
                <DialogDescription>
                  Enter details for your new charging or fueling hub.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Station Name</Label>
                  <Input 
                    id="name" 
                    placeholder="e.g. GreenVolt Downtown" 
                    required 
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Physical Address</Label>
                  <Input 
                    id="address" 
                    placeholder="123 Energy Way, Metro City" 
                    required 
                    value={formData.address}
                    onChange={e => setFormData({...formData, address: e.target.value})}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Fuel Type</Label>
                    <Select value={formData.type} onValueChange={v => setFormData({...formData, type: v})}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="EV">EV Charging</SelectItem>
                        <SelectItem value="CNG">CNG Fueling</SelectItem>
                        <SelectItem value="BOTH">Hybrid (Both)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="points">Total Units</Label>
                    <Input 
                      id="points" 
                      type="number" 
                      required 
                      value={formData.totalPoints}
                      onChange={e => setFormData({...formData, totalPoints: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Price per Unit ($)</Label>
                  <Input 
                    id="price" 
                    type="number" 
                    step="0.01" 
                    required 
                    value={formData.pricePerUnit}
                    onChange={e => setFormData({...formData, pricePerUnit: e.target.value})}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" disabled={isSubmitting} className="w-full h-12 rounded-xl">
                  {isSubmitting ? <Loader2 className="animate-spin" /> : "Submit for Approval"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-10 w-10 text-primary animate-spin" />
        </div>
      ) : stations?.length === 0 ? (
        <Card className="p-20 text-center border-dashed border-2 rounded-[2rem]">
          <MapPin className="h-12 w-12 text-slate-200 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-900">No stations registered</h3>
          <p className="text-slate-500 mt-2 mb-6">Register your first station to start earning.</p>
          <Button onClick={() => setIsAddOpen(true)} variant="outline" className="rounded-xl">Add My First Station</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stations?.map((station) => (
            <Card key={station.id} className="overflow-hidden border-none shadow-md group">
              <div className="h-40 bg-muted relative">
                <img 
                  src={`https://picsum.photos/seed/${station.id}/800/600`} 
                  alt={station.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2 right-2 flex gap-1">
                  <Button size="icon" variant="destructive" className="h-8 w-8 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity" onClick={() => handleDelete(station.id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="absolute top-2 left-2">
                  <Badge className={
                    station.approvalStatus === 'approved' ? "bg-emerald-500" :
                    station.approvalStatus === 'rejected' ? "bg-destructive" :
                    "bg-amber-500"
                  }>
                    {station.approvalStatus === 'approved' ? "Live" :
                     station.approvalStatus === 'pending' ? "Under Review" : "Rejected"}
                  </Badge>
                </div>
              </div>
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="font-headline text-lg">{station.name}</CardTitle>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3" /> {station.address}
                    </p>
                  </div>
                  <Badge variant={station.status === 'Active' ? 'default' : 'destructive'} className="rounded-full">
                    {station.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-accent/30 p-3 rounded-xl">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase">Type</p>
                    <div className="flex items-center gap-1 mt-1">
                      {station.type === 'EV' ? <Zap className="h-4 w-4 text-primary" /> : <FuelIcon className="h-4 w-4 text-secondary" />}
                      <span className="font-bold">{station.type}</span>
                    </div>
                  </div>
                  <div className="bg-accent/30 p-3 rounded-xl">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase">Capacity</p>
                    <p className="font-bold mt-1">{station.totalPoints} Units</p>
                  </div>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Price/unit</span>
                  <span className="font-bold text-primary">${station.pricePerUnit}</span>
                </div>
              </CardContent>
              <CardFooter className="bg-muted/20 border-t flex gap-2 p-3">
                <Button variant="outline" size="sm" className="flex-1 rounded-full text-xs">
                  <Edit3 className="mr-2 h-3 w-3" />
                  Manage
                </Button>
                <Button variant="ghost" size="sm" className="flex-1 rounded-full text-xs">
                  <Clock className="mr-2 h-3 w-3" />
                  Schedules
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
