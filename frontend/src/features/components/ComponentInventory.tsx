import { ChevronRight } from "lucide-react";
import type { api } from "../../generated";
import { EmptyState } from "../../shared/components/EmptyState";
import { Surface } from "../../shared/components/Surface";
import { Tag } from "../../shared/components/Tag";
import { columnHeaderClasses } from "../../shared/components/table";
import { classes } from "../../shared/lib/classes";

type CapabilityItem = api.Capability | api.CapabilitySelector | api.Claim;

const capabilityKinds = ["Provides", "Claims", "Requires", "Conflicts"];
const countColumns = "md:grid-cols-[minmax(0,1fr)_repeat(4,4.5rem)]";

export function ComponentInventory({
  components,
}: {
  components: api.LoadedComponent[];
}) {
  return (
    <Surface bodyClassName="p-0">
      {components.length === 0 ? (
        <EmptyState
          title="No components were found"
          description="Rugix Ctrl found no component declarations in the scanned roots."
        />
      ) : (
        <>
          <div
            className={classes(
              "hidden items-center gap-4 px-4 md:grid",
              countColumns,
              columnHeaderClasses,
            )}
          >
            <span className="pl-6">Component</span>
            {capabilityKinds.map((kind) => (
              <span key={kind} className="text-right">
                {kind}
              </span>
            ))}
          </div>
          <div className="divide-y divide-divider">
            {components.map((loaded) => (
              <ComponentRow
                key={`${loaded.source.path}:${loaded.component.id}`}
                loaded={loaded}
              />
            ))}
          </div>
        </>
      )}
    </Surface>
  );
}

function ComponentRow({
  loaded: { component, source },
}: {
  loaded: api.LoadedComponent;
}) {
  const groups = [
    { title: "Provides", items: component.provides },
    { title: "Claims", items: component.claims ?? [] },
    { title: "Requires", items: component.requires },
    { title: "Conflicts", items: component.conflicts },
  ];

  return (
    <details className="group">
      <summary
        className={classes(
          "grid cursor-pointer list-none gap-x-4 gap-y-1 px-4 py-2.5 transition-colors hover:bg-hover group-open:bg-hover md:items-center",
          countColumns,
        )}
      >
        <div className="flex min-w-0 items-start gap-2">
          <ChevronRight
            aria-hidden="true"
            size={14}
            className="mt-[3px] shrink-0 text-foreground-subtle transition-transform group-open:rotate-90"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="break-words text-sm font-medium text-foreground">
                {component.id}
              </span>
              {component.version && (
                <span className="font-mono text-xs text-foreground-muted">
                  {component.version}
                </span>
              )}
              <Tag>{source.kind}</Tag>
            </div>
            <div className="mt-0.5 hidden break-words font-mono text-xs text-foreground-subtle md:block">
              <PathText path={source.path} />
            </div>
          </div>
        </div>
        <CapabilityCounts groups={groups} />
        {groups.map((group) => (
          <span
            key={group.title}
            className={classes(
              "hidden text-right text-sm tabular-nums md:block",
              group.items.length === 0
                ? "text-foreground-subtle"
                : group.title === "Conflicts"
                  ? "font-medium text-danger"
                  : "text-foreground",
            )}
          >
            <span className="sr-only">{group.title}: </span>
            {group.items.length === 0 ? (
              <>
                <span aria-hidden="true">–</span>
                <span className="sr-only">none</span>
              </>
            ) : (
              group.items.length
            )}
          </span>
        ))}
      </summary>
      <div className="grid gap-x-6 gap-y-4 border-t border-divider bg-sunken px-4 py-4 pl-10 sm:grid-cols-2 xl:grid-cols-4">
        <div className="min-w-0 sm:col-span-2 md:hidden">
          <div className="text-xs font-medium text-foreground-muted">
            Source
          </div>
          <div className="mt-2 break-words font-mono text-xs text-foreground">
            <PathText path={source.path} />
          </div>
        </div>
        {groups.map((group) => (
          <CapabilityGroup
            key={group.title}
            title={group.title}
            items={group.items}
          />
        ))}
      </div>
    </details>
  );
}

function CapabilityCounts({
  groups,
}: {
  groups: Array<{ title: string; items: CapabilityItem[] }>;
}) {
  return (
    <div className="flex flex-wrap gap-x-3 pl-6 text-xs tabular-nums text-foreground-muted md:hidden">
      {groups
        .filter((group) => group.items.length > 0)
        .map((group) => (
          <span
            key={group.title}
            className={group.title === "Conflicts" ? "text-danger" : undefined}
          >
            {group.title}{" "}
            <span className="font-medium text-foreground">
              {group.items.length}
            </span>
          </span>
        ))}
    </div>
  );
}

function CapabilityGroup({
  title,
  items,
}: {
  title: string;
  items: CapabilityItem[];
}) {
  return (
    <div className="min-w-0">
      <div className="text-xs font-medium text-foreground-muted">{title}</div>
      {items.length > 0 ? (
        <ul className="mt-2 space-y-1.5">
          {items.map((item, index) => {
            const detail = itemDetail(item);
            return (
              <li
                key={`${item.id}:${index}`}
                className="flex min-w-0 flex-wrap items-baseline gap-x-2 font-mono text-xs"
              >
                <span className="break-all text-foreground">{item.id}</span>
                {detail && (
                  <span className="break-all text-foreground-subtle">
                    {detail}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-2 text-xs text-foreground-subtle">None declared.</p>
      )}
    </div>
  );
}

function itemDetail(item: CapabilityItem) {
  const version = "version" in item ? item.version : undefined;
  const value = "value" in item ? item.value : undefined;
  return [version, value && `= ${value}`].filter(Boolean).join(" ");
}

/** Renders a file path that wraps after path separators. */
function PathText({ path }: { path: string }) {
  return path.split("/").map((part, index) => (
    <span key={index}>
      {index > 0 && (
        <>
          /<wbr />
        </>
      )}
      {part}
    </span>
  ));
}
