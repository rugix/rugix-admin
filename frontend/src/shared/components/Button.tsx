import type { ComponentProps, ReactNode } from "react";
import { classes } from "../lib/classes";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md";

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-primary text-primary-content shadow-xs hover:bg-primary-hover disabled:hover:bg-primary",
  secondary:
    "border border-frame bg-control text-foreground shadow-xs hover:bg-control-hover disabled:hover:bg-control",
  ghost:
    "text-foreground-muted hover:bg-hover hover:text-foreground disabled:hover:bg-transparent",
  danger:
    "bg-danger-solid text-white shadow-xs hover:bg-danger-solid-hover disabled:hover:bg-danger-solid",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "h-7 gap-1.5 px-2.5 pointer-coarse:h-9",
  md: "h-8 gap-2 px-3 pointer-coarse:h-10",
};

const iconSizeClasses: Record<ButtonSize, string> = {
  sm: "size-7 pointer-coarse:size-9",
  md: "size-8 pointer-coarse:size-10",
};

/** Returns the classes of a button so that links and menu triggers can share its look. */
export function buttonClasses({
  variant = "secondary",
  size = "md",
  iconOnly = false,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconOnly?: boolean;
} = {}) {
  return classes(
    "inline-flex shrink-0 select-none items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors disabled:opacity-50 [&_svg]:shrink-0",
    variantClasses[variant],
    iconOnly ? iconSizeClasses[size] : sizeClasses[size],
  );
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
}) {
  return (
    <button
      type={type}
      className={classes(buttonClasses({ variant, size }), className)}
      {...props}
    />
  );
}

export function IconButton({
  label,
  variant = "ghost",
  size,
  className,
  children,
  type = "button",
  ...props
}: Omit<ComponentProps<"button">, "aria-label"> & {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={classes(
        buttonClasses({ variant, size, iconOnly: true }),
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
