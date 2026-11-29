"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { TIMELINE_ITEMS } from "@/data/portfolio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Reveal } from "@/components/motion/Reveal";
import { Badge } from "@/components/ui/Badge";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll-scrubbed engineering and education timeline with self-drawing center spine
 * and alternating milestone entrances.
 */
export function TimelineSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const spineRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const container = containerRef.current;
    const spine = spineRef.current;
    if (!container || !spine) return;

    const rows = gsap.utils.toArray<HTMLElement>("[data-timeline-row]", container);
    const cards = gsap.utils.toArray<HTMLElement>(
      "[data-timeline-card]",
      container,
    );
    const dots = gsap.utils.toArray<HTMLElement>("[data-timeline-dot]", container);

    if (prefersReducedMotion) {
      gsap.set(spine, { scaleY: 1 });
      gsap.set(cards, { opacity: 1, x: 0, y: 0, scale: 1 });
      gsap.set(dots, { scale: 1, opacity: 1 });
      return;
    }

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 768px)",
        isMobile: "(max-width: 767px)",
      },
      (context) => {
        const isDesktop = Boolean(context.conditions?.isDesktop);
        const horizontalOffset = isDesktop ? 120 : 56;

        gsap.fromTo(
          spine,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: "none",
            scrollTrigger: {
              trigger: container,
              start: "top 72%",
              end: "bottom 72%",
              scrub: 0.5,
            },
          },
        );

        rows.forEach((row, index) => {
          const card = row.querySelector<HTMLElement>("[data-timeline-card]");
          const dot = row.querySelector<HTMLElement>("[data-timeline-dot]");
          if (!card) return;

          // Even rows slide left -> right; odd rows slide right -> left
          const fromX = index % 2 === 0 ? -horizontalOffset : horizontalOffset;
          const startPct = Math.max(82, 90 - index * 2);
          const endPct = Math.max(50, 58 - index * 2);

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: row,
              start: `top ${startPct}%`,
              end: `top ${endPct}%`,
              scrub: 0.85,
              invalidateOnRefresh: true,
            },
          });

          tl.fromTo(
            card,
            {
              opacity: 0,
              x: fromX,
              y: 16,
              scale: 0.96,
            },
            {
              opacity: 1,
              x: 0,
              y: 0,
              scale: 1,
              duration: 1,
              ease: "power3.out",
            },
            0,
          );

          if (dot) {
            tl.fromTo(
              dot,
              { scale: 0.4, opacity: 0.35 },
              {
                scale: 1,
                opacity: 1,
                duration: 0.55,
                ease: "back.out(1.7)",
              },
              0.15,
            );
          }
        });
      },
    );

    return () => mm.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="journey"
      className="relative overflow-x-clip border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-highlight)]">
            04 / Journey
          </p>
          <h2 className="text-3xl font-bold text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
            Education &amp; Engineering Path
          </h2>
        </Reveal>

        <div ref={containerRef} className="relative mt-14">
          {/* Background track spine */}
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-4 w-[2px] bg-[var(--border-subtle)] md:left-1/2 md:-translate-x-1/2"
          />
          {/* Scrubbed active progress spine */}
          <div
            ref={spineRef}
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-4 w-[2px] origin-top bg-[var(--accent-highlight)] will-change-transform md:left-1/2 md:-translate-x-1/2"
            style={{ transform: "scaleY(0)" }}
          />

          <div className="space-y-10">
            {TIMELINE_ITEMS.map((item, index) => {
              const isLeft = index % 2 === 0;
              return (
                <div
                  key={item.id}
                  data-timeline-row
                  className="relative grid items-center gap-6 md:grid-cols-2"
                >
                  {/* Center node dot */}
                  <span
                    data-timeline-dot
                    aria-hidden="true"
                    className="absolute top-7 left-4 z-10 h-3 w-3 -translate-x-1/2 rounded-full border-2 border-[var(--bg-canvas)] bg-[var(--accent-highlight)] md:left-1/2"
                  />

                  <div
                    className={`pl-11 md:pl-0 ${
                      isLeft
                        ? "md:col-start-1 md:pr-12"
                        : "md:col-start-2 md:pl-12"
                    }`}
                  >
                    <article
                      data-timeline-card
                      className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-[var(--shadow-elevated)] will-change-transform"
                    >
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <Badge variant="accent">{item.period}</Badge>
                        <span className="font-mono text-xs text-[var(--text-muted)]">
                          {item.organization}
                        </span>
                      </div>

                      <h3 className="mt-2 text-xl font-bold text-[var(--text-primary)]">
                        {item.title}
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {item.description}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-2">
                        {item.tags.map((tag) => (
                          <Badge key={tag} variant="subtle">
                            {tag}
                          </Badge>
                        ))}
                      </div>
                    </article>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
