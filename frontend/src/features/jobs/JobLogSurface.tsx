import type { jobs } from "../../generated";
import { EmptyState } from "../../shared/components/EmptyState";
import { Surface } from "../../shared/components/Surface";
import { JobNotices } from "./JobNotices";
import { JobProgress } from "./JobProgress";
import { JobStatus } from "./JobStatus";
import type { JobLog } from "./types";

export function JobLogSurface({
  jobId,
  job,
  log,
  className,
}: {
  jobId?: string;
  job?: jobs.Job;
  log?: JobLog;
  className?: string;
}) {
  return (
    <Surface
      className={className}
      title="Job log"
      action={job && <JobStatus status={job.status} />}
      bodyClassName="p-0"
    >
      {jobId ? (
        <div className="space-y-4 p-4">
          <div className="min-w-0">
            <div className="truncate text-sm font-medium">
              {job?.title ?? jobId}
            </div>
            <div className="mt-0.5 truncate font-mono text-xs text-foreground-subtle">
              {jobId}
            </div>
          </div>
          <JobNotices job={job} log={log} />
          <JobProgress log={log} />
          <pre className="max-h-[60vh] min-h-32 overflow-auto rounded-md border border-divider bg-sunken px-3 py-2.5 font-mono text-xs leading-5 text-foreground">
            {(log?.lines.length ? log.lines : ["No output."]).join("\n")}
          </pre>
        </div>
      ) : (
        <EmptyState
          className="py-20"
          title="No job selected"
          description="Select a job to view its output."
        />
      )}
    </Surface>
  );
}
