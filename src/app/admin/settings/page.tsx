
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  ShieldCheck, 
  Settings2, 
  Bell, 
  Database, 
  Globe, 
  Lock, 
  Loader2,
  AlertTriangle
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { useUser, useFirestore } from '@/firebase'
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore'
import { useToast } from '@/hooks/use-toast'

export default function AdminSettingsPage() {
  const { user } = useUser();
  const db = useFirestore();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleSaveSettings = async () => {
    setLoading(true);
    // Simulate API delay for grid propagation
    await new Promise(resolve => setTimeout(resolve, 800));
    setLoading(false);
    toast({
      title: "System Config Updated",
      description: "Global grid parameters have been successfully synchronized.",
    });
  };

  if (!mounted) return null;

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
           <div className="flex items-center gap-2 mb-2">
             <Settings2 className="h-4 w-4 text-blue-600" />
             <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">Core Terminal</span>
          </div>
          <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">System Settings</h1>
          <p className="text-slate-500 mt-2 text-lg">Configure global network governance and security protocols.</p>
        </div>
        <Button 
          onClick={handleSaveSettings} 
          disabled={loading}
          className="h-12 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black uppercase tracking-widest text-xs px-8 shadow-xl shadow-blue-500/20"
        >
          {loading ? <Loader2 className="animate-spin h-4 w-4" /> : "Deploy Configuration"}
        </Button>
      </div>

      <Tabs defaultValue="network" className="space-y-8">
        <TabsList className="bg-slate-100 p-1.5 rounded-2xl inline-flex w-auto border border-slate-200">
          <TabsTrigger value="network" className="px-8 py-2.5 rounded-xl font-black uppercase tracking-widest text-[10px] data-[state=active]:bg-white data-[state=active]:shadow-lg transition-all">
            Network Grid
          </TabsTrigger>
          <TabsTrigger value="security" className="px-8 py-2.5 rounded-xl font-black uppercase tracking-widest text-[10px] data-[state=active]:bg-white data-[state=active]:shadow-lg transition-all">
            Security & Access
          </TabsTrigger>
          <TabsTrigger value="notifications" className="px-8 py-2.5 rounded-xl font-black uppercase tracking-widest text-[10px] data-[state=active]:bg-white data-[state=active]:shadow-lg transition-all">
            Audit Alerts
          </TabsTrigger>
        </TabsList>

        <TabsContent value="network" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
              <CardHeader className="p-10 pb-6 border-b bg-slate-50/30">
                <div className="flex items-center gap-3">
                   <div className="p-2.5 bg-blue-50 rounded-xl text-blue-600"><Globe className="h-5 w-5" /></div>
                   <CardTitle className="text-xl font-bold font-headline">Platform Governance</CardTitle>
                </div>
                <CardDescription className="text-sm font-medium mt-1">Control visibility and availability across the grid.</CardDescription>
              </CardHeader>
              <CardContent className="p-10 space-y-8">
                <div className="flex items-center justify-between group">
                  <div className="space-y-1">
                    <p className="font-bold text-slate-900">Public Station Registry</p>
                    <p className="text-xs text-slate-500 font-medium">Allow unauthenticated users to browse approved stations.</p>
                  </div>
                  <Switch defaultChecked className="data-[state=checked]:bg-emerald-500" />
                </div>
                <div className="flex items-center justify-between group pt-6 border-t border-slate-50">
                  <div className="space-y-1">
                    <p className="font-bold text-slate-900">Host Self-Registration</p>
                    <p className="text-xs text-slate-500 font-medium">Enable the 'Host' role selection during new identity creation.</p>
                  </div>
                  <Switch defaultChecked className="data-[state=checked]:bg-emerald-500" />
                </div>
                <div className="flex items-center justify-between group pt-6 border-t border-slate-50">
                  <div className="space-y-1">
                    <p className="font-bold text-red-600 flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" /> Global Maintenance
                    </p>
                    <p className="text-xs text-slate-500 font-medium">Disable booking services network-wide for maintenance.</p>
                  </div>
                  <Switch className="data-[state=checked]:bg-red-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
              <CardHeader className="p-10 pb-6 border-b bg-slate-50/30">
                <div className="flex items-center gap-3">
                   <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600"><Database className="h-5 w-5" /></div>
                   <CardTitle className="text-xl font-bold font-headline">Data Retention</CardTitle>
                </div>
                <CardDescription className="text-sm font-medium mt-1">Manage the lifecycle of energy reservation logs.</CardDescription>
              </CardHeader>
              <CardContent className="p-10 space-y-8">
                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">Reservation History Limit (Days)</Label>
                  <Input type="number" defaultValue="365" className="h-12 rounded-xl bg-slate-50 border-slate-200 font-bold px-5" />
                </div>
                <div className="space-y-4">
                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-400">System Backup Frequency</Label>
                  <select className="w-full h-12 rounded-xl bg-slate-50 border-slate-200 font-bold px-5 text-sm appearance-none outline-none focus:ring-2 focus:ring-blue-500/20">
                    <option>Real-time (Standard)</option>
                    <option>Every 6 Hours</option>
                    <option>Daily at Midnight</option>
                  </select>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
           <Card className="border-none shadow-sm rounded-[2.5rem] bg-[#0F172A] text-white overflow-hidden relative max-w-2xl mx-auto">
              <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -mr-32 -mt-32" />
              <CardHeader className="p-12 relative">
                <div className="flex items-center gap-3 mb-2">
                   <ShieldCheck className="h-6 w-6 text-emerald-400" />
                   <CardTitle className="text-2xl font-bold font-headline">Admin Access Terminal</CardTitle>
                </div>
                <CardDescription className="text-slate-400 font-medium">Update your root system credentials and access keys.</CardDescription>
              </CardHeader>
              <CardContent className="p-12 pt-0 space-y-8 relative">
                 <div className="space-y-4">
                   <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">Root Identity Email</Label>
                   <Input value={user?.email || ''} readOnly className="h-14 rounded-2xl bg-white/5 border-white/10 text-slate-300 font-bold px-6 cursor-not-allowed" />
                 </div>
                 <div className="pt-6 border-t border-white/10 space-y-6">
                    <Button variant="outline" className="h-14 rounded-2xl bg-transparent border-white/20 text-white font-black uppercase tracking-widest text-xs px-8 hover:bg-white/5 w-full">
                      <Lock className="mr-2 h-4 w-4" /> Request Key Rotation
                    </Button>
                    <p className="text-[10px] text-center text-slate-500 font-bold uppercase tracking-widest">
                      Multi-factor authentication is currently <span className="text-emerald-400">active</span> for this node.
                    </p>
                 </div>
              </CardContent>
           </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden max-w-4xl mx-auto">
            <CardHeader className="p-10 pb-6 border-b bg-slate-50/30">
               <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-amber-50 rounded-xl text-amber-600"><Bell className="h-5 w-5" /></div>
                  <CardTitle className="text-xl font-bold font-headline">Audit Notifications</CardTitle>
               </div>
               <CardDescription className="text-sm font-medium mt-1">Configure how the system alerts administrative staff.</CardDescription>
            </CardHeader>
            <CardContent className="p-10 space-y-10">
               {[
                 { label: "New Station Submissions", desc: "Notify when a host registers a new station node for approval.", default: true },
                 { label: "High Volume Alerts", desc: "Alert when a station exceeds 90% utilization for 4 consecutive hours.", default: true },
                 { label: "Identity Escalations", desc: "Notification for role change requests or identity verification failures.", default: false },
                 { label: "Daily Grid Yield Report", desc: "Receive a summary of the past 24 hours of grid revenue and activity.", default: true }
               ].map((item, i) => (
                 <div key={i} className="flex items-center justify-between">
                    <div className="space-y-1">
                       <p className="font-bold text-slate-900">{item.label}</p>
                       <p className="text-xs text-slate-500 font-medium max-w-md">{item.desc}</p>
                    </div>
                    <Switch defaultChecked={item.default} className="data-[state=checked]:bg-blue-600" />
                 </div>
               ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
