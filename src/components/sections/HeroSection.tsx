"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { PROFILE } from "@/data/portfolio";
import { useSmoothScroll } from "@/components/layout/SmoothScrollProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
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

  const fullName = `${PROFILE.name}.`;
  const [typedCount, setTypedCount] = useState(fullName.length);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) {
      setTypedCount(fullName.length);
      setIsTyping(false);
      return;
    }

    setTypedCount(0);
    setIsTyping(true);

    let current = 0;
    let timeoutId: ReturnType<typeof setTimeout>;

    const typeNext = () => {
      current += 1;
      setTypedCount(current);

      if (current < fullName.length) {
        const nextChar = fullName[current];
        const delay =
          nextChar === " " ? 130 : nextChar === "." ? 145 : 85;
        timeoutId = setTimeout(typeNext, delay);
      } else {
        setIsTyping(false);
      }
    };

    timeoutId = setTimeout(typeNext, 280);

    return () => clearTimeout(timeoutId);
  }, [fullName, prefersReducedMotion]);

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
              <span
                aria-label={fullName}
                className="relative inline-block pr-[0.2em] font-display text-5xl leading-[0.98] font-extrabold tracking-tight text-[var(--text-primary)] sm:text-6xl lg:text-7xl"
              >
                {/* Invisible sizer prevents layout shift while characters type in */}
                <span className="invisible select-none" aria-hidden="true">
                  {fullName}
                </span>

                <span
                  aria-hidden="true"
                  className="absolute top-0 left-0 inline-flex items-baseline whitespace-nowrap"
                >
                  <span>
                    {PROFILE.name.slice(
                      0,
                      Math.min(typedCount, PROFILE.name.length),
                    )}
                  </span>
                  {typedCount >= fullName.length ? (
                    <span className="text-[var(--accent-highlight)]">.</span>
                  ) : null}
                  {!prefersReducedMotion ? (
                    <span
                      className={`ml-[0.08em] inline-block h-[0.84em] w-[3px] shrink-0 translate-y-[0.04em] rounded-full bg-[var(--accent-highlight)] sm:w-[4px] ${
                        isTyping ? "opacity-100" : "animate-caret-blink"
                      }`}
                    />
                  ) : null}
                </span>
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
              <span className="text-[var(--accent-highlight)]">AI</span>{" "}
              Software Engineer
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
              className="mt-8 flex flex-wrap items-center gap-6"
            >
              <a
                href="#projects"
                onClick={(event) => {
                  event.preventDefault();
                  scrollTo("#projects");
                }}
                className="group inline-flex min-h-[48px] items-center gap-2 px-1 py-3 text-base font-medium text-white underline decoration-white/45 underline-offset-4 transition-colors hover:decoration-white"
              >
                <span>Explore Projects</span>
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </a>

              <Button
                href="#contact"
                variant="accent"
                size="lg"
                className="min-h-[54px] px-8 py-3.5 text-lg"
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
