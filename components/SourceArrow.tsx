/**
 * The badge that sends a click out to the source reel. Instead of a generic
 * arrow in a circle it is drawn as a miniature strip of film: sprocket holes
 * along the top edge, a lens ring with a play head, and the source arrow
 * sweeping out of the frame. The red rule traces in when the card is hovered.
 */
export default function SourceArrow({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`source-badge relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-[11px] border border-line bg-canvas/70 text-ink/45 transition-colors duration-300 group-hover:border-clay/45 group-hover:text-clay ${className}`}
    >
      <svg viewBox="0 0 40 40" className="h-full w-full">
        {/* Sprocket holes: the strip reads as film rather than an icon tile. */}
        <g fill="currentColor" opacity="0.3">
          {[6.5, 13, 19.5, 26, 32.5].map((x) => (
            <rect key={x} x={x} y="3.2" width="3.4" height="2" rx="0.7" />
          ))}
        </g>

        {/* Lens ring with a play head. */}
        <circle
          cx="20"
          cy="22.5"
          r="7.6"
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.24"
          strokeWidth="1"
        />
        <path d="M18.4 19.6l4.6 2.9-4.6 2.9z" fill="currentColor" fillOpacity="0.75" />

        {/* The source arrow, lifting out of the frame on hover. */}
        <g className="transition-transform duration-500 ease-cinema group-hover:-translate-x-[0.6px] group-hover:-translate-y-[0.6px]">
          <path
            d="M16.4 29.4L29.4 16.4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <path
            d="M22.6 16.4h6.8v6.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>

      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-clay transition-transform duration-500 ease-cinema group-hover:scale-x-100" />
    </span>
  );
}
