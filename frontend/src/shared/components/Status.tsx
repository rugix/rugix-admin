import type { ReactNode } from "react";
import { classes } from "../lib/classes";

export type StatusTone = "success" | "warning" | "danger" | "info" | "neutral";

const dotClasses: Record<StatusTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-info",
  neutral: "bg-foreground-subtle",
};

const labelClasses: Record<StatusTone, string> = {
  success: "text-foreground",
  warning: "text-foreground",
  danger: "text-danger",
  info: "text-foreground",
  neutral: "text-foreground-muted",
};

/** Colored indicator with a label that communicates the state of a resource. */
export function Status({
  tone,
  children,
  title,
  live,
  className,
}: {
  tone: StatusTone;
  children: ReactNode;
  title?: string;
  /** Marks an ongoing process with a pulsing indicator. */
  live?: boolean;
  className?: string;
}) {
  return (
    <span
      className={classes(
        "inline-flex items-center gap-2 whitespace-nowrap text-sm",
        labelClasses[tone],
        className,
      )}
      title={title}
    >
      <span
        aria-hidden="true"
        className={classes(
          "size-2 shrink-0 rounded-full",
          dotClasses[tone],
          live && "animate-pulse",
        )}
      />
      {children}
    </span>
  );
}
