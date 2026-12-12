import {
  ChevronRight,
  CircleOff,
  Ellipsis,
  Eraser,
  Play,
  RotateCcw,
  Square,
  Trash2,
} from "lucide-react";
import { useId, type ReactNode } from "react";
import type { api } from "../../generated";
import { Button, IconButton } from "../../shared/components/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../../shared/components/DropdownMenu";
import { EmptyState, PendingState } from "../../shared/components/EmptyState";
import {
  columnHeaderClasses,
  interactiveRowClasses,
} from "../../shared/components/table";
import { classes } from "../../shared/lib/classes";
import { generationLabel } from "../../shared/lib/format";
import { AppStatus } from "./AppStatus";

export function AppInventory({
  apps: appSummaries,
  loaded,
  loading,
  selected,
  lifecycleEnabled,
  busy,
  onSelect,
  onWorkloadAction,
  onApprovalAction,
  onGarbageCollect,
  expandedContent,
}: {
  apps: api.AppSummary[];
  loaded: boolean;
  loading?: boolean;
  selected?: string;
  lifecycleEnabled: boolean;
  busy: boolean;
  onSelect: (app?: string) => void;
  onWorkloadAction: (app: string, action: "start" | "stop") => void;
  onApprovalAction: (
    app: string,
    action: "deactivate" | "rollback" | "remove",
  ) => void;
  onGarbageCollect: (app: string) => void;
  expandedContent?: ReactNode;
}) {
  const inventoryId = useId();
  const gridColumns = lifecycleEnabled
    ? "md:grid-cols-[minmax(0,1fr)_8rem_6rem_7.5rem]"
    : "md:grid-cols-[minmax(0,1fr)_8rem_6rem]";

  if (appSummaries.length === 0) {
    if (!loaded) {
      return (
        <PendingState
          label={
            loading
              ? "Applications are loading."
              : "Applications are unavailable."
          }
        />
      );
    }
    return (
      <EmptyState
        title="No apps installed"
        description="Install an app bundle to run an application on this device."
      />
    );
  }

  return (
    <div>
      <div
        className={classes(
          "hidden items-center gap-4 px-4 md:grid",
          columnHeaderClasses,
          gridColumns,
        )}
      >
        <div className="pl-6">App</div>
        <div>Workload</div>
        <div>Generation</div>
      </div>
      <div className="divide-y divide-divider">
        {appSummaries.map((app, index) => {
          const expanded = selected === app.name;
          const detailsId = `${inventoryId}-app-${index}`;
          const workloadRunning =
            app.status.state === "running" || app.status.state === "unhealthy";
          const problem = workloadProblem(app.status);
          const label = metadataLabel(app.metadata);
          return (
            <div key={app.name}>
              <div
                className={classes(
                  "grid items-center gap-x-4 px-4",
                  lifecycleEnabled
                    ? "grid-cols-[minmax(0,1fr)_auto]"
                    : "grid-cols-1",
                  gridColumns,
                  interactiveRowClasses,
                  expanded && "bg-hover",
                )}
              >
                <button
                  className="min-w-0 py-3 text-left md:col-span-3 md:grid md:grid-cols-subgrid md:items-center md:gap-4"
                  onClick={() => onSelect(expanded ? undefined : app.name)}
                  aria-label={app.name}
                  aria-describedby={[
                    label && `${detailsId}-label`,
                    `${detailsId}-status`,
                    problem && `${detailsId}-problem`,
                    `${detailsId}-generation`,
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  aria-expanded={expanded}
                  aria-controls={detailsId}
                >
                  <span className="flex min-w-0 items-start gap-2">
                    <ChevronRight
                      aria-hidden="true"
                      size={14}
                      className={classes(
                        "mt-[3px] shrink-0 text-foreground-subtle transition-transform",
                        expanded && "rotate-90",
                      )}
                    />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">
                        {app.name}
                      </span>
                      {label && (
                        <span
                          id={`${detailsId}-label`}
                          className="block truncate text-xs text-foreground-muted"
                        >
                          {label}
                        </span>
                      )}
                      {problem && (
                        <span
                          id={`${detailsId}-problem`}
                          className="mt-0.5 block break-words text-xs text-danger"
                        >
                          {problem}
                        </span>
                      )}
                      <span className="mt-1 flex items-center gap-3 md:hidden">
                        <AppStatus status={app.status} />
                        <span className="text-xs tabular-nums text-foreground-muted">
                          {generationLabel(app.generation)}
                        </span>
                      </span>
                    </span>
                  </span>
                  <span id={`${detailsId}-status`} className="hidden md:block">
                    <AppStatus status={app.status} />
                  </span>
                  <span
                    id={`${detailsId}-generation`}
                    className="hidden text-sm tabular-nums text-foreground-muted md:block"
                  >
                    {generationLabel(app.generation)}
                  </span>
                </button>

                {lifecycleEnabled && (
                  <div className="flex items-center justify-end gap-1">
                    {app.generation !== undefined && (
                      <Button
                        size="sm"
                        variant="ghost"
                        aria-label={`${workloadRunning ? "Stop" : "Start"} ${app.name}`}
                        disabled={busy}
                        onClick={() =>
                          onWorkloadAction(
                            app.name,
                            workloadRunning ? "stop" : "start",
                          )
                        }
                      >
                        {workloadRunning ? (
                          <Square aria-hidden="true" size={12} />
                        ) : (
                          <Play aria-hidden="true" size={12} />
                        )}
                        {workloadRunning ? "Stop" : "Start"}
                      </Button>
                    )}
                    <AppActionMenu
                      app={app}
                      disabled={busy}
                      onAction={(action) => onApprovalAction(app.name, action)}
                      onGarbageCollect={() => onGarbageCollect(app.name)}
                      onRemove={() => onApprovalAction(app.name, "remove")}
                    />
                  </div>
                )}
              </div>
              {expanded && expandedContent && (
                <div
                  id={detailsId}
                  role="region"
                  aria-label={`${app.name} details`}
                  className="border-t border-divider bg-sunken"
                >
                  {expandedContent}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AppActionMenu({
  app,
  disabled,
  onAction,
  onGarbageCollect,
  onRemove,
}: {
  app: api.AppSummary;
  disabled: boolean;
  onAction: (action: "deactivate" | "rollback") => void;
  onGarbageCollect: () => void;
  onRemove: () => void;
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <IconButton
            size="sm"
            label={`More actions for ${app.name}`}
            disabled={disabled}
          >
            <Ellipsis size={16} />
          </IconButton>
        }
      />
      <DropdownMenuContent>
        {app.generation !== undefined && (
          <>
            <DropdownMenuItem
              icon={<CircleOff size={14} />}
              onSelect={() => onAction("deactivate")}
            >
              Deactivate
            </DropdownMenuItem>
            <DropdownMenuItem
              icon={<RotateCcw size={14} />}
              onSelect={() => onAction("rollback")}
            >
              Rollback
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuItem
          icon={<Eraser size={14} />}
          onSelect={onGarbageCollect}
        >
          Garbage collect
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="text-danger data-[highlighted]:bg-danger-surface [&>span]:text-danger"
          icon={<Trash2 size={14} />}
          onSelect={onRemove}
        >
          Remove
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function metadataLabel(metadata: unknown) {
  if (!metadata || typeof metadata !== "object" || !("label" in metadata))
    return undefined;
  return typeof metadata.label === "string" ? metadata.label : undefined;
}

function workloadProblem(status: api.AppSummary["status"]) {
  switch (status.state) {
    case "failed":
      return `Workload failed: ${status.message}`;
    case "unhealthy":
      return `Workload unhealthy: ${status.message}`;
    default:
      return undefined;
  }
}
