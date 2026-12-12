import type { jobs } from "../../generated";
import { Status } from "../../shared/components/Status";

export function JobStatus({ status }: { status: jobs.JobStatus }) {
  switch (status.status) {
    case "queued":
      return <Status tone="neutral">Queued</Status>;
    case "running":
      return (
        <Status tone="info" live>
          Running
        </Status>
      );
    case "succeeded":
      return <Status tone="success">Succeeded</Status>;
    case "failed":
      return <Status tone="danger">Failed</Status>;
  }
}
