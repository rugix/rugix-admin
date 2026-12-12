import { CircleAlert, CircleCheck, Info, TriangleAlert, X } from "lucide-react";
import type { ReactNode } from "react";
import { classes } from "../lib/classes";
import { IconButton } from "./Button";

export type NoticeTone = "info" | "warning" | "danger" | "success";

const toneStyles = {
  info: {
    icon: Info,
    container: "border-info/25 bg-info-surface",
    accent: "text-info",
  },
  warning: {
    icon: TriangleAlert,
    container: "border-warning/30 bg-warning-surface",
    accent: "text-warning",
  },
  danger: {
    icon: CircleAlert,
    container: "border-danger/25 bg-danger-surface",
    accent: "text-danger",
  },
  success: {
    icon: CircleCheck,
    container: "border-success/25 bg-success-surface",
    accent: "text-success",
  },
};

/** Inline message that explains a condition the user should be aware of. */
export function Notice({
  title,
  tone,
  children,
  action,
  onDismiss,
  className,
}: {
  title?: ReactNode;
  tone: NoticeTone;
  children?: ReactNode;
  action?: ReactNode;
  onDismiss?: () => void;
  className?: string;
}) {
  const style = toneStyles[tone];
  const Icon = style.icon;
  return (
    <div
      className={classes(
        "flex items-start gap-2.5 rounded-lg border px-3 py-2.5 text-sm",
        style.container,
        className,
      )}
      role={tone === "danger" ? "alert" : "status"}
    >
      <Icon
        aria-hidden="true"
        size={16}
        className={classes("mt-0.5 shrink-0", style.accent)}
      />
      <div className="min-w-0 flex-1">
        {title && <div className="font-medium text-foreground">{title}</div>}
        {children && (
          <div
            className={classes(
              "break-words",
              title ? "mt-0.5 text-foreground-muted" : "text-foreground",
            )}
          >
            {children}
          </div>
        )}
      </div>
      {action && <div className="shrink-0 self-center">{action}</div>}
      {onDismiss && (
        <IconButton
          label="Dismiss"
          size="sm"
          className="-my-1 -mr-1.5 size-6"
          onClick={onDismiss}
        >
          <X size={14} />
        </IconButton>
      )}
    </div>
  );
}
