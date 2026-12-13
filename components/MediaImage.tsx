"use client";

import { useEffect, useRef, useState } from "react";

type MediaImageProps = {
  src: string;
  alt: string;
  width: number;
  height: number;
  /** Extra classes for the image itself; positioning is set here. */
  className?: string;
  objectPosition?: string;
  /** Smaller candidates, so a phone downloads and decodes less. */
  srcSet?: string;
  /** How wide the image is drawn, used to pick from `srcSet`. */
  sizes?: string;
  /** Load this frame immediately instead of waiting for the lazy pass. */
  priority?: boolean;
};

/**
 * A photo that develops into place. Until the file arrives the frame holds a
 * designed loading plate — film perforations, a hairline grid, a red scanner
 * and a slow sheen — so a slow connection reads as "this frame is being
 * developed" rather than as a broken box. The still fades up over it.
 */
function FrameSkeleton({ failed }: { failed: boolean }) {
  return (
    <span
      aria-hidden="true"
      className="media-skeleton pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit] bg-[#0d0d0d]"
    >
      <span className="media-skeleton-grid absolute inset-0 opacity-70" />
      <span className="media-skeleton-sweep absolute inset-0" />
      <span className="media-skeleton-perf absolute inset-y-0 left-0 w-[7px]" />
      <span className="media-skeleton-perf absolute inset-y-0 right-0 w-[7px]" />
      <span className="media-skeleton-scan absolute inset-x-0 top-0 h-px" />
      <span className="absolute inset-x-0 bottom-2.5 flex items-center justify-center gap-1.5">
        <span className="h-1 w-1 animate-pulse rounded-full bg-clay" />
        <span className="font-accent text-[7px] font-medium uppercase tracking-[0.24em] text-ink/35">
          {failed ? "Frame offline" : "Developing"}
        </span>
      </span>
    </span>
  );
}

export default function MediaImage({
  src,
  alt,
  width,
  height,
  className = "",
  objectPosition,
  srcSet,
  sizes,
  priority = false,
}: MediaImageProps) {
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );
  const imageRef = useRef<HTMLImageElement | null>(null);

  // A file already in the browser cache can finish before React attaches the
  // load handler, so check the element on mount as well.
  useEffect(() => {
    setStatus("loading");
    const image = imageRef.current;
    if (image?.complete) {
      setStatus(image.naturalWidth > 0 ? "ready" : "failed");
    }
  }, [src]);

  return (
    <>
      <img
        ref={imageRef}
        src={src}
        srcSet={srcSet}
        sizes={sizes}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setStatus("ready")}
        onError={() => setStatus("failed")}
        style={objectPosition ? { objectPosition } : undefined}
        className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform,filter] duration-700 ease-cinema ${
          status === "ready" ? "opacity-100" : "opacity-0"
        } ${className}`}
      />

      {status === "ready" ? null : <FrameSkeleton failed={status === "failed"} />}
    </>
  );
}
