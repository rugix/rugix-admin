import type { ReactNode } from "react";
import type { api } from "../../generated";
import { classes } from "../../shared/lib/classes";

/** Inline code. Plain code omits the background for use in headings. */
export function CodeText({
  children,
  plain = false,
  className,
}: {
  children: ReactNode;
  plain?: boolean;
  className?: string;
}) {
  return (
    <code
      className={classes(
        "font-mono text-[0.9em] text-inherit",
        !plain && "rounded-[4px] bg-selected px-1 py-px",
        className,
      )}
    >
      {children}
    </code>
  );
}

/** Lowercase name of a component source kind for use in running text. */
export function sourceKindLabel(kind: api.ComponentSourceKind) {
  return kind.toLowerCase();
}
