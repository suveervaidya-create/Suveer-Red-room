// Rasterises the supplied brand artwork into every slot the site needs.
//
//   public/brand/red-room.png       the full lockup            (1600 × 540, transparent)
//   public/brand/red-room-mark.png  the R symbol, a crop of that same artwork (transparent)
//   app/icon.png                    browser tab icon          (512, dark tile)
//   app/apple-icon.png              Apple touch icon          (180, opaque)
//   app/opengraph-image.png         social card               (1200 × 630, dark)
//
// The master is public/brand/red-room.png. Run with
// `node scripts/gen-brand-assets.mjs` after replacing it.
import { mkdir, rm } from "node:fs/promises";
import sharp from "sharp";

const root = new URL("../", import.meta.url);
const path = (relative) => new URL(relative, root).pathname;

const LOCKUP = path("public/brand/red-room.png");
const MARK = path("public/brand/red-room-mark.png");

const TILE = "#090909"; // primary background, used for the icons and the social card
const MARK_WIDTH = 0.62; // share of the icon tile the symbol fills

await mkdir(path("public/brand"), { recursive: true });

/* 1. Lockup on a transparent 1600 × 540 canvas, artwork centred and contained
      so the aspect ratio (and the <img> width/height pair) stays exact. */
await sharp({
  create: {
    width: 1600,
    height: 540,
    channels: 4,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  },
})
  .composite([
    {
      input: await sharp(LOCKUP).trim({ threshold: 1 }).png().toBuffer(),
      gravity: "center",
    },
  ])
  .png({ compressionLevel: 9 })
  .toFile(path("public/brand/.lockup.tmp.png"));
await sharp(path("public/brand/.lockup.tmp.png"))
  .png({ compressionLevel: 9 })
  .toFile(LOCKUP);
await rm(path("public/brand/.lockup.tmp.png"));

/* 2. The R symbol: crop up to the first empty column gap after the mark, which
      is the space before the thin divider rule. */
const trimmed = await sharp(LOCKUP).trim({ threshold: 1 }).toBuffer({
  resolveWithObject: true,
});
const { data, info } = await sharp(trimmed.data)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

const columnInk = new Array(info.width).fill(0);
for (let y = 0; y < info.height; y += 1) {
  for (let x = 0; x < info.width; x += 1) {
    columnInk[x] += data[(y * info.width + x) * 4 + 3];
  }
}

let cut = Math.round(info.width * 0.3);
let gap = 0;
for (let x = Math.round(info.width * 0.12); x < info.width * 0.45; x += 1) {
  if (columnInk[x] < 200) {
    gap += 1;
    if (gap >= 10) {
      cut = x - gap + 1;
      break;
    }
  } else {
    gap = 0;
  }
}

await sharp(trimmed.data)
  .extract({ left: 0, top: 0, width: cut, height: info.height })
  .trim({ threshold: 1 })
  .resize({ width: 900, withoutEnlargement: true })
  .png({ compressionLevel: 9 })
  .toFile(MARK);

const markMeta = await sharp(MARK).metadata();
console.log(`mark ${markMeta.width} × ${markMeta.height}`);

/* 3. Icons: a dark rounded tile with the symbol centred on it. */
const tile = async (size, { radius = 0.22, markWidth = MARK_WIDTH } = {}) => {
  const rounded = Math.round(size * radius);
  const mark = Math.round(size * markWidth);

  const background = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
       <rect width="${size}" height="${size}" rx="${rounded}" fill="${TILE}"/>
     </svg>`,
  );

  const symbol = await sharp(MARK)
    .resize({ width: mark, fit: "inside" })
    .png()
    .toBuffer();

  return sharp(background)
    .composite([{ input: symbol, gravity: "center" }])
    .png({ compressionLevel: 9 });
};

await (await tile(512)).toFile(path("app/icon.png"));
await (await tile(180, { radius: 0 })).toFile(path("app/apple-icon.png"));

/* 4. Social card: the lockup on the site's ink, same framing as before. */
const cardLockup = await sharp(LOCKUP)
  .resize({ width: 1000, fit: "inside" })
  .png()
  .toBuffer();

await sharp({
  create: { width: 1200, height: 630, channels: 4, background: TILE },
})
  .composite([
    { input: cardLockup, gravity: "center" },
    {
      input: Buffer.from(
        `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
           <rect y="624" width="1200" height="6" fill="#e53935"/>
         </svg>`,
      ),
      top: 0,
      left: 0,
    },
  ])
  .png({ compressionLevel: 9 })
  .toFile(path("app/opengraph-image.png"));

console.log("brand assets written");
