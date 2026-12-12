import type { ReactNode } from "react";
import { classes } from "../lib/classes";

/** Bordered card that groups related content, optionally under a titled header. */
export function Surface({
  title,
  meta,
  action,
  children,
  className,
  bodyClassName,
}: {
  title?: ReactNode;
  meta?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}) {
  const hasHeader = title !== undefined || action !== undefined;
  return (
    <section
      className={classes(
        "overflow-hidden rounded-lg border border-divider bg-surface shadow-xs",
        className,
      )}
    >
      {hasHeader && (
        <header className="flex min-h-11 items-center justify-between gap-3 border-b border-divider px-4 py-2">
          <div className="flex min-w-0 items-baseline gap-2">
            {title !== undefined && (
              <h2 className="truncate text-sm font-semibold text-foreground">
                {title}
              </h2>
            )}
            {meta !== undefined && (
              <span className="truncate text-sm text-foreground-subtle">
                {meta}
              </span>
            )}
          </div>
          {action !== undefined && (
            <div className="flex shrink-0 items-center gap-2">{action}</div>
          )}
        </header>
      )}
      <div className={bodyClassName ?? (hasHeader ? "p-4" : undefined)}>
        {children}
      </div>
    </section>
  );
}
