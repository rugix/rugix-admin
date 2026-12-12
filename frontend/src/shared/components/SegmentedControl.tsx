import { classes } from "../lib/classes";

/** Mutually exclusive choice between a few options, presented as joined toggle buttons. */
export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: Array<{ value: T; label: string }>;
  onChange: (value: T) => void;
}) {
  return (
    <div
      className="inline-flex rounded-lg bg-selected p-0.5"
      role="group"
      aria-label={label}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            className={classes(
              "h-7 min-w-16 rounded-md px-3 text-sm font-medium transition-colors",
              selected
                ? "bg-control text-foreground shadow-xs"
                : "text-foreground-muted hover:text-foreground",
            )}
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
