export function ProgressMeter({
  label = "Upload",
  percent,
  fallback,
}: {
  label?: string;
  percent?: number;
  fallback?: string;
}) {
  if (percent === undefined && !fallback) return null;
  const boundedPercent =
    percent === undefined ? undefined : Math.min(Math.max(percent, 0), 100);
  return (
    <div className="min-w-0">
      <div className="mb-1.5 flex justify-between gap-3 text-xs text-foreground-muted">
        <span>{label}</span>
        <span className="tabular-nums">
          {boundedPercent === undefined ? fallback : `${boundedPercent}%`}
        </span>
      </div>
      {boundedPercent !== undefined && (
        <div
          className="h-1 overflow-hidden rounded-full bg-selected"
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={boundedPercent}
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-300"
            style={{ width: `${boundedPercent}%` }}
          />
        </div>
      )}
    </div>
  );
}
