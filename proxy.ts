import { NextResponse, type NextRequest } from "next/server";

/**
 * Content-Security-Policy, built per request.
 *
 * Scripts are trusted only through a single-use nonce. Next.js parses the
 * `nonce-…` value out of the request CSP header below and stamps it onto every
 * script it emits itself (the RSC/streaming bootstrap and the page bundles), and
 * the root layout stamps the same value onto the inline JSON-LD block.
 *
 * `'strict-dynamic'` makes the nonce the only trust anchor: `'self'` and host
 * allowlists stop granting script execution, and only script elements created by
 * an already-trusted script may load. A script tag injected into the markup —
 * inline, same-origin or remote — therefore has no way to run, which is the
 * XSS hole `'unsafe-inline'` would otherwise leave open.
 *
 * The site loads nothing from a third party, so every fetch directive stays on
 * `'self'`.
 */
const PREVIEW_ANCESTORS = [
  "'self'",
  "https://freebuff.com",
  "https://*.freebuff.com",
  "https://*.freebuff.site",
  "https://*.freebuff.ai",
  // The in-app preview panel and the chat's own dev-server preview hosts.
  "https://*.style.dev",
  "https://*.agent37.app",
].join(" ");

// Fixed per build, so it is read once rather than on every request.
const IS_DEV = process.env.NODE_ENV === "development";

function buildContentSecurityPolicy(nonce: string) {
  return [
    "default-src 'self'",
    // 'unsafe-eval' is only needed by the React dev runtime; production never
    // uses eval, so it is absent from the built policy.
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${
      IS_DEV ? " 'unsafe-eval'" : ""
    }`,
    // Inline style attributes (React `style` props) cannot carry a nonce, so
    // styles keep 'unsafe-inline'. Styles cannot execute code.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    // The enquiry form posts to a hosted form relay that forwards to the studio
    // inbox; everything else stays same-origin.
    "connect-src 'self' https://sendm8.com",
    // Not inherited from default-src: worker-src falls back to script-src, which
    // 'strict-dynamic' changes the meaning of, so it is stated outright.
    "worker-src 'self'",
    "object-src 'none'",
    "frame-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    // The site is reviewed inside the Freebuff preview panel; everyone else is
    // refused, so the page cannot be framed for clickjacking.
    `frame-ancestors ${PREVIEW_ANCESTORS}`,
    // Only meaningful over TLS; on a plain-http dev server it would upgrade
    // same-origin assets to https and break local testing.
    ...(IS_DEV ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

export function proxy(request: NextRequest) {
  // One canonical host. www is attached as a custom domain too, so send it to
  // the apex before anything is rendered; a duplicate host would split links
  // and search signals between two copies of the same page.
  const host = request.headers.get("host") ?? "";
  if (host === "www.redroompicture.com") {
    const target = request.nextUrl.clone();
    target.host = "redroompicture.com";
    target.protocol = "https:";
    target.port = "";
    return NextResponse.redirect(target, 308);
  }

  // 122 bits of entropy from the CSPRNG, base64 as the CSP grammar requires.
  // A fresh value per request: a nonce that repeats is a nonce an attacker can
  // copy out of an earlier response.
  const nonce = btoa(crypto.randomUUID());
  const policy = buildContentSecurityPolicy(nonce);

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-nonce", nonce);
  requestHeaders.set("Content-Security-Policy", policy);

  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set("Content-Security-Policy", policy);

  return response;
}

export const config = {
  /*
   * Every document request: only hashed build output and optimised images are
   * skipped, since those can never be HTML. Notably `/favicon.ico` is *not*
   * skipped — with no icon route here it falls through to the 404 document, and
   * that HTML still needs the policy.
   */
  matcher: ["/((?!_next/static|_next/image).*)"],
};
