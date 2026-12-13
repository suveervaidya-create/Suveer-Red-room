"use client";

import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useInView, usePrefersReducedMotion } from "@/hooks/useScrollPhysics";
import PortfolioCard from "./PortfolioCard";
import type { ReelProject } from "@/lib/projects";

/** Pixels per second of automatic right-to-left travel. */
const AUTOPLAY_SPEED = 30;
/** One manual slide, arrow or key press. */
const SLIDE_MS = 700;
/** Idle time after an interaction before autoplay resumes. */
const IDLE_RESUME_MS = 2400;
/** Momentum cap after a drag, in pixels per second. */
const DRAG_MAX_SPEED = 1500;
/** A pointer must travel this far before it counts as a drag. */
const DRAG_THRESHOLD = 6;
/** Card width plus gap, used until the real layout is measured. */
const FALLBACK_STEP = 284;

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function RailButton({
  direction,
  label,
  onClick,
}: {
  direction: "previous" | "next";
  label: string;
  onClick: () => void;
}) {
  const Icon = direction === "previous" ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      aria-label={`${direction === "previous" ? "Previous" : "Next"} ${label} projects`}
      onClick={onClick}
      className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink/50 transition-colors duration-300 hover:border-ink/30 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/30"
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

/**
 * One rail for both reel categories.
 *
 * The projects are laid out once and once again as a decorative clone. A single
 * transform glides the track right to left at 30px per second; when the first
 * set has fully passed, the wrap lands on a frame that looks identical, so the
 * loop has no seam, no blank frame and no jump. The clone is inert and hidden
 * from assistive technology, so nothing is announced twice and no keyboard
 * stop repeats.
 *
 * Hover, keyboard focus, a manual slide, a drag or a pause all feed one target
 * speed; the rail eases toward it instead of starting or stopping abruptly, and
 * always resumes from the exact pixel it reached.
 */
export default function PortfolioCarousel({
  projects,
  label,
}: {
  projects: ReelProject[];
  label: string;
}) {
  const region = useInView<HTMLDivElement>({ threshold: 0.12 });
  const reducedMotion = usePrefersReducedMotion();

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const primaryRef = useRef<HTMLDivElement | null>(null);
  const secondRef = useRef<HTMLDivElement | null>(null);

  const offsetRef = useRef(0);
  const speedRef = useRef(0);
  const halfRef = useRef(0);
  const stepRef = useRef(FALLBACK_STEP);
  const countRef = useRef(projects.length);
  const indexRef = useRef(1);

  const pausedRef = useRef(false);
  const hoverRef = useRef(false);
  const focusRef = useRef(false);
  const holdRef = useRef(0);
  const draggingRef = useRef(false);
  const manualRef = useRef<{ from: number; to: number; start: number } | null>(
    null,
  );
  const lastFrameRef = useRef(0);
  const rafRef = useRef(0);
  const suppressClickRef = useRef(false);
  const dragRef = useRef({
    pointerId: 0,
    startX: 0,
    startOffset: 0,
    lastX: 0,
    lastTime: 0,
    velocity: 0,
    moved: false,
  });

  const [index, setIndex] = useState(1);
  const [paused, setPaused] = useState(false);
  const [dragging, setDragging] = useState(false);
  // Only as many repeat cards as the viewport needs to cover the seam. Ten
  // repeats painted a wide strip a phone cannot afford; four do the same job
  // on a phone and seven on a wide screen.
  const [cloneCount, setCloneCount] = useState(projects.length);

  const reducedRef = useRef(reducedMotion);
  useEffect(() => {
    reducedRef.current = reducedMotion;
  }, [reducedMotion]);

  countRef.current = projects.length;

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    let running = false;
    let inView = false;
    let tabVisible = !document.hidden;

    const measure = () => {
      const primary = primaryRef.current;
      const clone = secondRef.current;
      if (!primary || !clone) return;

      const loop = clone.offsetLeft - primary.offsetLeft;
      if (loop > 1) halfRef.current = loop;

      const first = primary.children[0] as HTMLElement | undefined;
      const second = primary.children[1] as HTMLElement | undefined;
      if (first) {
        stepRef.current = second
          ? second.offsetLeft - first.offsetLeft
          : first.offsetWidth;
      }

      const step = Math.max(80, stepRef.current || FALLBACK_STEP);
      const need = Math.ceil(viewport.clientWidth / step) + 2;
      const next = Math.min(countRef.current, Math.max(2, need));
      setCloneCount((current) => (current === next ? current : next));
    };

    const paint = (now: number) => {
      const delta = lastFrameRef.current
        ? Math.min((now - lastFrameRef.current) / 1000, 0.05)
        : 0.016;
      lastFrameRef.current = now;

      const half = halfRef.current;
      if (half <= 1) return;

      if (manualRef.current) {
        const manual = manualRef.current;
        const t = Math.min(1, (now - manual.start) / SLIDE_MS);
        offsetRef.current = manual.from + (manual.to - manual.from) * easeInOutCubic(t);
        speedRef.current = 0;
        if (t >= 1) {
          offsetRef.current = manual.to;
          manualRef.current = null;
        }
      } else if (!draggingRef.current) {
        const held = now < holdRef.current;
        const target =
          pausedRef.current ||
          reducedRef.current ||
          hoverRef.current ||
          focusRef.current ||
          held
            ? 0
            : AUTOPLAY_SPEED;

        speedRef.current +=
          (target - speedRef.current) * (1 - Math.exp(-3.4 * delta));
        offsetRef.current += speedRef.current * delta;
      }

      // Keep one loop's worth of travel in front of the user. Shifting by a
      // whole loop renders the same pixels, so the jump is invisible.
      offsetRef.current = ((offsetRef.current % half) + half) % half;
      track.style.transform = `translate3d(${-offsetRef.current.toFixed(2)}px, 0, 0)`;

      const step = stepRef.current || FALLBACK_STEP;
      const next = (Math.floor(offsetRef.current / step) % countRef.current) + 1;
      if (next !== indexRef.current) {
        indexRef.current = next;
        setIndex(next);
      }
    };

    const frame = (now: number) => {
      if (!running) return;
      rafRef.current = window.requestAnimationFrame(frame);
      if (!inView || !tabVisible) return;
      paint(now);
    };

    const start = () => {
      if (running || !inView || !tabVisible) return;
      running = true;
      lastFrameRef.current = 0;
      rafRef.current = window.requestAnimationFrame(frame);
    };

    const stop = () => {
      running = false;
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    };

    const sync = () => {
      if (inView && tabVisible) start();
      else stop();
    };

    // The wheel is added by hand because React attaches it as passive and a
    // horizontal trackpad gesture must not hand the page to the browser.
    const onWheel = (event: WheelEvent) => {
      if (!inView) return;
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;

      event.preventDefault();
      manualRef.current = null;
      offsetRef.current += event.deltaX;
      holdRef.current = performance.now() + IDLE_RESUME_MS;
    };

    const onVisibility = () => {
      tabVisible = !document.hidden;
      sync();
    };

    let observer: IntersectionObserver | null = null;

    if (typeof IntersectionObserver === "undefined") {
      inView = true;
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            inView = entry.isIntersecting;
          });
          sync();
        },
        { rootMargin: "200px 0px" },
      );
      observer.observe(viewport);
    }

    measure();
    void document.fonts?.ready.then(measure).catch(() => undefined);

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(measure);

    resizeObserver?.observe(viewport);
    if (primaryRef.current) resizeObserver?.observe(primaryRef.current);

    window.addEventListener("resize", measure);
    viewport.addEventListener("wheel", onWheel, { passive: false });
    document.addEventListener("visibilitychange", onVisibility);

    // Let the entrance settle before the rail starts moving, so the cards are
    // not painted twice at the same time.
    holdRef.current = performance.now() + 900;
    sync();

    return () => {
      stop();
      observer?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", measure);
      viewport.removeEventListener("wheel", onWheel);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    const onVisibility = () => {
      // Leaving the tab is handled in the loop; this only keeps the paused
      // state honest if the visitor returns with the rail still in view.
      if (!document.hidden) lastFrameRef.current = 0;
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // If a press ends outside the rail before capture starts, the rail must not
  // stay in its dragged state. The element's own handler runs first when the
  // release happens inside it, so this only catches the stray case.
  useEffect(() => {
    const release = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      setDragging(false);
    };

    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);

    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
    };
  }, []);

  const slideBy = (direction: 1 | -1) => {
    manualRef.current = {
      from: offsetRef.current,
      to: offsetRef.current + direction * (stepRef.current || FALLBACK_STEP),
      start: performance.now(),
    };
    speedRef.current = 0;
    holdRef.current = performance.now() + IDLE_RESUME_MS;
  };

  const togglePause = () => {
    const next = !pausedRef.current;
    pausedRef.current = next;
    setPaused(next);
    if (!next) holdRef.current = 0;
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      slideBy(event.key === "ArrowRight" ? 1 : -1);
    } else if (event.key === "Home") {
      event.preventDefault();
      manualRef.current = {
        from: offsetRef.current,
        to: 0,
        start: performance.now(),
      };
      holdRef.current = performance.now() + IDLE_RESUME_MS;
    }
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;

    const viewport = viewportRef.current;
    if (!viewport) return;

    // Capture only once a drag actually starts: capturing on press would
    // retarget the click away from the card link and stop a plain tap working.
    manualRef.current = null;
    draggingRef.current = true;
    setDragging(true);
    suppressClickRef.current = false;
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startOffset: offsetRef.current,
      lastX: event.clientX,
      lastTime: performance.now(),
      velocity: 0,
      moved: false,
    };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!draggingRef.current || event.pointerId !== drag.pointerId) return;

    const viewport = viewportRef.current;
    const now = performance.now();
    const travelled = event.clientX - drag.startX;

    if (Math.abs(travelled) > DRAG_THRESHOLD) {
      if (!drag.moved) {
        drag.moved = true;
        suppressClickRef.current = true;
        viewport?.setPointerCapture(event.pointerId);
      }
    }

    offsetRef.current = drag.startOffset - travelled;

    const dt = Math.max(8, now - drag.lastTime) / 1000;
    drag.velocity = (drag.lastX - event.clientX) / dt;
    drag.lastX = event.clientX;
    drag.lastTime = now;
  };

  const endDrag = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;

    const viewport = viewportRef.current;
    if (viewport?.hasPointerCapture(event.pointerId)) {
      viewport.releasePointerCapture(event.pointerId);
    }


    draggingRef.current = false;
    setDragging(false);

    const drag = dragRef.current;
    if (drag.moved) {
      speedRef.current = Math.max(
        -DRAG_MAX_SPEED,
        Math.min(DRAG_MAX_SPEED, drag.velocity),
      );
      holdRef.current = performance.now() + IDLE_RESUME_MS;
      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 400);
    }
  };

  /** A drag must never also open the reel underneath the pointer. */
  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (!suppressClickRef.current) return;
    event.preventDefault();
    event.stopPropagation();
    suppressClickRef.current = false;
  };

  const onFocus = () => {
    focusRef.current = true;
  };

  const onBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    focusRef.current = false;
  };

  const total = String(projects.length).padStart(2, "0");

  return (
    <div
      ref={region.ref}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${label} — ${projects.length} projects`}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") hoverRef.current = true;
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") hoverRef.current = false;
      }}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      <div className="rail-in" data-in={region.inView}>
        <div
          id="work-rail"
          ref={viewportRef}
          role="group"
          tabIndex={0}
          aria-label={`${label} project rail. Use the left and right arrow keys to move.`}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onClickCapture={onClickCapture}
          onDragStart={(event) => event.preventDefault()}
          className={`reel-viewport ${dragging ? "is-dragging" : ""}`}
        >
          <div ref={trackRef} className="reel-track">
            <div ref={primaryRef} className="reel-set">
              {projects.map((project, cardIndex) => (
                <PortfolioCard
                  key={project.id}
                  project={project}
                  index={cardIndex}
                />
              ))}
            </div>

            <div
              ref={secondRef}
              className="reel-set"
              aria-hidden="true"
              inert
            >
              {projects.slice(0, cloneCount).map((project, cardIndex) => (
                <PortfolioCard
                  key={`loop-${project.id}`}
                  project={project}
                  index={cardIndex}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div
        id="work-controls"
        className="mt-1 flex items-center justify-between gap-3"
      >
        <p
          aria-hidden="true"
          className="font-display text-[10px] font-medium tabular-nums tracking-[0.18em] text-ink/35"
        >
          {String(index).padStart(2, "0")} <span className="text-ink/20">/</span>{" "}
          {total}
        </p>

        {/* Rail position at a glance: one hairline that fills as the cards
            pass, so the depth of the collection is always visible. */}
        <span
          aria-hidden="true"
          className="relative mx-3 hidden h-px flex-1 overflow-hidden bg-line sm:block"
        >
          <span
            className="absolute inset-y-0 left-0 bg-clay/60 transition-[width] duration-500 ease-cinema"
            style={{ width: `${(index / Math.max(1, projects.length)) * 100}%` }}
          />
        </span>

        <div className="flex items-center gap-1.5">
          {reducedMotion ? null : (
            <button
              type="button"
              onClick={togglePause}
              aria-pressed={paused}
              aria-label={
                paused
                  ? `Resume ${label} carousel motion`
                  : `Pause ${label} carousel motion`
              }
              className="grid h-9 w-9 place-items-center rounded-full border border-line text-ink/50 transition-colors duration-300 hover:border-ink/30 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/30"
            >
              {paused ? (
                <Play className="h-3.5 w-3.5" fill="currentColor" />
              ) : (
                <Pause className="h-3.5 w-3.5" />
              )}
            </button>
          )}

          <RailButton
            direction="previous"
            label={label}
            onClick={() => slideBy(-1)}
          />
          <RailButton direction="next" label={label} onClick={() => slideBy(1)} />
        </div>
      </div>
    </div>
  );
}
