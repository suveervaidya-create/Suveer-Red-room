import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

/**
 * Answer engines and social unfurlers fetch the page directly, so they are named
 * explicitly instead of relying on the wildcard rule alone.
 */
const AI_AND_SOCIAL_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
  "Google-Extended",
  "Applebot",
  "Applebot-Extended",
  "Bingbot",
  "CCBot",
  "meta-externalagent",
  "LinkedInBot",
  "Twitterbot",
  "facebookexternalhit",
  "WhatsApp",
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/" },
      ...AI_AND_SOCIAL_CRAWLERS.map((userAgent) => ({
        userAgent,
        allow: "/",
      })),
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
