"use client";

import { ArrowRight } from "lucide-react";
import { useHeroScrollStage, useMagnetic } from "@/hooks/useScrollPhysics";
import { site } from "@/lib/site";
import HeroShowreel from "./HeroShowreel";
import RoomBackdrop from "./RoomBackdrop";
import WhatsAppIcon from "./WhatsAppIcon";

// The three numbers the brand board puts under the lockup.
const STUDIO_STATS = [
  { value: "80+", label: "Brand films shipped" },
  { value: "2.6x", label: "Average client ROAS" },
  { value: "78M+", label: "Organic views earned" },
];

const SERVICES = ["Brand films", "Content creation", "Digital marketing"];

export default function Hero3D() {
  const { stageRef, copyRef } = useHeroScrollStage({ tilt: 6 });
  const primaryCtaRef = useMagnetic<HTMLAnchorElement>(5);
  const whatsappCtaRef = useMagnetic<HTMLAnchorElement>(5);

  return (
    <section
      id="top"
      className="relative isolate overflow-x-clip pb-10 [perspective:1400px] sm:pb-12 lg:pb-14"
    >
      {/* The brand room sits behind the hero block only. */}
      <div ref={stageRef} className="relative">
        <RoomBackdrop />

        <div className="mx-auto w-full max-w-shell px-4 pt-24 sm:px-6 sm:pt-28 lg:px-8 lg:pt-32">
          {/* Studio meta line */}
          <div className="hero-fade flex flex-wrap items-center justify-between gap-3 border-b border-line pb-5">
            <span className="inline-flex items-center gap-2.5 font-accent text-[11px] font-medium uppercase tracking-[0.2em] text-ink/55 sm:text-[11.5px]">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sage opacity-50" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-sage" />
              </span>
              Creative studio + growth partner
            </span>
            <span className="hidden font-accent text-[11px] font-medium uppercase tracking-[0.2em] text-ink/35 sm:block">
              Est. 2026 — Working worldwide
            </span>
          </div>

          <div className="mt-6 grid gap-8 xl:grid-cols-[minmax(0,1.06fr)_minmax(330px,0.94fr)] xl:items-center xl:gap-12">
            <div
              ref={copyRef}
              className="room-copy relative will-change-transform [container-type:inline-size]"
            >
              <h1 className="hero-title font-display font-bold leading-[0.98] tracking-[-0.045em] text-ink">
                <span className="block overflow-hidden pb-[0.06em]">
                  <span
                    className="hero-line block"
                    style={{ animationDelay: "60ms" }}
                  >
                    Your Brand Deserves
                  </span>
                </span>
                <span className="mt-[0.08em] block overflow-hidden pb-[0.1em]">
                  <span
                    className="heading-accent hero-line block text-[1.02em]"
                    style={{ animationDelay: "190ms" }}
                  >
                    More Attention.
                  </span>
                </span>
              </h1>

              <ul
                className="hero-fade mt-6 flex flex-wrap items-center gap-x-3.5 gap-y-2 font-accent text-[11px] font-medium uppercase tracking-[0.16em] text-ink/50 sm:text-[11.5px]"
                style={{ animationDelay: "240ms" }}
              >
                {SERVICES.map((service, index) => (
                  <li key={service} className="flex items-center gap-3.5">
                    {index > 0 ? (
                      <span
                        aria-hidden="true"
                        className="h-1 w-1 rounded-full bg-clay/80"
                      />
                    ) : null}
                    {service}
                  </li>
                ))}
              </ul>

              <p
                className="hero-fade mt-5 max-w-xl text-[15px] leading-relaxed text-ink/60 sm:text-[16px]"
                style={{ animationDelay: "290ms" }}
              >
                Reach the right audience, build a stronger brand and turn
                attention into business opportunities with creative content and
                strategic digital marketing.
              </p>

              <div
                id="hero-ctas"
                className="hero-fade mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
                style={{ animationDelay: "340ms" }}
              >
                <a
                  ref={primaryCtaRef}
                  href="#contact"
                  className="sheen group inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-4 text-[14px] font-semibold text-paper transition-colors duration-300 hover:bg-ink/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt/30 focus-visible:ring-offset-4 focus-visible:ring-offset-canvas"
                >
                  Let&apos;s Grow Your Brand
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </a>

                <a
                  ref={whatsappCtaRef}
                  href={site.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center justify-center gap-2 rounded-full border border-ink/15 bg-transparent px-7 py-4 text-[14px] font-semibold text-ink transition-colors duration-300 hover:border-clay/45 hover:bg-clay/10 hover:text-clay active:border-clay/60 active:bg-clay/20 active:text-clay focus-visible:border-clay/45 focus-visible:bg-clay/10 focus-visible:text-clay focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt/25 focus-visible:ring-offset-4 focus-visible:ring-offset-canvas"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  Chat on WhatsApp
                </a>
              </div>
            </div>

            {/* Title card: the studio board, with the showreel slot on top and
                the service index beneath it. */}
            <aside
              id="hero-title-card"
              className="hero-panel relative"
              style={{ animationDelay: "280ms" }}
            >
              <div className="relative overflow-hidden rounded-[22px] border border-line bg-card/45 p-5 backdrop-blur-xl sm:p-6">
                <span aria-hidden="true" className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 border-l border-t border-clay/45" />
                <span aria-hidden="true" className="pointer-events-none absolute right-2.5 top-2.5 h-3.5 w-3.5 border-r border-t border-clay/45" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 left-2.5 h-3.5 w-3.5 border-b border-l border-clay/45" />
                <span aria-hidden="true" className="pointer-events-none absolute bottom-2.5 right-2.5 h-3.5 w-3.5 border-b border-r border-clay/45" />

                <div className="flex items-center justify-between gap-3 px-2">
                  <span className="meta-line">The studio</span>
                  <span className="font-accent text-[9px] font-semibold uppercase tracking-[0.22em] text-clay">
                    Est. 2026
                  </span>
                </div>

                <div className="mt-4 sm:mt-5">
                  <HeroShowreel />
                </div>

                <div className="mt-5 h-px bg-gradient-to-r from-ink/22 via-ink/12 to-transparent sm:mt-6" />

                <ul className="mt-5 grid grid-cols-3 gap-2.5 px-2 sm:mt-6 sm:gap-5">
                  {STUDIO_STATS.map((stat) => (
                    <li key={stat.label} className="min-w-0">
                      <p className="font-display text-[21px] font-bold leading-none tracking-[-0.02em] text-ink sm:text-[26px] xl:text-[28px]">
                        {stat.value}
                      </p>
                      <p className="mt-2 font-accent text-[9px] font-medium uppercase leading-snug tracking-[0.12em] text-ink/40 sm:text-[10px] sm:tracking-[0.16em]">
                        {stat.label}
                      </p>
                    </li>
                  ))}
                </ul>

                <p className="mt-4 flex items-center justify-between gap-3 border-t border-line px-1 pt-3 font-accent text-[9px] font-medium uppercase tracking-[0.16em] text-ink/35 sm:mt-5 sm:text-[10px]">
                  <span>Showreel 2026</span>
                  <span className="flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-clay" />
                    4K · 10-bit · HDR
                  </span>
                </p>
              </div>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}
