import { JobHistory } from "@/lib/types";
import { format } from "date-fns";
import { CheckCircle, XCircle, Edit, PlusCircle, Power, MessageSquare, Play, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

type WorkflowTimelineProps = {
  history: JobHistory[];
};

const actionDetails = {
  CREATED: { icon: PlusCircle, color: "text-blue-500", label: "Job Created" },
  APPROVED: { icon: CheckCircle, color: "text-green-500", label: "Approved" },
  REJECTED: { icon: XCircle, color: "text-red-500", label: "Rejected" },
  STARTED: { icon: Play, color: "text-blue-600", label: "Job Started" },
  RESUBMITTED: { icon: RefreshCw, color: "text-yellow-500", label: "Resubmitted" },
  OBSERVATION_ADDED: { icon: MessageSquare, color: "text-purple-500", label: "Observation Added" },
  CLOSED: { icon: Power, color: "text-gray-500", label: "Job Closed" },
};

function formatTimestamp(timestamp: JobHistory['timestamp']) {
    if (!timestamp) return "Date not available";
    const date = new Date(timestamp as string);
    if (isNaN(date.getTime())) return "Invalid Date";
    return format(date, "MMM d, yyyy 'at' h:mm a");
}

export function WorkflowTimeline({ history }: WorkflowTimelineProps) {
    const sortedHistory = [...history].sort((a, b) => {
        const dateA = a.timestamp ? new Date(a.timestamp as string).getTime() : 0;
        const dateB = b.timestamp ? new Date(b.timestamp as string).getTime() : 0;
        return dateA - dateB;
    });

  return (
    <div className="relative pl-6">
      <div className="absolute left-0 top-0 h-full w-0.5 bg-border -translate-x-1/2 ml-3"></div>
      <div className="space-y-8">
        {sortedHistory.map((item, index) => {
          const details = actionDetails[item.action] || { icon: Edit, color: "text-gray-500", label: item.action };
          const Icon = details.icon;
          
          return (
            <div key={index} className="flex gap-4 items-start">
              <div className="relative z-10">
                <div className={cn("h-6 w-6 rounded-full bg-background flex items-center justify-center", details.color)}>
                  <Icon className="h-4 w-4 text-white bg-inherit rounded-full" />
                </div>
              </div>
              <div className="flex-1 -mt-1">
                <p className="font-semibold">
                  {details.label} by {item.userName} ({item.userRole ? item.userRole.replace('-',' ') : 'User'})
                </p>
                <p className="text-sm text-muted-foreground">
                  {formatTimestamp(item.timestamp)}
                </p>
                {item.remarks && (
                  <p className="mt-2 text-sm p-3 bg-muted/50 rounded-md border italic">
                    "{item.remarks}"
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
