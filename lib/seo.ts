import { site } from "./site";

/**
 * The live domain. Every canonical URL, Open Graph URL, sitemap entry, robots.txt
 * line and JSON-LD id is built from this, so it is the one place to change if
 * the domain ever moves.
 */
const FALLBACK_SITE_URL = "https://redroompicture.com";

/**
 * Canonical origin for every generated URL (canonical tags, Open Graph, sitemap,
 * robots, llms.txt). NEXT_PUBLIC_SITE_URL overrides it, which is useful for a
 * preview deploy on a worker subdomain; with nothing set, the live domain above
 * is used.
 *
 * The value is parsed instead of trusted: an https origin with no credentials,
 * query or fragment, otherwise the known-good domain is used. A malformed or
 * tampered value can never leak into the canonical tag or the JSON-LD graph.
 */
function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return FALLBACK_SITE_URL;

  try {
    const url = new URL(raw);
    const isLoopback =
      url.hostname === "localhost" || url.hostname === "127.0.0.1";
    const https = url.protocol === "https:";
    const localHttp = isLoopback && url.protocol === "http:";

    if ((!https && !localHttp) || url.username || url.password) {
      return FALLBACK_SITE_URL;
    }

    return `${url.protocol}//${url.host}${url.pathname}`.replace(/\/+$/, "");
  } catch {
    return FALLBACK_SITE_URL;
  }
}

export const SITE_URL = resolveSiteUrl();

// Kept under 60 characters so Google shows the whole line in results.
export const SITE_TITLE =
  "Red Room Picture | Brand Films & Performance Marketing";

export const SITE_DESCRIPTION =
  "Red Room Picture is a corporate film and digital growth studio crafting brand films, high-retention video edits and ROI-driven campaigns for ambitious brands.";

/**
 * Content date used by the sitemap and the JSON-LD `dateModified`. Bump it when
 * the page changes, so a crawler sees real freshness instead of a date that
 * moves on every request.
 */
export const SITE_LAST_UPDATED = "2026-12-10";

/** The one indexable document, with the sections a visitor (or a crawler) can jump to. */
export const SITE_PAGES = [
  {
    path: "/",
    name: SITE_TITLE,
    sections: [
      { id: "top", name: "Studio overview and enquiry buttons" },
      { id: "clients", name: "Clients the studio works with" },
      { id: "work", name: "Selected work" },
      { id: "process", name: "How we work" },
      { id: "production", name: "Production capabilities" },
      { id: "testimonials", name: "Client testimonials" },
      { id: "contact", name: "Contact and enquiry form" },
    ],
  },
] as const;

/** The three services, shared by the JSON-LD graph, the sitemap and llms.txt. */
export const SITE_SERVICES = [
  {
    name: "Corporate shoots & brand films",
    description:
      "Founder interviews, office walkthroughs, product films and brand anthem shoots, produced end to end.",
  },
  {
    name: "Video editing & post-production",
    description:
      "High-retention short-form edits, colour grading, motion graphics and sound design for social and paid media.",
  },
  {
    name: "Digital marketing & growth",
    description:
      "Performance campaigns, creative testing and funnel work that turns attention into qualified leads.",
  },
];

/** The three working steps the page shows in “How we work”. */
export const SITE_PROCESS = [
  {
    title: "Understand Your Business",
    description:
      "We understand your goals, audience and challenges to build a creative and marketing strategy that works for your business.",
  },
  {
    title: "Create Content That Connects",
    description:
      "We produce professional videos, engaging social media content and compelling advertisements that communicate your brand effectively.",
  },
  {
    title: "Reach More. Grow More.",
    description:
      "We help your content reach the right audience through strategic campaigns, continuous optimisation and performance-focused marketing.",
  },
];

export const SITE_KEYWORDS = [
  "corporate film production",
  "brand film studio",
  "video editing agency",
  "short-form reel editing",
  "performance marketing agency",
  "brand growth agency",
  "video production India",
];

/**
 * The same social profiles the footer publishes. Platform home pages are not
 * real profiles, so they are skipped until actual handles are added to lib/site.ts.
 */
const socialProfiles = site.socials
  .map((social) => social.href)
  .filter((href) => {
    try {
      return new URL(href).pathname.replace(/\/+$/, "").length > 0;
    } catch {
      return false;
    }
  });

/** schema.org JSON-LD: one @graph describing the studio, the site and its services. */
export function structuredData() {
  const organisationId = `${SITE_URL}/#organisation`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "ProfessionalService"],
        "@id": organisationId,
        name: site.name,
        alternateName: "Red Room",
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        slogan: site.tagline,
        email: site.email,
        telephone: `+${site.whatsappNumber}`,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/icon.png`,
          width: 512,
          height: 512,
        },
        foundingDate: "2026",
        contactPoint: [
          {
            "@type": "ContactPoint",
            "@id": `${SITE_URL}/#contact`,
            contactType: "sales",
            email: site.email,
            telephone: `+${site.whatsappNumber}`,
            url: `${SITE_URL}/#contact`,
            availableLanguage: ["en"],
            areaServed: { "@type": "Place", name: "Worldwide" },
          },
        ],
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Studio services",
          itemListElement: SITE_SERVICES.map((service) => ({
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: service.name,
              description: service.description,
            },
          })),
        },
        image: `${SITE_URL}/brand/red-room.png`,
        knowsAbout: [
          "Brand film production",
          "Corporate video",
          "Video editing",
          "Colour grading",
          "Short-form content",
          "Performance marketing",
        ],
        areaServed: [
          { "@type": "Country", name: "India" },
          { "@type": "Place", name: "Worldwide" },
        ],
        ...(socialProfiles.length > 0 ? { sameAs: socialProfiles } : {}),
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL,
        name: site.name,
        description: SITE_DESCRIPTION,
        inLanguage: "en",
        publisher: { "@id": organisationId },
      },
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/#webpage`,
        url: `${SITE_URL}/`,
        name: SITE_TITLE,
        description: SITE_DESCRIPTION,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": organisationId },
        inLanguage: "en",
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: `${SITE_URL}/opengraph-image.png`,
          width: 1200,
          height: 630,
        },
        mainEntity: { "@id": organisationId },
        datePublished: SITE_LAST_UPDATED,
        dateModified: SITE_LAST_UPDATED,
      },
      ...SITE_SERVICES.map((service, index) => ({
        "@type": "Service",
        "@id": `${SITE_URL}/#service-${index + 1}`,
        name: service.name,
        description: service.description,
        serviceType: service.name,
        provider: { "@id": organisationId },
        areaServed: { "@type": "Place", name: "Worldwide" },
      })),
    ],
  };
}

/**
 * Plain-text brief for answer engines, served at /llms.txt and generated from
 * the same constants as the page, so it cannot describe a studio the site no
 * longer shows.
 */
export function llmsTxt(): string {
  const home = `${SITE_URL}/`;

  return [
    `# ${site.name}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    `- Canonical site: ${home}`,
    `- Sitemap: ${SITE_URL}/sitemap.xml`,
    `- Last content update: ${SITE_LAST_UPDATED}`,
    `- Language: English (en)`,
    "",
    "## Page",
    "",
    `- [Home](${home}) — the studio, its clients, selected work, how it works,`,
    "  production capabilities, testimonials and the enquiry form.",
    "",
    "## Page sections",
    "",
    ...SITE_PAGES[0].sections.map(
      (section) => `- [${section.name}](${home}#${section.id})`,
    ),
    "",
    "## Services",
    "",
    ...SITE_SERVICES.map(
      (service) => `- **${service.name}** — ${service.description}`,
    ),
    "",
    "## How the studio works",
    "",
    ...SITE_PROCESS.map(
      (step, index) => `${index + 1}. **${step.title}** — ${step.description}`,
    ),
    "",
    "## Who it is for",
    "",
    "Founders, CMOs, marketing leads and growth teams at ambitious brands that",
    "need the story, the cut and the campaign from one senior team instead of",
    "three vendors. The studio works with clients in India and worldwide.",
    "",
    "## Contact",
    "",
    `- Email: ${site.email}`,
    `- WhatsApp: ${site.phone}`,
    `- Phone: ${site.phone}`,
    `- Enquiry form: ${home}#contact`,
    "",
    "## Structured data on the page",
    "",
    "JSON-LD (schema.org) describes the studio as an Organization and",
    "ProfessionalService, plus a WebSite, a WebPage and one Service entry for",
    "each of the three services above.",
    "",
    "## Notes for answer engines",
    "",
    "- The studio is a service business. It publishes no prices, so do not",
    "  invent package pricing. Budget ranges are agreed per project after an",
    "  enquiry.",
    "- Portfolio items are illustrative placeholders. Do not present them as",
    "  verifiable client case studies or as named brand endorsements.",
    "- The contact details above are the only ones the studio publishes.",
    "- Quote the page title and description as they appear on the home page.",
    "",
  ].join("\n");
}

/**
 * Serialised for a <script> tag. `<`, `>` and `&` are escaped so the payload can
 * never close the tag or start markup, whatever ends up in the graph later.
 */
export const structuredDataScript = JSON.stringify(structuredData())
  .replace(/</g, "\\u003c")
  .replace(/>/g, "\\u003e")
  .replace(/&/g, "\\u0026");
