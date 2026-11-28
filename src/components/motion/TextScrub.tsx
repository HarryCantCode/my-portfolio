"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

interface TextScrubProps {
  text: string;
  className?: string;
}

/**
 * Illuminates statement text word-by-word as the user scrolls through the container.
 */
export function TextScrub({ text, className = "" }: TextScrubProps) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const words = text.split(" ");

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const wordElements = container.querySelectorAll<HTMLElement>("[data-scrub-word]");
    if (prefersReducedMotion) {
      gsap.set(wordElements, { opacity: 1 });
      return;
    }

    const ctx = gsap.context(() => {
      gsap.fromTo(
        wordElements,
        { opacity: 0.2 },
        {
          opacity: 1,
          stagger: 0.08,
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start: "top 82%",
            end: "bottom 42%",
            scrub: 0.6,
          },
        },
      );
    }, containerRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <p ref={containerRef} className={className}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          data-scrub-word
          className="mr-[0.28em] inline-block transition-colors will-change-[opacity]"
        >
          {word}
        </span>
      ))}
    </p>
  );
}
