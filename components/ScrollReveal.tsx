"use client";

import type { CSSProperties, ElementType, ReactNode } from "react";
import { useInView, usePrefersReducedMotion } from "@/hooks/useScrollPhysics";

type ScrollRevealProps = {
  children: ReactNode;
  as?: ElementType;
  /** Stagger in milliseconds. */
  delay?: number;
  /** Travel in pixels before the element settles. */
  distance?: number;
  threshold?: number;
  className?: string;
  style?: CSSProperties;
  id?: string;
};

/**
 * One quiet entrance: the block lifts into place and fades in the first time it
 * reaches the viewport, then stays put. A single IntersectionObserver per block;
 * no React render happens on scroll.
 */
export default function ScrollReveal({
  children,
  as: Tag = "div",
  delay = 0,
  distance = 28,
  threshold = 0.18,
  className,
  style,
  id,
}: ScrollRevealProps) {
  const { ref, inView } = useInView<HTMLElement>({
    threshold,
    rootMargin: "0px 0px -6% 0px",
  });
  const reducedMotion = usePrefersReducedMotion();

  const motion: CSSProperties = reducedMotion
    ? {}
    : {
        opacity: inView ? 1 : 0,
        transform: inView ? "translate3d(0, 0, 0)" : `translate3d(0, ${distance}px, 0)`,
        transition: `opacity 700ms var(--ease-cinema) ${delay}ms, transform 780ms var(--ease-cinema) ${delay}ms`,
        willChange: "opacity, transform",
      };

  return (
    <Tag ref={ref} id={id} className={className} style={{ ...motion, ...style }}>
      {children}
    </Tag>
  );
}
