
"use client"

import { OwnerSidebar } from '@/components/layout/OwnerSidebar'
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Loader2, Store } from 'lucide-react'
import { doc } from 'firebase/firestore'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

export default function OwnerLayout({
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

  const ownerRoleRef = useMemoFirebase(() => {
    if (!db || !user) return null;
    return doc(db, 'user_roles_station_owners', user.uid);
  }, [db, user]);

  const { data: ownerRole, isLoading: isOwnerRoleLoading } = useDoc(ownerRoleRef);

  useEffect(() => {
    if (mounted && !isUserLoading && !user) {
      router.push('/login');
    }
  }, [mounted, user, isUserLoading, router]);

  if (!mounted || isUserLoading || isOwnerRoleLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-10 w-10 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (user && !ownerRole) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
        <div className="bg-amber-50 p-6 rounded-full mb-6">
          <Store className="h-12 w-12 text-amber-500" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Station Owner Access Required</h1>
        <p className="text-slate-500 max-w-md mb-8">
          This portal is reserved for verified station owners. If you want to host a station, 
          please register as an owner.
        </p>
        <Button asChild className="rounded-xl h-12 px-8 font-bold">
          <Link href="/">Back to Home</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <OwnerSidebar />
      <main className="flex-1 p-8 overflow-auto">
        {children}
      </main>
    </div>
  )
}
