"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { usePrefersReducedMotion, useRafScroll } from "@/hooks/useScrollPhysics";

/** Nine blades, 40° apart, as a real cinema iris uses. */
const BLADES = Array.from({ length: 9 }, (_, index) => index);

/**
 * A front-facing cinema lens, drawn in SVG and driven by the scroll.
 *
 * Every blade is a wide plate with a curved leading edge. Rotating the nine
 * plates 40° apart leaves the glass open; sliding each plate along its own
 * radial axis moves the leading edges into the light path, so the opening
 * becomes the nine-sided shape a real iris makes. At the top of the page the
 * plates sit outside the retaining ring and the glass is fully open; by the
 * end of the hero they meet at the centre.
 *
 * Scroll only sets a target. A short damped loop eases the iris toward it and
 * stops as soon as it arrives, so a wheel notch never snaps the aperture and
 * nothing keeps running while the page is still.
 */
export default function CameraLens() {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const targetRef = useRef(0);
  const smoothRef = useRef(0);
  const frameRef = useRef(0);
  const inViewRef = useRef(true);
  const reducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          inViewRef.current = entry.isIntersecting;
        });
      },
      { rootMargin: "160px 0px" },
    );

    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!reducedMotion) return;

    targetRef.current = 0;
    smoothRef.current = 0;
    svgRef.current?.style.setProperty("--iris", "0");
    if (frameRef.current) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
  }, [reducedMotion]);

  useEffect(
    () => () => {
      if (frameRef.current) {
        window.cancelAnimationFrame(frameRef.current);
        // Clear the id too: in dev React runs this cleanup once and mounts
        // again, and a stale id would stop the damped loop from restarting.
        frameRef.current = 0;
      }
    },
    [],
  );

  const paint = () => {
    frameRef.current = 0;

    const svg = svgRef.current;
    if (!svg) return;

    const delta = targetRef.current - smoothRef.current;
    if (Math.abs(delta) < 0.0005) {
      smoothRef.current = targetRef.current;
    } else {
      smoothRef.current += delta * 0.18;
    }

    svg.style.setProperty("--iris", smoothRef.current.toFixed(4));

    if (Math.abs(targetRef.current - smoothRef.current) > 0.0005) {
      frameRef.current = window.requestAnimationFrame(paint);
    }
  };

  useRafScroll(() => {
    if (reducedMotion || !inViewRef.current) return;

    const hero = document.getElementById("top");
    const span = hero?.offsetHeight ?? window.innerHeight;
    const progress = Math.min(
      1,
      Math.max(0, window.scrollY / Math.max(span * 0.9, 1)),
    );

    targetRef.current = progress;
    if (!frameRef.current) frameRef.current = window.requestAnimationFrame(paint);
  });

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 400 400"
      aria-hidden="true"
      focusable="false"
      className="camera-lens h-full w-full"
    >
      <defs>
        <radialGradient id="rr-lens-body" cx="36%" cy="26%" r="86%">
          <stop offset="0" stopColor="#3a3a3d" />
          <stop offset="0.32" stopColor="#232326" />
          <stop offset="0.62" stopColor="#141416" />
          <stop offset="0.86" stopColor="#0a0a0b" />
          <stop offset="1" stopColor="#030304" />
        </radialGradient>

        <linearGradient id="rr-lens-rim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5c5c60" />
          <stop offset="0.14" stopColor="#2c2c30" />
          <stop offset="0.5" stopColor="#101012" />
          <stop offset="0.82" stopColor="#303034" />
          <stop offset="1" stopColor="#08080a" />
        </linearGradient>

        <radialGradient id="rr-lens-glass" cx="42%" cy="36%" r="68%">
          <stop offset="0" stopColor="#1b1f23" />
          <stop offset="0.38" stopColor="#101316" />
          <stop offset="0.74" stopColor="#090a0c" />
          <stop offset="0.93" stopColor="#050506" />
          <stop offset="1" stopColor="#101214" />
        </radialGradient>

        <radialGradient id="rr-lens-vignette" cx="50%" cy="50%" r="50%">
          <stop offset="0.55" stopColor="#000000" stopOpacity="0" />
          <stop offset="0.86" stopColor="#000000" stopOpacity="0.28" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.62" />
        </radialGradient>

        <radialGradient id="rr-lens-sheen" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.11" />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity="0.035" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="rr-lens-coat" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#e53935" stopOpacity="0.16" />
          <stop offset="0.6" stopColor="#e53935" stopOpacity="0.05" />
          <stop offset="1" stopColor="#e53935" stopOpacity="0" />
        </radialGradient>

        <linearGradient id="rr-lens-blade" x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0" stopColor="#434347" />
          <stop offset="0.22" stopColor="#2b2b2f" />
          <stop offset="0.55" stopColor="#1a1a1d" />
          <stop offset="0.82" stopColor="#101012" />
          <stop offset="1" stopColor="#070708" />
        </linearGradient>

        <clipPath id="rr-lens-glass-clip">
          <circle cx="200" cy="200" r="164" />
        </clipPath>
      </defs>

      {/* Outer bezel and machined barrel */}
      <circle cx="200" cy="200" r="199.5" fill="#030304" />
      <circle cx="200" cy="200" r="196" fill="url(#rr-lens-body)" />
      <circle
        cx="200"
        cy="200"
        r="193"
        fill="none"
        stroke="#000000"
        strokeOpacity="0.75"
        strokeWidth="1.6"
      />
      <circle
        cx="200"
        cy="200"
        r="191.6"
        fill="none"
        stroke="#6d6d72"
        strokeOpacity="0.22"
        strokeWidth="0.7"
      />
      <circle
        cx="200"
        cy="200"
        r="188.4"
        fill="none"
        stroke="#000000"
        strokeOpacity="0.7"
        strokeWidth="2.2"
      />
      <circle
        cx="200"
        cy="200"
        r="184.8"
        fill="none"
        stroke="#70707a"
        strokeOpacity="0.16"
        strokeWidth="0.8"
      />
      <circle
        cx="200"
        cy="200"
        r="181.4"
        fill="none"
        stroke="#000000"
        strokeOpacity="0.8"
        strokeWidth="1.8"
      />

      {/* Thin red accent ring between barrel and retaining ring */}
      <circle
        cx="200"
        cy="200"
        r="178.4"
        fill="none"
        stroke="#e53935"
        strokeOpacity="0.52"
        strokeWidth="1.3"
      />
      <circle
        cx="200"
        cy="200"
        r="176.6"
        fill="none"
        stroke="#e53935"
        strokeOpacity="0.12"
        strokeWidth="2.6"
      />

      {/* Glass element */}
      <circle cx="200" cy="200" r="171" fill="#0a0a0b" />
      <circle cx="200" cy="200" r="168.6" fill="url(#rr-lens-glass)" />

      <g clipPath="url(#rr-lens-glass-clip)">
        {/* Broad coating sheen, upper left */}
        <ellipse
          cx="142"
          cy="126"
          rx="132"
          ry="96"
          fill="url(#rr-lens-sheen)"
          transform="rotate(-28 142 126)"
        />
        {/* Faint red coating reflection, lower right */}
        <ellipse
          cx="272"
          cy="286"
          rx="118"
          ry="78"
          fill="url(#rr-lens-coat)"
          transform="rotate(-22 272 286)"
        />
        {/* Glass vignette: the element darkens toward its retaining ring */}
        <circle cx="200" cy="200" r="168.6" fill="url(#rr-lens-vignette)" />

        {/* Two crisp reflection arcs */}
        <path
          d="M62 146 Q200 80 338 146"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.38"
          strokeWidth="1.4"
        />
        <path
          d="M90 164 Q200 108 310 164"
          fill="none"
          stroke="#ffffff"
          strokeOpacity="0.14"
          strokeWidth="0.9"
        />

        {/* Small catchlight, the way a real front element takes a softbox */}
        <ellipse
          cx="128"
          cy="122"
          rx="24"
          ry="10"
          fill="#ffffff"
          fillOpacity="0.09"
          transform="rotate(-32 128 122)"
        />
        <ellipse
          cx="120"
          cy="116"
          rx="6.5"
          ry="3.2"
          fill="#ffffff"
          fillOpacity="0.22"
          transform="rotate(-32 120 116)"
        />
      </g>

      {/* Mechanical iris: nine overlapping blades */}
      <g clipPath="url(#rr-lens-glass-clip)">
        {BLADES.map((index) => (
          <g
            key={index}
            className="iris-blade"
            style={{ "--blade-angle": `${index * 40}deg` } as CSSProperties}
          >
            {/* The leading edge sits 170 units right of the lens centre when
                open, then slides toward the centre. Its slight curve bows
                away from the glass so no blade shows at rest. */}
            <path
              d="M370 -120 Q378 200 370 520 L620 520 L620 -120 Z"
              fill="#000000"
              fillOpacity="0.34"
              transform="translate(5 7)"
            />
            <path
              d="M370 -120 Q378 200 370 520 L620 520 L620 -120 Z"
              fill="url(#rr-lens-blade)"
              fillOpacity={0.94 + (index % 3) * 0.02}
            />
            <path
              d="M370 -120 Q378 200 370 520"
              fill="none"
              stroke="#9a9aa2"
              strokeOpacity="0.26"
              strokeWidth="0.9"
            />
          </g>
        ))}
      </g>

      {/* Retaining ring sits over the blade roots */}
      <circle
        cx="200"
        cy="200"
        r="168.2"
        fill="none"
        stroke="url(#rr-lens-rim)"
        strokeWidth="6.4"
      />
      <circle
        cx="200"
        cy="200"
        r="164.6"
        fill="none"
        stroke="#000000"
        strokeOpacity="0.9"
        strokeWidth="1.1"
      />
      <circle
        cx="200"
        cy="200"
        r="171.4"
        fill="none"
        stroke="#f5f2ed"
        strokeOpacity="0.1"
        strokeWidth="0.8"
      />

      {/* A last faint sheen on the front element, above the blades */}
      <path
        d="M78 152 Q200 98 322 152"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.06"
        strokeWidth="1"
        clipPath="url(#rr-lens-glass-clip)"
      />
    </svg>
  );
}
