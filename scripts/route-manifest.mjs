/*
 * Route manifest for the sitemap. It scans app/ for every page file (page.tsx/.ts/.jsx/.js) and writes
 * generated/route-manifest.json: one entry per route, with its URL path, its page file, whether it is dynamic
 * ([slug]), and whether it belongs in the sitemap. app/sitemap.ts builds sitemap.xml from this file, and
 * scripts/check-sitemap.mjs (the build guard) checks the result against the built pages.
 *
 * It runs at the start of every `npm run build` and `npm run dev` (package.json). The output is generated and
 * gitignored, so it can never be out of date: adding or removing a page folder changes the sitemap on the next build,
 * with no sitemap edit.
 *
 * A route stays out of the sitemap only when:
 *   - its page sets robots noindex in its own metadata (detected in the page file), or
 *   - it is in EXCLUDE below.
 * There are no other exclusions. If a page sets noindex some other way (through a shared helper, say), the build
 * guard sees it in the built HTML and fails the build, naming the page: add it to EXCLUDE.
 *
 *   node scripts/route-manifest.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const MANIFEST_PATH = path.join(ROOT, 'generated', 'route-manifest.json');

/* Pages that are never in the sitemap, even if their metadata were indexable. Keep it short.
   - The form confirmation pages. They are noindex already; they are listed here too because their pages are
     regenerated from the site builder (scripts/convert.mjs), and a re-export must not put a confirmation page in
     the sitemap.
   API routes (app/api) and metadata routes (sitemap.xml, llms.txt) are route.ts files, not pages: never listed.
   There are no preview or test pages. */
export const EXCLUDE = ['/thank/you', '/es/thank/you', '/dream/map/thank/you', '/es/dream/map/thank/you'];

const PAGE_FILE = /^page\.(tsx|ts|jsx|js)$/;
/* robots noindex in the page's own metadata: `robots: { index: false }`, `"robots": { "index": false }` or a
   robots string containing "noindex" */
const NOINDEX = /["']?index["']?\s*:\s*false|["']?robots["']?\s*:\s*["'`][^"'`]*noindex/i;

/** The URL path of a page folder: route groups "(en)" and private folders don't appear in the URL. */
function urlPath(segments) {
  const parts = segments.filter((s) => !(s.startsWith('(') && s.endsWith(')')));
  return parts.length ? `/${parts.join('/')}` : '/';
}

export function scanRoutes() {
  const routes = [];
  const walk = (dir, segments) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.isDirectory()) {
        // private folders (_x), parallel slots (@x) and intercepting routes ((.)x) are not URLs of their own
        if (e.name.startsWith('_') || e.name.startsWith('@') || /^\(\.+\)/.test(e.name)) continue;
        walk(path.join(dir, e.name), [...segments, e.name]);
      } else if (PAGE_FILE.test(e.name)) {
        const file = path.relative(ROOT, path.join(dir, e.name)).split(path.sep).join('/');
        const p = urlPath(segments);
        const src = fs.readFileSync(path.join(dir, e.name), 'utf8');
        const dynamic = /\[[^\]]+\]/.test(p);
        const noindex = NOINDEX.test(src);
        const excluded = EXCLUDE.includes(p);
        routes.push({ path: p, file, dynamic, noindex, excluded, sitemap: !noindex && !excluded });
      }
    }
  };
  walk(path.join(ROOT, 'app'), []);
  routes.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  const seen = new Set();
  for (const r of routes) {
    if (seen.has(r.path)) throw new Error(`route-manifest: two page files serve ${r.path}`);
    seen.add(r.path);
  }
  return routes;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const routes = scanRoutes();
  for (const x of EXCLUDE) if (!routes.some((r) => r.path === x)) console.warn(`route-manifest: EXCLUDE lists ${x}, which has no page (remove it from EXCLUDE)`);
  fs.mkdirSync(path.dirname(MANIFEST_PATH), { recursive: true });
  fs.writeFileSync(MANIFEST_PATH, `${JSON.stringify({ routes }, null, 2)}\n`);
  const inMap = routes.filter((r) => r.sitemap);
  console.log(`route-manifest: ${routes.length} page routes (${inMap.filter((r) => !r.dynamic).length} static + ${inMap.filter((r) => r.dynamic).length} dynamic for the sitemap; left out: ${routes.filter((r) => !r.sitemap).map((r) => `${r.path} (${r.noindex ? 'noindex' : 'EXCLUDE'})`).join(', ') || 'none'})`);
}
