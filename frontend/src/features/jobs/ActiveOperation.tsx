import { X } from "lucide-react";
import type { jobs } from "../../generated";
import { Button, IconButton } from "../../shared/components/Button";
import { JobNotices } from "./JobNotices";
import { JobProgress } from "./JobProgress";
import { JobStatus } from "./JobStatus";
import type { JobLog } from "./types";

/** Floating summary of the most recent job with its progress and latest output. */
export function ActiveOperation({
  jobId,
  job,
  log,
  onOpen,
  onDismiss,
}: {
  jobId: string;
  job?: jobs.Job;
  log?: JobLog;
  onOpen: () => void;
  onDismiss: () => void;
}) {
  const latestLine = log?.lines.at(-1);

  return (
    <section
      className="max-h-[40vh] space-y-3 overflow-y-auto rounded-lg border border-divider bg-raised py-2.5 pl-4 pr-2.5 shadow-popover"
      aria-label="Latest operation"
    >
      <div className="flex items-center gap-3">
        <span className="min-w-0 flex-1 truncate text-sm font-medium">
          {job?.title ?? jobId}
        </span>
        <span role="status">{job && <JobStatus status={job.status} />}</span>
        <IconButton size="sm" label="Dismiss" onClick={onDismiss}>
          <X size={14} />
        </IconButton>
      </div>
      <div className="flex items-center gap-3">
        <span className="min-w-0 flex-1 truncate font-mono text-xs text-foreground-muted">
          {latestLine ?? "Waiting for output…"}
        </span>
        <Button size="sm" onClick={onOpen}>
          View log
        </Button>
      </div>
      <div className="pr-1.5 empty:hidden">
        <JobProgress log={log} />
      </div>
      <div className="pr-1.5 empty:hidden">
        <JobNotices job={job} log={log} />
      </div>
    </section>
  );
}
