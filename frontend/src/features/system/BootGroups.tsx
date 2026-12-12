import type { api } from "../../generated";
import { Button } from "../../shared/components/Button";
import { EmptyState } from "../../shared/components/EmptyState";
import { Surface } from "../../shared/components/Surface";
import { Tag } from "../../shared/components/Tag";

export function BootGroups({
  boot,
  canReboot,
  busy,
  onReboot,
}: {
  boot?: api.SystemBootInfo;
  canReboot: boolean;
  busy: boolean;
  onReboot: (action: api.SystemAction, bootGroup: string) => void;
}) {
  if (!boot) return null;
  const groups = Object.keys(boot.groups);
  const inactiveGroups = groups.filter((group) => group !== boot.activeGroup);

  return (
    <Surface title="Boot groups" bodyClassName="p-0">
      {groups.length > 0 ? (
        <ul className="divide-y divide-divider">
          {groups.map((group) => {
            const rebootAction =
              group === boot.activeGroup
                ? "reboot"
                : inactiveGroups.length === 1
                  ? "reboot-spare"
                  : undefined;

            return (
              <li
                key={group}
                className="flex h-12 items-center justify-between gap-3 px-4"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="truncate text-sm font-medium">{group}</span>
                  {group === boot.activeGroup && <Tag>Active</Tag>}
                  {group === boot.defaultGroup && <Tag>Default</Tag>}
                </div>
                {canReboot && rebootAction && (
                  <Button
                    size="sm"
                    aria-label={`Reboot into boot group ${group}`}
                    disabled={busy}
                    onClick={() => onReboot(rebootAction, group)}
                  >
                    Reboot
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState title="No boot groups are configured" />
      )}
    </Surface>
  );
}
