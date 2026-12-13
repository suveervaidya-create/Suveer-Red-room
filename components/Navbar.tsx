"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { useMagnetic, useRafScroll } from "@/hooks/useScrollPhysics";
import Logo from "@/components/Logo";
import { site } from "@/lib/site";

// The nav follows the page: how we work, then the work, then what we use.
const LINKS = [
  { label: "Our Process", href: "#process", index: "01" },
  { label: "Our Work", href: "#work", index: "02" },
  { label: "Production", href: "#production", index: "03" },
  { label: "Testimonials", href: "#testimonials", index: "04" },
  { label: "Contact", href: "#contact", index: "05" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const ctaRef = useMagnetic<HTMLAnchorElement>(4);
  const scrolledRef = useRef(false);
  const activeRef = useRef("");
  const sectionsRef = useRef<HTMLElement[]>([]);

  useEffect(() => {
    sectionsRef.current = LINKS.map((link) =>
      document.getElementById(link.href.slice(1)),
    ).filter((node): node is HTMLElement => node !== null);
  }, []);

  useRafScroll((scrollY) => {
    const next = scrollY > 16;
    if (next !== scrolledRef.current) {
      scrolledRef.current = next;
      setScrolled(next);
    }

    // The section that owns the reading line under the bar is the active one.
    let current = "";
    for (const section of sectionsRef.current) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= 160 && rect.bottom > 160) {
        current = `#${section.id}`;
        break;
      }
    }

    if (current !== activeRef.current) {
      activeRef.current = current;
      setActive(current);
    }
  });

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="safe-top fixed inset-x-0 top-0 z-50">
      {/* Soft scrim so content passing under the floating bar never peeks above it */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 top-0 -z-10 h-28 bg-gradient-to-b from-canvas via-canvas/85 to-transparent transition-opacity duration-500 ${
          scrolled || open ? "opacity-100" : "opacity-0"
        }`}
      />

      <div className="section-shell">
        <nav
          aria-label="Primary"
          className={`relative mt-3 flex items-center justify-between gap-3 rounded-full px-3 py-2.5 transition-all duration-500 sm:px-4 ${
            scrolled || open
              ? "border border-line bg-paper/85 shadow-rail backdrop-blur-xl"
              : "border border-transparent bg-transparent"
          }`}
        >
          {/* Wordmark */}
          <a
            href="#top"
            className="group flex items-center rounded-full py-1 pl-1 pr-2 transition-opacity hover:opacity-75"
            aria-label={`${site.name} — back to top`}
          >
            <Logo className="max-w-[52vw]" />
          </a>

          {/* Desktop links */}
          <ul className="hidden items-center gap-1 lg:flex">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={active === link.href ? "location" : undefined}
                  className={`group relative inline-flex items-center rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/40 ${
                    active === link.href
                      ? "text-ink"
                      : "text-ink/55 hover:bg-clay/[0.08] hover:text-clay"
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute inset-x-3.5 bottom-1 h-px origin-left bg-clay transition-transform duration-300 group-hover:scale-x-100 ${
                      active === link.href ? "scale-x-100" : "scale-x-0"
                    }`}
                  />
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <a
              ref={ctaRef}
              href="#contact"
              className="sheen group hidden items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-[13px] font-semibold text-paper transition-colors duration-300 hover:bg-ink/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt/30 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas sm:inline-flex lg:text-[13.5px]"
            >
              Book a call
              <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </a>

            <button
              type="button"
              onClick={() => setOpen((value) => !value)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
              className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors duration-300 lg:hidden ${
                open
                  ? "border-clay/50 bg-clay/10 text-clay"
                  : "border-ink/[0.12] bg-paper text-ink hover:border-clay/50 hover:bg-clay/10 hover:text-clay"
              }`}
            >
              {open ? <X className="h-[18px] w-[18px]" /> : <Menu className="h-[18px] w-[18px]" />}
            </button>
          </div>

          {/* Mobile drawer */}
          <div
            id="mobile-menu"
            className={`absolute inset-x-0 top-[calc(100%+10px)] origin-top rounded-[14px] border border-line bg-card p-2 shadow-lift transition-all duration-300 lg:hidden ${
              open
                ? "pointer-events-auto translate-y-0 scale-100 opacity-100"
                : "pointer-events-none -translate-y-2 scale-[0.99] opacity-0"
            }`}
          >
            <ul className="flex flex-col">
              {LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    aria-current={active === link.href ? "location" : undefined}
                    className={`flex items-center justify-between rounded-lg px-3 py-3.5 text-[15px] font-medium transition-colors duration-300 hover:bg-clay/[0.08] hover:text-clay ${
                      active === link.href ? "text-clay" : "text-ink"
                    }`}
                  >
                    <span className="flex items-baseline gap-3">
                      <span
                        className={`font-display text-[9px] font-semibold tracking-[0.18em] ${
                          active === link.href ? "text-clay" : "text-ink/30"
                        }`}
                      >
                        {link.index}
                      </span>
                      {link.label}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-ink/30" />
                  </a>
                </li>
              ))}
            </ul>

            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="mt-2 flex items-center justify-center gap-2 rounded-full bg-ink px-4 py-3 text-[14px] font-semibold text-paper"
            >
              Book a call
              <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </nav>
      </div>
    </header>
  );
}
