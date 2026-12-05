"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight,
  ChevronDown,
  FolderOpen,
  Github,
} from "lucide-react";
import {
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from "@/data/portfolio";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProjectPlaceholder } from "@/components/ui/ProjectPlaceholder";
import { ProjectMediaGallery } from "@/components/ui/ProjectMediaGallery";
import { ProjectModal } from "@/components/ui/ProjectModal";
import {
  buildCurvedPath,
  FIGMA_COLORS,
  FigmaSelectionBox,
  SwarmCursor,
  SwarmTypedText,
  type Point2D,
} from "@/components/motion/SwarmCursor";

gsap.registerPlugin(ScrollTrigger);

/**
 * Helper that attaches a scrubbed character-by-character typing animation
 * with an inline collaborative caret to any `[data-typed-block]` element.
 */
function attachTypedReveal(
  tl: gsap.core.Timeline,
  block: HTMLElement | null,
  startAt: number,
  duration: number,
  entryOffset?: { x: number; y: number },
) {
  if (!block) return;
  const fullText = block.dataset.fullText ?? "";
  const outputEl = block.querySelector<HTMLElement>("[data-typed-output]");
  const caretEl = block.querySelector<HTMLElement>("[data-typing-caret]");
  const frameEl = block.querySelector<HTMLElement>("[data-text-frame]");
  const sizeEl = block.querySelector<HTMLElement>("[data-text-size]");
  if (!outputEl || !fullText) return;

  const boxW = Math.round(block.offsetWidth);
  const boxH = Math.round(block.offsetHeight);
  if (sizeEl && boxW > 0 && boxH > 0) {
    sizeEl.textContent = `${boxW} × ${boxH}`;
  }

  const counter = { chars: 0 };
  outputEl.textContent = "";
  if (caretEl) gsap.set(caretEl, { opacity: 0 });
  if (frameEl) gsap.set(frameEl, { opacity: 0, scale: 0.985 });

  if (entryOffset) {
    gsap.set(block, {
      x: entryOffset.x,
      y: entryOffset.y,
      opacity: 0.25,
    });
    tl.to(
      block,
      {
        x: 0,
        y: 0,
        opacity: 1,
        duration: Math.min(0.28, duration * 0.7),
        ease: "power2.out",
      },
      startAt,
    );
  }

  const endAt = Math.min(0.96, startAt + duration + 0.02);

  if (frameEl) {
    tl.to(
      frameEl,
      { opacity: 1, scale: 1, duration: 0.05, ease: "power1.out" },
      startAt,
    );
  }
  if (caretEl) {
    tl.to(caretEl, { opacity: 1, duration: 0.03, ease: "none" }, startAt);
  }

  tl.to(
    counter,
    {
      chars: fullText.length,
      duration,
      ease: "none",
      onUpdate: () => {
        outputEl.textContent = fullText.slice(0, Math.round(counter.chars));
      },
    },
    startAt,
  );

  if (caretEl) {
    tl.to(caretEl, { opacity: 0, duration: 0.05, ease: "power1.out" }, endAt);
  }
  if (frameEl) {
    tl.to(frameEl, { opacity: 0, duration: 0.07, ease: "power2.inOut" }, endAt);
  }
}

interface SubComponentSwarmOptions {
  startAt: number;
  fromX: number;
  fromY: number;
  fromRot: number;
  fromScale: number;
  entryOffset: Point2D;
  exitOffset: Point2D;
  arcBend: number;
  resize: {
    startW: number;
    startH: number;
    endW: number;
    endH: number;
    suffix?: string;
  };
}

/**
 * Attaches the 5-stage Figma choreography (Approach -> Select -> Drag -> Resize -> Drop)
 * to any dissected sub-component inside a card (cover photo, labels, tech chips, buttons).
 */
function attachSubComponentSwarm(
  tl: gsap.core.Timeline,
  el: HTMLElement | null,
  opts: SubComponentSwarmOptions,
) {
  if (!el) return;
  const sel = el.querySelector<HTMLElement>("[data-figma-selection]");
  const readout = sel?.querySelector<HTMLElement>("[data-size-readout]");
  const cursor = el.querySelector<HTMLElement>("[data-swarm-cursor]");
  const pulse = cursor?.querySelector<HTMLElement>("[data-click-pulse]");

  const elW = el.offsetWidth || opts.resize.endW;
  const elH = el.offsetHeight || opts.resize.endH;
  const grabPt = { x: Math.min(20, elW * 0.25), y: Math.min(14, elH * 0.35) };
  const entryPt = {
    x: grabPt.x + opts.entryOffset.x,
    y: grabPt.y + opts.entryOffset.y,
  };
  const cornerPt = { x: elW, y: elH };
  const exitPt = {
    x: cornerPt.x + opts.exitOffset.x,
    y: cornerPt.y + opts.exitOffset.y,
  };

  const suffix = opts.resize.suffix ?? "";
  const sizeCounter = { w: opts.resize.startW, h: opts.resize.startH };
  const renderSize = () => {
    if (readout) {
      readout.textContent = `${Math.round(sizeCounter.w)} × ${Math.round(sizeCounter.h)}${suffix}`;
    }
  };
  renderSize();

  gsap.set(el, {
    x: opts.fromX,
    y: opts.fromY,
    rotation: opts.fromRot,
    scale: opts.fromScale,
    opacity: 0.18,
    transformOrigin: "top left",
  });
  if (sel) gsap.set(sel, { opacity: 0 });

  const s = opts.startAt;

  // 1. Approach along curved wobbly path
  if (cursor) {
    gsap.set(cursor, { x: entryPt.x, y: entryPt.y, opacity: 0 });
    tl.to(
      cursor,
      {
        keyframes: buildCurvedPath(entryPt, grabPt, {
          arcBend: opts.arcBend,
          wobbleAmp: 5,
          steps: 5,
          totalDuration: 0.13,
          opacityFrom: 0,
          opacityTo: 1,
        }),
        ease: "none",
      },
      s,
    );
  }

  // 2. Select (click pulse + blue 8-handle selection box + size pill)
  if (pulse) {
    tl.fromTo(
      pulse,
      { scale: 0.25, opacity: 0.95 },
      { scale: 1.8, opacity: 0, duration: 0.08, ease: "power2.out" },
      s + 0.12,
    );
  }
  if (sel) {
    tl.to(sel, { opacity: 1, duration: 0.05, ease: "power1.out" }, s + 0.13);
  }

  // 3. Drag into final position (size pill stays fixed during drag)
  tl.to(
    el,
    {
      x: 0,
      y: 0,
      rotation: 0,
      opacity: 1,
      duration: 0.25,
      ease: "power2.inOut",
    },
    s + 0.16,
  );

  // 4. Resize: cursor glides to exact bottom-right corner handle and pulls to scale: 1
  // while size pill ticks live
  if (cursor) {
    tl.to(
      cursor,
      {
        keyframes: buildCurvedPath(grabPt, cornerPt, {
          arcBend: -opts.arcBend * 0.65,
          wobbleAmp: 3.5,
          steps: 4,
          totalDuration: 0.07,
        }),
        ease: "none",
      },
      s + 0.39,
    );
  }

  tl.to(
    el,
    { scale: 1, duration: 0.16, ease: "power2.out" },
    s + 0.45,
  ).to(
    sizeCounter,
    {
      w: opts.resize.endW,
      h: opts.resize.endH,
      duration: 0.16,
      ease: "power2.out",
      onUpdate: renderSize,
    },
    s + 0.45,
  );

  // 5. Drop snap + fade out selection box + curved cursor exit
  tl.to(
    el,
    { scale: 1.012, duration: 0.03, ease: "power1.out" },
    s + 0.61,
  ).to(
    el,
    { scale: 1, duration: 0.04, ease: "power1.inOut" },
    s + 0.64,
  );

  if (sel) {
    tl.to(sel, { opacity: 0, duration: 0.09, ease: "power2.inOut" }, s + 0.62);
  }
  if (cursor) {
    tl.to(
      cursor,
      {
        keyframes: buildCurvedPath(cornerPt, exitPt, {
          arcBend: opts.arcBend * 0.75,
          wobbleAmp: 4.5,
          steps: 5,
          totalDuration: 0.13,
          opacityFrom: 1,
          opacityTo: 0,
        }),
        ease: "none",
      },
      s + 0.63,
    );
  }
}

function resetTypedBlocks(root: HTMLElement) {
  const blocks = root.querySelectorAll<HTMLElement>("[data-typed-block]");
  blocks.forEach((block) => {
    const fullText = block.dataset.fullText ?? "";
    const outputEl = block.querySelector<HTMLElement>("[data-typed-output]");
    const caretEl = block.querySelector<HTMLElement>("[data-typing-caret]");
    const frameEl = block.querySelector<HTMLElement>("[data-text-frame]");
    gsap.set(block, { clearProps: "all" });
    if (outputEl) outputEl.textContent = fullText;
    if (caretEl) gsap.set(caretEl, { opacity: 0 });
    if (frameEl) gsap.set(frameEl, { opacity: 0, scale: 1 });
  });
}

type FilterOption = "All" | ProjectCategory;

const FILTER_OPTIONS: FilterOption[] = [
  "All",
  "AI Engineering",
  "AI Automation",
  "Web & UI",
];

/**
 * 4 additional free-roaming multiplayer cursors that swoop along curved,
 * slightly wobbly paths across the Figma canvas while components build.
 */
const AMBIENT_SWARM_CURSORS = [
  {
    id: "roam-1",
    label: "Alex",
    color: FIGMA_COLORS[1], // Purple
    anchor: "top-[10%] left-[3%]",
    waypoints: [
      { x: -40, y: -30 },
      { x: 180, y: 120 },
      { x: 90, y: 310 },
      { x: 260, y: 460 },
      { x: 340, y: 380 },
    ],
    arcBend: 46,
    wobbleAmp: 9,
  },
  {
    id: "roam-2",
    label: "Maya",
    color: FIGMA_COLORS[2], // Green
    anchor: "top-[28%] right-[4%]",
    waypoints: [
      { x: 50, y: -20 },
      { x: -160, y: 90 },
      { x: -95, y: 260 },
      { x: -240, y: 390 },
      { x: -310, y: 320 },
    ],
    arcBend: -42,
    wobbleAmp: 8,
  },
  {
    id: "roam-3",
    label: "Kai",
    color: FIGMA_COLORS[4], // Pink
    anchor: "top-[54%] left-[4%]",
    waypoints: [
      { x: -50, y: 20 },
      { x: 150, y: -60 },
      { x: 240, y: 140 },
      { x: 130, y: 290 },
      { x: 280, y: 360 },
    ],
    arcBend: -38,
    wobbleAmp: 10,
  },
  {
    id: "roam-4",
    label: "Nova",
    color: FIGMA_COLORS[5], // Teal
    anchor: "bottom-[16%] right-[5%]",
    waypoints: [
      { x: 60, y: 30 },
      { x: -140, y: -70 },
      { x: -210, y: 55 },
      { x: -90, y: -120 },
      { x: -250, y: -180 },
    ],
    arcBend: 40,
    wobbleAmp: 9,
  },
] as const;

const CARD_SWARM_AGENTS = [
  {
    cardName: "Layout",
    cardColor: FIGMA_COLORS[0], // Blue
    slotName: "Cover",
    slotColor: FIGMA_COLORS[3], // Coral
    metaName: "Meta",
    metaColor: FIGMA_COLORS[5], // Teal
    techName: "Stack",
    techColor: FIGMA_COLORS[6], // Amber
    ctaName: "CTA",
    ctaColor: FIGMA_COLORS[2], // Green
    repoName: "Repo",
    repoColor: FIGMA_COLORS[8], // Red-Orange
    titleTypist: { label: "Copy", color: FIGMA_COLORS[1] }, // Purple
    taglineTypist: { label: "Writer", color: FIGMA_COLORS[2] }, // Green
    summaryTypist: { label: "Editor", color: FIGMA_COLORS[4] }, // Pink
    startW: 856,
    startH: 320,
    endW: 1020,
    endH: 382,
  },
  {
    cardName: "Builder",
    cardColor: FIGMA_COLORS[6], // Amber
    slotName: "Frame",
    slotColor: FIGMA_COLORS[1], // Purple
    metaName: "Badge",
    metaColor: FIGMA_COLORS[4], // Pink
    techName: "Chips",
    techColor: FIGMA_COLORS[9], // Lime
    ctaName: "Action",
    ctaColor: FIGMA_COLORS[0], // Blue
    repoName: "Git",
    repoColor: FIGMA_COLORS[3], // Coral
    titleTypist: { label: "Docs", color: FIGMA_COLORS[5] }, // Teal
    taglineTypist: { label: "Text", color: FIGMA_COLORS[3] }, // Coral
    summaryTypist: { label: "Draft", color: FIGMA_COLORS[0] }, // Blue
    startW: 856,
    startH: 320,
    endW: 1020,
    endH: 382,
  },
  {
    cardName: "Motion",
    cardColor: FIGMA_COLORS[2], // Green
    slotName: "Vector",
    slotColor: FIGMA_COLORS[4], // Pink
    metaName: "Tags",
    metaColor: FIGMA_COLORS[0], // Blue
    techName: "Pills",
    techColor: FIGMA_COLORS[7], // Violet
    ctaName: "Button",
    ctaColor: FIGMA_COLORS[3], // Coral
    repoName: "Code",
    repoColor: FIGMA_COLORS[5], // Teal
    titleTypist: { label: "Copy", color: FIGMA_COLORS[0] }, // Blue
    taglineTypist: { label: "Note", color: FIGMA_COLORS[6] }, // Amber
    summaryTypist: { label: "Edit", color: FIGMA_COLORS[7] }, // Violet
    startW: 856,
    startH: 320,
    endW: 1020,
    endH: 382,
  },
  {
    cardName: "Grid",
    cardColor: FIGMA_COLORS[8], // Red-Orange
    slotName: "Spec",
    slotColor: FIGMA_COLORS[5], // Teal
    metaName: "Label",
    metaColor: FIGMA_COLORS[6], // Amber
    techName: "Tech",
    techColor: FIGMA_COLORS[2], // Green
    ctaName: "Click",
    ctaColor: FIGMA_COLORS[1], // Purple
    repoName: "Src",
    repoColor: FIGMA_COLORS[4], // Pink
    titleTypist: { label: "Type", color: FIGMA_COLORS[1] }, // Purple
    taglineTypist: { label: "Sync", color: FIGMA_COLORS[9] }, // Lime
    summaryTypist: { label: "Docs", color: FIGMA_COLORS[3] }, // Coral
    startW: 856,
    startH: 320,
    endW: 1020,
    endH: 382,
  },
  {
    cardName: "Studio",
    cardColor: FIGMA_COLORS[7], // Violet
    slotName: "Render",
    slotColor: FIGMA_COLORS[9], // Lime
    metaName: "Chip",
    metaColor: FIGMA_COLORS[3], // Coral
    techName: "Tags",
    techColor: FIGMA_COLORS[0], // Blue
    ctaName: "Link",
    ctaColor: FIGMA_COLORS[5], // Teal
    repoName: "Dev",
    repoColor: FIGMA_COLORS[6], // Amber
    titleTypist: { label: "Writer", color: FIGMA_COLORS[4] }, // Pink
    taglineTypist: { label: "Copy", color: FIGMA_COLORS[0] }, // Blue
    summaryTypist: { label: "Text", color: FIGMA_COLORS[6] }, // Amber
    startW: 856,
    startH: 320,
    endW: 1020,
    endH: 382,
  },
] as const;

/**
 * Projects section inside a Figma-style canvas where a swarm of colorful
 * multiplayer cursors flies in along curved paths, selects each component with
 * an 8-handle blue box + live size pill, drags it into place, resizes it, and
 * drops it with overlapping timing as the user scrolls.
 */
export function ProjectsSection() {
  const [activeCategory, setActiveCategory] = useState<FilterOption>("All");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null,
  );
  const sectionRef = useRef<HTMLElement>(null);
  const ambientStageRef = useRef<HTMLDivElement>(null);
  const headerStageRef = useRef<HTMLDivElement>(null);
  const cardsStageRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (!dropdownOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDropdownOpen(false);
      }
    };

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [dropdownOpen]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === "All") return PROJECTS;
    return PROJECTS.filter((project) => project.category === activeCategory);
  }, [activeCategory]);

  // 1. Free-roaming curved multiplayer cursors across the Figma canvas
  useEffect(() => {
    const section = sectionRef.current;
    const ambientStage = ambientStageRef.current;
    if (!section || !ambientStage) return;

    const roamerEls = gsap.utils.toArray<HTMLElement>(
      "[data-roam-cursor]",
      ambientStage,
    );

    if (prefersReducedMotion) {
      gsap.set(roamerEls, { opacity: 0 });
      return;
    }

    const ctx = gsap.context(() => {
      roamerEls.forEach((el, idx) => {
        const config = AMBIENT_SWARM_CURSORS[idx];
        if (!config) return;

        const pts = config.waypoints;
        const segments = [
          ...buildCurvedPath(pts[0], pts[1], {
            arcBend: config.arcBend,
            wobbleAmp: config.wobbleAmp,
            steps: 6,
            totalDuration: 0.25,
            opacityFrom: 0,
            opacityTo: 0.9,
          }),
          ...buildCurvedPath(pts[1], pts[2], {
            arcBend: -config.arcBend * 0.85,
            wobbleAmp: config.wobbleAmp,
            steps: 6,
            totalDuration: 0.25,
            opacityFrom: 0.9,
            opacityTo: 0.85,
          }),
          ...buildCurvedPath(pts[2], pts[3], {
            arcBend: config.arcBend * 0.9,
            wobbleAmp: config.wobbleAmp,
            steps: 6,
            totalDuration: 0.25,
            opacityFrom: 0.85,
            opacityTo: 0.78,
          }),
          ...buildCurvedPath(pts[3], pts[4], {
            arcBend: -config.arcBend * 0.6,
            wobbleAmp: config.wobbleAmp * 0.8,
            steps: 6,
            totalDuration: 0.25,
            opacityFrom: 0.78,
            opacityTo: 0,
          }),
        ];

        gsap.set(el, { x: pts[0].x, y: pts[0].y, opacity: 0 });
        gsap.to(el, {
          keyframes: segments,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 92%",
            end: "bottom 15%",
            scrub: 1.1,
            invalidateOnRefresh: true,
          },
        });
      });
    }, ambientStageRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  // 2. Header + Filter Bar 5-stage Swarm Rebuild (Approach -> Select -> Drag -> Resize -> Drop)
  useEffect(() => {
    const headerStage = headerStageRef.current;
    if (!headerStage) return;

    const headingEl =
      headerStage.querySelector<HTMLElement>("[data-header-box]");
    const headingSel = headerStage.querySelector<HTMLElement>(
      '[data-figma-selection="header"]',
    );
    const headingReadout = headingSel?.querySelector<HTMLElement>(
      "[data-size-readout]",
    );
    const headingCursor = headerStage.querySelector<HTMLElement>(
      '[data-swarm-cursor="header"]',
    );
    const headingPulse =
      headingCursor?.querySelector<HTMLElement>("[data-click-pulse]");

    const filterEl = headerStage.querySelector<HTMLElement>(
      "[data-header-filter]",
    );
    const filterSel = headerStage.querySelector<HTMLElement>(
      '[data-figma-selection="filter"]',
    );
    const filterCursor = headerStage.querySelector<HTMLElement>(
      '[data-swarm-cursor="filter"]',
    );
    const filterPulse =
      filterCursor?.querySelector<HTMLElement>("[data-click-pulse]");

    if (prefersReducedMotion) {
      if (headingEl) gsap.set(headingEl, { clearProps: "all" });
      if (filterEl) gsap.set(filterEl, { clearProps: "all" });
      if (headingSel) gsap.set(headingSel, { opacity: 0 });
      if (filterSel) gsap.set(filterSel, { opacity: 0 });
      if (headingCursor) gsap.set(headingCursor, { opacity: 0 });
      if (filterCursor) gsap.set(filterCursor, { opacity: 0 });
      if (headingReadout) headingReadout.textContent = "576 × 176";
      resetTypedBlocks(headerStage);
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
        const headDragX = isDesktop ? -84 : -28;
        const headDragY = isDesktop ? 56 : 36;
        const filterDragX = isDesktop ? 92 : 28;
        const filterDragY = isDesktop ? 48 : 30;

        // --- Header Choreography ---
        if (headingEl && headingCursor) {
          const sizeCounter = { w: 484, h: 148 };
          const setHeadingSize = () => {
            if (headingReadout) {
              headingReadout.textContent = `${Math.round(sizeCounter.w)} × ${Math.round(sizeCounter.h)}`;
            }
          };
          setHeadingSize();

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: headerStage,
              start: "top 95%",
              end: "top 28%",
              scrub: 0.9,
              invalidateOnRefresh: true,
            },
          });

          const headW = headingEl.offsetWidth || (isDesktop ? 560 : 320);
          const headH = headingEl.offsetHeight || 168;
          const headGrab = { x: 24, y: 16 };
          const headCorner = { x: headW, y: headH };

          // Initial unbuilt state (scattered, rotated, scaled down)
          gsap.set(headingEl, {
            x: headDragX,
            y: headDragY,
            rotation: -3.2,
            scale: 0.84,
            opacity: 0.22,
            transformOrigin: "top left",
          });
          gsap.set(headingCursor, { x: -140, y: -80, opacity: 0 });

          // Stage 1: Approach along curved wobbly path to grab point
          tl.to(
            headingCursor,
            {
              keyframes: buildCurvedPath(
                { x: -140, y: -80 },
                headGrab,
                {
                  arcBend: -32,
                  wobbleAmp: 6,
                  steps: 6,
                  totalDuration: 0.16,
                  opacityFrom: 0,
                  opacityTo: 1,
                },
              ),
              ease: "none",
            },
            0,
          );

          // Stage 2: Select (click pulse + blue 8-handle selection box + layer highlight)
          if (headingPulse) {
            tl.fromTo(
              headingPulse,
              { scale: 0.25, opacity: 0.95 },
              { scale: 1.9, opacity: 0, duration: 0.09, ease: "power2.out" },
              0.15,
            );
          }
          if (headingSel) {
            tl.to(
              headingSel,
              { opacity: 1, duration: 0.06, ease: "power1.out" },
              0.17,
            );
          }

          // Stage 3: Drag (moves into position; size pill stays fixed at 484 × 148)
          tl.to(
            headingEl,
            {
              x: 0,
              y: 0,
              rotation: 0,
              opacity: 1,
              duration: 0.32,
              ease: "power2.inOut",
            },
            0.22,
          );

          // Overlapping live multiplayer cursor typing on heading & subtitle
          attachTypedReveal(
            tl,
            headingEl.querySelector<HTMLElement>(
              '[data-typed-block="header-title"]',
            ),
            0.22,
            0.4,
          );
          attachTypedReveal(
            tl,
            headingEl.querySelector<HTMLElement>(
              '[data-typed-block="header-desc"]',
            ),
            0.34,
            0.52,
          );

          // Stage 4: Resize (cursor glides to exact bottom-right corner handle, pulls & ticks size pill)
          tl.to(
            headingCursor,
            {
              keyframes: buildCurvedPath(headGrab, headCorner, {
                arcBend: 24,
                wobbleAmp: 4,
                steps: 5,
                totalDuration: 0.09,
              }),
              ease: "none",
            },
            0.52,
          );

          tl.to(
            headingEl,
            {
              scale: 1,
              duration: 0.21,
              ease: "power2.out",
            },
            0.59,
          ).to(
            sizeCounter,
            {
              w: 576,
              h: 176,
              duration: 0.21,
              ease: "power2.out",
              onUpdate: setHeadingSize,
            },
            0.59,
          );

          // Stage 5: Drop settle + fade selection UI + curved fly-off
          tl.to(
            headingEl,
            { scale: 1.008, duration: 0.04, ease: "power1.out" },
            0.8,
          ).to(
            headingEl,
            { scale: 1, duration: 0.05, ease: "power1.inOut" },
            0.84,
          );

          if (headingSel) {
            tl.to(
              headingSel,
              { opacity: 0, duration: 0.12, ease: "power2.inOut" },
              0.82,
            );
          }

          tl.to(
            headingCursor,
            {
              keyframes: buildCurvedPath(
                headCorner,
                { x: headCorner.x + 110, y: headCorner.y - 68 },
                {
                  arcBend: -28,
                  wobbleAmp: 5,
                  steps: 5,
                  totalDuration: 0.16,
                  opacityFrom: 1,
                  opacityTo: 0,
                },
              ),
              ease: "none",
            },
            0.84,
          );
        }

        // --- Filter Bar Choreography (overlaps in time with Header!) ---
        if (filterEl && filterCursor) {
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: headerStage,
              start: "top 92%",
              end: "top 26%",
              scrub: 0.9,
              invalidateOnRefresh: true,
            },
          });

          gsap.set(filterEl, {
            x: filterDragX,
            y: filterDragY,
            rotation: 3.4,
            scale: 0.92,
            opacity: 0.2,
          });
          gsap.set(filterCursor, { x: 140, y: -70, opacity: 0 });

          // Approach
          tl.to(
            filterCursor,
            {
              keyframes: buildCurvedPath(
                { x: 140, y: -70 },
                { x: 0, y: 0 },
                {
                  arcBend: 26,
                  wobbleAmp: 5,
                  steps: 6,
                  totalDuration: 0.18,
                  opacityFrom: 0,
                  opacityTo: 1,
                },
              ),
              ease: "none",
            },
            0.06,
          );

          // Select
          if (filterPulse) {
            tl.fromTo(
              filterPulse,
              { scale: 0.25, opacity: 0.95 },
              { scale: 1.85, opacity: 0, duration: 0.09, ease: "power2.out" },
              0.23,
            );
          }
          if (filterSel) {
            tl.to(filterSel, { opacity: 1, duration: 0.06 }, 0.24);
          }

          // Drag & snap into place
          tl.to(
            filterEl,
            {
              x: 0,
              y: 0,
              rotation: 0,
              scale: 1,
              opacity: 1,
              duration: 0.44,
              ease: "power2.inOut",
            },
            0.28,
          );

          // Drop & exit
          if (filterSel) {
            tl.to(filterSel, { opacity: 0, duration: 0.12 }, 0.76);
          }
          tl.to(
            filterCursor,
            {
              keyframes: buildCurvedPath(
                { x: 0, y: 0 },
                { x: 120, y: -64 },
                {
                  arcBend: -22,
                  wobbleAmp: 5,
                  steps: 5,
                  totalDuration: 0.18,
                  opacityFrom: 1,
                  opacityTo: 0,
                },
              ),
              ease: "none",
            },
            0.78,
          );
        }
      },
      headerStageRef,
    );

    return () => mm.revert();
  }, [prefersReducedMotion]);

  // 3. Project Cards + Inner 16:9 Preview Slots (overlapping Swarm Rebuild)
  useEffect(() => {
    const stage = cardsStageRef.current;
    if (!stage) return;

    const cards = gsap.utils.toArray<HTMLElement>("[data-swarm-card]", stage);

    if (prefersReducedMotion) {
      cards.forEach((card, index) => {
        const agent = CARD_SWARM_AGENTS[index % CARD_SWARM_AGENTS.length];
        gsap.set(card, { clearProps: "all" });
        const sels = card.querySelectorAll<HTMLElement>(
          "[data-figma-selection]",
        );
        const cursors = card.querySelectorAll<HTMLElement>(
          "[data-swarm-cursor]",
        );
        const subParts = card.querySelectorAll<HTMLElement>(
          "[data-sub-component]",
        );
        if (sels.length) gsap.set(sels, { opacity: 0 });
        if (cursors.length) gsap.set(cursors, { opacity: 0 });
        if (subParts.length) gsap.set(subParts, { clearProps: "all" });
        const cardReadout = card.querySelector<HTMLElement>(
          '[data-figma-selection^="card-"] [data-size-readout]',
        );
        if (cardReadout) {
          cardReadout.textContent = `${agent.endW} × ${agent.endH}`;
        }
        resetTypedBlocks(card);
      });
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
        const k = isDesktop ? 1 : 0.42;
        const dragXBase = isDesktop ? 92 : 28;
        const dragYBase = isDesktop ? 64 : 40;

        cards.forEach((card, index) => {
          const agent = CARD_SWARM_AGENTS[index % CARD_SWARM_AGENTS.length];
          const direction = index % 2 === 0 ? -1 : 1;

          const cardSel = card.querySelector<HTMLElement>(
            '[data-figma-selection^="card-"]',
          );
          const cardReadout = cardSel?.querySelector<HTMLElement>(
            "[data-size-readout]",
          );
          const cardCursor = card.querySelector<HTMLElement>(
            '[data-swarm-cursor="card"]',
          );
          const cardPulse =
            cardCursor?.querySelector<HTMLElement>("[data-click-pulse]");

          // Live ticking card shell size counter
          const cardSize = { w: agent.startW, h: agent.startH };
          const setCardSize = () => {
            if (cardReadout) {
              cardReadout.textContent = `${Math.round(cardSize.w)} × ${Math.round(cardSize.h)}`;
            }
          };
          setCardSize();

          // --- Main Card Shell 5-Stage Choreography ---
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: card,
              start: "top 98%",
              end: "top 20%",
              scrub: 0.9,
              invalidateOnRefresh: true,
            },
          });

          gsap.set(card, {
            x: direction * dragXBase,
            y: dragYBase,
            rotation: direction * 2.6,
            scale: 0.86,
            opacity: 0.25,
            transformOrigin: "top left",
          });

          const cardW = card.offsetWidth || (isDesktop ? 920 : 340);
          const cardH = card.offsetHeight || (isDesktop ? 370 : 520);
          const grabPt = {
            x: direction < 0 ? 40 : Math.max(40, cardW - 92),
            y: 18,
          };
          const entryPt = {
            x: grabPt.x + direction * -140,
            y: -90,
          };
          const cornerPt = { x: cardW, y: cardH };

          if (cardCursor) {
            gsap.set(cardCursor, { x: entryPt.x, y: entryPt.y, opacity: 0 });
            tl.to(
              cardCursor,
              {
                keyframes: buildCurvedPath(entryPt, grabPt, {
                  arcBend: direction * 38,
                  wobbleAmp: 7,
                  steps: 7,
                  totalDuration: 0.15,
                  opacityFrom: 0,
                  opacityTo: 1,
                }),
                ease: "none",
              },
              0,
            );
          }

          if (cardPulse) {
            tl.fromTo(
              cardPulse,
              { scale: 0.25, opacity: 0.95 },
              { scale: 2.0, opacity: 0, duration: 0.08, ease: "power2.out" },
              0.14,
            );
          }
          if (cardSel) {
            tl.to(
              cardSel,
              { opacity: 1, duration: 0.06, ease: "power1.out" },
              0.16,
            );
          }

          // Drag card shell into place (shell size stays fixed during move)
          tl.to(
            card,
            {
              x: 0,
              y: 0,
              rotation: 0,
              opacity: 1,
              duration: 0.3,
              ease: "power2.inOut",
            },
            0.2,
          );

          // Resize card shell on corner handle & tick size pill live
          if (cardCursor) {
            tl.to(
              cardCursor,
              {
                keyframes: buildCurvedPath(grabPt, cornerPt, {
                  arcBend: -30,
                  wobbleAmp: 5,
                  steps: 6,
                  totalDuration: 0.09,
                }),
                ease: "none",
              },
              0.49,
            );
          }

          tl.to(
            card,
            { scale: 1, duration: 0.2, ease: "power2.out" },
            0.57,
          ).to(
            cardSize,
            {
              w: agent.endW,
              h: agent.endH,
              duration: 0.2,
              ease: "power2.out",
              onUpdate: setCardSize,
            },
            0.57,
          );

          // Drop settle & cursor exit for card shell
          tl.to(
            card,
            { scale: 1.006, duration: 0.035, ease: "power1.out" },
            0.78,
          ).to(
            card,
            { scale: 1, duration: 0.045, ease: "power1.inOut" },
            0.815,
          );

          if (cardSel) {
            tl.to(
              cardSel,
              { opacity: 0, duration: 0.11, ease: "power2.inOut" },
              0.79,
            );
          }
          if (cardCursor) {
            tl.to(
              cardCursor,
              {
                keyframes: buildCurvedPath(
                  cornerPt,
                  { x: cornerPt.x + 120, y: cornerPt.y - 84 },
                  {
                    arcBend: 34,
                    wobbleAmp: 6,
                    steps: 6,
                    totalDuration: 0.16,
                    opacityFrom: 1,
                    opacityTo: 0,
                  },
                ),
                ease: "none",
              },
              0.8,
            );
          }

          // --- Dissected Sub-Components Flying In From Different Directions ---
          // A. Cover Photo (from top-left / bottom-left)
          attachSubComponentSwarm(
            tl,
            card.querySelector<HTMLElement>('[data-sub-component="preview"]'),
            {
              startAt: 0.05,
              fromX: Math.round((direction < 0 ? -118 : -94) * k),
              fromY: Math.round((direction < 0 ? -74 : 78) * k),
              fromRot: direction < 0 ? -4.2 : 3.8,
              fromScale: 0.8,
              entryOffset: { x: -85, y: -62 },
              exitOffset: { x: 96, y: -56 },
              arcBend: 28,
              resize: {
                startW: 400,
                startH: 225,
                endW: 480,
                endH: 270,
                suffix: " · 16:9",
              },
            },
          );

          // B. Category & Year Labels Row (from top-right)
          attachSubComponentSwarm(
            tl,
            card.querySelector<HTMLElement>('[data-sub-component="meta"]'),
            {
              startAt: 0.11,
              fromX: Math.round((direction < 0 ? 96 : -78) * k),
              fromY: Math.round(-68 * k),
              fromRot: direction < 0 ? 3.4 : -3.2,
              fromScale: 0.86,
              entryOffset: { x: 74, y: -52 },
              exitOffset: { x: 84, y: -44 },
              arcBend: -24,
              resize: {
                startW: 220,
                startH: 24,
                endW: 268,
                endH: 28,
              },
            },
          );

          // C. Text Components flying in from opposite sides while being typed live
          attachTypedReveal(
            tl,
            card.querySelector<HTMLElement>(
              `[data-typed-block="title-${index}"]`,
            ),
            0.22,
            0.34,
            { x: Math.round(52 * -direction * k), y: Math.round(-22 * k) },
          );
          attachTypedReveal(
            tl,
            card.querySelector<HTMLElement>(
              `[data-typed-block="tagline-${index}"]`,
            ),
            0.34,
            0.38,
            { x: Math.round(58 * direction * k), y: Math.round(16 * k) },
          );
          attachTypedReveal(
            tl,
            card.querySelector<HTMLElement>(
              `[data-typed-block="summary-${index}"]`,
            ),
            0.44,
            0.4,
            { x: Math.round(44 * -direction * k), y: Math.round(28 * k) },
          );

          // D. Tech Stack Labels (from right / far-right)
          attachSubComponentSwarm(
            tl,
            card.querySelector<HTMLElement>('[data-sub-component="tech"]'),
            {
              startAt: 0.17,
              fromX: Math.round((direction < 0 ? 112 : -92) * k),
              fromY: Math.round(46 * k),
              fromRot: -2.8,
              fromScale: 0.84,
              entryOffset: { x: 82, y: 36 },
              exitOffset: { x: 90, y: 24 },
              arcBend: 22,
              resize: {
                startW: 320,
                startH: 28,
                endW: 392,
                endH: 32,
              },
            },
          );

          // E. Primary CTA Button ("Inspect Case Study") from bottom-left
          attachSubComponentSwarm(
            tl,
            card.querySelector<HTMLElement>(
              '[data-sub-component="btn-primary"]',
            ),
            {
              startAt: 0.22,
              fromX: Math.round(-84 * k),
              fromY: Math.round(78 * k),
              fromRot: -4.6,
              fromScale: 0.82,
              entryOffset: { x: -72, y: 54 },
              exitOffset: { x: -82, y: 48 },
              arcBend: 26,
              resize: {
                startW: 162,
                startH: 36,
                endW: 196,
                endH: 44,
              },
            },
          );

          // F. Secondary Button ("Repo") from bottom-right
          attachSubComponentSwarm(
            tl,
            card.querySelector<HTMLElement>('[data-sub-component="btn-repo"]'),
            {
              startAt: 0.27,
              fromX: Math.round(92 * k),
              fromY: Math.round(68 * k),
              fromRot: 4.8,
              fromScale: 0.82,
              entryOffset: { x: 78, y: 46 },
              exitOffset: { x: 88, y: -38 },
              arcBend: -26,
              resize: {
                startW: 78,
                startH: 36,
                endW: 96,
                endH: 44,
              },
            },
          );
        });
      },
      cardsStageRef,
    );

    ScrollTrigger.refresh();

    return () => mm.revert();
  }, [activeCategory, filteredProjects.length, prefersReducedMotion]);

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="relative overflow-x-clip border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] py-20 sm:py-28"
    >
      {/* Free-roaming curved multiplayer cursors */}
      <div
        ref={ambientStageRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 hidden overflow-hidden sm:block"
      >
        {AMBIENT_SWARM_CURSORS.map((cursor) => (
          <div
            key={cursor.id}
            data-roam-cursor
            className={`absolute ${cursor.anchor} opacity-0 will-change-transform`}
          >
            <SwarmCursor
              label={cursor.label}
              color={cursor.color}
              size="sm"
            />
          </div>
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div
          ref={headerStageRef}
          className="flex flex-col justify-between gap-6 md:flex-row md:items-end"
        >
          {/* Header Component with 8-handle Blue Selection Box + Live Size Pill */}
          <div
            data-header-box
            className="relative max-w-xl will-change-transform"
          >
            <FigmaSelectionBox initialSize="484 × 148" dataAttr="header" />
            <SwarmCursor
              label="Type"
              color={FIGMA_COLORS[0]}
              showPulse
              dataAttr="header"
              className="absolute top-0 left-0 z-30"
            />

            <p className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-[var(--accent-highlight)]">
              02 / Selected Work
            </p>
            <h2 className="text-3xl font-bold text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
              <SwarmTypedText
                text="Featured Coding Projects"
                cursorLabel="Type"
                cursorColor={FIGMA_COLORS[0]}
                typingId="header-title"
              />
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              <SwarmTypedText
                text="Lorem ipsum dolor sit amet, consectetur adipiscing elit. Filter by discipline or scroll through the builds below."
                cursorLabel="Editor"
                cursorColor={FIGMA_COLORS[1]}
                typingId="header-desc"
              />
            </p>
          </div>

          {/* Filter Bar Component with Blue Selection Box */}
          <div
            data-header-filter
            className="relative z-30 will-change-transform"
          >
                <FigmaSelectionBox
                  initialSize="392 × 50"
                  dataAttr="filter"
                  compact
                />
                <SwarmCursor
                  label="Filter"
                  color={FIGMA_COLORS[3]}
                  showPulse
                  dataAttr="filter"
                  className="absolute top-1 right-4 z-30"
                />

                {/* Mobile Dropdown (matches mobile navigation style) */}
                <div ref={dropdownRef} className="relative md:hidden">
                  <button
                    type="button"
                    aria-haspopup="listbox"
                    aria-expanded={dropdownOpen}
                    aria-label="Filter projects by category"
                    onClick={() => setDropdownOpen((prev) => !prev)}
                    className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2.5 text-sm font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)]"
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full bg-[var(--accent-highlight)]"
                      />
                      <span>{activeCategory}</span>
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className={`h-4 w-4 text-[var(--text-secondary)] transition-transform duration-200 ${
                        dropdownOpen ? "rotate-180" : "rotate-0"
                      }`}
                    />
                  </button>

                  <AnimatePresence>
                    {dropdownOpen ? (
                      <motion.ul
                        role="listbox"
                        aria-label="Project categories"
                        initial={
                          prefersReducedMotion ? false : { opacity: 0, y: -8 }
                        }
                        animate={{ opacity: 1, y: 0 }}
                        exit={
                          prefersReducedMotion ? undefined : { opacity: 0, y: -6 }
                        }
                        transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-x-0 top-[calc(100%+8px)] z-40 flex flex-col gap-1 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2 shadow-[var(--shadow-elevated)]"
                      >
                        {FILTER_OPTIONS.map((option) => {
                          const isSelected = activeCategory === option;
                          return (
                            <li
                              key={option}
                              role="option"
                              aria-selected={isSelected}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveCategory(option);
                                  setDropdownOpen(false);
                                }}
                                className={`flex min-h-[44px] w-full cursor-pointer items-center gap-2.5 rounded-[var(--radius-md)] px-4 text-left text-base font-medium transition-colors ${
                                  isSelected
                                    ? "bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/60 hover:text-[var(--text-primary)]"
                                }`}
                              >
                                {isSelected ? (
                                  <span
                                    aria-hidden="true"
                                    className="h-1.5 w-1.5 rounded-full bg-[var(--accent-highlight)]"
                                  />
                                ) : null}
                                <span>{option}</span>
                              </button>
                            </li>
                          );
                        })}
                      </motion.ul>
                    ) : null}
                  </AnimatePresence>
                </div>

                {/* Desktop Filter Tabs */}
                <div
                  role="tablist"
                  aria-label="Filter projects by category"
                  className="hidden flex-wrap gap-1 rounded-[var(--radius-md)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 md:inline-flex"
                >
                  {FILTER_OPTIONS.map((option) => {
                    const isSelected = activeCategory === option;
                    return (
                      <button
                        key={option}
                        role="tab"
                        type="button"
                        aria-selected={isSelected}
                        onClick={() => setActiveCategory(option)}
                        className={`relative min-h-[40px] cursor-pointer rounded-[var(--radius-sm)] px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm ${
                          isSelected
                            ? "text-[var(--text-inverse)]"
                            : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                        }`}
                      >
                        {isSelected ? (
                          <motion.span
                            layoutId="activeProjectFilter"
                            transition={{
                              type: "spring",
                              stiffness: 380,
                              damping: 32,
                            }}
                            className="absolute inset-0 rounded-[var(--radius-sm)] bg-[var(--text-primary)]"
                          />
                        ) : null}
                        <span className="relative z-10">{option}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Empty state safeguard */}
            {filteredProjects.length === 0 ? (
              <div className="mt-12 flex flex-col items-center justify-center rounded-[var(--radius-xl)] border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center">
                <FolderOpen
                  className="mb-3 h-8 w-8 text-[var(--text-muted)]"
                  aria-hidden="true"
                />
                <p className="text-base font-medium text-[var(--text-primary)]">
                  No projects match this filter yet.
                </p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="mt-4"
                  onClick={() => setActiveCategory("All")}
                >
                  Show all projects
                </Button>
              </div>
            ) : (
              <div
                ref={cardsStageRef}
                className="mt-14 space-y-12 sm:space-y-16"
              >
                {filteredProjects.map((project, index) => {
                  const agent =
                    CARD_SWARM_AGENTS[index % CARD_SWARM_AGENTS.length];

                  return (
                    <article
                      key={project.id}
                      data-swarm-card
                      className="relative rounded-[var(--radius-xl)] border border-[var(--border-strong)] bg-[var(--bg-surface)] p-4 shadow-[var(--shadow-elevated)] transition-colors will-change-transform sm:p-8"
                    >
                      {/* Figma Blue Selection Box (8 handles + live size pill) */}
                      <FigmaSelectionBox
                        initialSize={`${agent.startW} × ${agent.startH}`}
                        dataAttr={`card-${project.indexLabel}`}
                      />

                      {/* Card Grab / Resize Cursor (anchored top-0 left-0 for exact corner tracking) */}
                      <SwarmCursor
                        label={agent.cardName}
                        color={agent.cardColor}
                        showPulse
                        dataAttr="card"
                        className="absolute top-0 left-0 z-30"
                      />

                      <div className="grid items-center gap-6 lg:grid-cols-12 lg:gap-8">
                        {/* Dissected Component A: Cover Photo (16:9) */}
                        <div className="lg:col-span-6">
                          <div
                            data-sub-component="preview"
                            className="relative will-change-transform"
                          >
                            <FigmaSelectionBox
                              initialSize="400 × 225 · 16:9"
                              dataAttr={`slot-${project.indexLabel}`}
                              compact
                            />
                            <SwarmCursor
                              label={agent.slotName}
                              color={agent.slotColor}
                              size="sm"
                              showPulse
                              dataAttr="slot"
                              className="absolute top-0 left-0 z-30"
                            />
                            <div className="overflow-hidden rounded-[var(--radius-lg)]">
                              {project.images && project.images.length > 0 ? (
                                <ProjectMediaGallery images={project.images} />
                              ) : (
                                <ProjectPlaceholder
                                  variant={project.placeholderVariant}
                                  indexLabel={project.indexLabel}
                                />
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Project Copy & Dissected Sub-Components */}
                        <div className="lg:col-span-6">
                          {/* Dissected Component B: Category & Year Labels */}
                          <div
                            data-sub-component="meta"
                            className="relative mb-3 flex flex-wrap items-center gap-2 will-change-transform"
                          >
                            <FigmaSelectionBox
                              initialSize="220 × 24"
                              dataAttr={`meta-${project.indexLabel}`}
                              compact
                            />
                            <SwarmCursor
                              label={agent.metaName}
                              color={agent.metaColor}
                              size="sm"
                              showPulse
                              dataAttr="meta"
                              className="absolute top-0 left-0 z-30"
                            />
                            <Badge variant="accent">{project.category}</Badge>
                            <Badge variant="subtle">{project.year}</Badge>
                            <span className="ml-auto font-mono text-xs text-[var(--text-muted)]">
                              #{project.indexLabel}
                            </span>
                          </div>

                          <h3 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                            <SwarmTypedText
                              text={project.title}
                              cursorLabel={agent.titleTypist.label}
                              cursorColor={agent.titleTypist.color}
                              typingId={`title-${index}`}
                            />
                          </h3>

                          <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
                            <SwarmTypedText
                              text={project.tagline}
                              cursorLabel={agent.taglineTypist.label}
                              cursorColor={agent.taglineTypist.color}
                              typingId={`tagline-${index}`}
                            />
                          </p>

                          <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
                            <SwarmTypedText
                              text={project.summary}
                              cursorLabel={agent.summaryTypist.label}
                              cursorColor={agent.summaryTypist.color}
                              typingId={`summary-${index}`}
                            />
                          </p>

                          {/* Dissected Component D: Tech Stack Labels */}
                          <div
                            data-sub-component="tech"
                            className="relative mt-5 flex flex-wrap gap-2 will-change-transform"
                          >
                            <FigmaSelectionBox
                              initialSize="320 × 28"
                              dataAttr={`tech-${project.indexLabel}`}
                              compact
                            />
                            <SwarmCursor
                              label={agent.techName}
                              color={agent.techColor}
                              size="sm"
                              showPulse
                              dataAttr="tech"
                              className="absolute top-0 left-0 z-30"
                            />
                            {project.techStack.map((tech) => (
                              <Badge key={tech} variant="default">
                                {tech}
                              </Badge>
                            ))}
                          </div>

                          {/* Dissected Components E & F: Individual Action Buttons */}
                          <div className="mt-6 flex flex-wrap items-center gap-3">
                            <div
                              data-sub-component="btn-primary"
                              className="relative inline-flex will-change-transform"
                            >
                              <FigmaSelectionBox
                                initialSize="162 × 36"
                                dataAttr={`cta-${project.indexLabel}`}
                                compact
                              />
                              <SwarmCursor
                                label={agent.ctaName}
                                color={agent.ctaColor}
                                size="sm"
                                showPulse
                                dataAttr="cta"
                                className="absolute top-0 left-0 z-30"
                              />
                              <Button
                                variant="primary"
                                size="md"
                                onClick={() => setSelectedProject(project)}
                              >
                                <span>Inspect Case Study</span>
                                <ArrowUpRight
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                              </Button>
                            </div>

                            <div
                              data-sub-component="btn-repo"
                              className="relative inline-flex will-change-transform"
                            >
                              <FigmaSelectionBox
                                initialSize="78 × 36"
                                dataAttr={`repo-${project.indexLabel}`}
                                compact
                              />
                              <SwarmCursor
                                label={agent.repoName}
                                color={agent.repoColor}
                                size="sm"
                                showPulse
                                dataAttr="repo"
                                className="absolute top-0 left-0 z-30"
                              />
                              <Button
                                href={project.repoUrl}
                                target="_blank"
                                rel="noreferrer"
                                variant="ghost"
                                size="md"
                                aria-label={`View ${project.title} source code on GitHub`}
                              >
                                <Github
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                                <span>Repo</span>
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
      </div>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
