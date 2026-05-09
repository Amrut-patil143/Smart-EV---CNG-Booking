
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
      const q = query(
        collection(db, 'bookings'), 
        where('ownerId', '==', user.uid)
      );
      const querySnapshot = await getDocs(q);
      const bookingDoc = querySnapshot.docs.find(d => d.data().uniqueBookingId === normalizedId);
      
      if (!bookingDoc) {
        toast({ variant: "destructive", title: "Verification Failed", description: `Pass ID: ${normalizedId} not found.` });
      } else {
        const data = bookingDoc.data();
        if (data.status === 'Completed' || data.status === 'Cancelled') {
          toast({ variant: "destructive", title: "Invalid Pass", description: `Booking is ${data.status.toLowerCase()}.` });
        } else {
          const stationDoc = await getDoc(doc(db, 'stations', data.stationId));
          setScannedResult({ 
            ...data, 
            id: bookingDoc.id,
            stationName: stationDoc.data()?.name || 'Station Node',
            stationAddress: stationDoc.data()?.address || 'N/A'
          });
          setIsScanning(false);
          toast({ title: "Pass Verified", description: "Identity synchronization complete." });
        }
      }
    } catch (e: any) {
      toast({ variant: "destructive", title: "Audit Error", description: e.message || "Failed to verify." });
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
            { fps: 15, qrbox: (w, h) => { const size = Math.floor(Math.min(w, h) * 0.7); return { width: size, height: size }; } },
            (text) => handleValidate(text),
            () => {}
          );
          setHasCameraPermission(true);
        } catch (err) {
          setHasCameraPermission(false);
          setIsScanning(false);
          toast({ variant: "destructive", title: "Hardware Access Error", description: "Camera permission required." });
        }
      };
      startScanner();
    }
    return () => { if (html5QrCode) html5QrCode.stop().catch(() => {}); };
  }, [isScanning, handleValidate, toast]);

  const handleCheckIn = async () => {
    if (!db || !scannedResult) return;
    setIsValidating(true);
    try {
      const stationDoc = await getDoc(doc(db, 'stations', scannedResult.stationId));
      const totalPoints = stationDoc.data()?.totalPoints || 4;
      const q = query(collection(db, 'bookings'), where('stationId', '==', scannedResult.stationId), where('status', '==', 'Checked-in'));
      const activeSessions = await getDocs(q);
      const occupiedPorts = activeSessions.docs.map(d => d.data().assignedPort);
      
      let assignedPort = 'Unit 1';
      for (let i = 1; i <= totalPoints; i++) {
        if (!occupiedPorts.includes(`Unit ${i}`)) { assignedPort = `Unit ${i}`; break; }
      }

      await updateDoc(doc(db, 'bookings', scannedResult.id), {
        status: 'Checked-in', assignedPort, checkInTime: new Date().toISOString(), updatedAt: serverTimestamp()
      });

      const notificationId = doc(collection(db, 'users', scannedResult.userId, 'notifications')).id;
      await setDoc(doc(db, 'users', scannedResult.userId, 'notifications', notificationId), {
        id: notificationId, userId: scannedResult.userId, title: "Check-in Successful",
        message: `Active at ${stationDoc.data()?.name}. Use ${assignedPort}.`,
        type: 'reminder', status: 'unread', createdAt: new Date().toISOString()
      });

      toast({ title: "Authorized", description: `Hardware assigned: ${assignedPort}` });
      setScannedResult(null);
      setBookingIdInput('');
    } catch (e: any) {
      toast({ variant: "destructive", title: "Action Failed", description: e.message });
    } finally {
      setIsValidating(false);
    }
  };

  if (isRoleCheckLoading) return <div className="min-h-screen flex items-center justify-center bg-slate-50"><Loader2 className="animate-spin text-emerald-500" /></div>;

  return (
    <div className="max-w-5xl mx-auto space-y-8 md:space-y-12 animate-in fade-in duration-700 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left px-4">
        <div>
          <div className="flex items-center justify-center md:justify-start gap-2 mb-2">
            <ShieldCheck className="h-4 w-4 md:h-5 md:w-5 text-emerald-500" />
            <span className="text-[9px] md:text-[10px] font-black uppercase tracking-[0.2em] text-emerald-600">Secure Access</span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold font-headline text-slate-900 tracking-tight">Identity Validator</h1>
        </div>
        {!isScanning && !scannedResult && (
          <Button size="lg" className="w-full md:w-auto rounded-2xl px-8 h-14 md:h-16 font-black uppercase tracking-widest text-xs bg-emerald-600 shadow-xl" onClick={() => setIsScanning(true)}>
            <Scan className="mr-2 h-5 w-5" /> Start Scanner
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-8 items-start px-4">
        <div className="lg:col-span-8 order-2 lg:order-1">
          <Card className="overflow-hidden border-none shadow-2xl rounded-[1.5rem] md:rounded-[2.5rem] bg-white">
            <CardContent className="p-0">
              {isScanning ? (
                <div className="aspect-square bg-slate-950 flex flex-col items-center justify-center relative">
                  <div id="reader" className="w-full h-full overflow-hidden" />
                  <div className="absolute top-4 left-4 flex items-center gap-2 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/10 z-10">
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[9px] font-black text-white uppercase tracking-widest">Live Security Feed</span>
                  </div>
                  <Button variant="secondary" size="sm" className="absolute bottom-4 rounded-xl h-10 px-6 font-black uppercase tracking-widest text-[9px] bg-white/10 text-white backdrop-blur-md z-10" onClick={() => setIsScanning(false)}>
                    <X className="mr-2 h-4 w-4" /> Cancel
                  </Button>
                </div>
              ) : scannedResult ? (
                <div className="animate-in slide-in-from-bottom-5 duration-500">
                  <div className="p-6 md:p-12 border-b border-slate-50 bg-emerald-50/30">
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex items-center gap-3 md:gap-5">
                        <div className="h-12 w-12 md:h-16 md:w-16 bg-emerald-500 rounded-xl md:rounded-2xl flex items-center justify-center shadow-lg">
                          <CheckCircle2 className="h-6 w-6 md:h-8 md:w-8 text-white" />
                        </div>
                        <div>
                          <h2 className="text-xl md:text-3xl font-bold font-headline tracking-tight text-slate-900 leading-tight">Authorized</h2>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[8px] md:text-[10px] font-black uppercase tracking-widest text-emerald-600">Identity Match</span>
                          </div>
                        </div>
                      </div>
                      <Badge className="bg-slate-900 text-white border-none font-black text-[8px] md:text-[10px] px-3 md:px-4 py-1.5 md:py-2 uppercase rounded-lg md:rounded-xl shrink-0">
                        {scannedResult.status}
                      </Badge>
                    </div>
                  </div>

                  <div className="p-6 md:p-12 space-y-8 md:space-y-12">
                    <section className="space-y-4 md:space-y-6">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">Driver Identity</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center gap-4 p-4 md:p-6 bg-slate-50 rounded-xl md:rounded-[1.5rem] border border-slate-100">
                          <div className="h-10 w-10 md:h-12 md:w-12 bg-white rounded-lg md:rounded-xl flex items-center justify-center shadow-sm border">
                            <User className="h-4 w-4 md:h-5 md:w-5 text-emerald-600" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[8px] md:text-[10px] text-slate-400 uppercase font-black mb-0.5">Name</p>
                            <p className="font-bold text-slate-900 text-sm md:text-base truncate">{scannedResult.userName}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 p-4 md:p-6 bg-slate-50 rounded-xl md:rounded-[1.5rem] border border-slate-100">
                          <div className="h-10 w-10 md:h-12 md:w-12 bg-white rounded-lg md:rounded-xl flex items-center justify-center shadow-sm border">
                            <Phone className="h-4 w-4 md:h-5 md:w-5 text-emerald-600" />
                          </div>
                          <div>
                            <p className="text-[8px] md:text-[10px] text-slate-400 uppercase font-black mb-0.5">Mobile</p>
                            <p className="font-bold text-slate-900 text-sm md:text-base">{scannedResult.userPhone}</p>
                          </div>
                        </div>
                      </div>
                    </section>

                    <section className="space-y-4 md:space-y-6">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">Financial Ledger</span>
                      </div>
                      <div className="p-6 md:p-8 bg-slate-900 rounded-2xl md:rounded-[2rem] text-white flex flex-col sm:flex-row items-center justify-between gap-6">
                         <div className="flex items-center gap-4">
                           <div className={cn("h-12 w-12 md:h-14 md:w-14 rounded-xl md:rounded-2xl flex items-center justify-center shadow-inner", scannedResult.isPrepaid ? "bg-emerald-500/20 text-emerald-400" : "bg-blue-500/20 text-blue-400")}>
                             <CreditCard className="h-6 w-6 md:h-7 md:w-7" />
                           </div>
                           <div>
                             <p className="text-[8px] md:text-[10px] font-black uppercase tracking-widest opacity-60">Settlement</p>
                             <p className="font-bold text-base md:text-xl">{scannedResult.isPrepaid ? "Prepaid" : "Pay at Station"}</p>
                           </div>
                         </div>
                         <div className="text-center sm:text-right">
                           <p className="text-[8px] md:text-[10px] font-black uppercase tracking-widest opacity-60">Est. Yield</p>
                           <p className="text-3xl md:text-4xl font-black font-headline text-emerald-400">₹{(scannedResult.amountDue || 0).toFixed(0)}</p>
                         </div>
                      </div>
                    </section>

                    <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-slate-50">
                      <Button variant="ghost" className="flex-1 rounded-xl h-14 md:h-16 font-black uppercase tracking-widest text-[9px] text-slate-400" onClick={() => setScannedResult(null)} disabled={isValidating}>
                        Dismiss
                      </Button>
                      <Button className="flex-[2] rounded-xl h-14 md:h-16 text-xs md:text-sm font-black uppercase tracking-widest bg-emerald-600 active:scale-95 transition-all shadow-xl shadow-emerald-500/20" onClick={handleCheckIn} disabled={isValidating}>
                        {isValidating ? <Loader2 className="animate-spin h-5 w-5" /> : "Confirm Check-In"}
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="aspect-square bg-slate-50 flex flex-col items-center justify-center p-8 md:p-12">
                  <div className="w-48 h-48 md:w-56 md:h-56 bg-white rounded-[2rem] md:rounded-[3rem] shadow-2xl flex items-center justify-center mb-8 md:mb-10 border-4 border-dashed border-emerald-500/10">
                    <Camera className="h-16 w-16 md:h-24 md:w-24 text-emerald-600/20" />
                  </div>
                  <h3 className="text-xl md:text-2xl font-bold font-headline mb-2 text-slate-900">Awaiting Access Pass</h3>
                  <p className="text-center text-slate-500 mb-8 md:mb-10 text-xs md:text-sm font-medium leading-relaxed max-w-[280px]">Scan a driver's QR code to verify identity and assign station hardware.</p>
                  <Button size="lg" className="w-full md:w-auto rounded-xl md:rounded-2xl px-10 md:px-14 h-14 md:h-16 text-[10px] md:text-xs font-black uppercase tracking-[0.15em] bg-emerald-600 shadow-xl active:scale-95" onClick={() => setIsScanning(true)}>
                    <Scan className="mr-2.5 h-5 w-5" /> Start Scanner
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-4 space-y-6 order-1 lg:order-2">
          <Card className="border-none shadow-sm rounded-[1.5rem] md:rounded-[2.5rem] bg-white">
            <CardHeader className="p-6 md:p-8 pb-3 md:pb-4">
              <CardTitle className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-slate-400">Manual Entry Override</CardTitle>
            </CardHeader>
            <CardContent className="p-6 md:p-8 pt-0 space-y-4">
               <div className="space-y-3">
                 <Input 
                   placeholder="e.g. CC-A1B2C3" 
                   className="h-14 md:h-16 rounded-xl md:rounded-2xl bg-slate-50 border-slate-100 font-mono font-bold text-lg md:text-xl text-center uppercase"
                   value={bookingIdInput}
                   onChange={(e) => setBookingIdInput(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && handleValidate(bookingIdInput)}
                 />
                 <Button className="w-full h-12 md:h-14 rounded-xl bg-slate-900 text-white font-black uppercase tracking-widest text-[9px] md:text-[10px]" onClick={() => handleValidate(bookingIdInput)} disabled={isValidating || !bookingIdInput}>
                   {isValidating ? <Loader2 className="animate-spin h-4 w-4" /> : "Verify Identity"}
                 </Button>
               </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
