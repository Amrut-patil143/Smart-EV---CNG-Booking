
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
import { Search, Filter, MoreVertical, ShieldCheck, Mail, UserPlus, Users2, Loader2, Award, Calendar } from 'lucide-react'
import { useState } from 'react'
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase'
import { collection, query, orderBy } from 'firebase/firestore'
import { cn } from '@/lib/utils'

export default function AdminUsersPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const db = useFirestore();

  const usersQuery = useMemoFirebase(() => {
    if (!db) return null;
    return query(collection(db, 'users'), orderBy('createdAt', 'desc'));
  }, [db]);

  const { data: users, isLoading } = useCollection(usersQuery);

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-5 duration-1000">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <div className="flex items-center gap-3 mb-3">
             <div className="p-2 bg-blue-500/10 rounded-xl text-blue-600">
               <Users2 className="h-5 w-5" />
             </div>
             <span className="text-[10px] font-black uppercase tracking-[0.3em] text-blue-600">IAM Governance</span>
          </div>
          <h1 className="text-5xl font-bold font-headline text-slate-900 tracking-tighter">Identity Registry</h1>
          <p className="text-slate-500 mt-2 text-xl font-medium">Global authority for user roles and network access.</p>
        </div>
        <Button className="rounded-2xl h-14 px-10 font-black uppercase tracking-widest text-[11px] bg-slate-900 hover:bg-slate-800 shadow-2xl shadow-slate-900/20 text-white transition-all hover:scale-105">
          <UserPlus className="mr-3 h-5 w-5" /> Provision IAM Account
        </Button>
      </div>

      <Card className="border-none shadow-sm rounded-[3rem] bg-white overflow-hidden">
        <div className="p-12 border-b border-slate-50 bg-slate-50/50 flex flex-col md:flex-row justify-between gap-8">
          <div className="relative flex-1 max-w-xl">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-slate-400" />
            <Input 
              placeholder="Search identity by name, email, or role hash..." 
              className="pl-16 h-16 rounded-2xl border-none bg-white shadow-xl shadow-slate-900/5 font-bold text-lg placeholder:text-slate-300"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-4">
            <Button variant="outline" className="rounded-2xl h-16 px-8 font-black uppercase tracking-widest text-[10px] border-slate-200 bg-white shadow-sm transition-all hover:shadow-md">
              <Filter className="mr-3 h-5 w-5" /> Advanced Filter
            </Button>
            <Button variant="outline" className="rounded-2xl h-16 px-8 font-black uppercase tracking-widest text-[10px] border-slate-200 bg-white shadow-sm transition-all hover:shadow-md">
              <ShieldCheck className="mr-3 h-5 w-5" /> IAM Compliance
            </Button>
          </div>
        </div>
        
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-32 flex flex-col items-center justify-center gap-6">
              <Loader2 className="h-12 w-12 text-blue-500 animate-spin" />
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300">Synchronizing Identity Grid...</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-none bg-slate-50/30">
                  <TableHead className="px-12 py-8 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">User Identity</TableHead>
                  <TableHead className="py-8 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Protocol Role</TableHead>
                  <TableHead className="py-8 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Registry Log</TableHead>
                  <TableHead className="py-8 text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Integrity</TableHead>
                  <TableHead className="px-12 py-8 text-right text-[11px] font-black uppercase tracking-[0.2em] text-slate-400">Governance</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users?.filter(u => 
                  u.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                  u.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  u.email?.toLowerCase().includes(searchTerm.toLowerCase())
                ).map((user) => (
                  <TableRow key={user.id} className="group hover:bg-slate-50/30 transition-all border-slate-50">
                    <TableCell className="px-12 py-8">
                      <div className="flex items-center gap-6">
                        <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center font-black text-slate-400 text-xl shadow-inner group-hover:scale-110 transition-transform uppercase border-2 border-white ring-1 ring-slate-100">
                          {user.firstName?.charAt(0) || user.email?.charAt(0)}
                        </div>
                        <div className="space-y-1">
                          <p className="font-black text-xl text-slate-900 tracking-tight">{user.firstName} {user.lastName}</p>
                          <p className="text-xs text-slate-400 font-bold flex items-center gap-1.5 lowercase">
                            <Mail className="h-3 w-3 text-blue-500" /> {user.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-8">
                      <Badge variant="outline" className={cn(
                        "rounded-xl border-slate-100 bg-slate-50/50 text-slate-600 font-black px-4 py-1.5 uppercase text-[9px] tracking-widest",
                        user.role === 'admin' ? "bg-purple-50 text-purple-600 border-purple-100" :
                        user.role === 'station_owner' ? "bg-blue-50 text-blue-600 border-blue-100" : ""
                      )}>
                        {user.role === 'admin' ? <Award className="h-3 w-3 mr-2 inline" /> : null}
                        {user.role?.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-8">
                      <div className="flex flex-col gap-1">
                        <p className="text-sm font-black text-slate-600 flex items-center gap-2">
                           <Calendar className="h-3.5 w-3.5 text-slate-300" />
                           {user.createdAt ? new Date(user.createdAt.seconds * 1000).toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'}) : 'N/A'}
                        </p>
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Global Initialized</p>
                      </div>
                    </TableCell>
                    <TableCell className="py-8">
                      <div className="flex items-center gap-2.5">
                        <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-pulse" />
                        <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">Active</span>
                      </div>
                    </TableCell>
                    <TableCell className="px-12 py-8 text-right">
                      <Button variant="ghost" size="icon" className="h-12 w-12 rounded-2xl text-slate-300 hover:text-slate-900 hover:bg-slate-100 transition-all">
                        <MoreVertical className="h-6 w-6" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
