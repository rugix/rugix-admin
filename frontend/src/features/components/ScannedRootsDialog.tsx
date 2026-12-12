import type { api } from "../../generated";
import { EmptyState } from "../../shared/components/EmptyState";
import { ModalDialog } from "../../shared/components/ModalDialog";
import { Tag } from "../../shared/components/Tag";

export function ScannedRootsDialog({
  roots,
  onClose,
}: {
  roots: api.ComponentRoot[];
  onClose: () => void;
}) {
  return (
    <ModalDialog
      title="Scanned roots"
      description="Directories in which Rugix Ctrl looks for component declarations."
      className="max-w-2xl"
      onClose={onClose}
    >
      <div className="overflow-hidden rounded-lg border border-divider">
        {roots.length === 0 ? (
          <EmptyState title="No component roots were scanned" />
        ) : (
          <ul className="divide-y divide-divider">
            {roots.map((root) => (
              <li
                key={`${root.kind}:${root.path}`}
                className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2.5"
              >
                <span className="min-w-0 flex-1 break-all font-mono text-xs text-foreground">
                  {root.path}
                </span>
                <span className="flex items-center gap-1.5">
                  {root.app && <Tag>{root.app}</Tag>}
                  {root.generation !== undefined && (
                    <Tag className="tabular-nums">
                      #{String(root.generation)}
                    </Tag>
                  )}
                  <Tag>{root.kind}</Tag>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </ModalDialog>
  );
}
