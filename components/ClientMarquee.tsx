"use client";

import {
  useSectionFade,
  useVelocityMarquee,
} from "@/hooks/useScrollPhysics";

type ClientLogo = { name: string; src: string; alt?: string };

const CLIENT_LOGOS: ClientLogo[] = [
  {
    name: "TETR College of Business",
    src: "/clients/tetr-college-of-business.webp",
  },
  { name: "raagwaas", src: "/clients/raagwaas.webp" },
  { name: "TRU Lenses", src: "/clients/tru-lenses.webp" },
  { name: "GAAR", src: "/clients/gaar.webp" },
  { name: "SKETS studio", src: "/clients/skets-studio.webp" },
  { name: "CYBOARD", src: "/clients/cyboard.webp" },
  { name: "EAZY ERP", src: "/clients/eazy-erp.webp" },
  { name: "PodUp", src: "/clients/podup.webp", alt: "PodUp" },
];

/**
 * Every logo sits in the same 3:1 plate and is contained rather than cropped, so
 * wordmarks and marks of any proportion keep their full silhouette and weight.
 */
function LogoCard({ name, src, alt }: ClientLogo) {
  return (
    <div className="flex aspect-[3/1] w-[176px] shrink-0 items-center justify-center overflow-hidden rounded-[10px] bg-white px-3 py-2.5 sm:w-[200px] lg:w-[216px]">
      <img
        src={src}
        alt={alt ?? `${name} logo`}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="h-full w-full object-contain"
      />
    </div>
  );
}

export default function ClientMarquee() {
  const trackRef = useVelocityMarquee<HTMLDivElement>(0.4);
  const fadeRef = useSectionFade<HTMLDivElement>({
    floor: 0.6,
    distance: 14,
  });

  return (
    <div
      ref={fadeRef}
      className="relative overflow-hidden rounded-[18px] border border-line bg-card/90 px-5 py-5 shadow-rail backdrop-blur-sm will-change-transform sm:px-7 sm:py-6"
    >
      <div className="mask-fade-x relative overflow-hidden">
        <div
          ref={trackRef}
          className="scroll-rail flex w-max will-change-transform"
          style={{ transform: "translate3d(0,0,0)" }}
        >
          {[0, 1].map((group) => (
            <div
              key={group}
              aria-hidden={group === 1}
              className="flex shrink-0 gap-3 pr-3 sm:gap-4 sm:pr-4"
            >
              {CLIENT_LOGOS.map((logo) => (
                <LogoCard
                  key={`${group}-${logo.name}`}
                  name={logo.name}
                  src={logo.src}
                  alt={logo.alt}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
