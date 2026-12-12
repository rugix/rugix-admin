import type { ReactNode } from "react";
import type { api } from "../../generated";
import { Status } from "../../shared/components/Status";
import { StateStatus } from "./StateStatus";

/** Key facts about the boot configuration and persistent state of the device. */
export function SystemOverview({
  system,
}: {
  system?: api.SystemInfoResponse;
}) {
  const boot = system?.boot;
  return (
    <dl className="grid overflow-hidden rounded-lg border border-divider bg-surface shadow-xs grid-cols-2 xl:grid-cols-4">
      <OverviewItem label="Boot flow">
        {boot?.bootFlow ?? (system ? "Not configured" : "Unknown")}
      </OverviewItem>
      <OverviewItem label="Active boot group">
        {boot?.activeGroup ?? "Unknown"}
      </OverviewItem>
      <OverviewItem label="Default boot group">
        {boot?.defaultGroup ?? "Unknown"}
      </OverviewItem>
      <OverviewItem label="Persistent state">
        {system ? (
          <StateStatus state={system.state} />
        ) : (
          <Status tone="neutral">Unknown</Status>
        )}
      </OverviewItem>
    </dl>
  );
}

function OverviewItem({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="-mb-px -mr-px min-w-0 border-b border-r border-divider px-4 py-3.5">
      <dt className="text-xs text-foreground-muted">{label}</dt>
      <dd className="mt-1 truncate text-base font-medium text-foreground">
        {children}
      </dd>
    </div>
  );
}
