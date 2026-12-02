"use client";

export const FIGMA_COLORS = [
  "#0d99ff", // Figma Blue
  "#9747ff", // Purple
  "#14ae5c", // Green
  "#ff7262", // Coral
  "#ec4899", // Pink
  "#00b8d9", // Teal
  "#f59e0b", // Amber
  "#a855f7", // Violet
  "#f24822", // Red-Orange
  "#84cc16", // Lime
] as const;

export interface Point2D {
  x: number;
  y: number;
}

export interface CurvedPathOptions {
  /** Perpendicular arc height (positive or negative). */
  arcBend?: number;
  /** Subtle organic hand-drawn wobble amplitude in px. */
  wobbleAmp?: number;
  /** Number of wobble oscillations along the flight. */
  wobbleFreq?: number;
  /** Number of keyframe segments (higher = smoother curve). */
  steps?: number;
  /** Total keyframe duration across all segments. */
  totalDuration?: number;
  /** Optional opacity start/end interpolation along the path. */
  opacityFrom?: number;
  opacityTo?: number;
}

export interface PathKeyframe {
  x: number;
  y: number;
  duration: number;
  opacity?: number;
}

/**
 * Generates smooth GSAP keyframes tracing a curved, slightly wobbly quadratic
 * Bezier path between two points so multiplayer cursors move organically.
 */
export function buildCurvedPath(
  from: Point2D,
  to: Point2D,
  options: CurvedPathOptions = {},
): PathKeyframe[] {
  const {
    arcBend = 34,
    wobbleAmp = 5,
    wobbleFreq = 2,
    steps = 8,
    totalDuration = 0.2,
    opacityFrom,
    opacityTo,
  } = options;

  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;

  // Quadratic control point offset perpendicular to the chord
  const cx = (from.x + to.x) / 2 + nx * arcBend;
  const cy = (from.y + to.y) / 2 + ny * arcBend;

  const stepDuration = totalDuration / steps;
  const frames: PathKeyframe[] = [];

  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;

    // Quadratic Bezier point
    let x = inv * inv * from.x + 2 * inv * t * cx + t * t * to.x;
    let y = inv * inv * from.y + 2 * inv * t * cy + t * t * to.y;

    // Subtle sinusoidal hand-drawn wobble tapering to 0 at endpoints
    const wobble =
      Math.sin(t * Math.PI * wobbleFreq) * Math.sin(t * Math.PI) * wobbleAmp;
    x += nx * wobble;
    y += ny * wobble;

    const frame: PathKeyframe = {
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      duration: stepDuration,
    };

    if (opacityFrom !== undefined && opacityTo !== undefined) {
      frame.opacity =
        Math.round((opacityFrom + (opacityTo - opacityFrom) * t) * 100) / 100;
    }

    frames.push(frame);
  }

  return frames;
}

interface SwarmCursorProps {
  label: string;
  color: string;
  size?: "sm" | "md";
  showPulse?: boolean;
  className?: string;
  dataAttr?: string;
}

/**
 * Figma-style multiplayer arrow cursor with distinct color pill and optional click pulse.
 */
export function SwarmCursor({
  label,
  color,
  size = "md",
  showPulse = false,
  className = "",
  dataAttr,
}: SwarmCursorProps) {
  const isSmall = size === "sm";

  return (
    <div
      aria-hidden="true"
      data-swarm-cursor={dataAttr}
      className={`pointer-events-none select-none will-change-transform ${className}`}
    >
      <div className="relative inline-flex items-start">
        {/* Click pulse ring at the cursor tip */}
        {showPulse ? (
          <span
            data-click-pulse
            className="pointer-events-none absolute -top-2 -left-2 h-5 w-5 rounded-full border-2 border-[#0d99ff] opacity-0 will-change-transform"
          />
        ) : null}

        <svg
          width={isSmall ? 16 : 19}
          height={isSmall ? 18 : 21}
          viewBox="0 0 18 20"
          fill="none"
          className="shrink-0 drop-shadow-[0_3px_8px_rgba(0,0,0,0.55)]"
        >
          <path
            d="M1.5 1.5L7.1 17.5L9.8 11.2L16.2 8.7L1.5 1.5Z"
            fill={color}
            stroke="#ffffff"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>

        <span
          style={{ backgroundColor: color }}
          className={`rounded-[3px] font-mono leading-tight font-semibold tracking-wide whitespace-nowrap text-white shadow-[0_4px_12px_rgba(0,0,0,0.45)] ${
            isSmall
              ? "mt-3 -ml-0.5 px-1.5 py-0.5 text-[9px]"
              : "mt-3.5 -ml-0.5 px-2 py-0.5 text-[10px]"
          }`}
        >
          {label}
        </span>
      </div>
    </div>
  );
}

interface FigmaSelectionBoxProps {
  initialSize: string;
  dataAttr: string;
  compact?: boolean;
  className?: string;
}

/**
 * Figma blue (#0d99ff) selection box with 8 square handles (4 corners + 4 edge midpoints)
 * and a centered blue dimension pill below the box whose text updates live during resize.
 */
export function FigmaSelectionBox({
  initialSize,
  dataAttr,
  compact = false,
  className = "",
}: FigmaSelectionBoxProps) {
  const handleSize = compact ? "h-2 w-2" : "h-2.5 w-2.5";

  return (
    <div
      aria-hidden="true"
      data-figma-selection={dataAttr}
      className={`pointer-events-none absolute -inset-[2px] z-20 border-[1.5px] border-[#0d99ff] opacity-0 will-change-[opacity,transform] ${className}`}
    >
      {/* 4 Corner Handles */}
      <span
        className={`absolute -top-[5px] -left-[5px] ${handleSize} border-[1.5px] border-[#0d99ff] bg-white`}
      />
      <span
        className={`absolute -top-[5px] -right-[5px] ${handleSize} border-[1.5px] border-[#0d99ff] bg-white`}
      />
      <span
        className={`absolute -bottom-[5px] -left-[5px] ${handleSize} border-[1.5px] border-[#0d99ff] bg-white`}
      />
      <span
        className={`absolute -right-[5px] -bottom-[5px] ${handleSize} border-[1.5px] border-[#0d99ff] bg-white`}
      />

      {/* 4 Edge Midpoint Handles */}
      <span
        className={`absolute -top-[5px] left-1/2 -translate-x-1/2 ${handleSize} border-[1.5px] border-[#0d99ff] bg-white`}
      />
      <span
        className={`absolute -bottom-[5px] left-1/2 -translate-x-1/2 ${handleSize} border-[1.5px] border-[#0d99ff] bg-white`}
      />
      <span
        className={`absolute top-1/2 -left-[5px] -translate-y-1/2 ${handleSize} border-[1.5px] border-[#0d99ff] bg-white`}
      />
      <span
        className={`absolute top-1/2 -right-[5px] -translate-y-1/2 ${handleSize} border-[1.5px] border-[#0d99ff] bg-white`}
      />

      {/* Centered Figma Blue Size Pill below the selection box */}
      <div
        data-size-pill
        className="absolute -bottom-7 left-1/2 -translate-x-1/2 rounded-[3px] bg-[#0d99ff] px-2 py-0.5 font-mono text-[10px] leading-tight font-semibold tracking-tight whitespace-nowrap text-white shadow-[0_4px_12px_rgba(13,153,255,0.4)]"
      >
        <span data-size-readout>{initialSize}</span>
      </div>
    </div>
  );
}

interface SwarmTypedTextProps {
  text: string;
  cursorLabel: string;
  cursorColor: string;
  typingId: string;
}

/**
 * Layout-locked multiplayer live-typing text block with an inline colored caret
 * and floating cursor name flag that tracks each character as GSAP scrubs progress.
 */
export function SwarmTypedText({
  text,
  cursorLabel,
  cursorColor,
  typingId,
}: SwarmTypedTextProps) {
  return (
    <span
      data-typed-block={typingId}
      data-full-text={text}
      className="relative block"
    >
      <span className="sr-only">{text}</span>

      {/* Text component bounding frame while being typed */}
      <span
        aria-hidden="true"
        data-text-frame
        className="pointer-events-none absolute -inset-x-1.5 -inset-y-1 z-10 border border-[#0d99ff] bg-[#0d99ff]/[0.04] opacity-0 will-change-[opacity,transform]"
      >
        <span className="absolute -top-[3.5px] -left-[3.5px] h-1.5 w-1.5 border border-[#0d99ff] bg-white" />
        <span className="absolute -top-[3.5px] -right-[3.5px] h-1.5 w-1.5 border border-[#0d99ff] bg-white" />
        <span className="absolute -bottom-[3.5px] -left-[3.5px] h-1.5 w-1.5 border border-[#0d99ff] bg-white" />
        <span className="absolute -right-[3.5px] -bottom-[3.5px] h-1.5 w-1.5 border border-[#0d99ff] bg-white" />
        <span
          data-text-size
          className="absolute right-0 -bottom-4 rounded-[2px] bg-[#0d99ff] px-1.5 py-[1px] font-mono text-[8px] leading-tight font-semibold tracking-tight whitespace-nowrap text-white shadow-[0_2px_8px_rgba(13,153,255,0.35)]"
        >
          TEXT
        </span>
      </span>

      {/* Invisible spacer locking exact wrapped height to avoid layout shifts */}
      <span aria-hidden="true" className="invisible block select-none">
        {text}
      </span>

      {/* Live typed characters + inline collaborative caret with name flag */}
      <span aria-hidden="true" className="absolute inset-0 z-20 block">
        <span data-typed-output>{text}</span>
        <span
          data-typing-caret
          style={{ backgroundColor: cursorColor }}
          className="relative ml-[1px] inline-block h-[0.95em] w-[2px] align-[-0.12em] opacity-0 will-change-[opacity]"
        >
          <span
            style={{ backgroundColor: cursorColor }}
            className="pointer-events-none absolute -top-4 left-0 rounded-[2px] px-1.5 py-[1px] font-mono text-[9px] leading-tight font-semibold tracking-wide whitespace-nowrap text-white shadow-[0_3px_10px_rgba(0,0,0,0.45)]"
          >
            {cursorLabel}
          </span>
        </span>
      </span>
    </span>
  );
}
