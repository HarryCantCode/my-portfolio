"use client";

import { GraduationCap, Layers } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { Reveal } from "@/components/motion/Reveal";
import { TextScrub } from "@/components/motion/TextScrub";
import { Badge } from "@/components/ui/Badge";

/**
 * About section featuring scroll-scrubbed word illumination and education details.
 */
export function AboutSection() {
  return (
    <section
      id="about"
      className="relative border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <Reveal>
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-highlight)]">
            01 / About
          </p>
        </Reveal>

        <TextScrub
          text={PROFILE.aboutStatement}
          className="max-w-4xl font-display text-3xl leading-[1.18] font-semibold text-[var(--text-primary)] sm:text-4xl lg:text-5xl"
        />

        <div className="mt-14 grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            {PROFILE.bioParagraphs.map((paragraph, idx) => (
              <Reveal key={idx} delay={idx * 0.08}>
                <p className="text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                  {paragraph}
                </p>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.14} className="lg:col-span-5">
            <div className="rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-6 shadow-[var(--shadow-elevated)]">
              <div className="mb-4 flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-md)] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--accent-highlight)]">
                  <GraduationCap className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-xs uppercase tracking-wider text-[var(--text-muted)]">
                    Education
                  </p>
                  <h2 className="text-lg font-semibold text-[var(--text-primary)]">
                    STI College
                  </h2>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                {PROFILE.educationDetail}. Lorem ipsum dolor sit amet,
                consectetur adipiscing elit, combining information technology
                foundations with applied AI and UI engineering.
              </p>

              <div className="mt-5 border-t border-[var(--border-subtle)] pt-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
                  <Layers
                    className="h-4 w-4 text-[var(--text-secondary)]"
                    aria-hidden="true"
                  />
                  <span className="font-mono uppercase tracking-wider">
                    Core Skillset
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {PROFILE.coreDisciplines.map((item) => (
                    <Badge key={item} variant="default">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
