import type { jobs } from "../../generated";
import { EmptyState, PendingState } from "../../shared/components/EmptyState";
import { PageHeader } from "../../shared/components/PageHeader";
import { Surface } from "../../shared/components/Surface";
import { interactiveRowClasses } from "../../shared/components/table";
import { classes } from "../../shared/lib/classes";
import { compactTime, relativeTime } from "../../shared/lib/format";
import { JobLogSurface } from "./JobLogSurface";
import { JobStatus } from "./JobStatus";
import type { JobLog } from "./types";

export function JobsPage({
  jobs,
  selected,
  selectedJob,
  log,
  onSelect,
  loading,
}: {
  jobs?: jobs.Job[];
  selected?: string;
  selectedJob?: jobs.Job;
  log?: JobLog;
  onSelect: (id: string) => void;
  loading?: boolean;
}) {
  const orderedJobs = [...(jobs ?? [])].sort(
    (left, right) => Date.parse(right.createdAt) - Date.parse(left.createdAt),
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Jobs" />
      {orderedJobs.length > 0 ? (
        <div className="grid items-start gap-4 lg:grid-cols-[minmax(280px,380px)_minmax(0,1fr)]">
          <Surface
            title="Recent jobs"
            meta={orderedJobs.length}
            bodyClassName="p-0"
          >
            <ul className="divide-y divide-divider">
              {orderedJobs.map((job) => (
                <li key={job.id}>
                  <button
                    onClick={() => onSelect(job.id)}
                    className={classes(
                      "flex w-full items-center justify-between gap-4 px-4 py-2.5 text-left",
                      interactiveRowClasses,
                    )}
                    aria-pressed={selected === job.id}
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">
                        {job.title}
                      </span>
                      <span
                        className="block text-xs text-foreground-muted"
                        title={compactTime(job.createdAt)}
                      >
                        {relativeTime(job.createdAt)}
                      </span>
                    </span>
                    <JobStatus status={job.status} />
                  </button>
                </li>
              ))}
            </ul>
          </Surface>

          <JobLogSurface
            className={selected ? undefined : "hidden lg:block"}
            jobId={selected}
            job={selectedJob}
            log={log}
          />
        </div>
      ) : (
        <Surface title="Recent jobs" bodyClassName="p-0">
          {jobs ? (
            <EmptyState
              title="No jobs yet"
              description="Jobs from updates, app installs, and system actions appear here."
            />
          ) : (
            <PendingState
              label={
                loading
                  ? "Job history is loading."
                  : "Job history is unavailable."
              }
            />
          )}
        </Surface>
      )}
    </div>
  );
}
