import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // `clearance` branch (November 12, 2026): the site is no longer a static export (output: 'export'). The Clearance &
  // Floor Models page needs a server — /clearance is regenerated from the remote listings feed every 60 s (ISR) and
  // /api/clearance-request relays the request form to a webhook whose URL must stay server-side — so Vercel runs the
  // Next.js runtime: every other route is still prerendered at build time and served from the cache; only
  // /clearance (ISR) and the API routes run as functions. Redirects, rewrites and cache headers stay in vercel.json.
  // On main the line `output: 'export'` is still here; merging this branch is the decision to move production off
  // the static export (ISR reads / function invocations on Vercel).
  // the page's own CSS (global.css, the Poppins faces, component modules: ~15 KB) is written into the HTML instead
  // of three render-blocking stylesheet requests
  experimental: { inlineCss: true },
  // next/image (footer logo, blog images) serves the local files as they are; nothing is optimized per request.
  // The Shop tab's product images come straight from Shopify's CDN with Shopify's own size parameters (plain <img>
  // with a srcset, never Vercel image optimisation); cdn.shopify.com is allowed here as the brief asks, and there is
  // no Content Security Policy header on this site to extend.
  // Blog Manager post images (December 19, 2026; content contract §4): WebP files in its public blog-images bucket.
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'cdn.shopify.com' },
      { protocol: 'https', hostname: 'hkwireahkdnbnuhrwhhc.supabase.co', pathname: '/storage/v1/object/public/blog-images/**' },
    ],
  },
  // The Blog Manager's real-design preview of a draft (app/(en)/blog-preview, app/es/blog-preview): never indexed, never
  // cached (content contract §8); the pages say noindex in their metadata too.
  async headers() {
    const noindex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'no-store' }];
    return [{ source: '/blog-preview', headers: noindex }, { source: '/es/blog-preview', headers: noindex }];
  },
  // The brand pages render from the package's files, read from disk on the server (lib/brand-pages/files.ts): each
  // brand's brand.json + template.html and the shared partials. Every route that may import the brand registry gets
  // them in its function bundle, so an ISR regeneration on Vercel can read them.
  outputFileTracingIncludes: { '/**': ['./lib/brand-pages/brands/**/*', './lib/brand-pages/partials/*.html'] },
  // The brand pages (/tempur-pedic, /beautyrest, /serta, /sealy, /stearns-foster, /copper-by-spring-air, /king-koil, /snooze-o-pedic, /bedgear, /helix, /orion-sleep-system) and the Sales page are English only: the Spanish URL 308s to the
  // English page (the EN | ES switch on them links /es). Kept here rather than in vercel.json so `next start` applies it too (local checks); Vercel applies both kinds.
  async redirects() {
    return [
      { source: '/es/tempur-pedic', destination: '/tempur-pedic', permanent: true },
      { source: '/es/beautyrest', destination: '/beautyrest', permanent: true },
      { source: '/es/serta', destination: '/serta', permanent: true },
      { source: '/es/sealy', destination: '/sealy', permanent: true },
      { source: '/es/stearns-foster', destination: '/stearns-foster', permanent: true },
      { source: '/es/copper-by-spring-air', destination: '/copper-by-spring-air', permanent: true },
      { source: '/es/king-koil', destination: '/king-koil', permanent: true },
      { source: '/es/snooze-o-pedic', destination: '/snooze-o-pedic', permanent: true },
      { source: '/es/bedgear', destination: '/bedgear', permanent: true },
      { source: '/es/helix', destination: '/helix', permanent: true },
      { source: '/es/orion-sleep-system', destination: '/orion-sleep-system', permanent: true },
      // the giveaway rules page carries both languages on one URL (app/(en)/giveaway-rules)
      { source: '/es/giveaway-rules', destination: '/giveaway-rules', permanent: true },
    ];
  },
};

export default nextConfig;
