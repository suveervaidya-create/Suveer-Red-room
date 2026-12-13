"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { useReveal, useSectionFade, useTilt } from "@/hooks/useScrollPhysics";
import AnimatedHeading from "./AnimatedHeading";
import MediaImage from "./MediaImage";
import PortfolioCarousel from "./PortfolioCarousel";
import ScrollReveal from "./ScrollReveal";
import {
  PORTFOLIO_TABS,
  type MarketingProject,
  type PortfolioCategory,
} from "@/lib/projects";

/**
 * Shared frame for the service cards. The reel categories use PortfolioCard
 * instead, so both of them are always identical; this frame only dresses the
 * unchanged Digital Marketing & Growth cards.
 */
function Frame({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const tiltRef = useTilt<HTMLDivElement>(3);

  return (
    <div
      ref={tiltRef}
      className={`relative rounded-[16px] border border-line bg-card p-2.5 shadow-card transition-colors duration-500 group-hover:border-ink/25 ${className}`}
    >
      {children}
    </div>
  );
}

function GrowthCard({
  pillar,
  index,
}: {
  pillar: MarketingProject;
  index: number;
}) {
  const { ref, style } = useReveal<HTMLDivElement>({
    delay: index * 90,
    tilt: 8,
  });

  return (
    <article ref={ref} style={style} className="group h-full">
      <Frame className="flex h-full flex-col group-hover:shadow-lift">
        <div className="relative aspect-[4/3] overflow-hidden rounded-[10px] border border-line bg-canvas/50">
          <MediaImage
            src={pillar.image}
            alt={`${pillar.title} — ${pillar.category}`}
            width={800}
            height={600}
            className="group-hover:scale-[1.04]"
          />
        </div>

        <div className="flex flex-1 flex-col px-1.5 pb-1.5 pt-4">
          <p className="font-accent text-[10.5px] font-medium uppercase tracking-[0.16em] text-ink/45">
            {pillar.category}
          </p>
          <h3 className="mt-2 font-display text-[18px] font-semibold leading-snug text-ink">
            {pillar.title}
          </h3>

          <ul className="mt-3.5 space-y-2">
            {pillar.points.map((point) => (
              <li
                key={point}
                className="flex gap-2.5 text-[14px] leading-relaxed text-ink/60"
              >
                <span className="mt-[8px] h-px w-2.5 shrink-0 bg-ink/25" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <a
            href="#contact"
            className="mt-auto inline-flex items-center gap-1.5 pt-6 text-[13px] font-semibold text-ink transition-colors hover:text-cobalt"
          >
            {pillar.cta}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </Frame>
    </article>
  );
}

export default function PortfolioTabs() {
  const [active, setActive] = useState<PortfolioCategory>("collectives");
  const tab = PORTFOLIO_TABS.find((entry) => entry.key === active);
  const fadeRef = useSectionFade<HTMLDivElement>();
  const listRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [pill, setPill] = useState({ left: 0, width: 0 });

  // Keep the underline on the selected tab through resizes and font swaps.
  useEffect(() => {
    const list = listRef.current;
    const button = tabRefs.current[active];
    if (!list || !button) return;

    const measure = () =>
      setPill({ left: button.offsetLeft, width: button.offsetWidth });

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    void document.fonts?.ready.then(measure).catch(() => undefined);

    return () => observer.disconnect();
  }, [active]);

  const onTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const keys = PORTFOLIO_TABS.map((entry) => entry.key);
    let nextIndex = index;

    if (event.key === "ArrowRight") nextIndex = (index + 1) % keys.length;
    else if (event.key === "ArrowLeft")
      nextIndex = (index - 1 + keys.length) % keys.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = keys.length - 1;
    else return;

    event.preventDefault();
    const nextKey = keys[nextIndex];
    setActive(nextKey);
    tabRefs.current[nextKey]?.focus();
  };

  // Stated once in the header so a visitor knows the section holds three
  // disciplines before any tab is read. Both numbers come from the data.
  const disciplineCount = String(PORTFOLIO_TABS.length).padStart(2, "0");
  const workCount = PORTFOLIO_TABS.reduce(
    (total, entry) => total + entry.projects.length,
    0,
  );

  return (
    <section className="relative overflow-x-clip py-12 sm:py-14 lg:py-16" id="work">
      <div
        ref={fadeRef}
        className="relative mx-auto w-full max-w-shell px-4 will-change-transform sm:px-6 lg:px-8"
      >
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 sm:gap-3">
              <p className="eyebrow">Selected work</p>
              <span
                aria-hidden="true"
                className="h-2.5 w-px shrink-0 bg-ink/15"
              />
              <p className="whitespace-nowrap font-accent text-[10px] font-medium uppercase tracking-[0.13em] text-ink/40 sm:text-[10.5px]">
                {disciplineCount} disciplines
                <span aria-hidden="true" className="px-1 text-ink/20">
                  ·
                </span>
                {workCount} works
              </p>
            </div>
            <AnimatedHeading
              className="mt-4"
              lead="Stand Out."
              accent="Stay Remembered."
            />
          </div>

          <ScrollReveal
            as="p"
            delay={120}
            className="max-w-sm text-[14.5px] leading-relaxed text-ink/55 md:pb-2 md:text-right"
          >
            Discover how the right content can capture attention, connect with
            audiences and strengthen your brand.
          </ScrollReveal>
        </div>

        {/* Editorial tab rail */}
        <ScrollReveal delay={140} className="mt-8 border-b border-line">
          <div
            ref={listRef}
            role="tablist"
            aria-label="Portfolio categories"
            className="scroll-rail no-scrollbar relative flex gap-6 overflow-x-auto sm:gap-9"
          >
            <span
              aria-hidden="true"
              className="absolute bottom-0 z-0 h-px bg-ink transition-[left,width] duration-500 ease-cinema"
              style={{ left: pill.left, width: pill.width }}
            />

            {PORTFOLIO_TABS.map((entry, index) => {
              const selected = entry.key === active;
              return (
                <button
                  key={entry.key}
                  ref={(element) => {
                    tabRefs.current[entry.key] = element;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${entry.key}`}
                  aria-selected={selected}
                  aria-controls={`panel-${entry.key}`}
                  tabIndex={selected ? 0 : -1}
                  onClick={() => setActive(entry.key)}
                  onKeyDown={(event) => onTabKeyDown(event, index)}
                  className={`work-tab relative z-10 flex shrink-0 items-baseline gap-2 whitespace-nowrap pb-3.5 pt-1 text-[12px] font-medium uppercase tracking-[0.12em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt/25 sm:text-[12.5px] ${
                    selected ? "text-ink" : "text-ink/55 hover:text-ink/85"
                  }`}
                >
                  <span>{entry.label}</span>
                  <span
                    className={`text-[10px] tabular-nums tracking-[0.1em] ${
                      selected ? "text-ink/45" : "text-ink/30"
                    }`}
                  >
                    — {String(entry.projects.length).padStart(2, "0")}
                  </span>
                </button>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Remounting on a tab change returns the rail to frame 01. */}
        {tab ? (
          <div
            key={tab.key}
            role="tabpanel"
            id={`panel-${tab.key}`}
            aria-labelledby={`tab-${tab.key}`}
            className="work-panel mt-6 sm:mt-8"
          >
            {tab.key === "marketing" ? (
              <div className="grid gap-5 md:grid-cols-3">
                {tab.projects.map((pillar, index) => (
                  <GrowthCard key={pillar.id} pillar={pillar} index={index} />
                ))}
              </div>
            ) : (
              <PortfolioCarousel label={tab.label} projects={tab.projects} />
            )}
          </div>
        ) : null}
      </div>
    </section>
  );
}
