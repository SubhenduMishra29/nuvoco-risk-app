import { Job, User, JobStatus } from "@/lib/types";
import { Badge } from "../ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "../ui/avatar";
import { format } from 'date-fns';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { WorkflowTimeline } from "./WorkflowTimeline";
import ActionButtons from "./ActionButtons";
import { FileText, Paperclip, StickyNote } from "lucide-react";
import Link from "next/link";

type JobDetailsProps = {
  job: Job;
  manager?: User;
  safetyOfficer?: User;
  creator?: User;
};

const statusColors: Record<JobStatus, string> = {
  OPEN: 'bg-blue-500 hover:bg-blue-500 text-primary-foreground',
  IN_PROGRESS: 'bg-yellow-500 hover:bg-yellow-500 text-primary-foreground',
  REJECTED: 'bg-red-500 hover:bg-red-500 text-primary-foreground',
  CLOSED: 'bg-green-500 hover:bg-green-500 text-primary-foreground',
};

const UserDisplay = ({ user, role }: { user?: User, role: string }) => (
  <div className="flex flex-col">
    <span className="text-sm text-muted-foreground">{role}</span>
    <div className="flex items-center gap-2 mt-1">
      <Avatar className="h-8 w-8">
        <AvatarFallback>{user?.name.charAt(0) || '?'}</AvatarFallback>
      </Avatar>
      <span className="font-medium">{user?.name || 'N/A'}</span>
    </div>
  </div>
);

function formatObservationTimestamp(timestamp: string) {
    if (!timestamp) return 'Date not available';
    return format(new Date(timestamp), 'PPP p');
}


export function JobDetails({ job, manager, safetyOfficer, creator }: JobDetailsProps) {

  const managerApproved = job.workflowHistory.some(
    (h) => h.userId === job.assignedManagerId && h.action === 'APPROVED'
  );
  const safetyOfficerApproved = job.workflowHistory.some(
    (h) => h.userId === job.assignedSafetyOfficerId && h.action === 'APPROVED'
  );
  const isFullyApproved = managerApproved && safetyOfficerApproved;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
            <h1 className="text-3xl font-bold font-headline leading-tight break-words">{job.jobDescription}</h1>
            <p className="text-muted-foreground">{job.plantName} | {job.unit} | {job.area}</p>
        </div>
        <div className="flex items-center gap-4 flex-shrink-0">
          <Badge className={cn("text-base", statusColors[job.status])}>
            {job.status.replace('_', ' ')}
          </Badge>
          <ActionButtons job={job} isFullyApproved={isFullyApproved} source="page" manager={manager} safetyOfficer={safetyOfficer} creator={creator} />
        </div>
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle>Personnel</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <UserDisplay user={creator} role="Creator" />
          <UserDisplay user={manager} role="Manager" />
          <UserDisplay user={safetyOfficer} role="Safety Officer" />
        </CardContent>
      </Card>

      <Tabs defaultValue="details" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="workflow">Workflow</TabsTrigger>
          <TabsTrigger value="observations">Observations</TabsTrigger>
        </TabsList>

        <TabsContent value="details">
          <Card>
            <CardContent className="pt-6 space-y-6">
              <div className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2"><FileText className="w-5 h-5" /> FLRA Details</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{job.flraForm?.details || 'No FLRA details provided.'}</p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2"><StickyNote className="w-5 h-5" /> Extra Notes</h3>
                <p className="text-muted-foreground whitespace-pre-wrap">{job.extraNotes || 'No extra notes.'}</p>
              </div>
              <div className="space-y-2">
                <h3 className="font-semibold flex items-center gap-2"><Paperclip className="w-5 h-5" /> Attachments</h3>
                {job.attachments && job.attachments.length > 0 ? (
                  <ul className="list-disc list-inside text-muted-foreground">
                    {job.attachments.map((file, i) => <li key={i}><a href={file.url} className="text-primary hover:underline">{file.name}</a></li>)}
                  </ul>
                ) : (
                  <p className="text-muted-foreground">No attachments.</p>
                )}
              </div>
              {job.pdfUrl && (
                  <div className="space-y-2">
                      <h3 className="font-semibold">Closure Report</h3>
                      <Link href={job.pdfUrl} target="_blank" download="report.pdf" className="text-primary hover:underline">
                          Download PDF Report
                      </Link>                  </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workflow">
          <Card>
            <CardHeader>
              <CardTitle>Workflow History</CardTitle>
              <CardDescription>
                Timeline of all actions taken on this job.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <WorkflowTimeline history={job.workflowHistory} />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="observations">
          <Card>
            <CardHeader>
                <CardTitle>Observations</CardTitle>
                <CardDescription>Comments and notices added during job execution.</CardDescription>
            </CardHeader>
            <CardContent>
                {job.observations && job.observations.length > 0 ? (
                    <div className="space-y-4">
                        {job.observations.map((obs, i) => (
                            <div key={i} className="p-4 bg-secondary rounded-lg">
                                <p className="text-foreground">{obs.text}</p>
                                <p className="text-xs text-muted-foreground mt-2">{formatObservationTimestamp(obs.timestamp as string)}</p>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-muted-foreground">No observations have been added yet.</p>
                )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
