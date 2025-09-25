import { useState, useEffect } from 'react';
import type { User } from '@/lib/types';
import { db, auth } from '@/lib/firebase/client';
import { doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged, type User as FirebaseUser } from 'firebase/auth';
import { useRouter, usePathname } from 'next/navigation';

export function useAuth(): { user: User | null; loading: boolean } {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
      setLoading(true);
      if (firebaseUser) {
        // User is signed in, fetch their profile from Firestore
        const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
        if (userDoc.exists()) {
          setUser({ id: userDoc.id, ...userDoc.data() } as User);
        } else {
          // This case might happen if the Firestore doc wasn't created
          console.error("User profile not found in Firestore for UID:", firebaseUser.uid);
          setUser(null);
        }
      } else {
        // User is signed out
        setUser(null);
        // Redirect to login page if they are not on an auth page
        if (!['/login', '/signup', '/forgot-password'].includes(pathname)) {
          router.push('/login');
        }
      }
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [router, pathname]);

  return { user, loading };
}
