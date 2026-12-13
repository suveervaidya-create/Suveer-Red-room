"use client";

import { Plus } from "lucide-react";
import type { CSSProperties } from "react";
import { useParallax } from "@/hooks/useScrollPhysics";

export type WorkPlaceholderProps = {
  title: string;
  subtitle: string;
  aspectLabel: string;
  /** Where the upload prompt sits inside the frame. */
  contentPosition?: "center" | "bottom";
  /** Stacked is the default; inline suits wide 3:1 slots. */
  layout?: "stacked" | "inline";
  /** Minimal icon-only treatment for tiny 1:1 avatar slots. */
  dense?: boolean;
  /** Hide the upload icon when another focal badge overlays the frame. */
  showIcon?: boolean;
  /** Hide the ratio pill when the slot already carries a ratio caption. */
  showRatio?: boolean;
  /** Glide the inner texture on scroll for depth. */
  parallax?: boolean;
  className?: string;
};

const FINE_GRID: CSSProperties = {
  backgroundImage:
    "linear-gradient(to right, rgba(245,242,237,0.06) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,242,237,0.06) 1px, transparent 1px)",
  backgroundSize: "28px 28px",
};

function CropMarks() {
  return (
    <>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-2 top-2 h-3 w-3 border-l border-t border-ink/25"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-2 top-2 h-3 w-3 border-r border-t border-ink/25"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 left-2 h-3 w-3 border-b border-l border-ink/25"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2 right-2 h-3 w-3 border-b border-r border-ink/25"
      />
    </>
  );
}

export default function WorkPlaceholder({
  title,
  subtitle,
  aspectLabel,
  contentPosition = "center",
  layout = "stacked",
  dense = false,
  showIcon = true,
  showRatio = true,
  parallax = false,
  className = "",
}: WorkPlaceholderProps) {
  const mediaRef = useParallax<HTMLDivElement>({
    strength: 0.05,
    scale: 1.08,
    maxShift: 32,
    enabled: parallax,
  });

  const iconSize = dense
    ? "h-6 w-6"
    : layout === "inline"
      ? "h-7 w-7"
      : "h-9 w-9 sm:h-10 sm:w-10";

  const badgeSize = dense
    ? "h-3 w-3"
    : layout === "inline"
      ? "h-3.5 w-3.5"
      : "h-4 w-4";

  return (
    <div
      className={`relative h-full w-full overflow-hidden rounded-[inherit] border border-line bg-canvas/50 transition-colors duration-500 ${className}`}
      role="img"
      aria-label={`${title}. ${subtitle}. Draft slot, ${aspectLabel} aspect ratio.`}
    >
      {/* Inner media layer — glides on scroll when parallax is enabled */}
      <div
        ref={mediaRef}
        aria-hidden="true"
        className="absolute inset-0 will-change-transform"
      >
        <div
          className="absolute inset-0 opacity-70 transition-transform duration-[1200ms] ease-cinema group-hover:scale-[1.04]"
          style={FINE_GRID}
        />
        <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-paper/70 to-transparent" />
      </div>

      <CropMarks />

      {/* Aspect ratio pill */}
      {showRatio ? (
        <span
          className={`absolute right-2.5 top-2.5 z-10 rounded-full border border-line bg-card/90 font-medium uppercase tracking-[0.14em] text-ink/45 ${
            dense ? "px-1.5 text-[6.5px]" : "px-2 py-0.5 text-[8.5px]"
          }`}
        >
          {aspectLabel}
        </span>
      ) : null}

      {layout === "inline" && !dense ? (
        <div className="relative z-[1] flex h-full w-full items-center gap-2.5 px-3.5">
          {showIcon ? (
            <span
              className={`grid shrink-0 place-items-center rounded-full border border-line bg-card text-ink/40 ${iconSize}`}
            >
              <Plus className={badgeSize} strokeWidth={1.5} />
            </span>
          ) : null}
          <div className="min-w-0 flex-1 text-left">
            <p className="truncate text-[8px] font-semibold uppercase leading-tight tracking-[0.12em] text-ink/55 sm:text-[8.5px]">
              {title}
            </p>
            <p className="mt-0.5 truncate text-[7px] leading-tight text-ink/35 sm:text-[7.5px]">
              {subtitle}
            </p>
          </div>
        </div>
      ) : (
        <div
          className={`relative z-[1] flex h-full w-full flex-col items-center px-3 text-center ${
            dense
              ? "justify-center gap-0"
              : contentPosition === "bottom"
                ? "justify-end gap-2 pb-5 pt-10 sm:pb-6"
                : "justify-center gap-2.5"
          }`}
        >
          {showIcon ? (
            <span
              className={`grid place-items-center rounded-full border border-line bg-card text-ink/40 ${iconSize}`}
            >
              <Plus className={badgeSize} strokeWidth={1.5} />
            </span>
          ) : null}

          {dense ? (
            <span className="sr-only">{title}</span>
          ) : (
            <>
              <p className="text-[9px] font-semibold uppercase leading-none tracking-[0.18em] text-ink/55 sm:text-[9.5px]">
                {title}
              </p>
              {subtitle ? (
                <p className="max-w-[220px] text-[8.5px] leading-snug text-ink/35 sm:text-[9px]">
                  {subtitle}
                </p>
              ) : null}
            </>
          )}
        </div>
      )}
    </div>
  );
}
