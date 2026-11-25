import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

const styles = {
  primary: "bg-primary text-primary-ink hover:bg-primary/90",
  clay: "bg-clay text-clay-ink hover:bg-clay/90",
  surface: "bg-surface text-ink shadow-card hover:bg-water",
  ghost: "bg-transparent text-ink hover:bg-water",
  danger: "bg-surface text-clay shadow-card hover:bg-clay-soft",
} as const;

export function Button({
  variant = "primary",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof styles }) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors duration-150 disabled:pointer-events-none disabled:opacity-45",
        styles[variant],
        className,
      )}
      {...props}
    />
  );
}
