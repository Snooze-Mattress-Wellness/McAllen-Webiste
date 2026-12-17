/*
 * Sales page schema guard. It runs after `next build` inside `npm run build` (so on every Vercel build too), next to the
 * sitemap guard, and fails the build when the JSON-LD of /mattress-sales contains "itemOffered" or a Product node, or
 * references an @id that the page's own JSON-LD does not define.
 *
 * Why: Google Search Console reports "Product snippets" errors for a Product without offers, review or aggregateRating,
 * and the site has no prices or ratings to give one (November 2026). The shared renderer (lib/snooze/snooze-sales.js)
 * still writes itemOffered + Product on every Offer; the page removes them (lib/snooze/sales-site.ts
 * withoutBareProducts). Dropping that call, or a Product in the shared file that gains a price, would bring them back.
 * The offers name #store as their seller: components/PageSchema.tsx puts that node (and #organization) on the page, the
 * same ones as on the home page.
 *
 * Both languages are checked. The page is English only today: /es/mattress-sales must either redirect to a checked page
 * (next.config.ts) or, if a Spanish page is ever added, pass the same check. A page that can't be checked (no built
 * HTML and no redirect, no JSON-LD, invalid JSON) fails too: the guard never passes by seeing nothing.
 *
 *   node scripts/check-sales-schema.mjs [project root]      (after next build; `npm run build` runs it)
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { builtPages } from './built-pages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SALES_PAGES = ['/mattress-sales', '/es/mattress-sales'];

const isType = (node, name) => [node['@type']].flat().some((t) => typeof t === 'string' && t.replace(/^(?:https?:\/\/schema\.org\/|schema:)/, '') === name);

/** Counts of one JSON-LD document (an object, an array or an @graph): the sale's dated Offers, itemOffered, Products; and
    the @ids it defines (a node with anything besides its @id) and references (a node that is only an @id). */
export function inspectJsonLd(jsonld) {
  const found = { offers: 0, itemOffered: 0, products: 0, defined: new Set(), referenced: new Set() };
  const walk = (v) => {
    if (Array.isArray(v)) { v.forEach(walk); return; }
    if (!v || typeof v !== 'object') return;
    if (isType(v, 'Offer') && v.validThrough) found.offers++;
    if (isType(v, 'Product')) found.products++;
    if (typeof v['@id'] === 'string') (Object.keys(v).length > 1 ? found.defined : found.referenced).add(v['@id']);
    for (const [k, x] of Object.entries(v)) { if (/^(?:https?:\/\/schema\.org\/|schema:)?itemOffered$/.test(k)) found.itemOffered++; walk(x); }
  };
  walk(jsonld);
  return found;
}

/** The same for a built page: every <script type="application/ld+json"> in the HTML. */
export function inspectHtml(html) {
  const problems = [];
  const total = { offers: 0, itemOffered: 0, products: 0 };
  const defined = new Set();
  const referenced = new Set();
  const blocks = [...html.matchAll(/<script\b[^>]*\btype=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  if (!blocks.length) problems.push('no JSON-LD on the page');
  for (const b of blocks) {
    let doc;
    try { doc = JSON.parse(b); } catch (err) { problems.push(`JSON-LD that does not parse: ${err.message}`); continue; }
    const f = inspectJsonLd(doc);
    for (const k of Object.keys(total)) total[k] += f[k];
    f.defined.forEach((id) => defined.add(id));
    f.referenced.forEach((id) => referenced.add(id));
  }
  if (total.itemOffered) problems.push(`"itemOffered" ${total.itemOffered} time(s) in the JSON-LD`);
  if (total.products) problems.push(`"@type":"Product" ${total.products} time(s) in the JSON-LD`);
  for (const id of referenced) if (!defined.has(id)) problems.push(`"@id" referenced but not defined on the page: ${id}`);
  return { ...total, references: referenced.size, problems };
}

/** Checks the sales pages of a finished build: { problems, notes }. */
export function checkBuild(root = ROOT) {
  const { pages, problems, notes } = builtPages(root, SALES_PAGES);
  for (const { path: p, html } of pages) {
    const r = inspectHtml(html);
    problems.push(...r.problems.map((x) => `${p}: ${x}`));
    notes.unshift(`${p} ${r.offers} sale Offers, ${r.itemOffered} itemOffered, ${r.products} Product, all ${r.references} referenced @ids defined`);
    if (!r.offers) notes.push(`${p} WARNING: no sale Offer in this build (no sale in the feed?), so only the unit tests cover the offer nodes`);
  }
  return { problems, notes };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { problems, notes } = checkBuild(process.argv[2] ? path.resolve(process.argv[2]) : ROOT);
  if (problems.length) {
    console.error(`\ncheck-sales-schema: FAILED: ${problems.length} problem(s) in the sales page JSON-LD\n${problems.map((p) => `  - ${p}`).join('\n')}\n`);
    console.error('The page must pass salesJsonLd() through withoutBareProducts() (app/(en)/mattress-sales/page.tsx, lib/snooze/sales-site.ts); its Offers carry no Product. The site nodes (#store, #organization) come from components/PageSchema.tsx.\n');
    process.exit(1);
  }
  console.log(`check-sales-schema: OK: ${notes.join('; ')}`);
}
