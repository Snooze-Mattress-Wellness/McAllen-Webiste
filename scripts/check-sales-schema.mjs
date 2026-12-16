/*
 * Sales page schema guard. It runs after `next build` inside `npm run build` (so on every Vercel build too), next to the
 * sitemap guard, and fails the build when the JSON-LD of /mattress-sales contains "itemOffered" or a Product node.
 *
 * Why: Google Search Console reports "Product snippets" errors for a Product without offers, review or aggregateRating,
 * and the site has no prices or ratings to give one (November 2026). The shared renderer (lib/snooze/snooze-sales.js)
 * still writes itemOffered + Product on every Offer; the page removes them (lib/snooze/sales-site.ts
 * withoutBareProducts). Dropping that call, or a Product in the shared file that gains a price, would bring them back.
 *
 * Both languages are checked. The page is English only today: /es/mattress-sales must either redirect to a checked page
 * (next.config.ts) or, if a Spanish page is ever added, pass the same check. A page that can't be checked (no built
 * HTML and no redirect, no JSON-LD, invalid JSON) fails too: the guard never passes by seeing nothing.
 *
 *   node scripts/check-sales-schema.mjs [project root]      (after next build; `npm run build` runs it)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SALES_PAGES = ['/mattress-sales', '/es/mattress-sales'];

const isType = (node, name) => [node['@type']].flat().some((t) => typeof t === 'string' && t.replace(/^(?:https?:\/\/schema\.org\/|schema:)/, '') === name);

/** Counts and problems of one JSON-LD document (an object, an array or an @graph). */
export function inspectJsonLd(jsonld) {
  const found = { offers: 0, itemOffered: 0, products: 0 };
  const walk = (v) => {
    if (Array.isArray(v)) { v.forEach(walk); return; }
    if (!v || typeof v !== 'object') return;
    if (isType(v, 'Offer')) found.offers++;
    if (isType(v, 'Product')) found.products++;
    for (const [k, x] of Object.entries(v)) { if (/^(?:https?:\/\/schema\.org\/|schema:)?itemOffered$/.test(k)) found.itemOffered++; walk(x); }
  };
  walk(jsonld);
  return found;
}

/** The same for a built page: every <script type="application/ld+json"> in the HTML. */
export function inspectHtml(html) {
  const problems = [];
  const total = { offers: 0, itemOffered: 0, products: 0 };
  const blocks = [...html.matchAll(/<script\b[^>]*\btype=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  if (!blocks.length) problems.push('no JSON-LD on the page');
  for (const b of blocks) {
    let doc;
    try { doc = JSON.parse(b); } catch (err) { problems.push(`JSON-LD that does not parse: ${err.message}`); continue; }
    const f = inspectJsonLd(doc);
    for (const k of Object.keys(total)) total[k] += f[k];
  }
  if (total.itemOffered) problems.push(`"itemOffered" ${total.itemOffered} time(s) in the JSON-LD`);
  if (total.products) problems.push(`"@type":"Product" ${total.products} time(s) in the JSON-LD`);
  return { ...total, problems };
}

/** Checks the sales pages of a finished build: { problems, notes }. */
export function checkBuild(root = ROOT) {
  const problems = [];
  const notes = [];
  const manifest = path.join(root, '.next', 'routes-manifest.json');
  if (!fs.existsSync(manifest)) return { problems: ['.next/routes-manifest.json not found: run after `next build`'], notes };
  const redirects = new Map(JSON.parse(fs.readFileSync(manifest, 'utf8')).redirects.filter((r) => !r.internal).map((r) => [r.source, r.destination]));
  const file = (p) => path.join(root, '.next', 'server', 'app', `${p.slice(1)}.html`);
  for (const p of SALES_PAGES) {
    const to = redirects.get(p);
    if (to) {
      if (SALES_PAGES.includes(to) && to !== p && !redirects.has(to)) notes.push(`${p} redirects to ${to}`);
      else problems.push(`${p} redirects to ${to}, which this guard does not check`);
      continue;
    }
    if (!fs.existsSync(file(p))) { problems.push(`${p} has no prerendered HTML and no redirect: its JSON-LD can't be checked`); continue; }
    const r = inspectHtml(fs.readFileSync(file(p), 'utf8'));
    problems.push(...r.problems.map((x) => `${p}: ${x}`));
    notes.push(`${p} ${r.offers} Offers, ${r.itemOffered} itemOffered, ${r.products} Product`);
    if (!r.offers) notes.push(`${p} WARNING: no Offer in this build (no sale in the feed?), so only the unit tests cover the offer nodes`);
  }
  return { problems, notes };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { problems, notes } = checkBuild(process.argv[2] ? path.resolve(process.argv[2]) : ROOT);
  if (problems.length) {
    console.error(`\ncheck-sales-schema: FAILED: ${problems.length} problem(s) in the sales page JSON-LD\n${problems.map((p) => `  - ${p}`).join('\n')}\n`);
    console.error('The page must pass salesJsonLd() through withoutBareProducts() (app/(en)/mattress-sales/page.tsx, lib/snooze/sales-site.ts); its Offers carry no Product.\n');
    process.exit(1);
  }
  console.log(`check-sales-schema: OK: ${notes.join('; ')}`);
}
