import { type ReactNode } from "react";

type BadgeVariant = "default" | "accent" | "subtle";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  default:
    "border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)]",
  accent:
    "border-[var(--accent-highlight-border)] bg-[var(--accent-highlight-soft)] text-[var(--accent-highlight)]",
  subtle:
    "border-[var(--border-subtle)] bg-transparent text-[var(--text-muted)]",
};

/**
 * Crisp architectural monospace tag adhering to the 3-color editorial palette.
 */
export function Badge({
  children,
  variant = "default",
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 font-mono text-xs font-medium tracking-tight ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
