
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Scan, 
  X, 
  CheckCircle2, 
  User, 
  Zap, 
  Search, 
  Loader2, 
  AlertCircle,
  Calendar,
  Clock,
  CreditCard,
  ShieldCheck,
  Phone,
  Building2,
  UserPlus,
  Camera
} from 'lucide-react'
import { useState, useRef, useEffect, useCallback } from 'react'
import { useToast } from '@/hooks/use-toast'
import { useFirestore, useUser, useDoc, useMemoFirebase } from '@/firebase'
import { collection, query, where, getDocs, updateDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { cn } from '@/lib/utils'
import { Html5Qrcode } from 'html5-qrcode'

export default function ScannerPage() {
  const { toast } = useToast();
  const db = useFirestore();
  const { user } = useUser();
  const [isScanning, setIsScanning] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [scannedResult, setScannedResult] = useState<any>(null);
  const [bookingIdInput, setBookingIdInput] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  // Redundant owner check
  const ownerRoleRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'user_roles_station_owners', user.uid);
  }, [db, user]);
  const { data: ownerRole, isLoading: isRoleCheckLoading } = useDoc(ownerRoleRef);

  const formatSafeDate = (dateVal: any) => {
    if (!dateVal) return 'N/A';
    try {
      const d = dateVal.toDate ? dateVal.toDate() : new Date(dateVal);
      return isNaN(d.getTime()) ? 'N/A' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) {
      return 'N/A';
    }
  };

  const handleValidate = useCallback(async (idToSearch: string) => {
    if (!db || !idToSearch || !user || !ownerRole) return;
    setIsValidating(true);
    try {
      const normalizedId = idToSearch.trim().toUpperCase();
      // Use a single filter query to avoid composite index requirements
      // We filter by ownerId to satisfy security rules and ensure the owner only sees their bookings
      const q = query(
        collection(db, 'bookings'), 
        where('ownerId', '==', user.uid)
      );
      const querySnapshot = await getDocs(q);
      
      // Find the specific booking in the owner's set
      const bookingDoc = querySnapshot.docs.find(d => d.data().uniqueBookingId === normalizedId);
      
      if (!bookingDoc) {
        toast({
          variant: "destructive",
          title: "Verification Failed",
          description: `No active reservation found for ID: ${normalizedId} at your stations.`
        });
      } else {
        const data = bookingDoc.data();
        
        if (data.status === 'Completed' || data.status === 'Cancelled') {
          toast({
            variant: "destructive",
            title: "Invalid Pass",
            description: `This booking is already ${data.status.toLowerCase()}.`
          });
        } else {
          // Fetch station details for context (Owner has read access to their own stations)
          const stationDoc = await getDoc(doc(db, 'stations', data.stationId));
          const stationData = stationDoc.data();

          // We use denormalized data (userName, userEmail, userPhone, userJoined) 
          // stored directly on the booking document to avoid restricted profile fetches.
          setScannedResult({ 
            ...data, 
            id: bookingDoc.id,
            userPhone: data.userPhone || 'Not provided',
            userJoined: data.userJoined || null,
            stationName: stationData?.name || 'Unknown Station',
            stationAddress: stationData?.address || 'N/A'
          });
          
          setIsScanning(false);
          toast({ title: "Booking Verified", description: "Identity confirmed in the energy grid." });
        }
      }
    } catch (e: any) {
      console.error("Verification error:", e);
      toast({ 
        variant: "destructive", 
        title: "Audit Error", 
        description: e.message || "Identity synchronization failed." 
      });
    } finally {
      setIsValidating(false);
    }
  }, [db, user, ownerRole, toast]);

  useEffect(() => {
    let html5QrCode: Html5Qrcode | null = null;

    if (isScanning) {
      const startScanner = async () => {
        await new Promise(resolve => setTimeout(resolve, 300));
        
        const readerElement = document.getElementById("reader");
        if (!readerElement) return;

        try {
          html5QrCode = new Html5Qrcode("reader");
          scannerRef.current = html5QrCode;

          await html5QrCode.start(
            { facingMode: "environment" },
            {
              fps: 15,
              qrbox: (viewfinderWidth, viewHeight) => {
                const minDimension = Math.min(viewfinderWidth, viewHeight);
                const qrboxSize = Math.floor(minDimension * 0.7);
                return {
                  width: qrboxSize,
                  height: qrboxSize,
                };
              }
            },
            (decodedText) => {
              handleValidate(decodedText);
            },
            () => {}
          );
          setHasCameraPermission(true);
        } catch (err) {
          console.error("Unable to start scanning.", err);
          setHasCameraPermission(false);
          setIsScanning(false);
          toast({
            variant: "destructive",
            title: "Scanner Access Error",
            description: "Camera access is required for the optical scanner. Please check your system settings."
          });
        }
      };

      startScanner();
    }

    return () => {
      if (html5QrCode) {
        html5QrCode.stop().catch(err => console.error("Error stopping scanner", err));
      }
    };
  }, [isScanning, handleValidate, toast]);

  const handleCheckIn = async () => {
    if (!db || !scannedResult) return;
    setIsValidating(true);
    try {
      const stationDoc = await getDoc(doc(db, 'stations', scannedResult.stationId));
      if (!stationDoc.exists()) throw new Error("Station not found");
      
      const totalPoints = stationDoc.data().totalPoints || 1;
      
      // Hardware allocation logic
      const q = query(
        collection(db, 'bookings'), 
        where('stationId', '==', scannedResult.stationId),
        where('status', '==', 'Checked-in')
      );
      const activeSessions = await getDocs(q);
      const occupiedPorts = activeSessions.docs.map(d => d.data().assignedPort);
      
      let assignedPort = 'Unit 1';
      for (let i = 1; i <= totalPoints; i++) {
        const portLabel = `Unit ${i}`;
        if (!occupiedPorts.includes(portLabel)) {
          assignedPort = portLabel;
          break;
        }
      }

      await updateDoc(doc(db, 'bookings', scannedResult.id), {
        status: 'Checked-in',
        assignedPort: assignedPort,
        checkInTime: new Date().toISOString(),
        updatedAt: serverTimestamp()
      });

      // Notify User
      const notificationId = doc(collection(db, 'users', scannedResult.userId, 'notifications')).id;
      await setDoc(doc(db, 'users', scannedResult.userId, 'notifications', notificationId), {
        id: notificationId,
        userId: scannedResult.userId,
        title: "Check-in Successful",
        message: `Your session is now active at ${stationDoc.data().name}. Please use ${assignedPort}.`,
        type: 'reminder',
        sentToPhone: scannedResult.userPhone || 'Not provided',
        status: 'unread',
        createdAt: new Date().toISOString()
      });

      toast({ 
        title: "Check-In Success", 
        description: `Session active on ${assignedPort}. Hardware initialized.` 
      });
      
      setScannedResult(null);
      setBookingIdInput('');
    } catch (e: any) {
      toast({ variant: "destructive", title: "Action Failed", description: e.message || "Failed to update state." });
    } finally {
      setIsValidating(false);
    }
  };

  if (isRoleCheckLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <ShieldCheck className="h-5 w-5 text-emerald-500" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">Secure Access Portal</span>
          </div>
          <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">Identity Validator</h1>
        </div>
        <div className="flex gap-2">
          {!isScanning && !scannedResult && (
            <Button 
              size="lg" 
              className="rounded-2xl px-8 h-14 font-black uppercase tracking-widest text-xs bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-500/20"
              onClick={() => setIsScanning(true)}
            >
              <Scan className="mr-2 h-5 w-5" /> Start Optical Scanner
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8">
          <Card className="overflow-hidden border-none shadow-2xl rounded-[2.5rem] bg-white">
            <CardContent className="p-0">
              {isScanning ? (
                <div className="aspect-video lg:aspect-square bg-slate-950 flex flex-col items-center justify-center relative group">
                  <div id="reader" className="w-full h-full overflow-hidden" />
                  
                  <div className="absolute top-6 left-6 flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 z-10">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">Live Security Feed</span>
                  </div>

                  <Button 
                    variant="secondary" 
                    size="sm" 
                    className="absolute bottom-6 rounded-2xl h-10 px-6 font-black uppercase tracking-widest text-[10px] bg-white/10 text-white hover:bg-white/20 backdrop-blur-md border-none z-10"
                    onClick={() => setIsScanning(false)}
                  >
                    <X className="mr-2 h-4 w-4" /> Terminate Stream
                  </Button>

                  {hasCameraPermission === false && (
                    <div className="absolute inset-0 bg-slate-900/95 backdrop-blur-xl p-10 flex flex-col items-center justify-center text-center gap-4 z-20">
                      <AlertCircle className="h-12 w-12 text-red-500" />
                      <p className="text-white font-bold">Hardware Access Required</p>
                      <p className="text-slate-400 text-sm">Please enable camera permissions to use the optical scanner.</p>
                      <Button onClick={() => setIsScanning(false)} variant="outline" className="text-white border-white/20 rounded-xl">Dismiss</Button>
                    </div>
                  )}
                </div>
              ) : scannedResult ? (
                <div className="animate-in slide-in-from-bottom-5 duration-500">
                  <div className="p-8 lg:p-12 border-b border-slate-50 bg-emerald-50/30">
                    <div className="flex justify-between items-start">
                      <div className="flex items-center gap-5">
                        <div className="h-16 w-16 bg-emerald-500 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                          <CheckCircle2 className="h-8 w-8 text-white" />
                        </div>
                        <div>
                          <h2 className="text-3xl font-bold font-headline tracking-tight text-slate-900 leading-tight">Audit Authorized</h2>
                          <div className="flex items-center gap-2 mt-1">
                            <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600">Validated Network Match</span>
                          </div>
                        </div>
                      </div>
                      <Badge className="bg-slate-900 text-white border-none font-black text-[10px] px-4 py-2 tracking-widest uppercase rounded-xl">
                        {scannedResult.status}
                      </Badge>
                    </div>
                  </div>

                  <div className="p-8 lg:p-12 space-y-12">
                    <section className="space-y-6">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-slate-300" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Consumer Identity</span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="flex items-center gap-5 p-6 bg-slate-50 rounded-[1.5rem] border border-slate-100 group hover:bg-white hover:shadow-xl transition-all duration-300">
                          <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
                            <User className="h-5 w-5 text-emerald-600" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-0.5">Full Name</p>
                            <p className="font-bold text-slate-900 truncate">{scannedResult.userName}</p>
                            <p className="text-[10px] text-slate-500 truncate">{scannedResult.userEmail}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-5 p-6 bg-slate-50 rounded-[1.5rem] border border-slate-100 group hover:bg-white hover:shadow-xl transition-all duration-300">
                          <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
                            <Phone className="h-5 w-5 text-emerald-600" />
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-0.5">Verified Mobile</p>
                            <p className="font-bold text-slate-900">{scannedResult.userPhone}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-5 p-6 bg-slate-50 rounded-[1.5rem] border border-slate-100 group hover:bg-white hover:shadow-xl transition-all duration-300">
                          <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
                            <UserPlus className="h-5 w-5 text-emerald-600" />
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-0.5">Network Joined</p>
                            <p className="font-bold text-slate-900">{formatSafeDate(scannedResult.userJoined)}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-5 p-6 bg-slate-50 rounded-[1.5rem] border border-slate-100 group hover:bg-white hover:shadow-xl transition-all duration-300">
                          <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
                            <ShieldCheck className="h-5 w-5 text-emerald-600" />
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-0.5">Account UID</p>
                            <p className="font-bold text-slate-900 tracking-tighter text-xs font-mono">{scannedResult.userId.substring(0, 12)}...</p>
                          </div>
                        </div>
                      </div>
                    </section>

                    <section className="space-y-6">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-slate-300" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Node Infrastructure</span>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="flex items-center gap-5 p-6 bg-slate-50 rounded-[1.5rem] border border-slate-100 group hover:bg-white hover:shadow-xl transition-all duration-300">
                          <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
                            <Building2 className="h-5 w-5 text-emerald-600" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-0.5">Station Name</p>
                            <p className="font-bold text-slate-900 truncate">{scannedResult.stationName}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-5 p-6 bg-slate-50 rounded-[1.5rem] border border-slate-100 group hover:bg-white hover:shadow-xl transition-all duration-300">
                          <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
                            <Zap className="h-5 w-5 text-emerald-600" />
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-0.5">Resource Type</p>
                            <p className="font-bold text-slate-900">{scannedResult.type} Station</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-5 p-6 bg-slate-50 rounded-[1.5rem] border border-slate-100 group hover:bg-white hover:shadow-xl transition-all duration-300">
                          <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
                            <Calendar className="h-5 w-5 text-emerald-600" />
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-0.5">Scheduled Date</p>
                            <p className="font-bold text-slate-900">{formatSafeDate(scannedResult.dateTime)}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-5 p-6 bg-slate-50 rounded-[1.5rem] border border-slate-100 group hover:bg-white hover:shadow-xl transition-all duration-300">
                          <div className="h-12 w-12 bg-white rounded-xl flex items-center justify-center shadow-sm border border-slate-100 group-hover:scale-110 transition-transform">
                            <Clock className="h-5 w-5 text-emerald-600" />
                          </div>
                          <div>
                            <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-0.5">Reserved Time</p>
                            <p className="font-bold text-slate-900">{new Date(scannedResult.dateTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                          </div>
                        </div>
                      </div>
                    </section>

                    <section className="space-y-6">
                      <div className="flex items-center gap-2">
                        <CreditCard className="h-4 w-4 text-slate-300" />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Financial Clearance</span>
                      </div>
                      <div className="p-8 bg-slate-900 rounded-[2rem] text-white flex flex-col md:flex-row items-center justify-between gap-6">
                         <div className="flex items-center gap-5">
                           <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center shadow-inner", scannedResult.isPrepaid ? "bg-emerald-500/20 text-emerald-400" : "bg-blue-500/20 text-blue-400")}>
                             {scannedResult.isPrepaid ? <CheckCircle2 className="h-7 w-7" /> : <Clock className="h-7 w-7" />}
                           </div>
                           <div>
                             <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Settlement Protocol</p>
                             <p className="font-bold text-xl">{scannedResult.isPrepaid ? "Prepaid Verified" : "Postpaid Settlement"}</p>
                           </div>
                         </div>
                         <div className="text-center md:text-right">
                           <p className="text-[10px] font-black uppercase tracking-widest opacity-60 mb-1">Grid Yield (Est)</p>
                           <p className="text-4xl font-black font-headline text-emerald-400">₹{(scannedResult.amountDue || 240).toFixed(2)}</p>
                         </div>
                      </div>
                    </section>

                    <div className="flex gap-4 pt-4 border-t border-slate-50">
                      <Button 
                        variant="ghost" 
                        className="flex-1 rounded-2xl h-16 font-black uppercase tracking-widest text-[10px] text-slate-400 hover:text-slate-600 hover:bg-slate-50" 
                        onClick={() => setScannedResult(null)}
                        disabled={isValidating}
                      >
                        Dismiss Audit
                      </Button>
                      <Button 
                        className="flex-2 rounded-2xl h-16 text-sm font-black uppercase tracking-[0.2em] bg-emerald-600 hover:bg-emerald-700 text-white shadow-2xl shadow-emerald-500/20 transition-all" 
                        onClick={handleCheckIn}
                        disabled={isValidating}
                      >
                        {isValidating ? <Loader2 className="animate-spin h-5 w-5" /> : "Verify Identity & Check-In"}
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="aspect-video lg:aspect-square bg-slate-50 flex flex-col items-center justify-center p-12">
                  <div className="w-56 h-56 bg-white rounded-[3rem] shadow-2xl flex items-center justify-center mb-10 border-4 border-dashed border-emerald-500/10 group relative overflow-hidden">
                    <div className="absolute inset-0 bg-emerald-50/50 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <Camera className="h-24 w-24 text-emerald-600/20 relative z-10" />
                  </div>
                  <h3 className="text-2xl font-bold font-headline mb-3 text-slate-900">Awaiting Pass</h3>
                  <p className="text-center text-slate-500 mb-10 font-medium leading-relaxed px-4 max-sm">Initialize the optical scanner to perform a full identity audit and auto-assign hardware hardware units.</p>
                  <Button 
                    size="lg" 
                    className="rounded-2xl px-14 h-16 text-xs font-black uppercase tracking-[0.2em] shadow-2xl bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/30 text-white transition-all hover:scale-105" 
                    onClick={() => setIsScanning(true)}
                  >
                    <Scan className="mr-3 h-5 w-5" /> Start Optical Scanner
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-slate-400">Manual Registry Override</CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-4">
               <div className="space-y-3">
                 <Input 
                   placeholder="e.g. CC-A1B2C3" 
                   className="h-16 rounded-2xl bg-slate-50 border-slate-100 focus:bg-white px-5 font-mono font-bold text-xl placeholder:text-slate-300"
                   value={bookingIdInput}
                   onChange={(e) => setBookingIdInput(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && handleValidate(bookingIdInput)}
                 />
                 <Button 
                   className="w-full h-14 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black uppercase tracking-widest text-[10px] shadow-lg"
                   onClick={() => handleValidate(bookingIdInput)}
                   disabled={isValidating || !bookingIdInput}
                 >
                   {isValidating ? <Loader2 className="animate-spin h-4 w-4" /> : <><Search className="mr-2 h-4 w-4" /> Verify Credentials</>}
                 </Button>
               </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm rounded-[2.5rem] bg-[#0F172A] text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Assignment Protocol</CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-6">
              {[
                { step: "01", title: "Capacity Check", text: "The network identifies free ports in the station node hardware." },
                { step: "02", title: "Smart Allocation", text: "Assigns the next optimal 'Unit X' based on current station load." },
                { step: "03", title: "Client Update", text: "The driver receives an instant alert with their assigned hardware label." }
              ].map((item, i) => (
                <div key={i} className="flex gap-5 items-start group">
                  <div className="font-headline font-black text-2xl text-white/10 group-hover:text-emerald-500/40 transition-colors">{item.step}</div>
                  <div className="space-y-1">
                    <p className="text-[10px] font-black uppercase tracking-widest text-white">{item.title}</p>
                    <p className="text-[11px] font-medium text-slate-400 leading-relaxed">{item.text}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
