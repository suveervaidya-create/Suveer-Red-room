import { llmsTxt } from "@/lib/seo";

/**
 * /llms.txt — a short, plain-text brief for AI answer engines (ChatGPT,
 * Perplexity, Gemini, Claude). It is built from lib/seo.ts, so the services,
 * steps, contact details and canonical URL are the same ones the page and the
 * JSON-LD graph publish.
 */
export const dynamic = "force-static";

export function GET() {
  return new Response(llmsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
