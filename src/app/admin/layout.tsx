"use client"

import { AdminSidebar } from '@/components/layout/AdminSidebar'
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Loader2, ShieldAlert } from 'lucide-react'
import { doc } from 'firebase/firestore'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { user, isUserLoading } = useUser();
  const db = useFirestore();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const adminRoleRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'user_roles_admins', user.uid);
  }, [db, user]);

  const { data: adminRole, isLoading: isAdminRoleLoading } = useDoc(adminRoleRef);

  useEffect(() => {
    if (mounted && !isUserLoading && !user) {
      router.push('/login');
    }
  }, [mounted, user, isUserLoading, router]);

  // Combined check to ensure we wait for both auth and role verification
  if (!mounted || isUserLoading || (user && isAdminRoleLoading)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
      </div>
    );
  }

  // Strict check: If no user is present, do not render children (wait for redirect)
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC]">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
      </div>
    );
  }

  // If user is logged in but does not have the admin role document
  if (user && !adminRole) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <div className="bg-red-50 p-6 rounded-full mb-6">
          <ShieldAlert className="h-12 w-12 text-red-500" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Restricted Access</h1>
        <p className="text-slate-500 max-w-md mb-8">
          You do not have the necessary permissions to access the System Controller. 
          Please contact the network administrator if you believe this is an error.
        </p>
        <div className="flex gap-4">
          <Button asChild variant="outline" className="rounded-xl h-12 px-8 font-bold">
            <Link href="/login">Switch Account</Link>
          </Button>
          <Button asChild className="rounded-xl h-12 px-8 font-bold bg-slate-900 text-white">
            <Link href="/">Return Home</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <AdminSidebar />
      <main className="flex-1 p-8 lg:p-12 overflow-auto">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}
