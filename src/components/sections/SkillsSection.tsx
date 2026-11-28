"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Bot,
  Code2,
  Cpu,
  Palette,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { SKILL_PILLARS } from "@/data/portfolio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Reveal } from "@/components/motion/Reveal";
import { Badge } from "@/components/ui/Badge";

gsap.registerPlugin(ScrollTrigger);

const SKILL_ICONS: Record<string, LucideIcon> = {
  "ai-automation": Workflow,
  "ai-integration": Bot,
  "ai-engineering": Cpu,
  "web-development": Code2,
  "ui-designing": Palette,
};

/**
 * Monochrome Capabilities Bento Grid with GSAP ScrollTrigger staggered entrance
 * and restrained light-orange index accents.
 */
export function SkillsSection() {
  const gridRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>("[data-bento-card]");

      gsap.fromTo(
        cards,
        { opacity: 0, y: 36 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: {
            trigger: grid,
            start: "top 80%",
            once: true,
          },
        },
      );
    }, gridRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="skills"
      className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-highlight)]">
            03 / Capabilities
          </p>
          <h2 className="text-3xl font-bold text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
            Engineering &amp; Design Skillset
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Five
            interconnected disciplines spanning AI engineering, automation, and
            human-centered web design.
          </p>
        </Reveal>

        <div ref={gridRef} className="mt-12 grid gap-5 md:grid-cols-6">
          {SKILL_PILLARS.map((pillar) => {
            const Icon = SKILL_ICONS[pillar.id] ?? Cpu;
            const colSpan =
              pillar.span === "wide" ? "md:col-span-3" : "md:col-span-2";

            return (
              <article
                key={pillar.id}
                data-bento-card
                className={`group relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 transition-colors hover:border-[var(--border-strong)] sm:p-7 ${colSpan}`}
              >
                <div className="flex h-full flex-col justify-between">
                  <div>
                    <div className="mb-5 flex items-center justify-between gap-3">
                      <span className="font-mono text-xs tracking-wider text-[var(--text-muted)]">
                        <span className="text-[var(--accent-highlight)]">
                          {pillar.indexLabel}
                        </span>{" "}
                        / {pillar.eyebrow}
                      </span>
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors group-hover:border-[var(--border-strong)]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </div>

                    <h3 className="text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
                      {pillar.title}
                    </h3>

                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {pillar.description}
                    </p>
                  </div>

                  <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-4">
                    {pillar.capabilities.map((capability) => (
                      <Badge key={capability} variant="default">
                        {capability}
                      </Badge>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
