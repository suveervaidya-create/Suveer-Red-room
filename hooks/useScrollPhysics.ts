"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";

/* ------------------------------------------------------------------ */
/*  Tiny shared scroll clock                                           */
/*  One passive scroll listener + one rAF per frame feeds every scene   */
/*  on the page, keeping the whole choreography on a single clock.     */
/* ------------------------------------------------------------------ */

export function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

type ScrollListener = (scrollY: number, velocity: number) => void;

const listeners = new Set<ScrollListener>();
let frameId = 0;
let lastScrollY = 0;

function flush() {
  frameId = 0;
  if (typeof window === "undefined") return;
  const scrollY = window.scrollY;
  const velocity = scrollY - lastScrollY;
  lastScrollY = scrollY;
  listeners.forEach((listener) => listener(scrollY, velocity));
}

function schedule() {
  if (frameId || typeof window === "undefined") return;
  frameId = window.requestAnimationFrame(flush);
}

function handleResize() {
  lastScrollY = window.scrollY;
  schedule();
}

function subscribeScroll(listener: ScrollListener) {
  if (typeof window === "undefined") return () => undefined;

  listeners.add(listener);

  if (listeners.size === 1) {
    lastScrollY = window.scrollY;
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", handleResize);
    window.addEventListener("orientationchange", handleResize);
  }

  listener(window.scrollY, 0);

  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;

    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", handleResize);
    window.removeEventListener("orientationchange", handleResize);

    if (frameId) {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
    }
  };
}

/** Run a callback on every animation frame that a scroll happens. */
export function useRafScroll(callback: ScrollListener) {
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => subscribeScroll((y, v) => callbackRef.current(y, v)), []);
}

/* ------------------------------------------------------------------ */
/*  Environment                                                        */
/* ------------------------------------------------------------------ */

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(query);
    const update = () => setMatches(mediaQuery.matches);

    update();
    mediaQuery.addEventListener("change", update);

    return () => mediaQuery.removeEventListener("change", update);
  }, [query]);

  return matches;
}

/** True below the 768px tablet breakpoint. */
export function useIsMobile(breakpoint = 768) {
  return useMediaQuery(`(max-width: ${breakpoint - 1}px)`);
}

export function usePrefersReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/* ------------------------------------------------------------------ */
/*  Viewport observation                                              */
/* ------------------------------------------------------------------ */

export function useInView<T extends HTMLElement = HTMLDivElement>(options?: {
  threshold?: number;
  rootMargin?: string;
  once?: boolean;
}) {
  const { threshold = 0.15, rootMargin = "0px 0px -8% 0px", once = true } =
    options ?? {};

  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setInView(true);
            if (once) observer.disconnect();
          } else if (!once) {
            setInView(false);
          }
        });
      },
      { threshold, rootMargin },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [threshold, rootMargin, once]);

  return { ref, inView };
}

/**
 * 3D perspective reveal: an angled card locks into a crisp plane once it
 * enters the viewport. Tilt is reduced by 70% on phones.
 */
export function useReveal<T extends HTMLElement = HTMLDivElement>(options?: {
  delay?: number;
  tilt?: number;
  distance?: number;
}) {
  const { delay = 0, tilt = 10, distance = 48 } = options ?? {};
  const { ref, inView } = useInView<T>();
  const isMobile = useIsMobile();
  const reducedMotion = usePrefersReducedMotion();
  const angle = isMobile ? tilt * 0.3 : tilt;

  const style: CSSProperties = reducedMotion
    ? { opacity: 1, transform: "none", transitionDelay: "0ms" }
    : {
        opacity: inView ? 1 : 0,
        transform: inView
          ? "perspective(1000px) rotateX(0deg) translate3d(0, 0, 0) scale(1)"
          : `perspective(1000px) rotateX(${angle}deg) translate3d(0, ${distance}px, 0) scale(0.96)`,
        transition:
          "opacity 640ms cubic-bezier(0.22,1,0.36,1), transform 940ms cubic-bezier(0.16,1,0.3,1)",
        transitionDelay: `${delay}ms`,
        willChange: "transform, opacity",
        transformOrigin: "center bottom",
      };

  return { ref, style, inView };
}

/* ------------------------------------------------------------------ */
/*  Section fade engine                                               */
/*  One registry, one observer and one scroll pass serve every fading  */
/*  section. Rects are measured together before any style is written,  */
/*  sections more than a viewport away cost nothing at all, and a      */
/*  value only reaches the DOM when it actually changed.               */
/* ------------------------------------------------------------------ */

type SectionFadeOptions = {
  floor: number;
  distance: number;
  enterWindow: number;
  exitWindow: number;
};

type SectionFadeTarget = {
  element: HTMLElement;
  options: SectionFadeOptions;
  /** False while the section sits beyond one viewport of the viewport. */
  near: boolean;
  /** Null until the first measurement settles the first-paint state. */
  bornVisible: boolean | null;
  committedOpacity: number;
  committedTranslate: number;
  committedRule: number;
  top: number;
  bottom: number;
};

const fadeTargets = new Set<SectionFadeTarget>();
const fadeBatch: SectionFadeTarget[] = [];
const fadeTargetByElement = new WeakMap<Element, SectionFadeTarget>();
let fadeObserver: IntersectionObserver | null = null;
let fadeUnsubscribe: (() => void) | null = null;
let fadeFrameHandle = 0;
let reducedMotionQuery: MediaQueryList | null = null;

const OPACITY_EPSILON = 0.005;
const TRAVEL_EPSILON = 0.05;

function reducedMotionNow() {
  if (typeof window === "undefined") return false;
  if (!reducedMotionQuery) {
    reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  }
  return reducedMotionQuery.matches;
}

function measureSectionFade(
  target: SectionFadeTarget,
  viewportHeight: number,
) {
  if (target.bornVisible === null) {
    // Only content reaching into the upper half of the first screen counts as
    // genuinely seen; a sliver clipped by the fold still animates in.
    target.bornVisible = target.top < viewportHeight * 0.55;
  } else if (target.top > viewportHeight) {
    // Once it has fully left below, the next arrival animates again.
    target.bornVisible = false;
  }

  const { options } = target;
  const enter = target.bornVisible
    ? 1
    : clamp(
        (viewportHeight - target.top) / (viewportHeight * options.enterWindow),
      );
  const exit = clamp(target.bottom / (viewportHeight * options.exitWindow));
  const easedEnter = enter * enter * (3 - 2 * enter);
  const easedExit = exit * exit * (3 - 2 * exit);

  return {
    opacity: Math.min(
      easedEnter,
      options.floor + (1 - options.floor) * easedExit,
    ),
    translate: (1 - easedEnter) * options.distance,
    rule: easedEnter,
  };
}

function flushSectionFades() {
  if (fadeTargets.size === 0 || typeof window === "undefined") return;

  const viewportHeight = window.innerHeight || 1;
  const reducedMotion = reducedMotionNow();

  // Read phase — every rect is measured before the first style write, so the
  // batch costs one layout flush instead of one per section.
  fadeBatch.length = 0;
  fadeTargets.forEach((target) => {
    const element = target.element;
    if (!element.isConnected) return;
    // Far outside the viewport: no layout read and no style write at all.
    if (!target.near) return;

    const rect = element.getBoundingClientRect();
    target.top = rect.top;
    target.bottom = rect.bottom;
    fadeBatch.push(target);
  });

  // Write phase — commit only the values that actually moved.
  for (let index = 0; index < fadeBatch.length; index += 1) {
    const target = fadeBatch[index];
    const { element } = target;
    const state = measureSectionFade(target, viewportHeight);

    // Reduced motion keeps the cross-fade — an opacity change is not motion —
    // but drops the travel and the rule sweep.
    const opacity = state.opacity;
    const translate = reducedMotion ? 0 : state.translate;
    const rule = reducedMotion ? 1 : state.rule;

    if (Math.abs(opacity - target.committedOpacity) > OPACITY_EPSILON) {
      element.style.opacity = opacity.toFixed(3);
      target.committedOpacity = opacity;
    }

    if (Math.abs(translate - target.committedTranslate) > TRAVEL_EPSILON) {
      element.style.transform =
        translate === 0
          ? "none"
          : `translate3d(0, ${translate.toFixed(2)}px, 0)`;
      target.committedTranslate = translate;
    }

    if (Math.abs(rule - target.committedRule) > OPACITY_EPSILON) {
      element.style.setProperty("--rule", rule.toFixed(3));
      target.committedRule = rule;
    }
  }
}

function scheduleSectionFadeFlush() {
  if (fadeFrameHandle || typeof window === "undefined") return;
  fadeFrameHandle = window.requestAnimationFrame(() => {
    fadeFrameHandle = 0;
    flushSectionFades();
  });
}

function getFadeObserver() {
  if (fadeObserver) return fadeObserver;

  fadeObserver = new IntersectionObserver(
    (entries) => {
      let changed = false;

      for (let index = 0; index < entries.length; index += 1) {
        const entry = entries[index];
        const target = fadeTargetByElement.get(entry.target);
        if (!target || target.near === entry.isIntersecting) continue;
        target.near = entry.isIntersecting;
        changed = true;
      }

      if (changed) scheduleSectionFadeFlush();
    },
    // One viewport of lead on each side: an arriving section is prepared while
    // it is still invisible, and everything beyond that is skipped entirely.
    { rootMargin: "100% 0px 100% 0px" },
  );

  return fadeObserver;
}

/**
 * Scroll-linked section fade.
 *
 * The content brightens as it arrives, holds full strength while it owns the
 * viewport, then fades away completely as it leaves the top — so sections never
 * sit as half-dimmed ghosts while the page is still scrolling. Native smooth
 * scrolling is untouched and no React render happens per frame.
 *
 * All sections share a single measurement/write pass, and `--rule` is published
 * alongside the opacity so hairline accents inside a section draw themselves in.
 */
export function useSectionFade<T extends HTMLElement = HTMLDivElement>(
  options?: {
    /**
     * Opacity the section settles at once it has left the viewport. Zero by
     * default: a departing section fades away instead of dimming to a ghost.
     */
    floor?: number;
    /** Entrance travel in px. */
    distance?: number;
    /** Portion of the viewport used by the entrance ramp. */
    enterWindow?: number;
    /** Portion of the viewport used by the exit ramp. */
    exitWindow?: number;
    enabled?: boolean;
  },
) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element || options?.enabled === false) return;

    const target: SectionFadeTarget = {
      element,
      options: {
        floor: options?.floor ?? 0,
        distance: options?.distance ?? 44,
        enterWindow: options?.enterWindow ?? 0.55,
        exitWindow: options?.exitWindow ?? 0.3,
      },
      near: true,
      bornVisible: null,
      committedOpacity: -1,
      committedTranslate: -1,
      committedRule: -1,
      top: 0,
      bottom: 0,
    };

    fadeTargets.add(target);
    fadeTargetByElement.set(element, target);

    if (typeof IntersectionObserver !== "undefined") {
      getFadeObserver().observe(element);
    }

    // The shared clock calls the pass immediately, settling the first paint.
    if (!fadeUnsubscribe) fadeUnsubscribe = subscribeScroll(flushSectionFades);
    scheduleSectionFadeFlush();

    return () => {
      fadeTargets.delete(target);
      fadeTargetByElement.delete(element);
      fadeObserver?.unobserve(element);

      if (fadeTargets.size === 0 && fadeUnsubscribe) {
        fadeUnsubscribe();
        fadeUnsubscribe = null;
      }
    };
    // Fade options are static for the life of the element.
  }, []);

  return ref;
}

/**
 * Inner-media parallax. Measures the clipping parent, maps the element's
 * viewport progress to -1…+1 and glides the media on the GPU.
 */
export function useParallax<T extends HTMLElement = HTMLDivElement>(options?: {
  strength?: number;
  scale?: number;
  maxShift?: number;
  enabled?: boolean;
}) {
  const {
    strength = 0.06,
    scale = 1.12,
    maxShift = 48,
    enabled = true,
  } = options ?? {};
  const ref = useRef<T | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useRafScroll(() => {
    if (!enabled) return;

    const element = ref.current;
    const frame = element?.parentElement;
    if (!element || !frame) return;

    if (reducedMotion) {
      element.style.transform = `scale(${scale})`;
      return;
    }

    const rect = frame.getBoundingClientRect();
    const viewportHeight = window.innerHeight || 1;

    if (rect.bottom < -240 || rect.top > viewportHeight + 240) return;

    const center = rect.top + rect.height / 2;
    const progress = clamp(
      (viewportHeight / 2 - center) /
        (viewportHeight / 2 + rect.height / 2),
      -1,
      1,
    );
    const shift = -progress * Math.min(maxShift, rect.height * strength);

    element.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0) scale(${scale})`;
  });

  return ref;
}

/* ------------------------------------------------------------------ */
/*  Hero stage                                                         */
/* ------------------------------------------------------------------ */

/**
 * 3D scroll-depth hero scene. Between scrollY 0 → maxScroll the whole
 * showreel stage tips back on a real perspective plane while its layers
 * separate in Z: the saffron back-plate sinks behind the frame, the
 * rotating seal floats toward the viewer, a light sheen sweeps across the
 * video and the copy drifts at a slower rate. The trusted-client strip
 * glides up like a layered cinema card. Everything is written straight to
 * the DOM on the shared rAF clock, so native smooth scrolling stays intact.
 */
export function useHeroScrollStage(options?: {
  maxScroll?: number;
  tilt?: number;
}) {
  const { maxScroll = 780, tilt = 10 } = options ?? {};
  const stageRef = useRef<HTMLDivElement | null>(null);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);
  const backRef = useRef<HTMLDivElement | null>(null);
  const sealRef = useRef<HTMLDivElement | null>(null);
  const isMobile = useIsMobile();
  const reducedMotion = usePrefersReducedMotion();

  useRafScroll((scrollY) => {
    const stage = stageRef.current;
    if (!stage) return;

    // Skip the write-heavy scene once the hero has left the viewport.
    const viewportHeight = window.innerHeight || 1;
    const stageBox = stage.getBoundingClientRect();
    if (stageBox.bottom < -320 || stageBox.top > viewportHeight + 420) return;

    const progress = clamp(scrollY / maxScroll);
    // Smoothstep so the scene starts and settles gently.
    const eased = progress * progress * (3 - 2 * progress);
    const depth = isMobile ? 0.38 : 1;

    const reset = reducedMotion;

    // The kit deck itself is deliberately left untransformed: tilting or
    // scaling it while the page scrolls made the strip read as if it were
    // hovering backwards. Depth comes from the plate behind it instead, and
    // the deck's own section fade handles arrival and departure.

    if (backRef.current) {
      // Phones keep the plate locked behind the panel; sinking it there only
      // exposes a slab of colour under the strip.
      backRef.current.style.transform =
        reset || isMobile
          ? "none"
          : `translate3d(0, ${(20 + 30 * eased * depth).toFixed(
              2,
            )}px, ${(-60 - 40 * eased).toFixed(1)}px) rotateX(${(
              tilt * 0.45 * depth * eased
            ).toFixed(3)}deg)`;
    }

    if (sealRef.current) {
      sealRef.current.style.transform = reset
        ? "none"
        : `translate3d(0, ${(-20 * eased * depth).toFixed(2)}px, ${(
            80 * eased * depth
          ).toFixed(1)}px) rotate(${(-12 * eased * depth).toFixed(2)}deg)`;
    }

    if (copyRef.current) {
      copyRef.current.style.transform = reset
        ? "none"
        : `translate3d(0, ${(18 * eased * depth).toFixed(2)}px, 0)`;
    }

    if (stripRef.current) {
      // The client rail holds its place at every width. Gliding it upwards
      // closed the gap it shares with the gear strip and made the two blocks
      // read as one overlapping stack, so the separation stays fixed.
      stripRef.current.style.transform = "none";
    }
  });

  return { stageRef, stripRef, copyRef, backRef, sealRef };
}

/* ------------------------------------------------------------------ */
/*  Hero gear deck                                                     */
/* ------------------------------------------------------------------ */

/**
 * Scroll choreography for the hero gear strip: a hairline scrubber fills with
 * the panel's viewport progress. The frames themselves never move with the
 * scroll — the row stays put so the strip reads stable while the page travels
 * past it, and each frame only lifts when the pointer, a tap or the keyboard
 * reaches it.
 */
export function useGearStrip() {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();
  const committedRef = useRef(-1);

  useRafScroll(() => {
    const panel = panelRef.current;
    if (!panel) return;

    const rect = panel.getBoundingClientRect();
    const viewportHeight = window.innerHeight || 1;

    if (rect.bottom < -240 || rect.top > viewportHeight + 240) return;

    const center = rect.top + rect.height / 2;
    const progress = clamp(
      (viewportHeight / 2 - center) /
        (viewportHeight / 2 + rect.height / 2),
      -1,
      1,
    );

    const rule = reducedMotion ? 1 : (progress + 1) / 2;
    if (Math.abs(rule - committedRef.current) < 0.002) return;
    committedRef.current = rule;

    if (progressRef.current) {
      progressRef.current.style.transform = `scaleX(${rule.toFixed(3)})`;
    }
  });

  return { panelRef, progressRef };
}

/* ------------------------------------------------------------------ */
/*  Velocity-reactive marquee                                          */
/* ------------------------------------------------------------------ */

/**
 * Endless client-logo track that glides at a base speed and accelerates
 * with the user's vertical scroll velocity, then eases back when idle.
 */
export function useVelocityMarquee<T extends HTMLElement = HTMLDivElement>(
  baseSpeed = 0.5,
) {
  const trackRef = useRef<T | null>(null);
  const pausedRef = useRef(false);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const frame = track.parentElement;

    if (reducedMotion) {
      track.style.transform = "translate3d(0, 0, 0)";
      return;
    }

    let rafId = 0;
    let offset = 0;
    let lastY = window.scrollY;
    let velocity = 0;
    let halfWidth = 0;
    let running = false;

    const measure = () => {
      halfWidth = track.scrollWidth / 2;
    };

    const loop = () => {
      const scrollY = window.scrollY;
      const delta = scrollY - lastY;
      lastY = scrollY;
      velocity += (delta - velocity) * 0.1;

      if (halfWidth > 1) {
        if (!pausedRef.current) {
          const boost = Math.min(Math.abs(velocity) * 0.24, 9);
          offset = (offset + baseSpeed + boost) % halfWidth;
        }
        track.style.transform = `translate3d(${-offset.toFixed(2)}px, 0, 0)`;
      }

      rafId = window.requestAnimationFrame(loop);
    };

    // The rail only runs while it is near the viewport, so the rest of the
    // page never pays for an always-on animation frame loop.
    const start = () => {
      if (running) return;
      running = true;
      measure();
      lastY = window.scrollY;
      rafId = window.requestAnimationFrame(loop);
    };

    const stop = () => {
      if (!running) return;
      running = false;
      window.cancelAnimationFrame(rafId);
    };

    let observer: IntersectionObserver | null = null;

    if (typeof IntersectionObserver === "undefined") {
      start();
    } else {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) start();
            else stop();
          });
        },
        { rootMargin: "160px 0px" },
      );
      observer.observe(track);
    }

    const onResize = () => {
      if (running) measure();
    };
    window.addEventListener("resize", onResize);

    const pause = () => {
      pausedRef.current = true;
    };
    const resume = () => {
      pausedRef.current = false;
    };

    frame?.addEventListener("pointerenter", pause);
    frame?.addEventListener("pointerleave", resume);
    frame?.addEventListener("focusin", pause);
    frame?.addEventListener("focusout", resume);

    return () => {
      stop();
      observer?.disconnect();
      window.removeEventListener("resize", onResize);
      frame?.removeEventListener("pointerenter", pause);
      frame?.removeEventListener("pointerleave", resume);
      frame?.removeEventListener("focusin", pause);
      frame?.removeEventListener("focusout", resume);
    };
  }, [baseSpeed, reducedMotion]);

  return trackRef;
}

/* ------------------------------------------------------------------ */
/*  Process beam                                                       */
/* ------------------------------------------------------------------ */

/**
 * Publishes real scroll progress through a section as a CSS variable
 * (`--beam`) so horizontal and vertical beams stay in sync without a
 * React re-render per frame. The active step changes only at thresholds.
 */
export function useSectionProgress<T extends HTMLElement = HTMLDivElement>(
  stepCount = 3,
) {
  const ref = useRef<T | null>(null);
  const [activeStep, setActiveStep] = useState(0);
  const activeRef = useRef(0);
  const reducedMotion = usePrefersReducedMotion();

  useRafScroll(() => {
    const element = ref.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    const viewportHeight = window.innerHeight || 1;
    const progress = reducedMotion
      ? 1
      : clamp(
          (viewportHeight * 0.8 - rect.top) /
            Math.max(1, rect.height * 0.95),
          0,
          1,
        );

    element.style.setProperty("--beam", progress.toFixed(4));

    const nextStep = Math.min(stepCount, Math.ceil(progress * stepCount));
    if (nextStep !== activeRef.current) {
      activeRef.current = nextStep;
      setActiveStep(nextStep);
    }
  });

  return { ref, activeStep };
}

/* ------------------------------------------------------------------ */
/*  Count-up numbers                                                   */
/* ------------------------------------------------------------------ */

/** Eases a number up from zero the first time it enters the viewport. */
export function useCountUp(
  end: number,
  options?: { duration?: number; decimals?: number },
) {
  const { duration = 1500, decimals = 0 } = options ?? {};
  const { ref, inView } = useInView<HTMLSpanElement>({ threshold: 0.5 });
  const [value, setValue] = useState(0);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (!inView) return;

    if (reducedMotion) {
      setValue(end);
      return;
    }

    let rafId = 0;
    const startedAt = performance.now();

    const tick = (now: number) => {
      const progress = clamp((now - startedAt) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Number((end * eased).toFixed(decimals)));
      if (progress < 1) rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [inView, end, duration, decimals, reducedMotion]);

  return { ref, value };
}

/* ------------------------------------------------------------------ */
/*  Cursor-driven motion                                               */
/* ------------------------------------------------------------------ */

/** Subtly pulls a button toward the cursor. Fine pointers only. */
export function useMagnetic<T extends HTMLElement = HTMLAnchorElement>(
  strength = 8,
) {
  const ref = useRef<T | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const element = ref.current;
    if (!element || reducedMotion) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    element.style.transition =
      "transform 220ms cubic-bezier(0.22,1,0.36,1), background-color 300ms ease";
    element.style.willChange = "transform";

    const onMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect();
      const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const dy =
        (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

      element.style.transform = `translate3d(${(
        clamp(dx, -1, 1) * strength
      ).toFixed(2)}px, ${(clamp(dy, -1, 1) * strength * 0.7).toFixed(
        2,
      )}px, 0)`;
    };

    const onLeave = () => {
      element.style.transform = "translate3d(0, 0, 0)";
    };

    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerleave", onLeave);

    return () => {
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", onLeave);
      element.style.transform = "";
      element.style.transition = "";
    };
  }, [strength, reducedMotion]);

  return ref;
}

/**
 * Pointer-tracked 3D tilt with a moving light sweep. Uses a cached rect and
 * a single rAF so a grid of cards stays smooth.
 */
export function useTilt<T extends HTMLElement = HTMLDivElement>(maxTilt = 6) {
  const ref = useRef<T | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const element = ref.current;
    if (!element || reducedMotion) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      return;
    }

    let rect: DOMRect | null = null;
    let frame = 0;
    let pointerX = 0.5;
    let pointerY = 0.5;

    const apply = () => {
      frame = 0;
      const rotateX = (0.5 - pointerY) * maxTilt * 2;
      const rotateY = (pointerX - 0.5) * maxTilt * 2;

      element.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(
        2,
      )}deg) rotateY(${rotateY.toFixed(2)}deg) translate3d(0, -5px, 0)`;
      element.style.setProperty("--glare-x", `${(pointerX * 100).toFixed(1)}%`);
      element.style.setProperty("--glare-y", `${(pointerY * 100).toFixed(1)}%`);
    };

    const onEnter = () => {
      rect = element.getBoundingClientRect();
      element.style.transition =
        "transform 160ms ease-out, border-color 500ms ease, box-shadow 500ms ease";
    };

    const onMove = (event: PointerEvent) => {
      if (!rect) rect = element.getBoundingClientRect();
      pointerX = clamp((event.clientX - rect.left) / rect.width, 0, 1);
      pointerY = clamp((event.clientY - rect.top) / rect.height, 0, 1);
      if (!frame) frame = window.requestAnimationFrame(apply);
    };

    const onLeave = () => {
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      rect = null;
      element.style.transition =
        "transform 480ms cubic-bezier(0.22,1,0.36,1), border-color 500ms ease, box-shadow 500ms ease";
      element.style.transform =
        "perspective(900px) rotateX(0deg) rotateY(0deg) translate3d(0,0,0)";
    };

    element.addEventListener("pointerenter", onEnter);
    element.addEventListener("pointermove", onMove);
    element.addEventListener("pointerleave", onLeave);

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      element.removeEventListener("pointerenter", onEnter);
      element.removeEventListener("pointermove", onMove);
      element.removeEventListener("pointerleave", onLeave);
      element.style.transform = "";
      element.style.transition = "";
    };
  }, [maxTilt, reducedMotion]);

  return ref;
}
