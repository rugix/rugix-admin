import type { jobs } from "../../generated";
import { Notice } from "../../shared/components/Notice";
import type { JobLog } from "./types";

/** Failure details and structured notices reported while a job runs. */
export function JobNotices({ job, log }: { job?: jobs.Job; log?: JobLog }) {
  const failure = job?.status.status === "failed" ? job.status : undefined;
  if (!failure && !log?.notices?.length) return null;

  return (
    <div className="space-y-2">
      {failure && (
        <Notice title="Operation failed" tone="danger">
          {failure.message}
          {failure.exitCode !== undefined && (
            <span className="ml-1 font-mono text-xs">
              (exit code {String(failure.exitCode)})
            </span>
          )}
        </Notice>
      )}
      {log?.notices?.map((notice, index) => (
        <Notice
          key={`${notice.title}:${index}`}
          title={notice.title}
          tone={notice.tone}
        >
          {notice.message}
        </Notice>
      ))}
    </div>
  );
}
