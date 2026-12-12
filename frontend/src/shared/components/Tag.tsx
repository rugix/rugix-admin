import type { ReactNode } from "react";
import { classes } from "../lib/classes";

/** Small neutral label for classifications such as kinds, versions, or roles. */
export function Tag({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={classes(
        "inline-flex h-5 items-center whitespace-nowrap rounded-[5px] border border-divider px-1.5 text-xs font-medium text-foreground-muted",
        className,
      )}
    >
      {children}
    </span>
  );
}
