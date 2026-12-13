"use client";

import { BadgeCheck, Star } from "lucide-react";
import { useReveal, useSectionFade } from "@/hooks/useScrollPhysics";
import AnimatedHeading from "./AnimatedHeading";
import ScrollReveal from "./ScrollReveal";
import WorkPlaceholder from "./WorkPlaceholder";

const REVIEWS = [
  {
    quote:
      "They rebuilt our brand film and our paid strategy in the same quarter. The film gave us credibility; the funnel turned that credibility into 450 qualified conversations.",
    name: "Devika Shah",
    designation: "VP Marketing",
    company: "FinTrack",
  },
  {
    quote:
      "The editing team understands retention in a way most agencies don't. Our reels started holding attention past the three-second mark and the CAC followed.",
    name: "Rohan Iyer",
    designation: "Co-founder",
    company: "Nova Fit",
  },
  {
    quote:
      "One team for shoot, edit and growth meant nothing got lost in translation. Clear timelines, cinema-grade output, and reporting we could actually act on.",
    name: "Meera Kapoor",
    designation: "Brand Director",
    company: "Heritage Retail",
  },
];

function ReviewCard({
  review,
  index,
}: {
  review: (typeof REVIEWS)[number];
  index: number;
}) {
  const { ref, style } = useReveal<HTMLElement>({
    delay: index * 120,
    distance: 26,
    tilt: 4,
  });

  return (
    <article
      ref={ref}
      style={style}
      className="testimonial-card group flex h-full flex-col rounded-[16px] border border-line bg-card p-6 shadow-card hover:-translate-y-1 sm:p-7"
    >
      <div className="flex items-center justify-between gap-3">
        <div
          className="flex items-center gap-0.5"
          aria-label="Rated 5 out of 5 stars"
        >
          {[0, 1, 2, 3, 4].map((star) => (
            <Star
              key={star}
              className="h-3 w-3 fill-clay text-clay"
              aria-hidden="true"
            />
          ))}
        </div>

        <span className="inline-flex items-center gap-1 font-accent text-[10px] font-medium uppercase tracking-[0.12em] text-sage">
          <BadgeCheck className="h-3.5 w-3.5" />
          Verified
        </span>
      </div>

      <blockquote className="mt-5 flex-1 text-[14.5px] leading-[1.7] text-ink/75">
        {review.quote}
      </blockquote>

      <div className="mt-6 flex items-center gap-3 border-t border-line pt-5">
        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-line">
          <WorkPlaceholder
            title="Photo"
            subtitle=""
            aspectLabel="1:1"
            dense
            className="rounded-full border-0"
          />
        </div>
        <div className="min-w-0">
          <p className="truncate text-[14px] font-medium text-ink">
            {review.name}
          </p>
          <p className="mt-1 text-[10.5px] font-medium uppercase leading-snug tracking-[0.12em] text-ink/40">
            {review.designation} · {review.company}
          </p>
        </div>
      </div>
    </article>
  );
}

export default function Testimonials() {
  // Fades the whole paper band, so the section leaves as one surface.
  const fadeRef = useSectionFade<HTMLElement>();

  return (
    <section
      id="testimonials"
      ref={fadeRef}
      className="relative overflow-x-clip border-y border-line bg-paper py-12 sm:py-14 lg:py-16"
    >
      <div className="relative mx-auto w-full max-w-shell px-4 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-8">
          <div className="max-w-2xl">
            <p className="eyebrow">Client stories</p>
            <AnimatedHeading
              className="mt-4"
              lead="Don't Just Take"
              accent="Our Word for It."
            />
          </div>

          <ScrollReveal
            as="p"
            delay={120}
            className="max-w-sm text-[14.5px] leading-relaxed text-ink/55 md:pb-2 md:text-right"
          >
            Hear from the businesses and creators who have trusted us with their
            vision.
          </ScrollReveal>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3 md:gap-5">
          {REVIEWS.map((review, index) => (
            <ReviewCard key={review.name} review={review} index={index} />
          ))}
        </div>
      </div>
    </section>
  );
}
