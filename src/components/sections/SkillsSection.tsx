"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Bot,
  Code2,
  Cpu,
  Palette,
  Server,
  Workflow,
  type LucideIcon,
} from "lucide-react";
import { SKILL_PILLARS, type SkillPillar } from "@/data/portfolio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Reveal } from "@/components/motion/Reveal";
import { Badge } from "@/components/ui/Badge";

gsap.registerPlugin(ScrollTrigger);

const SKILL_ICONS: Record<string, LucideIcon> = {
  "ai-integration": Bot,
  "workflow-automation": Workflow,
  "frontend-development": Code2,
  "backend-development": Server,
  "ui-ux-design": Palette,
  "system-architecture": Cpu,
};

const UPPER_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER_CHARS = "abcdefghijkmnopqrstuvwxyz";
const DIGIT_CHARS = "0123456789";
const SYMBOL_CHARS = "@#$%&*+=/?<>[]";

function pickGlyph(
  char: string,
  index: number,
  step: number,
  seedOffset: number,
): string {
  if (/\s/.test(char)) return char;

  const hash = Math.abs(
    Math.imul(index + 1, 2654435761) ^
      Math.imul(step + 1, 2246822519) ^
      Math.imul(seedOffset + 1, 3266489917),
  );

  if (hash % 5 === 0) {
    return SYMBOL_CHARS[hash % SYMBOL_CHARS.length];
  }
  if (char >= "A" && char <= "Z") {
    return UPPER_CHARS[hash % UPPER_CHARS.length];
  }
  if (char >= "a" && char <= "z") {
    return LOWER_CHARS[hash % LOWER_CHARS.length];
  }
  if (char >= "0" && char <= "9") {
    return DIGIT_CHARS[hash % DIGIT_CHARS.length];
  }
  return SYMBOL_CHARS[hash % SYMBOL_CHARS.length];
}

function scrambleText(
  source: string,
  progress: number,
  seedOffset: number,
): string {
  const clamped = Math.max(0, Math.min(1, progress));
  if (clamped >= 0.999) return source;

  const length = source.length;
  const revealedCount = Math.floor(clamped * length);
  const step = Math.floor(clamped * 28);

  let result = "";
  for (let i = 0; i < length; i++) {
    if (i < revealedCount) {
      result += source[i];
    } else {
      result += pickGlyph(source[i], i, step, seedOffset);
    }
  }
  return result;
}

const SPAN_COLS: Record<SkillPillar["span"], number> = {
  wide: 4,
  standard: 3,
  compact: 2,
};

/**
 * Groups skill pillars into explicit 6-column desktop rows so each row
 * shares a deterministic, untransformed ScrollTrigger container.
 */
function groupPillarsIntoRows(pillars: SkillPillar[]): SkillPillar[][] {
  const rows: SkillPillar[][] = [];
  let currentRow: SkillPillar[] = [];
  let currentCols = 0;

  for (const pillar of pillars) {
    const cols = SPAN_COLS[pillar.span];
    if (currentRow.length > 0 && currentCols + cols > 6) {
      rows.push(currentRow);
      currentRow = [pillar];
      currentCols = cols;
    } else {
      currentRow.push(pillar);
      currentCols += cols;
    }
  }

  if (currentRow.length > 0) {
    rows.push(currentRow);
  }

  return rows;
}

const SKILL_ROWS = groupPillarsIntoRows(SKILL_PILLARS);

/**
 * Monochrome Capabilities Bento Grid with row-grouped scroll-scrubbed
 * text scrambler animation and restrained light-orange index accents.
 */
export function SkillsSection() {
  const gridRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;

    const allScrambleNodes = Array.from(
      grid.querySelectorAll<HTMLElement>("[data-scramble-text]"),
    );

    const restoreAllText = () => {
      allScrambleNodes.forEach((node) => {
        const source = node.dataset.scrambleSource;
        if (source !== undefined) {
          node.textContent = source;
        }
      });
    };

    if (prefersReducedMotion) {
      restoreAllText();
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
        // On desktop, animate by explicit 6-column row; on mobile, each stacked card is its own row.
        const rowContainers = gsap.utils.toArray<HTMLElement>(
          isDesktop ? "[data-skill-row]" : "[data-skill-card-wrap]",
          grid,
        );

        rowContainers.forEach((rowEl, rowIndex) => {
          const rowCards = gsap.utils.toArray<HTMLElement>(
            "[data-bento-card]",
            rowEl,
          );
          if (rowCards.length === 0) return;

          const rowTargets = rowCards.flatMap((card, cardIdx) => {
            const nodes = Array.from(
              card.querySelectorAll<HTMLElement>("[data-scramble-text]"),
            );
            return nodes.map((el, nodeIdx) => {
              const source = el.dataset.scrambleSource ?? el.textContent ?? "";
              const group = el.dataset.scrambleGroup ?? "body";
              // Slight staggered reveal window within the row's scroll progress
              const windowRange: [number, number] =
                group === "meta"
                  ? [0, 0.72]
                  : group === "title"
                    ? [0.05, 0.8]
                    : group === "body"
                      ? [0.1, 0.94]
                      : [0.2, 1];

              return {
                el,
                source,
                windowRange,
                seedOffset: rowIndex * 97 + cardIdx * 31 + nodeIdx * 13,
                lastRendered: "",
              };
            });
          });

          const applyScramble = (rawProgress: number) => {
            for (const target of rowTargets) {
              const [start, end] = target.windowRange;
              const localProgress =
                rawProgress <= start
                  ? 0
                  : rawProgress >= end
                    ? 1
                    : (rawProgress - start) / (end - start);

              const nextText = scrambleText(
                target.source,
                localProgress,
                target.seedOffset,
              );
              if (nextText !== target.lastRendered) {
                target.el.textContent = nextText;
                target.lastRendered = nextText;
              }
            }
          };

          // Initialize row to scrambled state before scrolling into view
          applyScramble(0);

          const scrambleProxy = { progress: 0 };

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: rowEl,
              start: "top 92%",
              end: isDesktop ? "top 48%" : "top 52%",
              scrub: 0.75,
              invalidateOnRefresh: true,
              onRefresh: (self) => applyScramble(self.progress),
            },
          });

          tl.fromTo(
            rowCards,
            { opacity: 0.45, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              ease: "power2.out",
            },
            0,
          );

          tl.to(
            scrambleProxy,
            {
              progress: 1,
              duration: 1,
              ease: "none",
              onUpdate: () => applyScramble(scrambleProxy.progress),
            },
            0,
          );
        });

        return () => {
          restoreAllText();
        };
      },
    );

    return () => {
      mm.revert();
      restoreAllText();
    };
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
            Six interconnected disciplines spanning AI integration, workflow
            automation, full-stack engineering, and UI/UX design.
          </p>
        </Reveal>

        <div ref={gridRef} className="mt-12 space-y-5">
          {SKILL_ROWS.map((row, rowIndex) => (
            <div
              key={`skill-row-${rowIndex}`}
              data-skill-row
              className="grid gap-5 md:grid-cols-6"
            >
              {row.map((pillar) => {
                const Icon = SKILL_ICONS[pillar.id] ?? Cpu;
                const colSpan =
                  pillar.span === "wide"
                    ? "md:col-span-4"
                    : pillar.span === "compact"
                      ? "md:col-span-2"
                      : "md:col-span-3";

                return (
                  <div
                    key={pillar.id}
                    data-skill-card-wrap
                    className={colSpan}
                  >
                    <article
                      data-bento-card
                      className="group relative h-full overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 transition-colors hover:border-[var(--border-strong)] sm:p-7"
                    >
                      <div className="flex h-full flex-col justify-between">
                        <div>
                          <div className="mb-5 flex items-center justify-between gap-3">
                            <span className="font-mono text-xs tracking-wider text-[var(--text-muted)]">
                              <span
                                data-scramble-text
                                data-scramble-group="meta"
                                data-scramble-source={pillar.indexLabel}
                                className="text-[var(--accent-highlight)]"
                              >
                                {pillar.indexLabel}
                              </span>{" "}
                              /{" "}
                              <span
                                data-scramble-text
                                data-scramble-group="meta"
                                data-scramble-source={pillar.eyebrow}
                              >
                                {pillar.eyebrow}
                              </span>
                            </span>
                            <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors group-hover:border-[var(--border-strong)]">
                              <Icon className="h-5 w-5" aria-hidden="true" />
                            </span>
                          </div>

                          <h3
                            data-scramble-text
                            data-scramble-group="title"
                            data-scramble-source={pillar.title}
                            className="text-xl font-bold text-[var(--text-primary)] sm:text-2xl"
                          >
                            {pillar.title}
                          </h3>

                          <p
                            data-scramble-text
                            data-scramble-group="body"
                            data-scramble-source={pillar.description}
                            className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]"
                          >
                            {pillar.description}
                          </p>
                        </div>

                        <div className="mt-6 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-4">
                          {pillar.capabilities.map((capability) => (
                            <Badge key={capability} variant="default">
                              <span
                                data-scramble-text
                                data-scramble-group="badge"
                                data-scramble-source={capability}
                              >
                                {capability}
                              </span>
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
