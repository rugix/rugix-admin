import type { ReactNode } from "react";

/** Title row of a screen with optional summary information and screen-level actions. */
export function PageHeader({
  title,
  meta,
  actions,
}: {
  title: string;
  meta?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-2">
      <div className="flex min-w-0 items-center gap-3">
        <h1 className="truncate text-xl font-semibold tracking-[-0.015em] text-foreground">
          {title}
        </h1>
        {meta && (
          <div className="flex min-w-0 items-center gap-3 text-sm text-foreground-muted">
            {meta}
          </div>
        )}
      </div>
      {actions && (
        <div className="flex w-full items-center gap-2 sm:ml-auto sm:w-auto">
          {actions}
        </div>
      )}
    </div>
  );
}
