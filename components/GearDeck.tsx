"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type RefObject,
} from "react";
import { useGearStrip } from "@/hooks/useScrollPhysics";
import {
  CineLens,
  CinemaRig,
  FieldMonitor,
  LocationAudio,
  SlateBoard,
} from "./GearArt";

type KitFrame = {
  id: string;
  name: string;
  meta: string;
  tag: string;
  Art: typeof CinemaRig;
};

const KIT: KitFrame[] = [
  {
    id: "camera",
    name: "Camera rig",
    meta: "Full-frame · 4K 120",
    tag: "A-cam",
    Art: CinemaRig,
  },
  {
    id: "lens",
    name: "Cine primes",
    meta: "24 · 35 · 50 · 85",
    tag: "Glass",
    Art: CineLens,
  },
  {
    id: "monitor",
    name: "Field monitor",
    meta: '7" HDR · false colour',
    tag: "On set",
    Art: FieldMonitor,
  },
  {
    id: "audio",
    name: "Boom + lav",
    meta: "32-bit float",
    tag: "Sound",
    Art: LocationAudio,
  },
  {
    id: "slate",
    name: "Slate & sync",
    meta: "Dual-system timecode",
    tag: "Sync",
    Art: SlateBoard,
  },
];

export default function GearDeck({
  sealRef,
}: {
  /** Optional travelling rule; the hero stage supplied it when the deck lived there. */
  sealRef?: RefObject<HTMLDivElement | null>;
}) {
  const { panelRef, progressRef } = useGearStrip();
  // One frame lifts at a time. Mouse hover lifts while the cursor is over the
  // card; touch and pen lift for as long as the finger is held down and drop
  // back on release. Keyboard focus lifts only when it came from the keyboard.
  const [lifted, setLifted] = useState<string | null>(null);
  const [revealed, setRevealed] = useState(false);
  // True while the current lift came from a finger rather than a cursor, so a
  // release anywhere on the screen (including after a rail swipe) drops it.
  const touchHeldRef = useRef(false);

  // The frames arrive one after another the first time the deck is seen.
  useEffect(() => {
    const node = panelRef.current;
    if (!node) return;
    if (typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.18 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [panelRef]);

  useEffect(() => {
    if (!lifted || !touchHeldRef.current) return;
    const drop = () => setLifted(null);
    window.addEventListener("pointerup", drop);
    window.addEventListener("pointercancel", drop);
    window.addEventListener("touchend", drop);
    window.addEventListener("touchcancel", drop);
    return () => {
      window.removeEventListener("pointerup", drop);
      window.removeEventListener("pointercancel", drop);
      window.removeEventListener("touchend", drop);
      window.removeEventListener("touchcancel", drop);
    };
  }, [lifted]);

  const release = (id: string) =>
    setLifted((current) => (current === id ? null : current));

  const isKeyboardFocus = () => {
    if (typeof document === "undefined") return false;
    const active = document.activeElement;
    return active instanceof Element && active.matches(":focus-visible");
  };

  return (
    <div
      ref={panelRef}
      id="production-gear"
      className={`relative overflow-hidden rounded-[20px] border border-line bg-card/80 p-3 backdrop-blur-sm sm:p-5 ${
        revealed ? "gear-in" : ""
      }`}
    >
      <div className="relative flex items-end justify-between gap-4">
        <p className="eyebrow">On set — what you get</p>

        <div className="flex shrink-0 items-center gap-3">
          <span className="hidden font-accent text-[10px] font-medium uppercase tracking-[0.18em] text-ink/40 sm:block">
            05 frames
          </span>
          {/* Small travelling rule keeps the scroll-depth cue without an ornament */}
          <span
            ref={sealRef}
            aria-hidden="true"
            className="hidden h-px w-14 bg-gradient-to-r from-ink/20 to-transparent will-change-transform sm:block"
          />
        </div>
      </div>

      {/* Light table */}
      <div className="mt-4 overflow-hidden rounded-[12px] border border-line bg-canvas/50 px-2.5 pb-2.5 pt-0.5 sm:px-3">
        <div
          className="scroll-rail no-scrollbar snap-x snap-mandatory overflow-x-auto pt-5 lg:overflow-visible"
          aria-label="Production gear"
        >
          <div className="flex w-full items-stretch gap-2.5 lg:gap-3">
            {KIT.map((frame, index) => {
              const Art = frame.Art;
              const isLifted = lifted === frame.id;

              return (
                <figure
                  key={frame.id}
                  tabIndex={0}
                  style={{ "--kit-index": index } as CSSProperties}
                  aria-label={`${frame.name} — ${frame.meta}`}
                  onPointerEnter={(event) => {
                    if (event.pointerType === "mouse") setLifted(frame.id);
                  }}
                  onPointerLeave={(event) => {
                    // Touch pointers are captured, so their leave arrives with
                    // the release below; mouse hover drops as the cursor exits.
                    if (event.pointerType === "touch") return;
                    release(frame.id);
                  }}
                  onPointerDown={(event) => {
                    touchHeldRef.current = event.pointerType !== "mouse";
                    setLifted(frame.id);
                  }}
                  onPointerUp={(event) => {
                    if (event.pointerType !== "mouse") release(frame.id);
                  }}
                  onPointerCancel={(event) => {
                    if (event.pointerType !== "mouse") release(frame.id);
                  }}
                  onFocus={() => {
                    if (isKeyboardFocus()) setLifted(frame.id);
                  }}
                  onBlur={() => release(frame.id)}
                  className={`kit-card group relative w-[64%] shrink-0 snap-start outline-none sm:w-[44%] md:w-[32%] lg:w-auto lg:min-w-0 lg:flex-1 ${
                    isLifted ? "is-lifted" : ""
                  }`}
                >
                  <div className="kit-frame relative aspect-[4/3] overflow-hidden rounded-[8px] border border-line bg-card">
                    <span className="kit-art absolute inset-0 block">
                      <Art className="h-full w-full p-2.5 sm:p-3" />
                    </span>

                    <span className="absolute left-2 top-2 rounded-[3px] bg-card/90 px-1.5 py-0.5 font-accent text-[7px] font-medium uppercase tracking-[0.16em] text-ink/45">
                      {String(index + 1).padStart(2, "0")} {frame.tag}
                    </span>
                  </div>

                  <figcaption className="mt-2 flex items-baseline justify-between gap-2">
                    <span className="min-w-0">
                      <span className="block truncate font-accent text-[10.5px] font-medium uppercase tracking-[0.12em] text-ink/70 transition-colors duration-300 group-hover:text-ink group-[.is-lifted]:text-ink">
                        {frame.name}
                      </span>
                      <span className="mt-1 hidden truncate text-[10px] font-normal tracking-[0.02em] text-ink/35 lg:block">
                        {frame.meta}
                      </span>
                    </span>
                    <span className="shrink-0 font-display text-[8.5px] font-medium tabular-nums tracking-[0.12em] text-ink/25">
                      /{String(index + 1).padStart(2, "0")}
                    </span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      </div>

      <div className="relative mt-3.5 flex items-center gap-3">
        <div className="relative h-px flex-1 overflow-hidden bg-ink/10">
          <div
            ref={progressRef}
            className="h-full w-full origin-left bg-ink/50"
            style={{ transform: "scaleX(0.5)" }}
          />
        </div>
        <span className="hidden shrink-0 font-accent text-[8px] font-medium uppercase tracking-[0.16em] text-ink/30 sm:block">
          Serviced every project
        </span>
        <span className="shrink-0 font-accent text-[8px] font-medium uppercase tracking-[0.16em] text-ink/25">
          4K · 10-bit · HDR
        </span>
      </div>
    </div>
  );
}
