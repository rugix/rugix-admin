import { Check } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { classes } from "../lib/classes";

export const fieldClasses =
  "h-8 w-full rounded-md border border-field bg-control px-2.5 text-sm text-foreground shadow-xs transition-[border-color,box-shadow] placeholder:text-foreground-subtle focus:border-primary focus:outline-none focus:ring-3 focus:ring-primary-muted disabled:opacity-50 aria-[invalid=true]:border-danger";

/** Labels a form control and shows its validation message. */
export function Field({
  label,
  error,
  className,
  children,
}: {
  label: ReactNode;
  error?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={className}>
      <label className="block">
        <span className="mb-1.5 block text-xs font-medium text-foreground-muted">
          {label}
        </span>
        {children}
      </label>
      {error && (
        <p className="mt-1.5 text-xs text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({
  label,
  value,
  onChange,
  type = "text",
  min,
  placeholder,
  error,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "number" | "url";
  min?: string;
  placeholder?: string;
  error?: string;
}) {
  return (
    <Field label={label} error={error}>
      <input
        className={fieldClasses}
        type={type}
        min={min}
        step={type === "number" ? "1" : undefined}
        value={value}
        placeholder={placeholder}
        aria-invalid={error !== undefined}
        onChange={(event) => onChange(event.target.value)}
      />
    </Field>
  );
}

export function SelectField({
  label,
  className,
  ...props
}: ComponentProps<"select"> & { label: string }) {
  return (
    <Field label={label}>
      <select className={classes(fieldClasses, "pr-8", className)} {...props} />
    </Field>
  );
}

export function Checkbox({
  label,
  checked,
  onChange,
  danger,
}: {
  label: ReactNode;
  checked: boolean;
  onChange: (checked: boolean) => void;
  danger?: boolean;
}) {
  return (
    <label
      className={classes(
        "inline-flex cursor-pointer select-none items-center gap-2 text-sm",
        danger ? "text-danger" : "text-foreground",
      )}
    >
      <span className="relative inline-flex size-4 shrink-0">
        <input
          className={classes(
            "peer size-4 cursor-pointer appearance-none rounded-[4px] border border-field bg-control shadow-xs transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-primary",
            danger
              ? "checked:border-danger-solid checked:bg-danger-solid"
              : "checked:border-primary checked:bg-primary",
          )}
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
        <Check
          aria-hidden="true"
          size={12}
          strokeWidth={3}
          className="pointer-events-none absolute inset-0 m-auto text-white opacity-0 peer-checked:opacity-100"
        />
      </span>
      {label}
    </label>
  );
}
