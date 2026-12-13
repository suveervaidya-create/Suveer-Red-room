"use client";

import { useSectionFade } from "@/hooks/useScrollPhysics";
import AnimatedHeading from "./AnimatedHeading";
import GearDeck from "./GearDeck";
import ScrollReveal from "./ScrollReveal";

/**
 * Section 04. The kit deck used to sit under the hero; it now follows the
 * portfolio, where the work has already earned the right to talk about the
 * hardware and the pipeline behind it.
 */
export default function ProductionSection() {
  const fadeRef = useSectionFade<HTMLDivElement>();

  return (
    <section
      id="production"
      className="relative overflow-x-clip py-12 sm:py-14 lg:py-16"
    >
      <div
        ref={fadeRef}
        className="relative mx-auto w-full max-w-shell px-4 will-change-transform sm:px-6 lg:px-8"
      >
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-8">
          <div className="max-w-2xl">
            <p className="eyebrow">Production capabilities</p>
            <AnimatedHeading
              className="mt-4"
              lead="Your Brand."
              accent="In Its Best Light."
            />
          </div>

          <ScrollReveal
            as="p"
            delay={120}
            className="max-w-sm text-[14.5px] leading-relaxed text-ink/55 md:pb-2 md:text-right"
          >
            Professional equipment, cinematic visuals and meticulous production
            to make your business look its best.
          </ScrollReveal>
        </div>

        <div className="mt-8 sm:mt-10">
          <GearDeck />
        </div>
      </div>
    </section>
  );
}
