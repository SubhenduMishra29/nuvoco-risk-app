'use client'

import { useState, useEffect } from 'react';
import { JobDetails } from '@/components/jobs/JobDetails';
import { Job, User } from '@/lib/types';
import { notFound, useParams } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';

async function getUser(id: string): Promise<User | undefined> {
    if (!id) return undefined;
    const userDoc = await getDoc(doc(db, 'users', id));
    return userDoc.exists() ? { id: userDoc.id, ...userDoc.data() } as User : undefined;
}


export default function JobDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [job, setJob] = useState<Job | null>(null);
  const [manager, setManager] = useState<User | undefined>(undefined);
  const [safetyOfficer, setSafetyOfficer] = useState<User | undefined>(undefined);
  const [creator, setCreator] = useState<User | undefined>(undefined);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const jobRef = doc(db, 'jobs', id);
    
    const unsubscribe = onSnapshot(jobRef, async (jobSnap) => {
        if (jobSnap.exists()) {
            const jobData = { 
                id: jobSnap.id, 
                ...jobSnap.data(),
                createdAt: jobSnap.data().createdAt?.toDate ? jobSnap.data().createdAt.toDate().toISOString() : new Date().toISOString(),
                updatedAt: jobSnap.data().updatedAt?.toDate ? jobSnap.data().updatedAt.toDate().toISOString() : new Date().toISOString(),
             } as Job;
            
            // Convert timestamps in workflow history
            if (jobData.workflowHistory) {
                jobData.workflowHistory = jobData.workflowHistory.map(h => ({
                    ...h,
                    timestamp: h.timestamp.toDate ? h.timestamp.toDate().toISOString() : new Date().toISOString(),
                }));
            }
             if (jobData.observations) {
                jobData.observations = jobData.observations.map(o => ({
                    ...o,
                    timestamp: o.timestamp.toDate ? o.timestamp.toDate().toISOString() : new Date().toISOString(),
                }));
            }

            setJob(jobData);
            
            const [managerData, officerData, creatorData] = await Promise.all([
                getUser(jobData.assignedManagerId),
                getUser(jobData.assignedSafetyOfficerId),
                getUser(jobData.createdBy)
            ]);

            setManager(managerData);
            setSafetyOfficer(officerData);
            setCreator(creatorData);
        } else {
            notFound();
        }
        setLoading(false);
    });

    return () => unsubscribe();
  }, [id]);

  if (loading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (!job) {
    return notFound();
  }

  return (
    <div className="container mx-auto">
      <JobDetails 
        job={job}
        manager={manager}
        safetyOfficer={safetyOfficer}
        creator={creator}
      />
    </div>
  );
}
