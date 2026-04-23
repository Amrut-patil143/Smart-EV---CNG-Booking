
"use client"

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table'
import { Search, Filter, MoreVertical, ShieldCheck, Mail, UserPlus, Users2 } from 'lucide-react'
import { useState } from 'react'

// Filtered to only show manageable platform users (Drivers and Owners)
const MOCK_PLATFORM_USERS = [
  { id: 'usr-1', name: 'John Doe', email: 'john@example.com', role: 'Driver', status: 'Active', joined: '2024-01-15' },
  { id: 'usr-2', name: 'Sarah Smith', email: 'sarah@station.com', role: 'Station Owner', status: 'Active', joined: '2024-02-10' },
  { id: 'usr-3', name: 'Mike Johnson', email: 'mike@test.com', role: 'Driver', status: 'Pending', joined: '2024-03-01' },
  { id: 'usr-5', name: 'Chris Evans', email: 'chris@driver.com', role: 'Driver', status: 'Suspended', joined: '2024-01-05' },
  { id: 'usr-6', name: 'Elena Rodriguez', email: 'elena@ev.io', role: 'Station Owner', status: 'Active', joined: '2024-03-15' },
];

export default function AdminUsersPage() {
  const [searchTerm, setSearchTerm] = useState('');

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-5 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
             <Users2 className="h-5 w-5 text-emerald-500" />
             <span className="text-xs font-black uppercase tracking-[0.2em] text-emerald-600">Network Directory</span>
          </div>
          <h1 className="text-4xl font-bold font-headline text-slate-900 tracking-tight">External Users</h1>
          <p className="text-slate-500 mt-2 text-lg">Manage platform drivers and station owners.</p>
        </div>
        <Button className="rounded-2xl h-12 px-8 font-bold bg-[#0F172A] hover:bg-[#1E293B] shadow-xl shadow-slate-900/10 text-white">
          <UserPlus className="mr-2 h-5 w-5" /> Provision Account
        </Button>
      </div>

      <Card className="border-none shadow-sm rounded-[2.5rem] bg-white overflow-hidden">
        <div className="p-10 border-b border-slate-50 bg-slate-50/30 flex flex-col md:flex-row justify-between gap-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <Input 
              placeholder="Filter by name, email, or role..." 
              className="pl-12 h-14 rounded-2xl border-none bg-white shadow-sm font-medium"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-3">
            <Button variant="outline" className="rounded-2xl h-14 px-6 font-bold border-slate-200 bg-white">
              <Filter className="mr-2 h-5 w-5" /> Filter
            </Button>
            <Button variant="outline" className="rounded-2xl h-14 px-6 font-bold border-slate-200 bg-white">
              <ShieldCheck className="mr-2 h-5 w-5" /> Compliance
            </Button>
          </div>
        </div>
        
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-none">
                <TableHead className="px-10 py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">User Identity</TableHead>
                <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Platform Role</TableHead>
                <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Registry Date</TableHead>
                <TableHead className="py-6 text-[10px] font-black uppercase tracking-widest text-slate-400">Status</TableHead>
                <TableHead className="px-10 py-6 text-right text-[10px] font-black uppercase tracking-widest text-slate-400">Controls</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {MOCK_PLATFORM_USERS.filter(u => 
                u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                u.email.toLowerCase().includes(searchTerm.toLowerCase())
              ).map((user) => (
                <TableRow key={user.id} className="group hover:bg-slate-50/50 transition-colors border-slate-50">
                  <TableCell className="px-10 py-6">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 rounded-2xl bg-slate-100 flex items-center justify-center font-bold text-slate-500 shadow-inner group-hover:scale-110 transition-transform">
                        {user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{user.name}</p>
                        <p className="text-xs text-slate-500 font-medium flex items-center gap-1">
                          <Mail className="h-3 w-3" /> {user.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="py-6">
                    <Badge variant="outline" className="rounded-xl border-slate-200 text-slate-600 font-bold px-3 py-1">
                      {user.role}
                    </Badge>
                  </TableCell>
                  <TableCell className="py-6">
                    <p className="text-sm font-bold text-slate-600">{new Date(user.joined).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                  </TableCell>
                  <TableCell className="py-6">
                    <Badge className={cn(
                      "rounded-full px-4 py-1 font-bold text-[10px]",
                      user.status === 'Active' ? "bg-emerald-50 text-emerald-600 border-none" :
                      user.status === 'Pending' ? "bg-amber-50 text-amber-600 border-none" :
                      "bg-destructive/10 text-destructive border-none"
                    )}>
                      {user.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-10 py-6 text-right">
                    <Button variant="ghost" size="icon" className="rounded-full text-slate-300 hover:text-slate-900 transition-colors">
                      <MoreVertical className="h-5 w-5" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
