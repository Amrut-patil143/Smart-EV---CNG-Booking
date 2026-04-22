
"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Building, Lock, Bell, Wallet } from 'lucide-react'

export default function OwnerSettingsPage() {
  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-3xl font-bold font-headline text-primary">Business Settings</h1>
        <p className="text-muted-foreground">Configure your station network preferences</p>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="bg-slate-100 p-1 rounded-xl">
          <TabsTrigger value="general" className="rounded-lg px-8 py-2 data-[state=active]:shadow-sm">General</TabsTrigger>
          <TabsTrigger value="payouts" className="rounded-lg px-8 py-2 data-[state=active]:shadow-sm">Payouts</TabsTrigger>
          <TabsTrigger value="security" className="rounded-lg px-8 py-2 data-[state=active]:shadow-sm">Security</TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="font-headline">Company Profile</CardTitle>
              <CardDescription>Visible on your station listings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="companyName">Business Name</Label>
                <Input id="companyName" placeholder="EcoCharge Networks" className="rounded-xl" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="supportEmail">Support Email</Label>
                <Input id="supportEmail" placeholder="support@ecocharge.com" className="rounded-xl" />
              </div>
              <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border">
                <div>
                  <p className="font-bold">Public Listing</p>
                  <p className="text-sm text-slate-500">Allow drivers to find your stations</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payouts" className="space-y-6">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="font-headline">Payout Configuration</CardTitle>
              <CardDescription>Manage how you receive your earnings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 border-2 border-dashed border-slate-200 rounded-2xl text-center">
                <Wallet className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                <p className="font-bold text-slate-600">No payout method linked</p>
                <Button variant="outline" size="sm" className="mt-4 rounded-xl">Connect Stripe Account</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card className="border-none shadow-sm">
            <CardHeader>
              <CardTitle className="font-headline">Admin Access</CardTitle>
              <CardDescription>Manage password and authentication</CardDescription>
            </CardHeader>
            <CardContent>
              <Button variant="outline" className="rounded-xl">Change Password</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
      
      <div className="flex justify-end gap-2">
        <Button variant="ghost" className="rounded-xl">Cancel</Button>
        <Button className="rounded-xl px-8 shadow-lg shadow-primary/20">Save Settings</Button>
      </div>
    </div>
  )
}
