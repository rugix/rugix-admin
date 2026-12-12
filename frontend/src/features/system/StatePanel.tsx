import type { ReactNode } from "react";
import type { api } from "../../generated";
import { Button } from "../../shared/components/Button";
import { PendingState } from "../../shared/components/EmptyState";
import { Notice } from "../../shared/components/Notice";
import { Surface } from "../../shared/components/Surface";
import { StateStatus } from "./StateStatus";

export function StatePanel({
  state,
  loading,
  canFactoryReset,
  busy,
  onFactoryReset,
}: {
  state?: api.SystemStateInfo;
  loading?: boolean;
  canFactoryReset: boolean;
  busy: boolean;
  onFactoryReset: () => void;
}) {
  return (
    <Surface
      title="State management"
      bodyClassName="p-0"
      action={
        canFactoryReset ? (
          <Button
            size="sm"
            className="text-danger"
            disabled={busy}
            onClick={onFactoryReset}
          >
            Factory reset
          </Button>
        ) : undefined
      }
    >
      {state ? (
        <>
          <dl className="divide-y divide-divider">
            <Property label="Status">
              <StateStatus state={state} />
            </Property>
            <Property label="Data partition">
              <span className="font-mono text-xs">
                {state.status === "Active"
                  ? (state.dataPartition ?? "None")
                  : "Not available"}
              </span>
            </Property>
          </dl>
          {state.status === "Error" && (
            <div className="space-y-2 border-t border-divider p-3">
              <Notice tone="danger">
                {state.message ??
                  "Persistent state is unavailable because state management encountered an error."}
              </Notice>
              {state.ephemeral === true && (
                <Notice tone="warning">
                  Rugix is using temporary in-memory state. Changes may not
                  survive a reboot.
                </Notice>
              )}
            </div>
          )}
          {state.status === "Disabled" && (
            <p className="border-t border-divider px-4 py-3 text-sm text-foreground-muted">
              Persistent state management is disabled.
            </p>
          )}
        </>
      ) : (
        <PendingState
          label={
            loading
              ? "System information is loading."
              : "System information is unavailable."
          }
        />
      )}
    </Surface>
  );
}

function Property({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex h-11 items-center justify-between gap-4 px-4">
      <dt className="text-sm text-foreground-muted">{label}</dt>
      <dd className="min-w-0 truncate text-right">{children}</dd>
    </div>
  );
}
