import { defineCloudflareConfig } from "@opennextjs/cloudflare";

/**
 * OpenNext configuration for Cloudflare Workers.
 *
 * The homepage is rendered on demand (the root layout reads request headers for
 * the CSP nonce), so nothing is cached between requests yet. When ISR or cached
 * data is added, register the R2 incremental cache here:
 *
 *   import r2IncrementalCache from
 *     "@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache";
 *   export default defineCloudflareConfig({ incrementalCache: r2IncrementalCache });
 *
 * That needs an R2 bucket, declared in wrangler.jsonc as NEXT_INC_CACHE_R2_BUCKET.
 */
export default defineCloudflareConfig();
