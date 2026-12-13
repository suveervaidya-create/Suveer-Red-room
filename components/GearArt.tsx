import type { SVGProps } from "react";

type ArtProps = SVGProps<SVGSVGElement>;

/**
 * Technical line drawings for the production kit. Single hairline weight,
 * no fills, one restrained accent per frame — closer to a camera spec sheet
 * than an illustration, so the hero reads corporate rather than doodled.
 */

const INK = "#F5F2ED";
const ACCENT = "#E53935";
const WARM = "#E53935";

const line = {
  stroke: INK,
  strokeWidth: 1.15,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  vectorEffect: "non-scaling-stroke",
} as const;

const faint = {
  stroke: INK,
  strokeWidth: 0.9,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  opacity: 0.32,
} as const;

/** Full-frame cinema body, cine barrel, top monitor, rails on tripod. */
export function CinemaRig(props: ArtProps) {
  return (
    <svg viewBox="0 0 240 170" fill="none" aria-hidden="true" {...props}>
      <g {...line}>
        {/* tripod */}
        <path d="M120 132v30M120 152 96 168M120 152l24 16" opacity="0.3" />
        <path d="M62 128h116" opacity="0.3" />

        {/* body */}
        <rect x="84" y="60" width="92" height="60" rx="4" />
        <path d="M92 68h34v18H92z" opacity="0.5" />
        <path d="M92 92h10M106 92h20" opacity="0.3" />

        {/* top plate + handle */}
        <path d="M80 54h100" />
        <path d="M108 54v-9h44v9" />
        <path d="M120 45v-6h20v6" />

        {/* monitor */}
        <path d="M176 54v-14" opacity="0.4" />
        <rect x="166" y="22" width="46" height="20" rx="2" />
        <path d="M172 27h34" opacity="0.25" />

        {/* media block */}
        <rect x="176" y="68" width="24" height="44" rx="2" opacity="0.6" />
        <path d="M182 78h12M182 86h12" {...faint} />

        {/* lens */}
        <rect x="60" y="66" width="24" height="48" rx="2" />
        <path d="M66 70v40M72 70v40M78 70v40" opacity="0.25" />
        <ellipse cx="48" cy="90" rx="12" ry="26" />
        <ellipse cx="48" cy="90" rx="5" ry="11" opacity="0.35" />

        {/* matte box */}
        <path d="M36 60h-8v60h8" />
        <path d="M36 60 26 48M36 120l-10 12" opacity="0.35" />

        {/* follow focus */}
        <circle cx="74" cy="122" r="7" opacity="0.6" />
      </g>

      <circle cx="196" cy="60" r="2.2" fill={WARM} />
      <path d="M96 100h26" stroke={ACCENT} strokeWidth="1.6" />
    </svg>
  );
}

/** Cine prime: barrel, geared focus ring, deep hood, mount. */
export function CineLens(props: ArtProps) {
  return (
    <svg viewBox="0 0 240 170" fill="none" aria-hidden="true" {...props}>
      <g {...line} transform="rotate(-4 120 85)">
        {/* barrel */}
        <rect x="66" y="62" width="104" height="46" rx="10" />
        <path d="M96 58h34v54H96z" opacity="0.45" />
        <path d="M102 60v50M111 60v50M120 60v50M129 60v50" {...faint} />

        {/* scales */}
        <path d="M72 56v-8M82 56v-12M92 56v-8M104 56v-12" {...faint} />
        <path d="M72 114v8M82 114v12M92 114v8" {...faint} />

        {/* hood + element */}
        <path d="M38 54h28v62H38" />
        <ellipse cx="40" cy="85" rx="9" ry="24" />
        <ellipse cx="40" cy="85" rx="3.5" ry="10" opacity="0.4" />
        <path d="M52 58v54" opacity="0.25" />

        {/* mount */}
        <rect x="170" y="70" width="26" height="30" rx="3" />
        <path d="M176 78v14M182 78v14M188 78v14" {...faint} />
        <path d="M196 66v-8" opacity="0.35" />
      </g>

      <circle cx="203" cy="55" r="2.2" fill={WARM} />
      <path d="M150 85h14" stroke={ACCENT} strokeWidth="1.6" />
    </svg>
  );
}

/** Director's monitor: hooded screen, waveform, false-colour chips. */
export function FieldMonitor(props: ArtProps) {
  return (
    <svg viewBox="0 0 240 170" fill="none" aria-hidden="true" {...props}>
      <g {...line}>
        {/* hood */}
        <path d="M52 46 38 30h164l-14 16" opacity="0.4" />
        <path d="M52 110 38 126h164l-14-16" opacity="0.4" />

        {/* body */}
        <rect x="50" y="42" width="140" height="72" rx="4" />
        <rect x="58" y="50" width="124" height="56" rx="2" opacity="0.7" />

        {/* waveform */}
        <path
          d="M66 92l8-10 7 14 8-22 7 25 7-12 8 6 8-17 8 19 7-8 8 3"
          stroke={ACCENT}
          strokeWidth="1.5"
        />

        {/* false colour chips */}
        <rect x="66" y="58" width="9" height="5" opacity="0.5" />
        <rect x="79" y="58" width="9" height="5" opacity="0.3" />
        <rect x="92" y="58" width="9" height="5" opacity="0.5" />
        <path d="M150 60h20" {...faint} />

        {/* stand */}
        <path d="M104 114v10M136 114v10M120 114v22" opacity="0.35" />
      </g>

      <circle cx="172" cy="101" r="2" fill={WARM} />
    </svg>
  );
}

/** Shotgun mic on a boom with shock mount and foam windshield. */
export function LocationAudio(props: ArtProps) {
  return (
    <svg viewBox="0 0 240 170" fill="none" aria-hidden="true" {...props}>
      <g {...line} transform="rotate(-14 120 90)">
        {/* boom */}
        <path d="M4 96h52" opacity="0.45" />
        <path d="M10 96h6" opacity="0.3" />

        {/* shock mount */}
        <ellipse cx="82" cy="96" rx="13" ry="26" opacity="0.55" />
        <path d="M82 70v-7M82 122v7" {...faint} />

        {/* body */}
        <rect x="70" y="82" width="86" height="28" rx="14" />
        <path d="M88 88h46M88 94h56M88 100h40" {...faint} />

        {/* XLR */}
        <rect x="56" y="87" width="14" height="18" rx="3" opacity="0.7" />
        <path d="M62 96h2" stroke={WARM} strokeWidth="1.6" />

        {/* windshield */}
        <path d="M156 78h20a24 24 0 0 1 0 36h-20z" />
        <path d="M164 84v24M174 82v28M184 84v24" {...faint} />

        {/* cable */}
        <path d="M56 105c-12 10-2 22 10 17s16 5 6 10" opacity="0.3" />
      </g>

      <path d="M120 112h22" stroke={ACCENT} strokeWidth="1.6" />
    </svg>
  );
}

/** Clapperboard with hinge and hatching. */
export function SlateBoard(props: ArtProps) {
  return (
    <svg viewBox="0 0 240 170" fill="none" aria-hidden="true" {...props}>
      <g {...line}>
        {/* board */}
        <rect x="52" y="64" width="136" height="72" rx="3" />

        {/* clapper arm */}
        <g transform="rotate(-6 56 56)">
          <rect x="52" y="40" width="136" height="20" rx="2" />
          <path d="M76 40 64 60M100 40 88 60M124 40 112 60M148 40 136 60M172 40 160 60" opacity="0.4" />
        </g>

        {/* hinge */}
        <circle cx="60" cy="64" r="3" opacity="0.7" />

        {/* text rules */}
        <path d="M66 88h44M66 100h74M66 112h32" {...faint} />

        {/* scene boxes */}
        <rect x="128" y="86" width="24" height="14" rx="1.5" opacity="0.5" />
        <rect x="156" y="86" width="18" height="14" rx="1.5" opacity="0.3" />
      </g>

      <path d="M66 122h52" stroke={ACCENT} strokeWidth="1.6" />
    </svg>
  );
}
