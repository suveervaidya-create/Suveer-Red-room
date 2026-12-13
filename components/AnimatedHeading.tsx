"use client";

import type { CSSProperties } from "react";
import { useInView, usePrefersReducedMotion } from "@/hooks/useScrollPhysics";

type AnimatedHeadingProps = {
  /** White Poppins line. */
  lead: string;
  /** Red Manrope line, upright. */
  accent: string;
  className?: string;
  id?: string;
};

/**
 * A two-line section heading that rises into place once when it reaches the
 * viewport. The white line lands first, the red phrase follows 90ms later.
 * Each line sits in a clipping box, so the motion reads as an editorial reveal
 * rather than a slide across the page.
 */
export default function AnimatedHeading({
  lead,
  accent,
  className = "",
  id,
}: AnimatedHeadingProps) {
  const { ref, inView } = useInView<HTMLHeadingElement>({
    threshold: 0.25,
    rootMargin: "0px 0px -6% 0px",
  });
  const reducedMotion = usePrefersReducedMotion();

  const line = (index: number): CSSProperties | undefined =>
    reducedMotion
      ? undefined
      : {
          opacity: inView ? 1 : 0,
          transform: inView ? "translate3d(0, 0, 0)" : "translate3d(0, 26px, 0)",
          transition: `opacity 660ms var(--ease-cinema) ${
            index * 90
          }ms, transform 780ms var(--ease-cinema) ${index * 90}ms`,
          willChange: "opacity, transform",
        };

  return (
    <h2 ref={ref} id={id} className={`section-heading ${className}`}>
      {/* The clip box carries extra bottom room for descenders, and the
          matching negative margin keeps the two lines as tight as before. */}
      <span className="-mb-[0.22em] block overflow-hidden pb-[0.22em]">
        <span className="block" style={line(0)}>
          {lead}
        </span>
      </span>
      <span className="-mb-[0.22em] block overflow-hidden pb-[0.22em]">
        <span className="heading-accent block" style={line(1)}>
          {accent}
        </span>
      </span>
    </h2>
  );
}
