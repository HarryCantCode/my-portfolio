import { type PlaceholderVariant } from "@/data/portfolio";

interface ProjectPlaceholderProps {
  variant: PlaceholderVariant;
  indexLabel: string;
  className?: string;
}

/**
 * Clean monochrome architectural wireframe placeholder with a single restrained
 * light-orange focal detail.
 */
export function ProjectPlaceholder({
  variant,
  indexLabel,
  className = "",
}: ProjectPlaceholderProps) {
  const highlight = "#e8a87c";
  const ink = "rgba(244, 243, 239, 0.24)";
  const inkMuted = "rgba(244, 243, 239, 0.12)";

  return (
    <div
      aria-hidden="true"
      className={`relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border-subtle)] bg-[var(--bg-canvas)] ${className}`}
    >
      {/* Top chrome hairline */}
      <div className="relative z-10 flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[rgba(244,243,239,0.22)]" />
          <span className="h-2 w-2 rounded-full bg-[rgba(244,243,239,0.14)]" />
          <span className="h-2 w-2 rounded-full bg-[rgba(244,243,239,0.08)]" />
        </div>
        <span className="font-mono text-[11px] tracking-wider text-[var(--text-muted)]">
          SPEC // {indexLabel}
        </span>
      </div>

      {/* Monochrome wireframe diagram */}
      <div className="relative z-10 flex h-[calc(100%-38px)] items-center justify-center p-5">
        {variant === "workflow" && (
          <svg
            viewBox="0 0 360 170"
            className="h-full w-full max-w-[340px]"
            fill="none"
          >
            <rect
              x="16"
              y="62"
              width="78"
              height="46"
              rx="8"
              fill="#111113"
              stroke={ink}
            />
            <rect
              x="140"
              y="22"
              width="86"
              height="44"
              rx="8"
              fill="#111113"
              stroke={ink}
            />
            <rect
              x="140"
              y="102"
              width="86"
              height="44"
              rx="8"
              fill="#111113"
              stroke={inkMuted}
            />
            <rect
              x="266"
              y="62"
              width="78"
              height="46"
              rx="8"
              fill="#111113"
              stroke={highlight}
              strokeOpacity="0.65"
            />
            <path
              d="M94 85 C118 85, 118 44, 140 44"
              stroke={ink}
              strokeWidth="1.5"
              strokeDasharray="4 4"
            />
            <path
              d="M94 85 C118 85, 118 124, 140 124"
              stroke={inkMuted}
              strokeWidth="1.5"
            />
            <path
              d="M226 44 C246 44, 246 85, 266 85"
              stroke={highlight}
              strokeOpacity="0.6"
              strokeWidth="1.5"
            />
            <path
              d="M226 124 C246 124, 246 85, 266 85"
              stroke={inkMuted}
              strokeWidth="1.5"
            />
            <circle cx="55" cy="85" r="5" fill={ink} />
            <circle cx="183" cy="44" r="5" fill={ink} />
            <circle cx="305" cy="85" r="6" fill={highlight} />
          </svg>
        )}

        {variant === "neural" && (
          <svg
            viewBox="0 0 360 170"
            className="h-full w-full max-w-[340px]"
            fill="none"
          >
            <circle
              cx="180"
              cy="85"
              r="56"
              stroke={inkMuted}
              strokeDasharray="5 5"
            />
            <circle cx="180" cy="85" r="34" stroke={ink} />
            <circle cx="180" cy="85" r="11" fill={highlight} />
            {[
              [70, 42],
              [70, 128],
              [290, 42],
              [290, 128],
              [180, 18],
              [180, 152],
            ].map(([cx, cy], idx) => (
              <g key={idx}>
                <line
                  x1="180"
                  y1="85"
                  x2={cx}
                  y2={cy}
                  stroke={inkMuted}
                  strokeWidth="1.25"
                />
                <circle
                  cx={cx}
                  cy={cy}
                  r="6"
                  fill="#111113"
                  stroke={ink}
                  strokeWidth="1.5"
                />
              </g>
            ))}
          </svg>
        )}

        {variant === "canvas" && (
          <div className="grid w-full max-w-[340px] grid-cols-12 gap-3">
            <div className="col-span-8 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
              <div
                className="mb-2.5 h-2 w-14 rounded-full"
                style={{ backgroundColor: highlight }}
              />
              <div className="mb-2 h-2.5 w-4/5 rounded bg-[rgba(244,243,239,0.2)]" />
              <div className="mb-4 h-2 w-3/5 rounded bg-[rgba(244,243,239,0.1)]" />
              <div className="grid grid-cols-2 gap-2">
                <div className="h-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)]" />
                <div className="h-14 rounded border border-[var(--border-subtle)] bg-[var(--bg-elevated)]" />
              </div>
            </div>
            <div className="col-span-4 flex flex-col gap-2.5">
              <div className="h-16 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)]" />
              <div className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)]" />
            </div>
          </div>
        )}

        {variant === "terminal" && (
          <div className="w-full max-w-[340px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 font-mono text-[11px]">
            <div className="mb-2 flex items-center gap-2 text-[var(--text-muted)]">
              <span style={{ color: highlight }}>$</span>
              <span>agent run --pipeline triage</span>
            </div>
            <div className="space-y-1.5 text-[var(--text-secondary)]">
              <div className="flex items-center justify-between">
                <span>[ok] intent.classified</span>
                <span style={{ color: highlight }}>98.4%</span>
              </div>
              <div className="flex items-center justify-between">
                <span>[ok] webhook.dispatched</span>
                <span className="text-[var(--text-muted)]">42ms</span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  className="h-full w-4/5 rounded-full"
                  style={{ backgroundColor: highlight }}
                />
              </div>
            </div>
          </div>
        )}

        {variant === "dashboard" && (
          <div className="w-full max-w-[340px] space-y-2.5">
            <div className="flex gap-2.5">
              <div className="h-14 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                <div
                  className="h-1.5 w-10 rounded-full"
                  style={{ backgroundColor: highlight }}
                />
                <div className="mt-2.5 h-2.5 w-14 rounded bg-[rgba(244,243,239,0.2)]" />
              </div>
              <div className="h-14 flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-2.5">
                <div className="h-1.5 w-12 rounded-full bg-[rgba(244,243,239,0.3)]" />
                <div className="mt-2.5 h-2.5 w-16 rounded bg-[rgba(244,243,239,0.16)]" />
              </div>
            </div>
            <div className="flex h-20 items-end gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              {[42, 68, 54, 88, 72, 95, 64].map((height, idx) => (
                <div
                  key={idx}
                  className="flex-1 rounded-t-sm"
                  style={{
                    height: `${height}%`,
                    backgroundColor:
                      idx === 5 ? highlight : "rgba(244,243,239,0.16)",
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
