import { SITE_URL } from "@/lib/seo";
import { site } from "@/lib/site";

/**
 * RFC 9116 security contact file. Served from a route handler rather than
 * public/ so it is guaranteed to ship with the Worker (hidden dot-directories
 * can be dropped from a static asset upload) and so its URLs always match the
 * configured canonical origin.
 */
export const dynamic = "force-static";

const EXPIRES = "2027-12-01T00:00:00.000Z";

export function GET() {
  const body = [
    `Contact: mailto:${site.email}`,
    `Expires: ${EXPIRES}`,
    "Preferred-Languages: en",
    `Canonical: ${SITE_URL}/.well-known/security.txt`,
    `Policy: ${SITE_URL}/`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
