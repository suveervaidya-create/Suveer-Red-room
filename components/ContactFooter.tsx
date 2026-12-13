"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  ChevronDown,
  Instagram,
  Linkedin,
  Loader2,
  Mail,
  Phone,
  Send,
  Youtube,
} from "lucide-react";
import {
  useInView,
  useRafScroll,
  useSectionFade,
} from "@/hooks/useScrollPhysics";
import { isPlaceholderSocial, site } from "@/lib/site";
import ScrollReveal from "./ScrollReveal";
import WhatsAppIcon from "./WhatsAppIcon";

type FormValues = {
  name: string;
  phone: string;
  email: string;
  service: string;
  brief: string;
};

type FormErrors = Partial<Record<keyof FormValues, string>>;
type Status = "idle" | "sending" | "sent" | "error";

/**
 * Hosted form relay: the browser posts the brief here and the relay forwards it
 * as an email to the studio inbox. Nothing of ours runs server-side, and no key
 * or credential is exposed — only the inbox address, which is already published
 * on the site. The inbox owner confirms the address once, after which every
 * submission is delivered automatically.
 */
const ENQUIRY_ENDPOINT = `https://sendm8.com/f/${site.email}`;

const SERVICES = [
  "Corporate shoot",
  "Video editing & post",
  "Digital marketing & growth",
  "Full brand package",
];

const EMPTY_FORM: FormValues = {
  name: "",
  phone: "",
  email: "",
  service: "",
  brief: "",
};

const SOCIAL_ICONS = {
  instagram: Instagram,
  linkedin: Linkedin,
  youtube: Youtube,
} as const;

const BRIEF_MAIL_LIMIT = 1200;

/**
 * Turns the validated brief into a pre-addressed mail draft for the studio
 * inbox. The form has no server behind it, so the mail client is the delivery
 * path — the visitor reviews and sends the message themselves.
 */
function buildMailto(values: FormValues): string {
  const name = values.name.trim();
  const brief = values.brief.trim();
  const trimmedBrief =
    brief.length > BRIEF_MAIL_LIMIT ? `${brief.slice(0, BRIEF_MAIL_LIMIT)}…` : brief;

  const subject = `New enquiry — ${values.service} — ${name}`;
  const body = [
    `Name: ${name}`,
    `Phone / WhatsApp: ${values.phone.trim()}`,
    `Email: ${values.email.trim()}`,
    `Service: ${values.service}`,
    "",
    "Project brief:",
    trimmedBrief,
  ].join("\n");

  return `mailto:${site.email}?subject=${encodeURIComponent(
    subject,
  )}&body=${encodeURIComponent(body)}`;
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {};
  const digits = values.phone.replace(/\D/g, "");

  if (values.name.trim().length < 2) {
    errors.name = "Please share your full name.";
  }
  if (digits.length < 7 || digits.length > 15) {
    errors.phone = "Enter a reachable phone / WhatsApp number.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address.";
  }
  if (!values.service) {
    errors.service = "Select the service you need.";
  }
  if (values.brief.trim().length < 12) {
    errors.brief = "A sentence or two helps us prepare properly.";
  }

  return errors;
}

/**
 * One contact channel. All three use the same frame, icon plate, label size
 * and arrow, so no channel looks more important than another.
 */
function ContactCard({
  href,
  label,
  external = false,
  children,
}: {
  href: string;
  label: string;
  external?: boolean;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="contact-card group relative flex h-full items-center gap-3 overflow-hidden rounded-[14px] border border-line bg-card px-4 py-3.5 transition-[transform,border-color,box-shadow] duration-[400ms] ease-cinema hover:-translate-y-[3px] hover:border-ink/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-clay/40 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas"
    >
      <span className="contact-icon grid h-10 w-10 shrink-0 place-items-center rounded-full bg-ink text-paper">
        {children}
      </span>
      <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-ink">
        {label}
      </span>
      <ArrowUpRight
        aria-hidden="true"
        className="contact-arrow h-4 w-4 shrink-0 text-ink/30"
        strokeWidth={1.7}
      />
    </a>
  );
}

export default function ContactFooter() {
  const fadeRef = useSectionFade<HTMLDivElement>();
  const [values, setValues] = useState<FormValues>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<Status>("idle");
  const [submitError, setSubmitError] = useState("");
  const [honey, setHoney] = useState("");
  const [dockVisible, setDockVisible] = useState(true);
  const dockRef = useRef<HTMLAnchorElement | null>(null);
  const { ref: formRef, inView: formInView } = useInView<HTMLDivElement>({
    threshold: 0.15,
  });

  // Keep the floating dock clear of the hero's own interactive / showcase
  // surfaces: the CTA row, the title card and the gear deck.
  const syncDock = () => {
    const dock = dockRef.current;
    if (!dock) return;

    const dockBox = dock.getBoundingClientRect();
    const clearance = 44;

    const overlaps = (id: string) => {
      const target = document.getElementById(id);
      if (!target) return false;

      const box = target.getBoundingClientRect();

      return (
        dockBox.left - 24 < box.right &&
        dockBox.right + 24 > box.left &&
        dockBox.top - clearance < box.bottom &&
        dockBox.bottom + clearance > box.top
      );
    };

    setDockVisible(
      !(
        overlaps("hero-ctas") ||
        overlaps("production-gear") ||
        overlaps("hero-title-card") ||
        overlaps("work-rail") ||
        overlaps("work-controls") ||
        overlaps("enquiry-card")
      ),
    );
  };

  useRafScroll(syncDock);

  useEffect(() => {
    void document.fonts?.ready.then(syncDock);
  }, []);

  const updateField = (field: keyof FormValues, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors = validate(values);
    setErrors(nextErrors);

    const firstError = Object.keys(nextErrors)[0] as
      | keyof FormValues
      | undefined;

    if (firstError) {
      document.getElementById(`field-${firstError}`)?.focus();
      return;
    }

    setStatus("sending");
    setSubmitError("");

    try {
      const response = await fetch(ENQUIRY_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          name: values.name.trim(),
          phone: values.phone.trim(),
          email: values.email.trim(),
          service: values.service,
          brief: values.brief.trim(),
          subject: `New enquiry — ${values.service} — ${values.name.trim()}`,
          _gotcha: honey,
        }),
      });

      const data = (await response.json().catch(() => null)) as
        | { ok?: boolean; pending?: string; message?: string }
        | null;

      if (response.ok && data?.ok) {
        setStatus("sent");
        return;
      }

      setSubmitError(
        "We couldn't send that just now. Try again, or email us directly.",
      );
      setStatus("error");
    } catch {
      setSubmitError(
        "We couldn't reach the studio inbox. Check your connection and try again, or email us directly.",
      );
      setStatus("error");
    }
  };

  const resetForm = () => {
    setValues(EMPTY_FORM);
    setErrors({});
    setStatus("idle");
    window.setTimeout(() => {
      document.getElementById("field-name")?.focus();
    }, 60);
  };

  const firstName = values.name.trim().split(/\s+/)[0] || "there";
  const sending = status === "sending";

  const fieldClass = (invalid: boolean) =>
    `field-text w-full rounded-[10px] border bg-canvas/60 px-4 py-3 text-ink outline-none transition-colors placeholder:text-ink/35 focus:border-clay focus:ring-2 focus:ring-clay/15 ${
      invalid ? "border-clay/70" : "border-ink/[0.14] hover:border-ink/25"
    }`;

  const selectClass = (invalid: boolean, filled: boolean) =>
    `field-text w-full appearance-none rounded-[10px] border bg-canvas/60 px-4 py-3 pr-10 outline-none transition-colors focus:border-clay focus:ring-2 focus:ring-clay/15 ${
      filled ? "text-ink" : "text-ink/40"
    } ${invalid ? "border-clay/70" : "border-ink/[0.14] hover:border-ink/25"}`;

  return (
    <>
      <section
        id="contact"
        className="relative overflow-x-clip pb-16 pt-12 sm:pb-20 sm:pt-14 lg:pt-16"
      >
        <div
          ref={fadeRef}
          className="mx-auto w-full max-w-shell px-4 will-change-transform sm:px-6 lg:px-8"
        >
          <div className="mx-auto w-full max-w-4xl">
            <div
              id="enquiry-card"
              className="rounded-[22px] border border-line bg-card p-6 shadow-card sm:p-8 lg:p-10"
            >
              {status === "sent" ? (
                <div role="status" aria-live="polite" className="animate-rise-in">
                  <span className="grid h-11 w-11 place-items-center rounded-full border border-sage/25 bg-sage-soft text-sage">
                    <CheckCircle2 className="h-5 w-5" strokeWidth={1.6} />
                  </span>

                  <h2 className="mt-5 font-display text-[clamp(1.75rem,3.4vw,2.5rem)] font-bold tracking-[-0.03em] text-ink">
                    Brief sent, {firstName}.
                  </h2>
                  <p className="mt-3 max-w-lg text-[14.5px] leading-relaxed text-ink/65">
                    Your brief is on its way to{" "}
                    <span className="font-medium text-ink">{site.email}</span>.
                    We&apos;ll reply within one working day at the email or
                    number you shared.
                  </p>

                  <dl className="mt-6 space-y-3 border-y border-line py-4">
                    {[
                      ["Service", values.service],
                      ["Email", values.email],
                      ["WhatsApp", values.phone],
                    ].map(([label, value]) => (
                      <div
                        key={label}
                        className="flex items-start justify-between gap-4"
                      >
                        <dt className="font-accent text-[9px] font-medium uppercase tracking-[0.16em] text-ink/35">
                          {label}
                        </dt>
                        <dd className="max-w-[62%] break-words text-right text-[12.5px] font-medium text-ink">
                          {value}
                        </dd>
                      </div>
                    ))}
                  </dl>

                  <div className="mt-6 flex flex-wrap gap-2.5">
                    <a
                      href={buildMailto(values)}
                      className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-[12px] font-medium text-paper transition-colors hover:bg-ink/85"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Email us directly
                    </a>
                    <button
                      type="button"
                      onClick={resetForm}
                      className="group inline-flex items-center gap-2 rounded-full border border-ink/15 px-5 py-2.5 text-[12px] font-medium text-ink transition-colors hover:border-ink/40 hover:bg-canvas"
                    >
                      <Send className="h-3.5 w-3.5" />
                      Send another brief
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <ScrollReveal distance={24}>
                    <p className="font-accent text-[11px] font-semibold uppercase tracking-[0.2em] text-ink/50 sm:text-[11.5px]">
                      Let&apos;s work together
                    </p>

                    <h2 className="mt-3 font-display text-[clamp(1.75rem,3.4vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.03em] text-ink">
                      Ready to Take Your Brand
                      <span className="heading-accent mt-1 block">
                        To the Next Level?
                      </span>
                    </h2>

                    <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink/65">
                      Tell us what you want to achieve. We&apos;ll help you find
                      the right creative and marketing strategy to get there.
                    </p>
                  </ScrollReveal>

                  <div
                    ref={formRef}
                    className={`mt-5 border-t border-line pt-5 ${
                      formInView ? "form-in" : ""
                    }`}
                  >
                    <form onSubmit={handleSubmit} noValidate>
                      {/* Honeypot: hidden from people, filled by bots. */}
                      <input
                        type="text"
                        name="_honey"
                        tabIndex={-1}
                        autoComplete="off"
                        aria-hidden="true"
                        value={honey}
                        onChange={(event) => setHoney(event.target.value)}
                        className="absolute -left-[9999px] h-0 w-0 opacity-0"
                      />
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div
                          className="form-field"
                          style={{ "--field-index": 0 } as CSSProperties}
                        >
                          <input
                            id="field-name"
                            name="name"
                            type="text"
                            autoComplete="name"
                            autoCapitalize="words"
                            maxLength={80}
                            placeholder="Your name"
                            aria-label="Your name"
                            value={values.name}
                            onChange={(event) =>
                              updateField("name", event.target.value)
                            }
                            aria-invalid={Boolean(errors.name)}
                            aria-describedby={
                              errors.name ? "error-name" : undefined
                            }
                            className={fieldClass(Boolean(errors.name))}
                          />
                          {errors.name ? (
                            <p
                              id="error-name"
                              className="mt-1.5 text-[11px] text-clay"
                            >
                              {errors.name}
                            </p>
                          ) : null}
                        </div>

                        <div
                          className="form-field"
                          style={{ "--field-index": 1 } as CSSProperties}
                        >
                          <input
                            id="field-phone"
                            name="phone"
                            type="tel"
                            inputMode="tel"
                            autoComplete="tel"
                            maxLength={24}
                            placeholder="Phone number"
                            aria-label="Phone number"
                            value={values.phone}
                            onChange={(event) =>
                              updateField("phone", event.target.value)
                            }
                            aria-invalid={Boolean(errors.phone)}
                            aria-describedby={
                              errors.phone ? "error-phone" : undefined
                            }
                            className={fieldClass(Boolean(errors.phone))}
                          />
                          {errors.phone ? (
                            <p
                              id="error-phone"
                              className="mt-1.5 text-[11px] text-clay"
                            >
                              {errors.phone}
                            </p>
                          ) : null}
                        </div>

                        <div
                          className="form-field sm:col-span-2"
                          style={{ "--field-index": 2 } as CSSProperties}
                        >
                          <input
                            id="field-email"
                            name="email"
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            maxLength={254}
                            placeholder="Email address"
                            aria-label="Email address"
                            value={values.email}
                            onChange={(event) =>
                              updateField("email", event.target.value)
                            }
                            aria-invalid={Boolean(errors.email)}
                            aria-describedby={
                              errors.email ? "error-email" : undefined
                            }
                            className={fieldClass(Boolean(errors.email))}
                          />
                          {errors.email ? (
                            <p
                              id="error-email"
                              className="mt-1.5 text-[11px] text-clay"
                            >
                              {errors.email}
                            </p>
                          ) : null}
                        </div>

                        <div
                          className="form-field sm:col-span-2"
                          style={{ "--field-index": 3 } as CSSProperties}
                        >
                          <div className="relative">
                            <select
                              id="field-service"
                              name="service"
                              aria-label="Service required"
                              value={values.service}
                              onChange={(event) =>
                                updateField("service", event.target.value)
                              }
                              aria-invalid={Boolean(errors.service)}
                              aria-describedby={
                                errors.service ? "error-service" : undefined
                              }
                              className={selectClass(
                                Boolean(errors.service),
                                Boolean(values.service),
                              )}
                            >
                              <option value="" disabled>
                                Service required
                              </option>
                              {SERVICES.map((service) => (
                                <option
                                  key={service}
                                  value={service}
                                  className="bg-card text-ink"
                                >
                                  {service}
                                </option>
                              ))}
                            </select>
                            <ChevronDown
                              aria-hidden="true"
                              className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40"
                            />
                          </div>
                          {errors.service ? (
                            <p
                              id="error-service"
                              className="mt-1.5 text-[11px] text-clay"
                            >
                              {errors.service}
                            </p>
                          ) : null}
                        </div>

                        <div
                          className="form-field sm:col-span-2"
                          style={{ "--field-index": 4 } as CSSProperties}
                        >
                          <textarea
                            id="field-brief"
                            name="brief"
                            rows={4}
                            maxLength={2000}
                            placeholder="Tell us about your project"
                            aria-label="Tell us about your project"
                            value={values.brief}
                            onChange={(event) =>
                              updateField("brief", event.target.value)
                            }
                            aria-invalid={Boolean(errors.brief)}
                            aria-describedby={
                              errors.brief ? "error-brief" : undefined
                            }
                            className={`${fieldClass(Boolean(errors.brief))} resize-y leading-relaxed`}
                          />
                          {errors.brief ? (
                            <p
                              id="error-brief"
                              className="mt-1.5 text-[11px] text-clay"
                            >
                              {errors.brief}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={sending}
                        className="form-field sheen group mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-4 text-[14px] font-semibold text-paper transition-colors duration-300 hover:bg-ink/85 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt/30 focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
                        style={{ "--field-index": 5 } as CSSProperties}
                      >
                        {sending ? (
                          <>
                            <Loader2 className="h-4 w-4 animate-spin" />
                            Sending your brief…
                          </>
                        ) : (
                          <>
                            Let&apos;s Talk About Your Brand
                            <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
                          </>
                        )}
                      </button>

                      {status === "error" && submitError ? (
                        <p
                          role="alert"
                          className="mt-3 rounded-[10px] border border-clay/40 bg-clay/[0.06] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-clay"
                        >
                          {submitError}
                        </p>
                      ) : null}

                      <p className="mt-3 text-center text-[11.5px] leading-relaxed text-ink/45">
                        No pressure. Just a conversation about what&apos;s
                        possible for your business.
                      </p>
                    </form>
                  </div>
                </>
              )}
            </div>

            {/* Contact channels, kept beside the brief instead of competing with it */}
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <ContactCard href={site.whatsappUrl} label="WhatsApp" external>
                <WhatsAppIcon className="h-5 w-5" />
              </ContactCard>

              <ContactCard href={site.emailHref} label={site.email}>
                <Mail
                  aria-hidden="true"
                  className="h-5 w-5"
                  strokeWidth={1.8}
                />
              </ContactCard>

              <ContactCard href={site.phoneHref} label={site.phone}>
                <Phone
                  aria-hidden="true"
                  className="h-5 w-5"
                  strokeWidth={1.8}
                />
              </ContactCard>
            </div>

            <div className="mt-6 flex flex-col gap-5 border-t border-line pt-6 sm:flex-row sm:items-end sm:justify-between">
              <p className="max-w-md font-display text-[clamp(1.5rem,2.8vw,2rem)] font-semibold leading-[1.15] tracking-[-0.02em] text-ink">
                Your Vision. <span className="heading-accent">Your Growth.</span>
              </p>

              <div className="flex flex-col gap-4 sm:items-end">
                <div className="flex items-center gap-2">
                  <span className="mr-1 font-accent text-[10px] font-medium uppercase tracking-[0.16em] text-ink/35">
                    Follow
                  </span>
                  {site.socials.map((social) => {
                    const Icon = SOCIAL_ICONS[social.icon];
                    const iconClassName =
                      "grid h-8 w-8 place-items-center rounded-full border border-line text-ink/40 transition-colors hover:border-clay hover:text-clay";

                    // A bare platform root (instagram.com with no handle) is still
                    // a placeholder: it keeps its place in the row but is not a
                    // link, so nobody is sent off-site before a real profile exists.
                    if (isPlaceholderSocial(social.href)) {
                      return (
                        <span
                          key={social.label}
                          aria-label={`${social.label} — profile coming soon`}
                          title="Profile coming soon"
                          className={iconClassName}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                      );
                    }

                    return (
                      <a
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.label}
                        className={iconClassName}
                      >
                        <Icon className="h-3.5 w-3.5" />
                      </a>
                    );
                  })}
                </div>

                <div className="space-y-1 font-accent text-[10px] font-medium uppercase tracking-[0.14em] text-ink/35 sm:text-right">
                  <p>© 2026 {site.name}. All rights reserved.</p>
                  <p>Corporate shoots · Editing · Performance marketing</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Persistent WhatsApp dock */}
      <a
        ref={dockRef}
        href={site.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with us on WhatsApp"
        aria-hidden={!dockVisible}
        tabIndex={dockVisible ? undefined : -1}
        className={`safe-dock group fixed z-50 inline-flex items-center gap-2.5 rounded-full bg-ink py-2.5 pl-3 pr-4 text-[12.5px] font-medium text-paper shadow-lift transition-all duration-300 hover:bg-ink/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt/40 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas ${
          dockVisible ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <span className="relative grid h-7 w-7 place-items-center rounded-full bg-paper/10">
          <WhatsAppIcon className="h-3.5 w-3.5" />
          <span className="absolute -right-0.5 -top-0.5 flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-clay" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-clay" />
          </span>
        </span>
        <span>Chat on WhatsApp</span>
      </a>
    </>
  );
}
