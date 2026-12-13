type TickerProps = {
  items: string[];
  tone?: "saffron" | "cobalt" | "clay";
};

const TONES = {
  saffron: "bg-clay/90 text-paper border-clay-deep",
  cobalt: "bg-cobalt text-paper border-cobalt-deep",
  clay: "bg-clay text-paper border-clay-deep",
} as const;

export default function Ticker({ items, tone = "saffron" }: TickerProps) {
  const loop = [...items, ...items];

  return (
    <div
      aria-hidden="true"
      className={`group relative z-10 overflow-hidden border-y py-4 ${TONES[tone]}`}
    >
      <div className="flex w-max animate-ticker will-change-transform group-hover:[animation-play-state:paused]">
        {[0, 1].map((group) => (
          <div key={group} className="flex shrink-0 items-center">
            {loop.map((item, index) => (
              <span
                key={`${group}-${index}`}
                className="flex shrink-0 items-center gap-8 whitespace-nowrap px-8 text-[10px] font-medium uppercase tracking-[0.26em] sm:text-[10.5px]"
              >
                {item}
                <span
                  aria-hidden="true"
                  className="h-3 w-px bg-current opacity-30"
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
