
"use client"

import { Navbar } from '@/components/layout/Navbar'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { useUser } from '@/firebase'
import { User, Mail, Shield, Bell, Settings } from 'lucide-react'

export default function ProfilePage() {
  const { user } = useUser();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
      <Navbar />
      <main className="flex-1 container px-4 py-12 mx-auto max-w-4xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">Account Settings</h1>
          <p className="text-slate-500 mt-2">Manage your profile and preferences</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1 space-y-6">
            <Card className="border-none shadow-sm">
              <CardContent className="pt-8 pb-6 text-center">
                <Avatar className="h-24 w-24 mx-auto mb-4 border-4 border-white shadow-lg">
                  <AvatarImage src={user?.photoURL || ""} />
                  <AvatarFallback className="text-2xl font-bold bg-primary/10 text-primary">
                    {user?.displayName?.charAt(0) || user?.email?.charAt(0) || "U"}
                  </AvatarFallback>
                </Avatar>
                <h3 className="font-bold text-xl">{user?.displayName || "Member"}</h3>
                <p className="text-sm text-slate-500">{user?.email}</p>
                <Button variant="outline" size="sm" className="mt-4 rounded-xl">Change Avatar</Button>
              </CardContent>
            </Card>

            <nav className="space-y-1">
              {[
                { name: 'General', icon: User, active: true },
                { name: 'Security', icon: Shield, active: false },
                { name: 'Notifications', icon: Bell, active: false },
                { name: 'Preferences', icon: Settings, active: false },
              ].map((item) => (
                <button
                  key={item.name}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                    item.active ? 'bg-primary text-white shadow-md' : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  {item.name}
                </button>
              ))}
            </nav>
          </div>

          <div className="md:col-span-2 space-y-6">
            <Card className="border-none shadow-sm">
              <CardHeader>
                <CardTitle className="font-headline">Personal Information</CardTitle>
                <CardDescription>Update your personal details below</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="firstName">First Name</Label>
                    <Input id="firstName" defaultValue={user?.displayName?.split(' ')[0] || ""} className="rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input id="lastName" defaultValue={user?.displayName?.split(' ')[1] || ""} className="rounded-xl" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input id="email" type="email" defaultValue={user?.email || ""} disabled className="rounded-xl bg-slate-50" />
                  <p className="text-[10px] text-slate-400">Email cannot be changed manually.</p>
                </div>
                <div className="pt-4">
                  <Button className="rounded-xl font-bold">Save Changes</Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-sm border-destructive/20">
              <CardHeader>
                <CardTitle className="font-headline text-destructive">Danger Zone</CardTitle>
                <CardDescription>Irreversible actions for your account</CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="destructive" className="rounded-xl font-bold">Delete Account</Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}
