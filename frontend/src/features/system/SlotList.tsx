import { U64, entries } from "@sidex/types";
import { ChevronRight } from "lucide-react";
import { useId, useState } from "react";
import type { api } from "../../generated";
import { EmptyState, PendingState } from "../../shared/components/EmptyState";
import { Status } from "../../shared/components/Status";
import {
  columnHeaderClasses,
  interactiveRowClasses,
} from "../../shared/components/table";
import { classes } from "../../shared/lib/classes";
import { compactTime, formatBytes } from "../../shared/lib/format";

const slotColumns = "md:grid-cols-[minmax(0,1fr)_7rem_6rem_11rem]";

export function SlotList({
  slots,
  loaded,
  loading,
}: {
  slots: Array<[string, api.SystemSlotInfo]>;
  loaded: boolean;
  loading?: boolean;
}) {
  const inventoryId = useId();
  const [expandedSlot, setExpandedSlot] = useState<string>();

  if (!loaded) {
    return (
      <PendingState
        label={
          loading
            ? "System slots are loading."
            : "System information is unavailable."
        }
      />
    );
  }
  if (slots.length === 0) {
    return (
      <EmptyState
        title="No system slots are configured"
        description="Slots are defined in the Rugix Ctrl system configuration of this device."
      />
    );
  }

  return (
    <div>
      <div
        className={classes(
          "hidden items-center gap-4 px-4 md:grid",
          columnHeaderClasses,
          slotColumns,
        )}
      >
        <span className="pl-6">Slot</span>
        <span>Status</span>
        <span className="text-right">Size</span>
        <span>Updated</span>
      </div>
      <div className="divide-y divide-divider">
        {slots.map(([name, slot], index) => {
          const expanded = expandedSlot === name;
          const detailsId = `${inventoryId}-slot-${index}`;
          const size =
            slot.size === undefined
              ? "Unknown"
              : formatBytes(U64.toNumber(slot.size));
          const updated = slot.updatedAt
            ? compactTime(slot.updatedAt)
            : "Unknown";
          return (
            <div key={name}>
              <button
                className={classes(
                  "grid w-full grid-cols-1 items-center gap-4 px-4 py-2.5 text-left md:h-11 md:py-0",
                  slotColumns,
                  interactiveRowClasses,
                )}
                onClick={() => setExpandedSlot(expanded ? undefined : name)}
                aria-label={name}
                aria-describedby={`${detailsId}-status ${detailsId}-size ${detailsId}-updated`}
                aria-expanded={expanded}
                aria-controls={detailsId}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <ChevronRight
                    aria-hidden="true"
                    size={14}
                    className={classes(
                      "shrink-0 text-foreground-subtle transition-transform",
                      expanded && "rotate-90",
                    )}
                  />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">
                      {name}
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-foreground-muted md:hidden">
                      <SlotStatus active={slot.active} />
                      <span className="tabular-nums">{size}</span>
                      <span>{updated}</span>
                    </span>
                  </span>
                </span>
                <span id={`${detailsId}-status`} className="hidden md:block">
                  <SlotStatus active={slot.active} />
                </span>
                <span
                  id={`${detailsId}-size`}
                  className="hidden text-right text-sm tabular-nums text-foreground-muted md:block"
                >
                  {size}
                </span>
                <span
                  id={`${detailsId}-updated`}
                  className="hidden truncate text-sm text-foreground-muted md:block"
                >
                  {updated}
                </span>
              </button>
              {expanded && (
                <div
                  id={detailsId}
                  role="region"
                  aria-label={`${name} details`}
                  className="border-t border-divider bg-sunken px-4 py-3 pl-10"
                >
                  <SlotDetails slot={slot} />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SlotDetails({ slot }: { slot: api.SystemSlotInfo }) {
  const hashes = entries(slot.hashes ?? {});

  return (
    <section>
      <h3 className="text-xs font-medium text-foreground-muted">Hashes</h3>
      {hashes.length > 0 ? (
        <dl className="mt-2 space-y-1.5">
          {hashes.map(([algorithm, hash]) => (
            <div
              key={algorithm}
              className="grid min-w-0 grid-cols-[4.5rem_minmax(0,1fr)] gap-3"
            >
              <dt className="font-mono text-xs text-foreground-subtle">
                {algorithm}
              </dt>
              <dd className="break-all font-mono text-xs text-foreground">
                {hash}
              </dd>
            </div>
          ))}
        </dl>
      ) : (
        <p className="mt-2 text-sm text-foreground-muted">
          No hashes reported for this slot.
        </p>
      )}
    </section>
  );
}

function SlotStatus({ active }: { active?: boolean }) {
  if (active === true) return <Status tone="success">Active</Status>;
  if (active === false) return <Status tone="neutral">Inactive</Status>;
  return <Status tone="neutral">Unknown</Status>;
}
