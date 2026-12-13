/**
 * The brand artwork files that ship in public/brand/ and every place they are
 * used. Referenced as plain paths, not probed on disk: the deployed bundle does
 * not carry a public/ directory to stat, so a filesystem check would report the
 * artwork as missing and drop the logo from the HTML.
 */
// WebP copies of the same artwork: the mark is drawn 28px tall, the lockup at
// most ~1100px wide. The PNG originals stay in public/brand for the sitemap,
// the schema logo and any tool that asks for a PNG by name.
export const BRAND_MARK_SRC = "/brand/red-room-mark.webp"; // 126 × 112, transparent
export const BRAND_LOCKUP_SRC = "/brand/red-room.webp"; // 1200 × 405, transparent
