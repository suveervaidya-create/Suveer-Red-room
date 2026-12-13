"use client";

import {
  Clapperboard,
  Compass,
  Rocket,
  type LucideIcon,
} from "lucide-react";
import {
  useReveal,
  useSectionFade,
  useSectionProgress,
} from "@/hooks/useScrollPhysics";
import AnimatedHeading from "./AnimatedHeading";
import ScrollReveal from "./ScrollReveal";

type Step = {
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
};

const STEPS: Step[] = [
  {
    number: "01",
    title: "Understand Your Business",
    description:
      "We understand your goals, audience and challenges to build a creative and marketing strategy that works for your business.",
    icon: Compass,
  },
  {
    number: "02",
    title: "Create Content That Connects",
    description:
      "We produce professional videos, engaging social media content and compelling advertisements that communicate your brand effectively.",
    icon: Clapperboard,
  },
  {
    number: "03",
    title: "Reach More. Grow More.",
    description:
      "We help your content reach the right audience through strategic campaigns, continuous optimisation and performance-focused marketing.",
    icon: Rocket,
  },
];

function StepCard({
  step,
  index,
  reached,
}: {
  step: Step;
  index: number;
  reached: boolean;
}) {
  const { ref, style } = useReveal<HTMLElement>({
    delay: index * 130,
    distance: 24,
    tilt: 4,
  });
  const Icon = step.icon;

  return (
    <li className="relative pl-12 md:pl-0">
      {/* Mobile rail node */}
      <span
        aria-hidden="true"
        className={`absolute left-0 top-7 z-10 grid h-7 w-7 place-items-center rounded-full border text-[9px] font-medium tabular-nums transition-colors duration-500 md:hidden ${
          reached
            ? "node-lit border-clay bg-clay text-paper"
            : "border-line bg-card text-ink/40"
        }`}
      >
        {step.number}
      </span>

      <article
        ref={ref}
        style={style}
        className="group relative h-full overflow-hidden rounded-[16px] border border-line bg-card p-6 transition-colors duration-500 hover:border-ink/25 sm:p-7"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-2 -top-6 select-none font-display text-[92px] font-bold leading-none text-ink/[0.06]"
        >
          {step.number}
        </span>

        <div className="relative">
          <span
            className={`inline-grid h-10 w-10 place-items-center rounded-full border transition-colors duration-500 ${
              reached
                ? "border-clay/50 bg-clay/10 text-clay"
                : "border-ink/15 text-ink/35"
            }`}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.5} />
          </span>

          <p className="mt-6 font-accent text-[10.5px] font-medium uppercase tracking-[0.2em] text-ink/45">
            Step {step.number}
          </p>
          <h3 className="mt-2.5 font-display text-[18px] font-semibold leading-snug text-ink sm:text-[20px]">
            {step.title}
          </h3>
          <p className="mt-3 text-[14.5px] leading-relaxed text-ink/65">
            {step.description}
          </p>
        </div>
      </article>
    </li>
  );
}

export default function ProcessTimeline() {
  const { ref, activeStep } = useSectionProgress<HTMLElement>(STEPS.length);
  // Fades the whole band, background included, so the ink section disappears
  // as one piece instead of leaving an empty strip behind its content.
  const fadeRef = useSectionFade<HTMLElement>();

  return (
    <section
      id="process"
      ref={(node) => {
        ref.current = node;
        fadeRef.current = node;
      }}
      className="relative overflow-x-clip border-y border-line bg-paper py-12 text-ink sm:py-14 lg:py-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-ink/20 to-transparent"
      />

      <div className="relative mx-auto w-full max-w-shell px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-8">
          <div className="max-w-2xl">
            <p className="eyebrow text-clay">How we work</p>
            <AnimatedHeading
              className="mt-4"
              lead="Your Goals."
              accent="Our Game Plan."
            />
          </div>

          <ScrollReveal
            as="p"
            delay={120}
            className="max-w-sm text-[14.5px] leading-relaxed text-ink/55 md:pb-2 md:text-right"
          >
            From the first conversation to the final campaign, every step is
            designed around your business objectives.
          </ScrollReveal>
        </div>

        <div className="mt-10">
          {/* Desktop connector */}
          <div aria-hidden="true" className="relative mb-8 hidden h-7 md:block">
            <div className="absolute inset-x-[16.6667%] top-1/2 h-px -translate-y-1/2 overflow-hidden bg-ink/15">
              <div
                className="beam-flow h-full bg-gradient-to-r from-clay/70 via-clay to-clay/70"
                style={{ width: "calc(var(--beam, 0) * 100%)" }}
              />
            </div>

            <div className="absolute inset-0 grid grid-cols-3">
              {STEPS.map((step, index) => {
                const reached = activeStep >= index + 1;

                return (
                  <span
                    key={step.number}
                    className={`mx-auto grid h-7 w-7 place-items-center rounded-full border text-[9px] font-medium tabular-nums transition-colors duration-500 ${
                      reached
                        ? "node-lit border-clay bg-clay text-paper"
                        : "border-line bg-card text-ink/40"
                    }`}
                  >
                    {step.number}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="relative">
            {/* Mobile rail */}
            <div
              aria-hidden="true"
              className="absolute bottom-8 left-3.5 top-8 w-px -translate-x-1/2 overflow-hidden bg-ink/15 md:hidden"
            >
              <div
                className="beam-flow-y h-full w-full bg-gradient-to-b from-clay/60 via-clay to-clay/60"
                style={{ height: "calc(var(--beam, 0) * 100%)" }}
              />
            </div>

            <ol className="relative grid list-none gap-4 md:grid-cols-3 md:gap-5">
              {STEPS.map((step, index) => (
                <StepCard
                  key={step.number}
                  step={step}
                  index={index}
                  reached={activeStep >= index + 1}
                />
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}
