'use client';
import { useAuth } from '@/hooks/use-auth';
import { Job, User, GenerateReportPdfInput } from '@/lib/types';
import { Button } from '../ui/button';
import { Check, X, Pencil, Power, MessageSquare, Loader2, Play, RefreshCw } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';
import { Textarea } from '../ui/textarea';
import React from 'react';
import { useRouter } from 'next/navigation';
import { doc, updateDoc, arrayUnion, Timestamp, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/client';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';
import { generateReportPdf } from '@/ai/flows/generate-report-pdf';
import { sendClosureEmail } from '@/ai/flows/send-closure-email';

type ActionButtonsProps = {
    job: Job;
    isFullyApproved?: boolean;
    source?: 'card' | 'page';
    manager?: User;
    safetyOfficer?: User;
    creator?: User;
};

export default function ActionButtons({ job, isFullyApproved = false, source = 'page', manager, safetyOfficer, creator }: ActionButtonsProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [remarks, setRemarks] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  if (!user) return null;

  const isManager = user.id === job.assignedManagerId;
  const isSafetyOfficer = user.id === job.assignedSafetyOfficerId;
  const isCreator = user.id === job.createdBy;

  const managerHasApproved = job.workflowHistory.some(
    (h) => h.userId === job.assignedManagerId && h.action === 'APPROVED'
  );

  const handleResubmit = async () => {
    if (!user) {
        toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in.' });
        return;
    }
    setIsSubmitting(true);
    const jobRef = doc(db, 'jobs', job.id);
    
    try {
        const currentJobDoc = await getDoc(jobRef);
        if (!currentJobDoc.exists()) {
            throw new Error("Job not found");
        }
        const currentJobData = currentJobDoc.data() as Job;

        const newHistoryEntry = {
            action: 'RESUBMITTED',
            userId: user.id,
            userName: user.name,
            userRole: user.role || 'user',
            timestamp: Timestamp.now(),
            remarks: remarks || 'Job has been resubmitted for approval.',
        };

        // Filter out previous approval/rejection actions to reset the flow
        const filteredHistory = currentJobData.workflowHistory.filter(h => 
            h.action !== 'APPROVED' && h.action !== 'REJECTED'
        );

        const updates = {
            status: 'OPEN',
            workflowHistory: [...filteredHistory, newHistoryEntry],
            updatedAt: Timestamp.now(),
        };
        
        await updateDoc(jobRef, updates);

        toast({
            title: `Job Resubmitted`,
            description: `The job is now open for approval again.`,
        });
        setRemarks('');
        router.refresh();

    } catch (error) {
        console.error("Error resubmitting job:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to resubmit job.' });
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleJobClosure = async () => {
    if (!user || !creator) {
      toast({ variant: 'destructive', title: 'Error', description: 'User data is not available.' });
      return;
    }
     setIsSubmitting(true);

    try {
      // 1. Generate PDF
      const pdfInput: GenerateReportPdfInput = {
        job: {
          id: job.id,
          jobDescription: job.jobDescription,
          plantName: job.plantName,
          unit: job.unit,
          area: job.area,
          status: 'CLOSED',
          extraNotes: job.extraNotes,
          flraForm: job.flraForm ? { details: job.flraForm.details } : undefined,
        },
        managerName: manager?.name || 'N/A',
        safetyOfficerName: safetyOfficer?.name || 'N/A',
        creatorName: creator?.name || 'N/A',
      };
      
      const { pdfDataUri } = await generateReportPdf(pdfInput);
      
      // In a real app, you'd upload this to Firebase Storage and get a URL.
      // For now, we'll use the data URI as a placeholder.
      const pdfUrl = pdfDataUri;

      // 2. Update Firestore Document
      const jobRef = doc(db, 'jobs', job.id);
      const historyEntry = {
        action: 'CLOSED',
        userId: user.id,
        userName: user.name,
        userRole: user.role || 'user',
        timestamp: Timestamp.now(),
        remarks: remarks || 'Job closed and report generated.',
      };
      await updateDoc(jobRef, {
        status: 'CLOSED',
        pdfUrl: pdfUrl,
        workflowHistory: arrayUnion(historyEntry),
        updatedAt: Timestamp.now(),
      });
      
      // 3. Send Email Notification
      await sendClosureEmail({
        jobId: job.id,
        jobDescription: job.jobDescription,
        recipientEmail: creator.email,
        reportUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf' // Using dummy url since data uri is too long
      });
      
      toast({
        title: `Job Closed`,
        description: `The final report has been generated and a notification has been sent.`,
      });
      
      if (source === 'page') {
        router.push('/dashboard');
      } else {
        router.refresh();
      }

    } catch (error) {
      console.error("Error closing job:", error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to close job.' });
    } finally {
      setIsSubmitting(false);
    }
  }

  const handleAction = async (action: 'APPROVED' | 'REJECTED' | 'STARTED' | 'OBSERVATION_ADDED') => {
    if (!user) {
        toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in.' });
        return;
    }
    
    setIsSubmitting(true);
    const jobRef = doc(db, 'jobs', job.id);
    
    try {
        const historyEntry = {
            action,
            userId: user.id,
            userName: user.name,
            userRole: user.role || 'user',
            timestamp: Timestamp.now(),
            remarks: remarks || '',
        };

        const updates: any = {
            workflowHistory: arrayUnion(historyEntry),
            updatedAt: Timestamp.now(),
        };

        if (action === 'REJECTED') {
            updates.status = 'REJECTED';
        } else if (action === 'STARTED') {
            updates.status = 'IN_PROGRESS';
        }
        
        await updateDoc(jobRef, updates);

        toast({
            title: `Job ${action.toLowerCase().replace('_', ' ')}`,
            description: `Your action has been recorded.`,
        });

        setRemarks('');
        router.refresh(); 

    } catch (error) {
        console.error("Error updating job:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to perform action.' });
    } finally {
        setIsSubmitting(false);
    }
  };

  const renderApprovalButtons = () => {
    if (job.status !== 'OPEN') return null;
    
    const alreadyActed = job.workflowHistory.some(h => h.userId === user.id && (h.action === 'APPROVED' || h.action === 'REJECTED'));
    if (alreadyActed) {
        if (source === 'page') {
            return <p className="text-sm text-muted-foreground">You have already acted on this job.</p>;
        }
        return null;
    }

    const isOfficerAwaitingManager = isSafetyOfficer && !managerHasApproved;

    const buttons = (
        <div className="flex gap-2">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" size="sm" className="border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground" disabled={isOfficerAwaitingManager}>
                  <X className="mr-2 h-4 w-4" /> Reject
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you sure you want to reject?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Please provide remarks for rejecting this job. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <Textarea placeholder="Rejection remarks..." value={remarks} onChange={(e) => setRemarks(e.target.value)} disabled={isSubmitting} />
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleAction('REJECTED')} className="bg-destructive hover:bg-destructive/90" disabled={!remarks || isSubmitting}>
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin"/> : 'Confirm Rejection'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button size="sm" className="bg-green-600 hover:bg-green-700" disabled={isOfficerAwaitingManager}>
                  <Check className="mr-2 h-4 w-4" /> Approve
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Approve this job?</AlertDialogTitle>
                  <AlertDialogDescription>
                    You can add optional remarks for your approval.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <Textarea placeholder="Optional approval remarks..." value={remarks} onChange={(e) => setRemarks(e.target.value)} disabled={isSubmitting}/>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={() => handleAction('APPROVED')} className="bg-green-600 hover:bg-green-700" disabled={isSubmitting}>
                    {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin"/> : 'Confirm Approval'}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
        </div>
    );

    if (isOfficerAwaitingManager && source === 'page') {
        return (
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        {buttons}
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Waiting for manager's approval.</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        );
    }
    
    return buttons;
  };

  const renderCreatorButtons = () => {
    if (job.status === 'OPEN' && isFullyApproved) {
        return (
            <Button size="sm" onClick={() => handleAction('STARTED')} disabled={isSubmitting} className="bg-blue-600 hover:bg-blue-700">
                {isSubmitting ? <Loader2 className="animate-spin" /> : <><Play className="mr-2 h-4 w-4" /> Start Job</>}
            </Button>
        );
    }
    if (job.status === 'REJECTED' && source === 'page') {
      return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button size="sm" variant="outline">
                    <RefreshCw className="mr-2 h-4 w-4" /> Resubmit
                </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Resubmit Job for Approval?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This will reset the approval process and put the job back in the 'OPEN' state. Add any notes for the approvers.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <Textarea placeholder="Optional remarks for resubmission..." value={remarks} onChange={(e) => setRemarks(e.target.value)} disabled={isSubmitting}/>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleResubmit} disabled={isSubmitting}>
                         {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin"/> : 'Confirm Resubmission'}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
      );
    }
    if (job.status === 'IN_PROGRESS') {
      return (
        <div className="flex gap-2">
            {source === 'page' && (
                <Button variant="outline" size="sm" disabled>
                    <MessageSquare className="mr-2 h-4 w-4" /> Add Observation
                </Button>
            )}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button size="sm" variant="destructive">
                <Power className="mr-2 h-4 w-4" /> Close Job
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you sure you want to close this job?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will mark the job as completed and generate the final report. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
               <Textarea placeholder="Optional closing remarks..." value={remarks} onChange={(e) => setRemarks(e.target.value)} disabled={isSubmitting}/>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleJobClosure} variant="destructive" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin"/> : 'Confirm Closure'}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      );
    }
    return null;
  };
  
  if ((isManager || isSafetyOfficer) && job.status === 'OPEN') {
      return renderApprovalButtons();
  }
  
  if (isCreator) {
      return renderCreatorButtons();
  }

  return null;
}
