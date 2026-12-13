import Link from "next/link";
import Logo from "@/components/Logo";
import { site } from "@/lib/site";

/** Sprocket holes along the top and bottom edges, as on a strip of film. */
const SPROCKETS =
  "repeating-linear-gradient(to right, rgba(245,242,237,0.5) 0 10px, transparent 10px 26px)";

/**
 * A lost frame. The page wears the same black room as the site and carries the
 * studio's own language — slate number, timecode, sprocket strips — so a wrong
 * turn still feels like walking onto set rather than into an error screen.
 */
export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-canvas text-ink">
      {/* Red light from the door, as on the hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(60% 55% at 50% 42%, rgba(229,57,53,0.22), rgba(229,57,53,0.06) 55%, transparent 78%)",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-60"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(245,242,237,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,242,237,0.035) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      {/* Film strip edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-2 h-1.5 opacity-40"
        style={{ background: SPROCKETS }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-2 h-1.5 opacity-40"
        style={{ background: SPROCKETS }}
      />

      <header className="section-shell relative z-10 pt-6">
        <div className="flex items-center justify-between gap-4 border-b border-line pb-4">
          <Link
            href="/"
            aria-label={`${site.name} — home`}
            className="rounded-full transition-opacity hover:opacity-75"
          >
            <Logo />
          </Link>
          <span className="font-accent text-[9px] font-medium uppercase tracking-[0.24em] text-ink/35">
            Reel 04 · Take 04
          </span>
        </div>
      </header>

      <div className="section-shell relative z-10 flex flex-1 flex-col items-center justify-center py-14 text-center sm:py-20">
        <p className="eyebrow">Scene not found</p>

        <div
          aria-label="404"
          className="mt-6 flex select-none items-center justify-center gap-[0.04em] font-display text-[clamp(5.5rem,22vw,14rem)] font-extrabold leading-none tracking-[-0.06em]"
        >
          <span className="[text-shadow:0.045em_0_0_rgba(229,57,53,0.35)]">4</span>

          {/* The second digit is the lens: a ring with the red door slit in it */}
          <span className="relative inline-grid h-[0.78em] w-[0.62em] place-items-center">
            <span className="absolute inset-0 rounded-[45%] border-[0.05em] border-clay/70" />
            <span className="absolute inset-[18%] rounded-[45%] border border-ink/10" />
            <span className="absolute h-[0.045em] w-[0.44em] rotate-[-38deg] rounded-full bg-clay shadow-[0_0_18px_rgba(229,57,53,0.65)]" />
            <span className="absolute inset-0 animate-ping rounded-[45%] border border-clay/20" />
          </span>

          <span className="text-outline">4</span>
        </div>

        <h1 className="mt-2 max-w-2xl text-balance font-accent text-[clamp(1.6rem,4vw,2.6rem)] font-semibold leading-[1.12] tracking-[-0.015em] text-ink">
          This frame didn&apos;t make the{" "}
          <span className="text-clay">final cut.</span>
        </h1>

        <p className="mt-4 max-w-md text-[13.5px] leading-relaxed text-ink/50">
          The page you followed has been moved, renamed, or never left the edit
          bay. The story is still running just down the hall.
        </p>

        <div className="mt-8 flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center">
          <Link
            href="/"
            className="sheen group inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-[13px] font-medium text-paper transition-colors duration-300 hover:bg-ink/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/40 focus-visible:ring-offset-4 focus-visible:ring-offset-canvas"
          >
            Back to the studio
            <span
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:translate-x-1"
            >
              →
            </span>
          </Link>
          <Link
            href="/#work"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/15 px-7 py-3.5 text-[13px] font-medium text-ink transition-colors duration-300 hover:border-ink/40 hover:bg-paper focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/30 focus-visible:ring-offset-4 focus-visible:ring-offset-canvas"
          >
            Watch the selected work
          </Link>
        </div>

        <p className="mt-6 font-accent text-[10px] font-medium uppercase tracking-[0.22em] text-ink/30">
          Timecode 00:00:04:04 · or write to{" "}
          <a
            href={site.emailHref}
            className="text-ink/55 underline decoration-line underline-offset-4 transition-colors hover:text-clay"
          >
            {site.email}
          </a>
        </p>
      </div>

      <footer className="section-shell relative z-10 pb-6">
        <div className="flex flex-col gap-2 border-t border-line pt-4 font-accent text-[8.5px] font-medium uppercase tracking-[0.2em] text-ink/25 sm:flex-row sm:items-center sm:justify-between">
          <span>{site.name} — corporate films, edits &amp; growth</span>
          <span>Error 404 · frame dropped</span>
        </div>
      </footer>
    </main>
  );
}
