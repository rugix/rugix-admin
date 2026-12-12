import { U64 } from "@sidex/types";
import { ProgressMeter } from "../../shared/components/ProgressMeter";
import { formatBytes } from "../../shared/lib/format";
import { jobProgress, progressLabel } from "./jobEvents";
import type { JobLog } from "./types";

export function JobProgress({ log }: { log?: JobLog }) {
  return (
    <ProgressMeter
      label={progressLabel(log)}
      percent={jobProgress(log)}
      fallback={
        log?.uploadedBytes
          ? `${formatBytes(U64.toNumber(log.uploadedBytes))} uploaded`
          : undefined
      }
    />
  );
}
