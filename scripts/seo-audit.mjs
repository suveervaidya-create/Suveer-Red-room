#!/usr/bin/env node
/**
 * SEO / AI-search / GEO audit for the Red Room Picture site.
 *
 * It reads the running site and checks the same things the page promises:
 * one canonical URL, one H1, a complete Open Graph card, JSON-LD that names the
 * studio and its services, a sitemap that lists the page, a robots.txt that
 * lets answer engines in, and an llms.txt that states the canonical URL and the
 * published contact details.
 *
 * Usage:
 *   node scripts/seo-audit.mjs                      # local dev server
 *   node scripts/seo-audit.mjs https://example.com  # a deployment
 *   SEO_AUDIT_URL=https://example.com node scripts/seo-audit.mjs
 *
 * Exit code 0 = every check passed (warnings allowed), 1 = at least one failed.
 */

const DEFAULT_URL = "http://127.0.0.1:3000";
const rawUrl = process.argv[2] || process.env.SEO_AUDIT_URL || DEFAULT_URL;
const base = rawUrl.replace(/\/+$/, "");

// Content the audit expects to find, taken from the live page itself.
const REQUIRED_SECTIONS = [
  "top",
  "clients",
  "work",
  "process",
  "production",
  "testimonials",
  "contact",
];
const REQUIRED_SCHEMA_TYPES = [
  "Organization",
  "WebSite",
  "WebPage",
  "Service",
  "OfferCatalog",
  "ContactPoint",
];
const AI_BOTS = [
  "GPTBot",
  "OAI-SearchBot",
  "PerplexityBot",
  "ClaudeBot",
  "Google-Extended",
  "Bingbot",
];
const PUBLISHED_EMAIL = "workwith@redroompicture.com";

/** Every @type in the graph, including the ones nested inside ContactPoint and OfferCatalog. */
const collectTypes = (value, set = new Set()) => {
  if (Array.isArray(value)) {
    for (const item of value) collectTypes(item, set);
  } else if (value && typeof value === "object") {
    const type = value["@type"];
    if (Array.isArray(type)) type.forEach((name) => set.add(name));
    else if (type) set.add(type);
    for (const nested of Object.values(value)) collectTypes(nested, set);
  }
  return set;
};

const results = [];
const record = (level, name, detail = "") => results.push({ level, name, detail });
const pass = (name, detail) => record("pass", name, detail);
const warn = (name, detail) => record("warn", name, detail);
const fail = (name, detail) => record("fail", name, detail);

const decode = (value) =>
  value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

const attr = (html, pattern) => {
  const match = html.match(pattern);
  return match ? decode(match[1].trim()) : null;
};

const meta = (html, key) =>
  attr(html, new RegExp(`<meta[^>]+(?:name|property)=["']${key}["'][^>]*content=["']([^"']*)["']`, "i")) ??
  attr(html, new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*(?:name|property)=["']${key}["']`, "i"));

async function get(path, timeout = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(`${base}${path}`, {
      redirect: "follow",
      signal: controller.signal,
      headers: { "User-Agent": "RedRoomPictureSEOAudit/1.0" },
    });
    return { response, body: await response.text() };
  } finally {
    clearTimeout(timer);
  }
}

async function auditPage() {
  let page;
  try {
    page = await get("/");
  } catch (error) {
    fail("Home page reachable", `${base} — ${error.message}`);
    return null;
  }

  const { response, body } = page;
  if (!response.ok) {
    fail("Home page status", `HTTP ${response.status}`);
    return null;
  }
  pass("Home page status", "HTTP 200");

  const html = body;
  const title = attr(html, /<title>([^<]*)<\/title>/i) ?? "";
  const description = meta(html, "description") ?? "";

  if (title.includes("Red Room Picture")) pass("Title names the studio", title);
  else fail("Title names the studio", title || "(missing)");
  if (title.length <= 65) pass("Title length", `${title.length} characters`);
  else warn("Title length", `${title.length} characters (over 65 may be cut)`);

  if (description.length >= 70 && description.length <= 165)
    pass("Description length", `${description.length} characters`);
  else warn("Description length", `${description.length} characters (aim for 70–165)`);

  const canonical = attr(html, /<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["']/i);
  if (!canonical) fail("Canonical tag", "missing");
  else if (!canonical.startsWith("https://"))
    fail("Canonical tag", `${canonical} (must be an https origin)`);
  else pass("Canonical tag", canonical);

  const robots = meta(html, "robots") ?? "";
  if (/index/i.test(robots) && /follow/i.test(robots)) pass("Robots meta", robots);
  else fail("Robots meta", robots || "missing");

  const lang = attr(html, /<html[^>]+lang=["']([^"']+)["']/i);
  if (lang?.startsWith("en")) pass("Document language", lang);
  else warn("Document language", lang ?? "missing");

  const viewport = meta(html, "viewport") ?? "";
  if (viewport.includes("width=device-width")) pass("Mobile viewport", viewport);
  else fail("Mobile viewport", viewport || "missing");

  for (const [name, key] of [
    ["Open Graph title", "og:title"],
    ["Open Graph description", "og:description"],
    ["Open Graph URL", "og:url"],
    ["Open Graph type", "og:type"],
    ["Open Graph image", "og:image"],
    ["Twitter card", "twitter:card"],
    ["Twitter title", "twitter:title"],
    ["Twitter image", "twitter:image"],
  ]) {
    const value = meta(html, key);
    if (value) pass(name, value);
    else (name === "Twitter image" ? warn : fail)(name, "missing");
  }

  const ogImage = meta(html, "og:image");
  if (ogImage) {
    try {
      const image = await fetch(ogImage, { method: "GET" });
      const type = image.headers.get("content-type") ?? "";
      if (image.ok && type.startsWith("image/")) pass("Open Graph image loads", `${image.status} ${type}`);
      else fail("Open Graph image loads", `${image.status} ${type}`);
    } catch (error) {
      fail("Open Graph image loads", error.message);
    }
  }

  const h1s = html.match(/<h1[\s>]/gi) ?? [];
  if (h1s.length === 1) pass("Exactly one H1", "1 heading");
  else fail("Exactly one H1", `${h1s.length} found`);

  const missingIds = REQUIRED_SECTIONS.filter(
    (id) => !new RegExp(`id=["']${id}["']`).test(html),
  );
  if (missingIds.length === 0) pass("Section anchors", REQUIRED_SECTIONS.join(", "));
  else fail("Section anchors", `missing: ${missingIds.join(", ")}`);

  const images = html.match(/<img\b[^>]*>/gi) ?? [];
  const noAlt = images.filter((tag) => !/\balt=["'][^"']*["']/i.test(tag));
  if (noAlt.length === 0) pass("Image alt text", `${images.length} images`);
  else warn("Image alt text", `${noAlt.length} of ${images.length} images have no alt`);

  const ldJson = [...html.matchAll(/<script[^>]+application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)];
  if (ldJson.length === 0) {
    fail("JSON-LD", "no application/ld+json block");
  } else {
    let graph = null;
    try {
      const parsed = JSON.parse(ldJson[0][1].replace(/\\u003c/g, "<").replace(/\\u003e/g, ">").replace(/\\u0026/g, "&"));
      graph = parsed["@graph"] ?? [parsed];
      pass("JSON-LD parses", `${ldJson.length} block(s), ${graph.length} nodes`);
    } catch (error) {
      fail("JSON-LD parses", error.message);
    }

    if (graph) {
      const types = collectTypes(graph);
      const missing = REQUIRED_SCHEMA_TYPES.filter((type) => !types.has(type));
      if (missing.length === 0) pass("Schema types", [...types].join(", "));
      else fail("Schema types", `missing: ${missing.join(", ")}`);

      const organisation = graph.find((node) =>
        (Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]]).includes("Organization"),
      );
      if (organisation?.email) pass("Schema contact email", organisation.email);
      else fail("Schema contact email", "missing on Organization");
      if (Array.isArray(organisation?.areaServed)) pass("Schema area served", "listed");
      else warn("Schema area served", "not listed");
    }
  }

  const pageText = html.replace(/<script[\s\S]*?<\/script>/gi, "");
  if (/Chat on WhatsApp/i.test(pageText) && /Let(?:'|’|&#x27;)s Grow Your Brand/i.test(pageText))
    pass("Primary calls to action", "WhatsApp + contact CTA found");
  else warn("Primary calls to action", "expected both hero buttons");

  if (/application\/ld\+json/i.test(html) && /Brand film/i.test(html))
    pass("Content describes the services", "brand film wording found");
  else warn("Content describes the services", "service wording not found");

  return { html, canonical };
}

async function auditSitemap(canonical) {
  let sitemap;
  try {
    sitemap = await get("/sitemap.xml");
  } catch (error) {
    fail("Sitemap reachable", error.message);
    return;
  }

  if (!sitemap.response.ok) {
    fail("Sitemap status", `HTTP ${sitemap.response.status}`);
    return;
  }

  const type = sitemap.response.headers.get("content-type") ?? "";
  if (type.includes("xml")) pass("Sitemap content type", type);
  else warn("Sitemap content type", type || "missing");

  if (/<urlset\b/.test(sitemap.body)) pass("Sitemap is a urlset", "well-formed root");
  else fail("Sitemap is a urlset", "missing <urlset>");

  const locs = [...sitemap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
  if (locs.length === 0) {
    fail("Sitemap has URLs", "none");
  } else {
    pass("Sitemap has URLs", locs.join(", "));
    if (canonical && locs.some((loc) => loc.replace(/\/$/, "") === canonical.replace(/\/$/, "")))
      pass("Sitemap lists the canonical page", canonical);
    else fail("Sitemap lists the canonical page", `canonical ${canonical} not in sitemap`);
  }

  if (/<lastmod>/.test(sitemap.body)) pass("Sitemap lastmod", "present");
  else warn("Sitemap lastmod", "missing");
}

async function auditRobots(canonical) {
  let robots;
  try {
    robots = await get("/robots.txt");
  } catch (error) {
    fail("robots.txt reachable", error.message);
    return;
  }

  if (!robots.response.ok) {
    fail("robots.txt status", `HTTP ${robots.response.status}`);
    return;
  }
  pass("robots.txt status", "HTTP 200");

  if (!/user-agent:\s*\*/i.test(robots.body)) fail("robots.txt wildcard rule", "missing");
  else if (/user-agent:\s*\*\s*\n\s*disallow:\s*\/\s*$/im.test(robots.body))
    fail("robots.txt wildcard rule", "the site blocks every crawler");
  else pass("robots.txt wildcard rule", "crawlers allowed");

  const blockedAi = AI_BOTS.filter((bot) => {
    const block = robots.body.match(new RegExp(`user-agent:\\s*${bot}[\\s\\S]{0,200}?(?=user-agent:|$)`, "i"));
    return block ? /disallow:\s*\/\s*($|\n)/im.test(block[0]) : false;
  });
  if (blockedAi.length === 0) pass("Answer engines allowed", AI_BOTS.join(", "));
  else fail("Answer engines allowed", `blocked: ${blockedAi.join(", ")}`);

  const sitemapLine = robots.body.match(/sitemap:\s*(\S+)/i);
  if (!sitemapLine) fail("robots.txt sitemap line", "missing");
  else if (canonical && !canonical.startsWith("http")) warn("robots.txt sitemap line", sitemapLine[1]);
  else pass("robots.txt sitemap line", sitemapLine[1]);
}

async function auditLlms(canonical) {
  let file;
  try {
    file = await get("/llms.txt");
  } catch (error) {
    fail("llms.txt reachable", error.message);
    return;
  }

  if (!file.response.ok) {
    fail("llms.txt status", `HTTP ${file.response.status}`);
    return;
  }
  pass("llms.txt status", "HTTP 200");

  const body = file.body;
  const checks = [
    ["llms.txt names the studio", /Red Room Picture/i],
    ["llms.txt states the canonical URL", canonical ? new RegExp(canonical.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")) : /https:\/\//i],
    ["llms.txt lists the services", /Video editing/i],
    ["llms.txt lists the working steps", /Understand Your Business/i],
    ["llms.txt gives the contact email", new RegExp(PUBLISHED_EMAIL)],
    ["llms.txt guards against invented prices", /no prices|publish(?:es)? no prices|do not\s+invent/i],
  ];

  for (const [name, pattern] of checks) {
    if (pattern.test(body)) pass(name);
    else fail(name);
  }

  if (body.length < 8000) pass("llms.txt stays short", `${body.length} characters`);
  else warn("llms.txt stays short", `${body.length} characters`);
}

function report() {
  const icon = { pass: "PASS", warn: "WARN", fail: "FAIL" };
  const width = Math.max(...results.map((r) => r.name.length), 10);
  console.log(`\nSEO / AI search / GEO audit — ${base}\n${"-".repeat(width + 12)}`);
  for (const result of results) {
    console.log(`${icon[result.level]}  ${result.name.padEnd(width)}  ${result.detail}`);
  }
  const failed = results.filter((r) => r.level === "fail").length;
  const warned = results.filter((r) => r.level === "warn").length;
  console.log(
    `\n${results.length - failed - warned} passed, ${warned} warnings, ${failed} failed\n`,
  );
  return failed === 0;
}

const page = await auditPage();
if (page) {
  await auditSitemap(page.canonical);
  await auditRobots(page.canonical);
  await auditLlms(page.canonical);
}

process.exit(report() ? 0 : 1);
