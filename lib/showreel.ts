import { BRAND_LOCKUP_SRC } from "./brandAssets";

/**
 * The hero studio panel is showreel-ready, but no reel has been uploaded yet.
 *
 * To publish the agency reel, drop the file into `public/showreel/` and add it
 * here — nothing else needs to change:
 *
 *   export const SHOWREEL_SOURCES = [
 *     { src: "/showreel/red-room-showreel.webm", type: "video/webm" },
 *     { src: "/showreel/red-room-showreel.mp4", type: "video/mp4" },
 *   ];
 *
 * Until then the panel keeps showing the brand lockup as its poster, so the
 * space never fills with stock footage or an invented placeholder reel.
 */
export type ShowreelSource = { src: string; type: string };

export const SHOWREEL_SOURCES: ShowreelSource[] = [];

/** Fallback poster: the existing Red Room Picture lockup. */
export const SHOWREEL_POSTER = BRAND_LOCKUP_SRC;
