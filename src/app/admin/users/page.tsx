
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
import { 
  Search, 
  Filter, 
  MoreHorizontal, 
  Loader2, 
  Plus,
  Eye,
  Edit2,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Mail,
  Phone
} from 'lucide-react'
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
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Users</h1>
          <p className="text-slate-500 text-sm">Manage all registered users</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700 rounded-lg h-10 px-6 font-bold shadow-lg shadow-blue-500/20">
          <Plus className="mr-2 h-4 w-4" /> Add User
        </Button>
      </div>

      <Card className="border-none shadow-sm rounded-xl overflow-hidden bg-white">
        <div className="p-4 border-b flex flex-col md:flex-row gap-4 items-center justify-between">
           <div className="relative flex-1 max-w-md">
             <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
             <Input 
               placeholder="Search by name, email or phone..." 
               className="pl-9 h-10 rounded-lg border-slate-200 bg-slate-50/50"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
           </div>
           <div className="flex items-center gap-2">
             <Button variant="outline" size="sm" className="h-10 rounded-lg text-slate-500 px-4">
               All Roles <Filter className="ml-2 h-3.5 w-3.5" />
             </Button>
             <Button variant="outline" size="sm" className="h-10 rounded-lg text-slate-500 px-4">
               All Status <Filter className="ml-2 h-3.5 w-3.5" />
             </Button>
             <Button variant="outline" size="icon" className="h-10 w-10 rounded-lg text-slate-500">
               <Filter className="h-4 w-4" />
             </Button>
           </div>
        </div>
        
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-20 flex flex-col items-center justify-center gap-4">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
              <p className="text-xs font-bold text-slate-400">Synchronizing identity grid...</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                  <TableHead className="px-6 py-4 text-[10px] font-black uppercase text-slate-400">User</TableHead>
                  <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Email</TableHead>
                  <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Phone</TableHead>
                  <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Role</TableHead>
                  <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Bookings</TableHead>
                  <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Status</TableHead>
                  <TableHead className="py-4 text-[10px] font-black uppercase text-slate-400">Joined On</TableHead>
                  <TableHead className="px-6 py-4 text-right text-[10px] font-black uppercase text-slate-400">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users?.filter(u => 
                  u.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                  u.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  u.email?.toLowerCase().includes(searchTerm.toLowerCase())
                ).map((user) => (
                  <TableRow key={user.id} className="hover:bg-slate-50 transition-colors border-slate-50">
                    <TableCell className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-8 w-8 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center font-bold text-blue-600 text-[10px] uppercase">
                          {user.firstName?.charAt(0) || user.email?.charAt(0)}
                        </div>
                        <span className="font-bold text-slate-900 text-xs truncate max-w-[120px]">{user.firstName} {user.lastName}</span>
                      </div>
                    </TableCell>
                    <TableCell className="py-4">
                      <span className="text-[11px] text-slate-500">{user.email}</span>
                    </TableCell>
                    <TableCell className="py-4">
                      <span className="text-[11px] text-slate-500">{user.phoneNumber || '—'}</span>
                    </TableCell>
                    <TableCell className="py-4">
                      <Badge variant="outline" className={cn(
                        "rounded-md border-slate-100 text-[9px] font-bold uppercase px-2 py-0.5",
                        user.role === 'admin' ? "bg-purple-50 text-purple-600" :
                        user.role === 'station_owner' ? "bg-blue-50 text-blue-600" : "bg-slate-50 text-slate-500"
                      )}>
                        {user.role?.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-4">
                      <span className="text-xs font-bold text-slate-900">12</span>
                    </TableCell>
                    <TableCell className="py-4">
                      <Badge className="bg-emerald-100 text-emerald-600 border-none text-[9px] font-black uppercase px-2 py-0.5 rounded-md">Active</Badge>
                    </TableCell>
                    <TableCell className="py-4">
                       <span className="text-[10px] text-slate-400 font-bold">12 May 2024</span>
                    </TableCell>
                    <TableCell className="px-6 py-4 text-right">
                       <div className="flex justify-end gap-1.5">
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-all"><Eye className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-all"><Edit2 className="h-4 w-4" /></Button>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all"><Trash2 className="h-4 w-4" /></Button>
                       </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
        <div className="p-4 border-t flex items-center justify-between bg-slate-50/50">
           <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Showing 1 to {users?.length || 0} of {users?.length || 0} users</p>
           <div className="flex items-center gap-1.5">
             <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg text-slate-400"><ChevronLeft className="h-4 w-4" /></Button>
             <Button size="icon" className="h-8 w-8 rounded-lg bg-blue-600 text-white shadow-md text-xs font-bold">1</Button>
             <Button variant="outline" size="icon" className="h-8 w-8 rounded-lg text-slate-400"><ChevronRight className="h-4 w-4" /></Button>
           </div>
        </div>
      </Card>
    </div>
  )
}
