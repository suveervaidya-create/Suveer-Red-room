"use client";

import {
  useEffect,
  useRef,
  type PointerEvent,
  type ReactNode,
} from "react";
import { usePrefersReducedMotion } from "@/hooks/useScrollPhysics";

type GlassCardProps = {
  children: ReactNode;
  className?: string;
  /** Renders the surface as one link when supplied. */
  href?: string;
  ariaLabel?: string;
  external?: boolean;
};

/**
 * The shared glass surface: layered charcoal, a frosted edge, a specular line
 * along the top and a mirror reflection underneath. A fine pointer moves a
 * restrained light across the surface and tilts the content by at most 3°;
 * both are written to CSS custom properties inside one animation frame, so a
 * rail of cards never re-renders React while the cursor travels.
 *
 * Touch devices skip the pointer work entirely and keep the static finish.
 */
export default function GlassCard({
  children,
  className = "",
  href,
  ariaLabel,
  external = false,
}: GlassCardProps) {
  const nodeRef = useRef<HTMLElement | null>(null);
  const frameRef = useRef(0);
  const pointRef = useRef({ x: 50, y: 50 });
  const reducedMotion = usePrefersReducedMotion();

  useEffect(
    () => () => {
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
    },
    [],
  );

  const paint = () => {
    frameRef.current = 0;
    const node = nodeRef.current;
    if (!node) return;

    const { x, y } = pointRef.current;
    node.style.setProperty("--mx", `${x.toFixed(2)}%`);
    node.style.setProperty("--my", `${y.toFixed(2)}%`);
    node.style.setProperty("--rx", `${((0.5 - y / 100) * 3).toFixed(2)}deg`);
    node.style.setProperty("--ry", `${((x / 100 - 0.5) * 3).toFixed(2)}deg`);
  };

  const onPointerEnter = (event: PointerEvent<HTMLElement>) => {
    if (reducedMotion || event.pointerType !== "mouse") return;
    nodeRef.current?.setAttribute("data-live", "true");
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>) => {
    if (reducedMotion || event.pointerType !== "mouse") return;

    const node = nodeRef.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    pointRef.current = {
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    };

    if (!frameRef.current) frameRef.current = window.requestAnimationFrame(paint);
  };

  const onPointerLeave = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse") return;

    const node = nodeRef.current;
    if (!node) return;

    node.setAttribute("data-live", "false");
    pointRef.current = { x: 50, y: 50 };

    if (frameRef.current) {
      window.cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }

    node.style.setProperty("--rx", "0deg");
    node.style.setProperty("--ry", "0deg");
  };

  const setNode = (node: HTMLElement | null) => {
    nodeRef.current = node;
  };

  const content = (
    <>
      <div className="glass-card-inner">{children}</div>
      <span aria-hidden="true" className="glass-card-light" />
    </>
  );

  const shared = {
    // No backdrop blur on phones: the rail animates 40 cards, and a phone
    // re-blurs each one every frame. The plate below is dense enough that the
    // card reads the same without it.
    className: `glass-card sm:backdrop-blur-md ${className}`,
    onPointerEnter,
    onPointerMove,
    onPointerLeave,
    "aria-label": ariaLabel,
  };

  if (href) {
    return (
      <a
        ref={setNode}
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        {...shared}
      >
        {content}
      </a>
    );
  }

  return (
    <div ref={setNode} {...shared}>
      {content}
    </div>
  );
}
