"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Scan, Camera, X, CheckCircle2, User, Ticket, Zap } from 'lucide-react'
import { useState } from 'react'
import { useToast } from '@/hooks/use-toast'

export default function ScannerPage() {
  const { toast } = useToast();
  const [isScanning, setIsScanning] = useState(false);
  const [scannedResult, setScannedResult] = useState<any>(null);

  const startScan = () => {
    setIsScanning(true);
    // Simulate finding a QR code after 2 seconds
    setTimeout(() => {
      setIsScanning(false);
      setScannedResult({
        id: 'bk-101',
        user: 'John Smith',
        type: 'EV',
        slot: '11:00 AM - 12:00 PM',
        status: 'Upcoming'
      });
      toast({ title: "Scan Successful", description: "Booking details retrieved." });
    }, 2500);
  };

  const handleCheckIn = () => {
    toast({ title: "Checked In!", description: "Session started for John Smith." });
    setScannedResult(null);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold font-headline text-primary">QR Scanner</h1>
        <p className="text-muted-foreground">Scan customer QR pass to check-in</p>
      </div>

      <Card className="overflow-hidden border-none shadow-xl">
        <CardContent className="p-0">
          {isScanning ? (
            <div className="aspect-square bg-slate-900 flex flex-col items-center justify-center relative">
              <div className="absolute inset-10 border-2 border-secondary rounded-2xl opacity-50 animate-pulse" />
              <div className="h-1 w-full max-w-[80%] bg-secondary absolute top-1/2 -translate-y-1/2 shadow-[0_0_15px_rgba(43,238,189,0.8)] animate-bounce" />
              <Scan className="h-20 w-20 text-white opacity-20" />
              <p className="text-white font-medium mt-8 tracking-widest animate-pulse">ALIGINING CAMERA...</p>
              <Button 
                variant="secondary" 
                size="sm" 
                className="absolute bottom-6 rounded-full"
                onClick={() => setIsScanning(false)}
              >
                <X className="mr-2 h-4 w-4" /> Cancel
              </Button>
            </div>
          ) : scannedResult ? (
            <div className="p-8 space-y-6">
              <div className="flex flex-col items-center text-center">
                <div className="h-20 w-20 bg-secondary/20 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle2 className="h-10 w-10 text-secondary" />
                </div>
                <h2 className="text-2xl font-bold font-headline">Booking Verified</h2>
                <Badge variant="secondary" className="mt-1">Valid for Today</Badge>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-2xl">
                  <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center shadow-sm">
                    <User className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold">Customer</p>
                    <p className="font-bold">{scannedResult.user}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-2xl">
                    <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center shadow-sm">
                      <Zap className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-bold">Type</p>
                      <p className="font-bold">{scannedResult.type}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 p-4 bg-muted/50 rounded-2xl">
                    <div className="h-10 w-10 bg-white rounded-full flex items-center justify-center shadow-sm">
                      <Ticket className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-bold">Slot</p>
                      <p className="font-bold text-xs">{scannedResult.slot}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <Button variant="outline" className="flex-1 rounded-full h-12" onClick={() => setScannedResult(null)}>Discard</Button>
                <Button className="flex-1 rounded-full h-12 text-lg font-bold" onClick={handleCheckIn}>Check-In Now</Button>
              </div>
            </div>
          ) : (
            <div className="aspect-square bg-accent/20 flex flex-col items-center justify-center p-8">
              <div className="w-48 h-48 bg-white rounded-3xl shadow-lg flex items-center justify-center mb-8 border-2 border-dashed border-primary/20">
                <Camera className="h-20 w-20 text-primary opacity-30" />
              </div>
              <h3 className="text-xl font-bold font-headline mb-2">Ready to Scan</h3>
              <p className="text-center text-muted-foreground mb-8">Click the button below to activate your camera and scan the customer's QR code.</p>
              <Button size="lg" className="rounded-full px-12 h-14 text-lg font-bold shadow-xl" onClick={startScan}>
                <Scan className="mr-2 h-6 w-6" /> Start Scanner
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
      
      {!isScanning && !scannedResult && (
        <Card className="border-none shadow-sm">
          <CardHeader>
            <CardTitle className="text-sm font-headline uppercase tracking-wider">Instructions</CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>1. Ask the customer to present their QR pass from "My Bookings".</p>
            <p>2. Ensure adequate lighting and point your camera at the screen.</p>
            <p>3. Once verified, confirm the vehicle type and start the session.</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}