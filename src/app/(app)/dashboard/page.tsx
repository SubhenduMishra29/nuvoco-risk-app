'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import JobCard from '@/components/dashboard/JobCard';
import { useAuth } from '@/hooks/use-auth';
import type { Job, JobStatus } from '@/lib/types';
import { FileQuestion, Loader2 } from 'lucide-react';
import { collection, query, onSnapshot } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import { useToast } from '@/hooks/use-toast';

const jobFilters: { label: string; value: JobStatus | 'ALL' }[] = [
  { label: 'All', value: 'ALL' },
  { label: 'Open', value: 'OPEN' },
  { label: 'In Progress', value: 'IN_PROGRESS' },
  { label: 'Rejected', value: 'REJECTED' },
  { label: 'Closed', value: 'CLOSED' },
];

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<JobStatus | 'ALL'>('ALL');
  const [allJobs, setAllJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      if (!authLoading) {
        setLoading(false);
      }
      return;
    }
    setLoading(true);

    const jobsCollection = collection(db, 'jobs');
    const q = query(jobsCollection);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const jobsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate ? doc.data().createdAt.toDate().toISOString() : new Date().toISOString(),
        updatedAt: doc.data().updatedAt?.toDate ? doc.data().updatedAt.toDate().toISOString() : new Date().toISOString(),
      } as Job));
      setAllJobs(jobsData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching jobs:", error);
      toast({
          variant: 'destructive',
          title: 'Permission Error',
          description: 'Could not fetch jobs. Please check Firestore security rules.',
      });
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, authLoading, toast]);

  const relevantJobs = useMemo(() => {
    if (!user) return [];
    if (user.role === 'executive') {
      return allJobs.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    }
    return allJobs.filter(job => 
        job.createdBy === user.id || 
        job.assignedManagerId === user.id || 
        job.assignedSafetyOfficerId === user.id
    ).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [allJobs, user]);

  const filteredJobs = useMemo(() => {
    if (activeTab === 'ALL') {
      return relevantJobs;
    }
    return relevantJobs.filter((job) => job.status === activeTab);
  }, [relevantJobs, activeTab]);

  if (authLoading || loading) {
    return <div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  
  if (!user) {
    return (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
            <h3 className="mt-4 text-lg font-semibold">Authentication Error</h3>
            <p className="mt-2 text-sm text-muted-foreground">
                Could not authenticate user. Please try logging in again.
            </p>
        </div>
    );
  }

  return (
    <div className="container mx-auto">
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as JobStatus | 'ALL')}>
        <TabsList className="mb-4 grid w-full grid-cols-2 sm:w-auto sm:grid-cols-5">
          {jobFilters.map((filter) => (
            <TabsTrigger key={filter.value} value={filter.value}>
              {filter.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent value={activeTab}>
          {filteredJobs.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-12 text-center">
              <FileQuestion className="mx-auto h-12 w-12 text-muted-foreground" />
              <h3 className="mt-4 text-lg font-semibold">No jobs found</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                You have not created or been assigned to any jobs yet.
              </p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
