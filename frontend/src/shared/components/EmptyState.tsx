import type { ReactNode } from "react";
import { classes } from "../lib/classes";

/** Placeholder for a list or panel without content, explaining why and what to do next. */
export function EmptyState({
  title,
  description,
  action,
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={classes(
        "flex flex-col items-center justify-center px-6 py-12 text-center",
        className,
      )}
    >
      <p className="text-sm font-medium text-foreground">{title}</p>
      {description && (
        <p className="mt-1 max-w-sm text-sm text-foreground-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Muted single-line state shown while content loads or is unavailable. */
export function PendingState({ label }: { label: string }) {
  return (
    <div className="px-4 py-10 text-center text-sm text-foreground-muted">
      {label}
    </div>
  );
}
