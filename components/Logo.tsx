import { BRAND_LOCKUP_SRC, BRAND_MARK_SRC } from "@/lib/brandAssets";
import { site } from "@/lib/site";

/**
 * Brand artwork, supplied by the client and shipped as files:
 *
 *   public/brand/red-room-mark.webp → navigation symbol   (126 × 112, transparent)
 *   public/brand/red-room.webp      → showreel lockup     (1200 × 405, transparent)
 *
 * The paths are constants (lib/brandAssets.ts) so the artwork is always in the
 * sent HTML, on every runtime.
 */

/** Navigation symbol only. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={BRAND_MARK_SRC}
      alt=""
      aria-hidden="true"
      width={126}
      height={112}
      className={className}
    />
  );
}

/** Compact lockup for the navigation bar: symbol plus the stacked wordmark. */
export default function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`flex items-center gap-2 sm:gap-2.5 ${className}`}>
      <LogoMark className="h-6 w-auto shrink-0 sm:h-7" />
      <span aria-hidden="true" className="hidden h-6 w-px bg-ink/15 sm:block" />
      <span className="flex flex-col justify-center leading-none">
        <span className="font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-ink sm:text-[12px]">
          Red Room
        </span>
        <span className="mt-[3px] font-display text-[7.5px] font-medium uppercase tracking-[0.38em] text-ink/55 sm:text-[8px]">
          Picture
        </span>
      </span>
    </span>
  );
}

/** Full brand lockup at the artwork's own proportions (1600 × 540). */
export function BrandLockup({ className = "" }: { className?: string }) {
  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      src={BRAND_LOCKUP_SRC}
      alt={`${site.name} — create, capture, grow`}
      width={1200}
      height={405}
      className={`h-auto w-full ${className}`}
    />
  );
}
