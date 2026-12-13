/**
 * Security posture for the site.
 *
 * Every asset is served from this origin: fonts are self-hosted by next/font,
 * there are no third-party scripts, pixels or embeds.
 *
 * The Content-Security-Policy is not here: it carries a single-use script nonce,
 * so it has to be minted per request in proxy.ts. Everything below is static and
 * therefore belongs in this file.
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: [
      "accelerometer=()",
      "camera=()",
      "display-capture=()",
      "geolocation=()",
      "gyroscope=()",
      "magnetometer=()",
      "microphone=()",
      "payment=()",
      "usb=()",
      "interest-cohort=()",
    ].join(", "),
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "Origin-Agent-Cluster", value: "?1" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The Cloudflare adapter bundles the server from `.next/standalone`. Setting
  // it here keeps `bun run build` and the adapter's own build in step.
  output: "standalone",
  // Do not advertise the framework and version in every response.
  poweredByHeader: false,
  // Never ship browser source maps: they would publish the full source tree.
  productionBrowserSourceMaps: false,
  // The preview panel and local tools open the dev server through 127.0.0.1.
  // Next treats that as a different origin from localhost and would block its
  // own dev socket, which stops the page from hydrating.
  allowedDevOrigins: ["127.0.0.1"],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
