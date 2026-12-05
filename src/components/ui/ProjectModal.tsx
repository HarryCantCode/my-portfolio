"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, CheckCircle2, Github, X } from "lucide-react";
import { type ProjectItem } from "@/data/portfolio";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProjectPlaceholder } from "@/components/ui/ProjectPlaceholder";
import { ProjectMediaGallery } from "@/components/ui/ProjectMediaGallery";
import { useSmoothScroll } from "@/components/layout/SmoothScrollProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

/**
 * Accessible case-study dialog with Escape handling, focus trapping, scroll lock,
 * and automatic focus restoration.
 */
export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const { setScrollPaused } = useSmoothScroll();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!project) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setScrollPaused(true);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 20);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])',
        );
        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
      setScrollPaused(false);
      previousFocusRef.current?.focus();
    };
  }, [project, onClose, setScrollPaused]);

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          key="project-modal-backdrop"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6"
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? undefined : { opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              onClose();
            }
          }}
        >
          <motion.div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            data-lenis-prevent
            className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-elevated)] sm:p-8"
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: 24, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              prefersReducedMotion
                ? undefined
                : { opacity: 0, y: 16, scale: 0.98 }
            }
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <Badge variant="accent">{project.category}</Badge>
                  <Badge variant="subtle">{project.year}</Badge>
                </div>
                <h3
                  id="project-modal-title"
                  className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl"
                >
                  {project.title}
                </h3>
              </div>

              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label="Close project case study"
                className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-colors hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {project.images && project.images.length > 0 ? (
              <ProjectMediaGallery
                key={project.id}
                images={project.images}
                className="mb-6"
              />
            ) : (
              <ProjectPlaceholder
                variant={project.placeholderVariant}
                indexLabel={project.indexLabel}
                className="mb-6"
              />
            )}

            <p className="mb-6 text-base leading-relaxed text-[var(--text-secondary)]">
              {project.summary}
            </p>

            <div className="mb-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
                <h4 className="mb-1.5 font-mono text-xs uppercase tracking-wider text-[var(--accent-highlight)]">
                  Challenge
                </h4>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {project.challenge}
                </p>
              </div>
              <div className="rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-4">
                <h4 className="mb-1.5 font-mono text-xs uppercase tracking-wider text-[var(--text-primary)]">
                  Architecture &amp; Solution
                </h4>
                <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {project.solution}
                </p>
              </div>
            </div>

            <div className="mb-6">
              <h4 className="mb-3 font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                Key Engineering Highlights
              </h4>
              <ul className="space-y-2">
                {project.highlights.map((highlight) => (
                  <li
                    key={highlight}
                    className="flex items-start gap-2.5 text-sm text-[var(--text-secondary)]"
                  >
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-highlight)]"
                      aria-hidden="true"
                    />
                    <span>{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mb-6 flex flex-wrap gap-2">
              {project.techStack.map((tech) => (
                <Badge key={tech} variant="default">
                  {tech}
                </Badge>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
              <div className="flex flex-wrap gap-3">
                <Button
                  href={project.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  variant="primary"
                  size="md"
                >
                  <span>Live Preview</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  href={project.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  variant="secondary"
                  size="md"
                >
                  <Github className="h-4 w-4" aria-hidden="true" />
                  <span>Source Code</span>
                </Button>
              </div>
              <Button variant="ghost" size="md" onClick={onClose}>
                Close
              </Button>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
