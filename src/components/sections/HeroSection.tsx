"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import { ArrowUpRight, GraduationCap } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/layout/SmoothScrollProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";

gsap.registerPlugin(ScrollTrigger);

/**
 * Editorial asymmetric hero section with warm matte monochrome hierarchy,
 * muted light-orange first-glance highlight, and GSAP scroll parallax.
 */
export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);

  const { scrollTo } = useSmoothScroll();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      if (portraitRef.current) {
        gsap.to(portraitRef.current, {
          yPercent: -8,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative overflow-hidden border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] pt-14 pb-20 sm:pt-20 sm:pb-24"
    >
      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-12">
          {/* Left editorial column */}
          <div className="lg:col-span-7">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="mb-7 flex flex-wrap items-center gap-3"
            >
              <Badge variant="accent">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-highlight)]" />
                {PROFILE.availability}
              </Badge>
              <Badge variant="subtle">
                <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                {PROFILE.school}
              </Badge>
            </motion.div>

            <motion.h1
              initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <span className="mb-2 block font-sans text-lg font-medium tracking-normal text-[var(--text-secondary)] sm:text-xl lg:text-2xl">
                Hello, I am
              </span>
              <span className="block font-display text-5xl leading-[0.98] font-extrabold tracking-tight text-[var(--text-primary)] sm:text-6xl lg:text-7xl">
                {PROFILE.name}
                <span className="text-[var(--accent-highlight)]">.</span>
              </span>
            </motion.h1>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.16,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-4 font-display text-xl font-medium tracking-tight text-[var(--text-secondary)] sm:text-2xl"
            >
              <span className="text-[var(--accent-highlight)]">
                AI Engineer
              </span>{" "}
              &amp; Web/UI Developer
            </motion.p>

            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.24,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-5 max-w-xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg"
            >
              {PROFILE.heroIntro}
            </motion.p>

            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.32,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-8 flex flex-wrap items-center gap-4"
            >
              <Button
                href="#projects"
                variant="accent"
                size="lg"
                onClick={(event) => {
                  event.preventDefault();
                  scrollTo("#projects");
                }}
              >
                <span>Explore Projects</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Button>

              <Button
                href="#contact"
                variant="secondary"
                size="lg"
                onClick={(event) => {
                  event.preventDefault();
                  scrollTo("#contact");
                }}
              >
                <span>Get in Touch</span>
              </Button>
            </motion.div>

            <motion.ul
              aria-label="Core disciplines"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.4,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-10 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-[var(--border-subtle)] pt-6 font-mono text-xs text-[var(--text-muted)]"
            >
              {PROFILE.coreDisciplines.map((discipline, index) => (
                <li key={discipline} className="flex items-center gap-3">
                  <span>{discipline}</span>
                  {index < PROFILE.coreDisciplines.length - 1 ? (
                    <span
                      aria-hidden="true"
                      className="text-[var(--accent-highlight)]"
                    >
                      /
                    </span>
                  ) : null}
                </li>
              ))}
            </motion.ul>
          </div>

          {/* Right editorial portrait column */}
          <div className="lg:col-span-5">
            <motion.div
              ref={portraitRef}
              initial={
                prefersReducedMotion
                  ? false
                  : { opacity: 0, scale: 0.96, y: 20 }
              }
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{
                duration: 0.75,
                delay: 0.16,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="relative mx-auto max-w-[380px] will-change-transform"
            >
              <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 shadow-[var(--shadow-elevated)]">
                <div className="relative aspect-[4/4.4] w-full overflow-hidden rounded-[calc(var(--radius-xl)-6px)] bg-[var(--bg-elevated)]">
                  <Image
                    src={PROFILE.avatar}
                    alt="Portrait of Harry Aga"
                    width={640}
                    height={704}
                    priority
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
