
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Scan, 
  Camera, 
  X, 
  CheckCircle2, 
  User, 
  Ticket, 
  Zap, 
  Search, 
  Loader2, 
  AlertCircle,
  Cpu
} from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useToast } from '@/hooks/use-toast'
import { useFirestore } from '@/firebase'
import { collection, query, where, getDocs, updateDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { cn } from '@/lib/utils'

export default function ScannerPage() {
  const { toast } = useToast();
  const db = useFirestore();
  const [isScanning, setIsScanning] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const [scannedResult, setScannedResult] = useState<any>(null);
  const [bookingIdInput, setBookingIdInput] = useState('');
  const [isValidating, setIsValidating] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (isScanning) {
      const getCameraPermission = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          setHasCameraPermission(true);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
        } catch (error) {
          console.error('Error accessing camera:', error);
          setHasCameraPermission(false);
          toast({
            variant: 'destructive',
            title: 'Camera Access Denied',
            description: 'Please enable camera permissions in your browser settings to use the scanner.',
          });
        }
      };
      getCameraPermission();
    } else {
      if (videoRef.current?.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    }
  }, [isScanning, toast]);

  const handleValidate = async (idToSearch: string) => {
    if (!db || !idToSearch) return;
    setIsValidating(true);
    try {
      const normalizedId = idToSearch.trim().toUpperCase();
      const q = query(collection(db, 'bookings'), where('uniqueBookingId', '==', normalizedId));
      const querySnapshot = await getDocs(q);
      
      if (querySnapshot.empty) {
        toast({
          variant: "destructive",
          title: "Verification Failed",
          description: `No active reservation found for ID: ${normalizedId}`
        });
      } else {
        const bookingDoc = querySnapshot.docs[0];
        const data = bookingDoc.data();
        
        if (data.status === 'Completed' || data.status === 'Cancelled') {
          toast({
            variant: "destructive",
            title: "Invalid Pass",
            description: `This booking is already ${data.status.toLowerCase()}.`
          });
        } else {
          setScannedResult({ ...data, id: bookingDoc.id });
          setIsScanning(false);
          toast({ title: "Booking Verified", description: "Identity confirmed in the energy grid." });
        }
      }
    } catch (e) {
      toast({ variant: "destructive", title: "Network Error", description: "Could not reach the verification server." });
    } finally {
      setIsValidating(false);
    }
  };

  const handleCheckIn = async () => {
    if (!db || !scannedResult) return;
    setIsValidating(true);
    try {
      // 1. Fetch Station capacity to see how many ports we have
      const stationDoc = await getDoc(doc(db, 'stations', scannedResult.stationId));
      if (!stationDoc.exists()) throw new Error("Station not found");
      
      const totalPoints = stationDoc.data().totalPoints || 1;
      
      // 2. Fetch all currently Checked-in bookings for this station to find an empty port
      const q = query(
        collection(db, 'bookings'), 
        where('stationId', '==', scannedResult.stationId),
        where('status', '==', 'Checked-in')
      );
      const activeSessions = await getDocs(q);
      const occupiedPorts = activeSessions.docs.map(d => d.data().assignedPort);
      
      // 3. Find first available port label (Unit 1, Unit 2...)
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

      // Create notification for user
      const userDoc = await getDoc(doc(db, 'users', scannedResult.userId));
      const userData = userDoc.data();
      const notificationId = doc(collection(db, 'users', scannedResult.userId, 'notifications')).id;
      
      await setDoc(doc(db, 'users', scannedResult.userId, 'notifications', notificationId), {
        id: notificationId,
        userId: scannedResult.userId,
        title: "Check-in Successful",
        message: `Your session is now active at ${stationDoc.data().name}. Please use ${assignedPort}.`,
        type: 'reminder',
        sentToPhone: userData?.phoneNumber || 'Not provided',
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

  return (
    <div className="max-w-3xl mx-auto space-y-12 animate-in fade-in duration-700">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Scan className="h-6 w-6 text-emerald-500" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">Security Terminal</span>
        </div>
        <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">Identity Validator</h1>
        <p className="text-slate-500 mt-2 text-lg">Verify customer access passes and assign available units.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        <div className="lg:col-span-3 space-y-6">
          <Card className="overflow-hidden border-none shadow-2xl rounded-[2.5rem] bg-white">
            <CardContent className="p-0">
              {isScanning ? (
                <div className="aspect-square bg-slate-950 flex flex-col items-center justify-center relative group">
                  <video 
                    ref={videoRef} 
                    className="w-full h-full object-cover opacity-80" 
                    autoPlay 
                    muted 
                    playsInline
                  />
                  <div className="absolute inset-16 border-2 border-emerald-500 rounded-3xl opacity-40 animate-pulse pointer-events-none" />
                  <div className="h-1 w-full max-w-[70%] bg-emerald-400 absolute top-1/2 -translate-y-1/2 shadow-[0_0_20px_rgba(52,211,153,0.8)] animate-bounce pointer-events-none" />
                  
                  <div className="absolute top-6 left-6 flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">Live Feed</span>
                  </div>

                  <Button 
                    variant="secondary" 
                    size="sm" 
                    className="absolute bottom-6 rounded-2xl h-10 px-6 font-black uppercase tracking-widest text-[10px] bg-white/10 text-white hover:bg-white/20 backdrop-blur-md border-none"
                    onClick={() => setIsScanning(false)}
                  >
                    <X className="mr-2 h-4 w-4" /> Terminate Stream
                  </Button>

                  {hasCameraPermission === false && (
                    <div className="absolute inset-0 bg-slate-900/95 backdrop-blur-xl p-10 flex flex-col items-center justify-center text-center gap-4">
                      <AlertCircle className="h-12 w-12 text-red-500" />
                      <p className="text-white font-bold">Camera Access Required</p>
                      <p className="text-slate-400 text-sm">Please allow hardware access in your browser to use the optical scanner.</p>
                      <Button onClick={() => setIsScanning(false)} variant="outline" className="text-white border-white/20 rounded-xl">Back</Button>
                    </div>
                  )}
                </div>
              ) : scannedResult ? (
                <div className="p-10 space-y-10 animate-in zoom-in-95 duration-500">
                  <div className="flex flex-col items-center text-center">
                    <div className="h-24 w-24 bg-emerald-50 rounded-[2rem] flex items-center justify-center mb-6 shadow-inner">
                      <CheckCircle2 className="h-12 w-12 text-emerald-600" />
                    </div>
                    <h2 className="text-3xl font-bold font-headline tracking-tight text-slate-900">Access Authorized</h2>
                    <Badge className="mt-3 bg-emerald-500 text-white border-none font-black text-[10px] px-4 py-1 tracking-widest uppercase">Validated Match</Badge>
                  </div>

                  <div className="grid grid-cols-1 gap-6">
                    <div className="flex items-center gap-5 p-6 bg-slate-50 rounded-[1.5rem] border border-slate-100">
                      <div className="h-14 w-14 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100">
                        <User className="h-6 w-6 text-emerald-600" />
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-0.5">Energy Consumer</p>
                        <p className="font-bold text-lg text-slate-900 truncate">System User: {scannedResult.userId.substring(0, 8)}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-6">
                      <div className="flex items-center gap-5 p-6 bg-slate-50 rounded-[1.5rem] border border-slate-100">
                        <div className="h-14 w-14 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100">
                          <Zap className="h-6 w-6 text-emerald-600" />
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-0.5">Resource</p>
                          <p className="font-bold text-lg text-slate-900">{scannedResult.type}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-5 p-6 bg-slate-50 rounded-[1.5rem] border border-slate-100">
                        <div className="h-14 w-14 bg-white rounded-2xl flex items-center justify-center shadow-sm border border-slate-100">
                          <Ticket className="h-6 w-6 text-emerald-600" />
                        </div>
                        <div>
                          <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest mb-0.5">Network ID</p>
                          <p className="font-bold text-lg text-slate-900 tracking-tighter">{scannedResult.uniqueBookingId}</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-4 pt-4">
                    <Button 
                      variant="ghost" 
                      className="flex-1 rounded-2xl h-14 font-black uppercase tracking-widest text-[10px] text-slate-400 hover:text-slate-600 hover:bg-slate-50" 
                      onClick={() => setScannedResult(null)}
                      disabled={isValidating}
                    >
                      Dismiss
                    </Button>
                    <Button 
                      className="flex-1 rounded-2xl h-14 text-sm font-black uppercase tracking-[0.2em] bg-[#0F172A] hover:bg-emerald-600 text-white shadow-xl shadow-slate-900/10 transition-all" 
                      onClick={handleCheckIn}
                      disabled={isValidating}
                    >
                      {isValidating ? <Loader2 className="animate-spin" /> : "Auto-Assign Unit & Check-In"}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="aspect-square bg-slate-50 flex flex-col items-center justify-center p-12">
                  <div className="w-56 h-56 bg-white rounded-[3rem] shadow-2xl flex items-center justify-center mb-10 border-4 border-dashed border-emerald-500/20 group relative overflow-hidden">
                    <div className="absolute inset-0 bg-emerald-50/50 opacity-0 group-hover:opacity-100 transition-opacity" />
                    <Camera className="h-24 w-24 text-emerald-600/30 relative z-10" />
                  </div>
                  <h3 className="text-2xl font-bold font-headline mb-3 text-slate-900">Ready for Scrutiny</h3>
                  <p className="text-center text-slate-500 mb-10 font-medium leading-relaxed px-4">Initialize the optical scanner to read customer QR energy passes and assign units.</p>
                  <Button 
                    size="lg" 
                    className="rounded-2xl px-14 h-16 text-sm font-black uppercase tracking-[0.2em] shadow-2xl bg-emerald-600 hover:bg-emerald-700 shadow-emerald-500/20 text-white transition-all hover:scale-105" 
                    onClick={() => setIsScanning(true)}
                  >
                    <Scan className="mr-3 h-6 w-6" /> Start Optical Scanner
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <Card className="border-none shadow-sm rounded-[2rem] bg-white">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-sm font-black uppercase tracking-widest text-slate-400">Manual Override</CardTitle>
              <CardDescription className="text-xs font-medium">Use if optical scan fails</CardDescription>
            </CardHeader>
            <CardContent className="p-8 pt-0 space-y-4">
               <div className="space-y-2">
                 <Input 
                   placeholder="e.g. CC-A1B2C3" 
                   className="h-14 rounded-2xl bg-slate-50 border-slate-100 focus:bg-white px-5 font-mono font-bold text-lg"
                   value={bookingIdInput}
                   onChange={(e) => setBookingIdInput(e.target.value)}
                   onKeyPress={(e) => e.key === 'Enter' && handleValidate(bookingIdInput)}
                 />
                 <Button 
                   className="w-full h-12 rounded-xl bg-slate-900 text-white font-black uppercase tracking-widest text-[10px]"
                   onClick={() => handleValidate(bookingIdInput)}
                   disabled={isValidating || !bookingIdInput}
                 >
                   {isValidating ? <Loader2 className="animate-spin" /> : <><Search className="mr-2 h-4 w-4" /> Verify Registry ID</>}
                 </Button>
               </div>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm rounded-[2rem] bg-[#0F172A] text-white">
            <CardHeader className="p-8 pb-4">
              <CardTitle className="text-sm font-black uppercase tracking-widest text-emerald-400">Assignment Logic</CardTitle>
            </CardHeader>
            <CardContent className="p-8 pt-0">
              <div className="space-y-4">
                {[
                  { step: "1", text: "System automatically identifies free units in the station hardware." },
                  { step: "2", text: "Assigns 'Unit X' to the user based on station load." },
                  { step: "3", text: "Displays assigned unit immediately on owner terminal." }
                ].map((item, i) => (
                  <div key={i} className="flex gap-4 items-start group">
                    <div className="h-6 w-6 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[10px] font-black text-emerald-400 group-hover:bg-emerald-500 group-hover:text-white transition-colors">{item.step}</div>
                    <p className="text-[11px] font-medium text-slate-400 leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
