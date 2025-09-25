'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import type { Job, JobStatus, User } from '@/lib/types';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { Skeleton } from '../ui/skeleton';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import { CheckCircle, Clock } from 'lucide-react';
import ActionButtons from '../jobs/ActionButtons';
import { useAuth } from '@/hooks/use-auth';

type JobCardProps = {
  job: Job;
};

const statusColors: Record<JobStatus, string> = {
  OPEN: 'bg-blue-500 hover:bg-blue-500',
  IN_PROGRESS: 'bg-yellow-500 hover:bg-yellow-500',
  REJECTED: 'bg-red-500 hover:bg-red-500',
  CLOSED: 'bg-green-500 hover:bg-green-500',
};

function formatTimestamp(timestamp: Job['updatedAt']) {
    let date: Date;
    if (typeof timestamp === 'string' || timestamp instanceof Date) {
        date = new Date(timestamp);
    } else {
        return 'a while ago';
    }
    return formatDistanceToNow(date, { addSuffix: true });
}

const userCache = new Map<string, User>();

async function getCachedUser(id: string): Promise<User | null> {
    if (userCache.has(id)) {
        return userCache.get(id)!;
    }
    const userDoc = await getDoc(doc(db, 'users', id));
    if (userDoc.exists()) {
        const userData = { id: userDoc.id, ...userDoc.data() } as User;
        userCache.set(id, userData);
        return userData;
    }
    return null;
}

const ApprovalIcon = ({ approved }: { approved: boolean }) => {
    if (approved) {
        return <CheckCircle className="h-4 w-4 text-green-500" />;
    }
    return <Clock className="h-4 w-4 text-yellow-500" />;
}


export default function JobCard({ job }: JobCardProps) {
  const { user } = useAuth();
  const [manager, setManager] = useState<User | null>(null);
  const [safetyOfficer, setSafetyOfficer] = useState<User | null>(null);
  const [creator, setCreator] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const managerApproved = job.workflowHistory.some(
    (h) => h.userId === job.assignedManagerId && h.action === 'APPROVED'
  );
  const safetyOfficerApproved = job.workflowHistory.some(
    (h) => h.userId === job.assignedSafetyOfficerId && h.action === 'APPROVED'
  );
  const isFullyApproved = managerApproved && safetyOfficerApproved;

  useEffect(() => {
    const fetchUsers = async () => {
        setLoading(true);
        const [managerData, officerData, creatorData] = await Promise.all([
            getCachedUser(job.assignedManagerId),
            getCachedUser(job.assignedSafetyOfficerId),
            getCachedUser(job.createdBy)
        ]);
        setManager(managerData);
        setSafetyOfficer(officerData);
        setCreator(creatorData);
        setLoading(false);
    };
    fetchUsers();
  }, [job]);

  const renderCardBody = () => (
    <>
      <CardHeader>
        <div className="flex justify-between items-start gap-2">
          <Link href={`/jobs/${job.id}`} className="block">
            <CardTitle className="text-lg font-headline hover:underline">{job.jobDescription}</CardTitle>
          </Link>
          <Badge className={cn('whitespace-nowrap', statusColors[job.status])}>
            {job.status.replace('_', ' ')}
          </Badge>
        </div>
        <CardDescription>
          {job.plantName} | {job.unit} | {job.area}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-grow">
        <div className="text-sm text-muted-foreground">
            {loading ? <Skeleton className="h-4 w-32" /> : (
              <p>
                Created by: <span className="font-medium text-foreground">{creator?.name}</span>
              </p>
            )}
        </div>
      </CardContent>
      <CardFooter className="flex justify-between items-end">
        <div className="flex items-center -space-x-2">
          {loading ? (
              <>
                  <Skeleton className="h-8 w-8 rounded-full" />
                  <Skeleton className="h-8 w-8 rounded-full" />
              </>
          ) : (
              <TooltipProvider>
                  {manager && (
                      <Tooltip>
                          <TooltipTrigger className="relative">
                              <Avatar className="h-8 w-8 border-2 border-card">
                                  <AvatarFallback>{manager.name.charAt(0)}</AvatarFallback>
                              </Avatar>
                              {job.status === 'OPEN' && (
                                  <div className="absolute -bottom-1 -right-1 bg-background rounded-full">
                                      <ApprovalIcon approved={managerApproved} />
                                  </div>
                              )}
                          </TooltipTrigger>
                          <TooltipContent>
                              <p>Manager: {manager.name}</p>
                              {job.status === 'OPEN' && <p>Status: {managerApproved ? 'Actioned' : 'Pending'}</p>}
                          </TooltipContent>
                      </Tooltip>
                  )}
                  {safetyOfficer && (
                      <Tooltip>
                          <TooltipTrigger className="relative">
                              <Avatar className="h-8 w-8 border-2 border-card">
                                  <AvatarFallback>{safetyOfficer.name.charAt(0)}</AvatarFallback>
                              </Avatar>
                                {job.status === 'OPEN' && (
                                  <div className="absolute -bottom-1 -right-1 bg-background rounded-full">
                                      <ApprovalIcon approved={safetyOfficerApproved} />
                                  </div>
                              )}
                          </TooltipTrigger>
                          <TooltipContent>
                              <p>Safety Officer: {safetyOfficer.name}</p>
                              {job.status === 'OPEN' && <p>Status: {safetyOfficerApproved ? 'Actioned' : 'Pending'}</p>}
                          </TooltipContent>
                      </Tooltip>
                  )}
              </TooltipProvider>
          )}
        </div>
        <div className="flex flex-col items-end gap-2">
            <div className="h-9">
              {user && user.id === job.createdBy && (
                  <ActionButtons job={job} isFullyApproved={isFullyApproved} source="card" />
              )}
            </div>
            <p className="text-xs text-muted-foreground">
                Updated {formatTimestamp(job.updatedAt)}
            </p>
        </div>
      </CardFooter>
    </>
  );

  return (
    <Card className="h-full transition-all hover:shadow-md hover:border-primary/50 flex flex-col min-h-[260px]">
      {renderCardBody()}
    </Card>
  );
}
