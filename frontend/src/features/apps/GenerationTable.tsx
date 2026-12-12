import type { api } from "../../generated";
import { Button } from "../../shared/components/Button";
import { EmptyState } from "../../shared/components/EmptyState";
import { Status } from "../../shared/components/Status";
import {
  columnHeaderCellClasses,
  columnHeaderClasses,
} from "../../shared/components/table";
import { classes } from "../../shared/lib/classes";
import {
  compactTime,
  formatMetadata,
  generationLabel,
} from "../../shared/lib/format";

export function GenerationTable({
  generations,
  onActivate,
  actionsDisabled,
}: {
  generations: api.AppGeneration[];
  onActivate?: (generation: api.AppGeneration["number"]) => void;
  actionsDisabled?: boolean;
}) {
  if (generations.length === 0) {
    return <EmptyState title="No generations" />;
  }

  return (
    <>
      <table className="hidden w-full text-sm lg:table">
        <thead>
          <tr className={classes(columnHeaderClasses, "h-7")}>
            <th
              className={classes(columnHeaderCellClasses, "pl-10")}
              scope="col"
            >
              Generation
            </th>
            <th className={columnHeaderCellClasses} scope="col">
              Status
            </th>
            <th className={columnHeaderCellClasses} scope="col">
              Created
            </th>
            <th className={columnHeaderCellClasses} scope="col">
              Last active
            </th>
            <th className={columnHeaderCellClasses} scope="col">
              Metadata
            </th>
            {onActivate && (
              <th className={columnHeaderCellClasses} scope="col">
                <span className="sr-only">Actions</span>
              </th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-divider">
          {generations.map((generation) => (
            <tr key={generation.number} className="h-10 align-middle">
              <td className="px-4 pl-10 font-medium tabular-nums">
                {generationLabel(generation.number)}
              </td>
              <td className="px-4">
                <GenerationStatus generation={generation} />
              </td>
              <td className="px-4 text-foreground-muted">
                {generation.createdAt
                  ? compactTime(generation.createdAt)
                  : "Unknown"}
              </td>
              <td className="px-4 text-foreground-muted">
                {generation.lastActivated
                  ? compactTime(generation.lastActivated)
                  : "Never"}
              </td>
              <td className="px-4 py-2 text-foreground-muted">
                <GenerationMetadata metadata={generation.metadata} />
              </td>
              {onActivate && (
                <td className="px-4 text-right">
                  {!generation.active && generation.complete && (
                    <Button
                      size="sm"
                      disabled={actionsDisabled}
                      onClick={() => onActivate(generation.number)}
                    >
                      Activate
                    </Button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      <ul className="divide-y divide-divider lg:hidden">
        {generations.map((generation) => (
          <li className="space-y-2 px-4 py-3 pl-10" key={generation.number}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium tabular-nums">
                  {generationLabel(generation.number)}
                </span>
                <GenerationStatus generation={generation} />
              </div>
              {onActivate && !generation.active && generation.complete && (
                <Button
                  size="sm"
                  disabled={actionsDisabled}
                  onClick={() => onActivate(generation.number)}
                >
                  Activate
                </Button>
              )}
            </div>
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1 text-xs">
              <dt className="text-foreground-subtle">Created</dt>
              <dd className="text-foreground-muted">
                {generation.createdAt
                  ? compactTime(generation.createdAt)
                  : "Unknown"}
              </dd>
              <dt className="text-foreground-subtle">Last active</dt>
              <dd className="text-foreground-muted">
                {generation.lastActivated
                  ? compactTime(generation.lastActivated)
                  : "Never"}
              </dd>
              <dt className="text-foreground-subtle">Metadata</dt>
              <dd className="min-w-0 text-foreground-muted">
                <GenerationMetadata metadata={generation.metadata} />
              </dd>
            </dl>
          </li>
        ))}
      </ul>
    </>
  );
}

function GenerationStatus({ generation }: { generation: api.AppGeneration }) {
  if (generation.active) return <Status tone="success">Active</Status>;
  if (generation.complete) return <Status tone="neutral">Ready</Status>;
  return <Status tone="warning">Incomplete</Status>;
}

function GenerationMetadata({ metadata }: { metadata: unknown }) {
  if (metadata === undefined || metadata === null) return <>None</>;
  return (
    <details className="group">
      <summary className="inline cursor-pointer rounded-sm font-medium text-foreground-muted underline decoration-foreground-subtle/50 underline-offset-2 hover:text-foreground hover:decoration-foreground">
        <span className="group-open:hidden">Show</span>
        <span className="hidden group-open:inline">Hide</span>
      </summary>
      <pre className="mt-2 max-w-80 overflow-auto rounded-md border border-divider bg-surface p-2 font-mono text-xs text-foreground">
        {formatMetadata(metadata)}
      </pre>
    </details>
  );
}
