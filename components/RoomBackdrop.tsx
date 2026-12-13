"use client";

import { useRef } from "react";
import { usePrefersReducedMotion, useRafScroll } from "@/hooks/useScrollPhysics";
import CameraLens from "./CameraLens";

/**
 * The red room, drawn rather than photographed: a camera aperture sits half
 * off-frame at the right, a lit doorway burns along the edge and a red beam
 * crosses the floor. Every mark is vector or CSS — razor sharp, no blur, no
 * softened photograph — so the backdrop holds up as a designed backdrop instead
 * of a washed-out image.
 *
 * It is sized against the container rather than a fixed viewBox, so the lens
 * and door keep their composition at every width, and the left column stays
 * near-black by design so the written content keeps the focus.
 */
export default function RoomBackdrop() {
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const veilRef = useRef<HTMLDivElement | null>(null);
  const reducedMotion = usePrefersReducedMotion();

  useRafScroll(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    const height = scene.offsetHeight || 1;
    const progress = Math.min(Math.max(window.scrollY / height, 0), 1);

    if (reducedMotion) {
      scene.style.opacity = "1";
      scene.style.transform = "none";
      if (veilRef.current) veilRef.current.style.opacity = "0";
      return;
    }

    // The scene drifts slower than the page and dims as the hero leaves,
    // without ever softening: every line stays sharp.
    scene.style.opacity = (1 - progress * 0.5).toFixed(3);
    scene.style.transform = `translate3d(0, ${(progress * 58).toFixed(
      1,
    )}px, 0) scale(${(1 + progress * 0.05).toFixed(3)})`;

    if (veilRef.current) {
      veilRef.current.style.opacity = (progress * 0.65).toFixed(3);
    }
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[100svh] max-h-[960px] overflow-hidden"
    >
      <div ref={sceneRef} className="absolute inset-0 will-change-transform">
        {/* Room floor line + hairlines: architectural, not decorative */}
        <div className="absolute inset-x-0 top-[72%] h-px bg-ink/[0.09]" />
        <div className="absolute inset-x-0 top-[12%] h-px bg-ink/[0.06]" />

        {/* Light pool behind the lens: a light source, kept behind the art */}
        <div className="absolute left-[58%] top-[30%] h-[62vh] w-[62vh] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(229,57,53,0.3),rgba(179,36,32,0.1)_46%,transparent_70%)]" />

        {/* ---- Cinema lens, behind the studio panel ---- */}
        <div className="absolute left-[64%] top-[46%] aspect-square w-[clamp(340px,58vw,780px)] -translate-y-1/2 sm:left-[58%] xl:left-[41%] xl:top-[-11%] xl:w-[min(1000px,70vw)] xl:translate-y-0">
          <CameraLens />
        </div>

        {/* ---- The red door, burning at the right edge ---- */}
        <div
          className="absolute right-0 top-[12%] h-[58%] w-[clamp(7px,2.1vw,26px)] bg-[linear-gradient(180deg,#ff7a6f_0%,#e53935_44%,#8f1c19_100%)]"
          style={{
            maskImage:
              "linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent, #000 10%, #000 90%, transparent)",
          }}
        >
          <div className="absolute inset-y-0 left-0 w-px bg-[#ffe0dc]/70" />
          <div className="absolute inset-y-0 right-0 w-px bg-ink/40" />
        </div>
        {/* Door jamb: the dark frame the light sits inside */}
        <div className="absolute right-[clamp(7px,2.1vw,26px)] top-[11%] h-[60%] w-px bg-ink/50" />
        {/* Door haze: light spilling, drawn as a gradient not a blur */}
        <div className="absolute right-0 top-[14%] h-[56%] w-[26vw] max-w-[380px] bg-[radial-gradient(120%_100%_at_100%_50%,rgba(229,57,53,0.28),transparent_70%)]" />

        {/* Light crossing the floor, with a crisp leading edge */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-x-0 bottom-0 h-[30%] w-full"
        >
          <path d="M100 4 L100 100 L44 100 Z" fill="url(#rr-floor)" />
          <g stroke="#e53935" strokeOpacity="0.3" strokeWidth="0.25">
            <path d="M100 4 L44 100" vectorEffect="non-scaling-stroke" />
            <path d="M100 26 L66 100" vectorEffect="non-scaling-stroke" />
          </g>
          <defs>
            <linearGradient id="rr-floor" x1="1" y1="0" x2="0" y2="0.5">
              <stop offset="0" stopColor="#e53935" stopOpacity="0.34" />
              <stop offset="0.5" stopColor="#b32420" stopOpacity="0.1" />
              <stop offset="1" stopColor="#090909" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        {/* Contact-sheet marks: the room's own film strip, bottom left */}
        <svg
          viewBox="0 0 400 30"
          className="absolute bottom-[6%] left-[2%] hidden w-[26%] max-w-[360px] text-ink/25 sm:block"
        >
          <g stroke="currentColor" strokeWidth="1">
            <path d="M0 20 H400" />
            <path d="M0 20 V30 M400 20 V30 M0 6 V12 M80 6 V12 M160 6 V12 M240 6 V12 M320 6 V12 M400 6 V12" />
          </g>
        </svg>
      </div>

      {/* Copy plate: keeps the headline column on near-canvas black */}
      <div className="absolute inset-y-0 left-0 w-[66%] bg-[radial-gradient(85%_85%_at_6%_42%,rgba(9,9,9,0.9),rgba(9,9,9,0.45)_56%,transparent_82%)]" />

      {/* Only thickens as the hero leaves — never blurs */}
      <div
        ref={veilRef}
        className="absolute inset-0 bg-canvas/40 transition-none"
        style={{ opacity: 0 }}
      />

      {/* Hand-off into the page */}
      <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent via-canvas/70 to-canvas" />
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-canvas/75 to-transparent" />
    </div>
  );
}
