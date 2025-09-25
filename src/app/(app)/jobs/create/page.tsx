'use client';

import { useState, useEffect } from 'react';
import { CreateJobForm } from "@/components/jobs/CreateJobForm";
import { User } from '@/lib/types';
import { Loader2 } from 'lucide-react';
import { collection, query, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import { useAuth } from '@/hooks/use-auth';

export default function CreateJobPage() {
  const { user } = useAuth();
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      // We must wait for the user to be authenticated before fetching data
      if (!user) {
        // If we run early, we might not have a user yet.
        // The effect will re-run when the user object is available.
        return;
      }

      setLoading(true);
      try {
        const usersCollection = collection(db, 'users');
        const userQuery = query(usersCollection);
        const userSnapshot = await getDocs(userQuery);
        
        const userList = userSnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }) as User)
          .filter(u => u.id !== user.id); // Exclude current user

        setAllUsers(userList);

      } catch (error) {
        console.error("Failed to fetch users:", error);
        // Optionally, show a toast or error message to the user
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [user]); // The effect depends on the user object

  if (loading) {
     return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  return (
    <div className="container mx-auto max-w-3xl">
      <div className="space-y-2 mb-8">
        <h1 className="text-3xl font-bold font-headline">Create New Job</h1>
        <p className="text-muted-foreground">Fill in the details below to create a new risk management job.</p>
      </div>
      <CreateJobForm managers={allUsers} safetyOfficers={allUsers} />
    </div>
  );
}
