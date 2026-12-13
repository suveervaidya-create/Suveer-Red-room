"use client";

import { useRef, useState } from "react";
import { Maximize2, Play } from "lucide-react";
import { SHOWREEL_POSTER, SHOWREEL_SOURCES } from "@/lib/showreel";
import { BrandLockup } from "./Logo";

/**
 * The hero's cinematic media slot. With a reel uploaded it plays inline (MP4 or
 * WebM), on phones included, and can be taken fullscreen; without one it shows
 * the brand lockup exactly as before, so the panel is never empty and never
 * filled with footage the studio did not shoot.
 */
export default function HeroShowreel() {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [started, setStarted] = useState(false);
  const hasReel = SHOWREEL_SOURCES.length > 0;

  const play = () => {
    const video = videoRef.current;
    if (!video) return;

    setStarted(true);
    void video.play().catch(() => setStarted(false));
  };

  const goFullscreen = () => {
    const frame = frameRef.current;
    if (!frame || typeof frame.requestFullscreen !== "function") return;

    void frame.requestFullscreen().catch(() => undefined);
  };

  return (
    <div
      ref={frameRef}
      className={
        hasReel
          ? "relative aspect-[16/9] overflow-hidden rounded-[14px] border border-line bg-canvas/60"
          : "relative"
      }
    >
      {hasReel ? (
        <>
          <video
            ref={videoRef}
            aria-label="Red Room Picture agency showreel"
            poster={SHOWREEL_POSTER}
            playsInline
            preload="metadata"
            controls={started}
            className="h-full w-full bg-canvas object-contain"
          >
            {SHOWREEL_SOURCES.map((source) => (
              <source key={source.src} src={source.src} type={source.type} />
            ))}
          </video>

          {started ? null : (
            <button
              type="button"
              onClick={play}
              aria-label="Play the showreel"
              className="group absolute inset-0 grid place-items-center bg-canvas/30 transition-colors duration-300 hover:bg-canvas/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/50 focus-visible:ring-inset"
            >
              <span className="grid h-14 w-14 place-items-center rounded-full border border-ink/25 bg-canvas/70 text-ink backdrop-blur-md transition-transform duration-300 group-hover:scale-105">
                <Play
                  className="ml-0.5 h-5 w-5"
                  fill="currentColor"
                  strokeWidth={0}
                />
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={goFullscreen}
            aria-label="Play the showreel fullscreen"
            className="absolute right-2.5 top-2.5 grid h-8 w-8 place-items-center rounded-full border border-ink/20 bg-canvas/70 text-ink/70 backdrop-blur-md transition-colors duration-300 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/50"
          >
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </>
      ) : (
        <div className="overflow-hidden rounded-[10px]">
          <BrandLockup />
        </div>
      )}
    </div>
  );
}
