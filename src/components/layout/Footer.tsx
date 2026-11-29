"use client";

import { ArrowUp, ArrowUpRight } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/layout/SmoothScrollProvider";
import { Button } from "@/components/ui/Button";

/**
 * Editorial portfolio footer with social links and smooth Back-to-Top action.
 */
export function Footer() {
  const { scrollTo } = useSmoothScroll();

  return (
    <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <p className="font-display text-base font-semibold text-[var(--text-primary)]">
            {PROFILE.name}
          </p>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            &copy; 2026 {PROFILE.name}. {PROFILE.school}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {PROFILE.socials.map((social) => (
            <a
              key={social.label}
              href={social.href}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--accent-highlight)]"
            >
              <span>{social.label}</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          ))}

          <Button
            variant="secondary"
            size="sm"
            onClick={() => scrollTo(0)}
            aria-label="Scroll back to top"
          >
            <span>Back to top</span>
            <ArrowUp className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="border-t border-[var(--border-subtle)]">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6 lg:px-8">
          <p className="font-mono text-xs text-[var(--text-muted)]">
            <span className="text-[var(--accent-highlight)]">Note:</span> This
            website is currently unfinished and still a work in progress — some
            projects and details are placeholders.
          </p>
        </div>
      </div>
    </footer>
  );
}
