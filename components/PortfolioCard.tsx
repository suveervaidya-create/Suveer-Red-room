import type { CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import GlassCard from "./GlassCard";
import MediaImage from "./MediaImage";
import { coverSrcSet, type ReelProject } from "@/lib/projects";

/**
 * One reel card, shared by both reel categories. The frame is fixed — 264px
 * wide, 12px padding, a 9:16 cover and a 64px caption — so the two rails line
 * up at every viewport. Long titles truncate inside that block instead of
 * growing the card; the native tooltip keeps the full title reachable.
 *
 * The whole card is a single link, so a keyboard reaches each project once.
 * The glass surface, light and mirror reflection live in GlassCard, which is
 * also used on any other card that needs the same finish.
 */
export default function PortfolioCard({
  project,
  index = 0,
}: {
  project: ReelProject;
  /** Position in the rail; the section staggers the cards with it. */
  index?: number;
}) {
  return (
    <div
      className="reel-card"
      style={{ "--i": index } as CSSProperties}
    >
      <GlassCard
        href={project.reelUrl}
        external
        ariaLabel={`${project.title} — ${project.label}. Opens the reel in a new tab.`}
        className="group/reel"
      >
        <div className="relative aspect-[9/16] overflow-hidden rounded-[10px] border border-line bg-canvas/50">
          <MediaImage
            src={project.thumbnail}
            srcSet={coverSrcSet(project.thumbnail)}
            sizes="240px"
            alt={`${project.title} — reel cover`}
            width={360}
            height={640}
            objectPosition="center"
            className="reel-media group-hover/reel:brightness-110"
          />

          {/* The cover is shown as it is: no play badge, so nothing covers it. */}

          <span className="reel-chip pointer-events-none absolute right-2.5 top-2.5 rounded-full border border-ink/15 bg-canvas/55 px-2 py-0.5 font-accent text-[8px] font-medium uppercase tracking-[0.2em] text-ink/70">
            Reel
          </span>
        </div>

        <div className="h-16 overflow-hidden pt-2 pr-8">
          <p className="truncate text-[10px] font-medium uppercase leading-none tracking-[0.14em] text-ink/45">
            {project.label}
          </p>
          <h3
            title={project.title}
            className="mt-1 line-clamp-2 break-words font-display text-[16px] font-semibold leading-[1.25] text-ink"
          >
            {project.title}
          </h3>
        </div>

        {/* Same bottom-right corner on every card, over the caption block. */}
        <span
          aria-hidden="true"
          className="reel-arrow pointer-events-none absolute bottom-3 right-3 grid h-8 w-8 place-items-center rounded-full border border-line bg-canvas/80 text-ink/55"
        >
          <ArrowUpRight className="h-4 w-4" strokeWidth={1.6} />
        </span>
      </GlassCard>
    </div>
  );
}
