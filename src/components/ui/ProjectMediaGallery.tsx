"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { type ProjectImage } from "@/data/portfolio";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface ProjectMediaGalleryProps {
  images: ProjectImage[];
  intervalMs?: number;
  className?: string;
}

/**
 * Clean auto-advancing slideshow (no caption bar, no paging numbers, no resting arrows).
 * Clicking the image opens an interactive lightbox viewer to browse or choose any slide.
 */
export function ProjectMediaGallery({
  images,
  intervalMs = 3500,
  className = "",
}: ProjectMediaGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const total = images.length;
  const safeIndex = total > 0 ? activeIndex % total : 0;
  const current = images[safeIndex];

  // Auto-advance slideshow when lightbox is closed
  useEffect(() => {
    if (total <= 1 || lightboxOpen || prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [total, lightboxOpen, prefersReducedMotion, intervalMs]);

  // Keyboard navigation inside lightbox (capture phase so Escape closes lightbox first)
  useEffect(() => {
    if (!lightboxOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        setLightboxOpen(false);
        return;
      }
      if (total <= 1) return;
      if (event.key === "ArrowRight") {
        event.preventDefault();
        setActiveIndex((prev) => (prev + 1) % total);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        setActiveIndex((prev) => (prev - 1 + total) % total);
      }
    };

    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [lightboxOpen, total]);

  if (!current) return null;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % total);

  return (
    <>
      <button
        type="button"
        onClick={() => setLightboxOpen(true)}
        aria-label={`Inspect ${current.alt} (${safeIndex + 1} of ${total})`}
        className={`group relative flex aspect-[16/10] w-full cursor-pointer flex-col overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-left transition-colors hover:border-[var(--border-strong)] ${className}`}
      >
        {/* Top window chrome bar with 3 dots */}
        <div
          aria-hidden="true"
          className="flex shrink-0 items-center border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5"
        >
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[rgba(244,243,239,0.22)]" />
            <span className="h-2 w-2 rounded-full bg-[rgba(244,243,239,0.14)]" />
            <span className="h-2 w-2 rounded-full bg-[rgba(244,243,239,0.08)]" />
          </div>
        </div>

        <div className="relative flex-1 bg-[#0b0b0d]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={current.src}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.45, ease: "easeInOut" }}
              className="relative h-full w-full"
            >
              <Image
                src={current.src}
                alt={current.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 560px"
                className="object-contain p-2"
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </button>

      {/* Interactive Lightbox Viewer (only shown when clicked) */}
      {typeof document !== "undefined"
        ? createPortal(
            <AnimatePresence>
              {lightboxOpen ? (
                <motion.div
                  key="gallery-lightbox"
                  role="dialog"
                  aria-modal="true"
                  aria-label="Project screenshot viewer"
                  initial={prefersReducedMotion ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  onClick={(event) => {
                    if (event.target === event.currentTarget) {
                      setLightboxOpen(false);
                    }
                  }}
                  className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-black/88 p-4 backdrop-blur-md sm:p-8"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(false)}
                    aria-label="Close image viewer"
                    className="absolute top-4 right-4 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-highlight)] hover:text-[var(--accent-highlight)] sm:top-6 sm:right-6"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </button>

                  <div className="relative flex w-full max-w-5xl items-center justify-center">
                    {total > 1 ? (
                      <button
                        type="button"
                        onClick={goPrev}
                        aria-label="Previous image"
                        className="absolute left-0 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[rgba(17,17,19,0.85)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-highlight)] hover:text-[var(--accent-highlight)] sm:-left-14"
                      >
                        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                      </button>
                    ) : null}

                    <div className="relative aspect-[16/10] max-h-[75vh] w-full overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[#0b0b0d] shadow-[var(--shadow-elevated)]">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={current.src}
                          initial={
                            prefersReducedMotion ? false : { opacity: 0 }
                          }
                          animate={{ opacity: 1 }}
                          exit={
                            prefersReducedMotion ? undefined : { opacity: 0 }
                          }
                          transition={{ duration: 0.25, ease: "easeOut" }}
                          className="relative h-full w-full"
                        >
                          <Image
                            src={current.src}
                            alt={current.alt}
                            fill
                            sizes="(max-width: 1280px) 92vw, 1024px"
                            className="object-contain p-2"
                          />
                        </motion.div>
                      </AnimatePresence>
                    </div>

                    {total > 1 ? (
                      <button
                        type="button"
                        onClick={goNext}
                        aria-label="Next image"
                        className="absolute right-0 z-10 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[rgba(17,17,19,0.85)] text-[var(--text-primary)] transition-colors hover:border-[var(--accent-highlight)] hover:text-[var(--accent-highlight)] sm:-right-14"
                      >
                        <ChevronRight className="h-5 w-5" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>

                  {/* Clickable Thumbnail Strip to Choose Any Image */}
                  {total > 1 ? (
                    <div
                      role="tablist"
                      aria-label="Select project image"
                      className="mt-5 flex items-center gap-3"
                    >
                      {images.map((image, idx) => {
                        const isSelected = idx === safeIndex;
                        return (
                          <button
                            key={image.src}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            aria-label={`Choose image ${idx + 1} of ${total}`}
                            onClick={() => setActiveIndex(idx)}
                            className={`relative h-14 w-24 cursor-pointer overflow-hidden rounded-[var(--radius-md)] border bg-[#0b0b0d] transition-all ${
                              isSelected
                                ? "border-[var(--accent-highlight)] ring-1 ring-[var(--accent-highlight)]"
                                : "border-[var(--border-subtle)] opacity-60 hover:opacity-100"
                            }`}
                          >
                            <Image
                              src={image.src}
                              alt={image.alt}
                              fill
                              sizes="96px"
                              className="object-contain p-0.5"
                            />
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </>
  );
}
