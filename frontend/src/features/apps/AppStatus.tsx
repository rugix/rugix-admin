import type { apps } from "../../generated";
import { Status, type StatusTone } from "../../shared/components/Status";
import { capitalize } from "../../shared/lib/format";

export function AppStatus({ status }: { status: apps.AppStatus }) {
  const message = "message" in status ? status.message : undefined;
  return (
    <Status tone={appStatusTone(status)} title={message}>
      {capitalize(status.state)}
    </Status>
  );
}

function appStatusTone(status: apps.AppStatus): StatusTone {
  switch (status.state) {
    case "running":
      return "success";
    case "unhealthy":
    case "failed":
      return "danger";
    case "stopped":
    case "unknown":
      return "neutral";
  }
}
