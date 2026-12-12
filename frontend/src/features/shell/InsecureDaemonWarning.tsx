import { ShieldAlert } from "lucide-react";

export function InsecureDaemonWarning() {
  return (
    <div className="border-b border-danger/20 bg-danger-surface" role="alert">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-x-2 gap-y-0.5 px-4 py-2 text-sm sm:px-6">
        <ShieldAlert
          aria-hidden="true"
          size={15}
          className="shrink-0 text-danger"
        />
        <strong className="font-medium text-danger">
          Rugix Ctrl security bypasses enabled
        </strong>
        <span className="hidden text-foreground-muted sm:inline">
          Callers can bypass bundle verification and compatibility checks. Use
          this configuration only for development.
        </span>
        <a
          className="font-medium text-danger underline-offset-4 hover:underline ml-auto"
          href="https://rugix.org/docs/admin/security/"
          target="_blank"
          rel="noreferrer"
        >
          Security model
        </a>
      </div>
    </div>
  );
}
