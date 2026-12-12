import { classes } from "../../shared/lib/classes";
import { tabHref } from "./tabRouter";
import type { Tab } from "./types";

export function TabLink({
  active,
  label,
  tab,
  count = 0,
}: {
  active: boolean;
  label: string;
  tab: Tab;
  count?: number;
}) {
  return (
    <a
      className={classes(
        "inline-flex h-7 shrink-0 pointer-coarse:h-9 items-center gap-1.5 rounded-md px-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-selected text-foreground"
          : "text-foreground-muted hover:bg-hover hover:text-foreground",
      )}
      href={tabHref(tab)}
      aria-current={active ? "page" : undefined}
    >
      {label}
      {count > 0 && (
        <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-2xs font-semibold tabular-nums text-primary-content">
          {count}
        </span>
      )}
    </a>
  );
}
