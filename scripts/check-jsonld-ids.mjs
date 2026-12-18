/*
 * JSON-LD @id guard for every page (Travis, December 18, 2026). It runs after `next build` inside `npm run build` (so on
 * every Vercel build too) and fails the build when a built page's JSON-LD points at an "@id" that the same page's
 * JSON-LD does not define.
 *
 *   defined:  a top-level node of the page's graph, or a nested node that says something about itself: a property
 *             besides @id, @type and name (the logo ImageObject inside #organization);
 *   pointer:  any other node with an @id: {"@id": …}, or a stub such as {"@type": "Service", "@id": …, "name": …}
 *             (the home page's Dream Mapping offer pointed at /dream-mapping#service like that until December 17).
 *             Its @id must be defined on the same page.
 *
 * Every page prerendered by the build is read (.next/server/app/**.html). Pages made only on request (a Shop product,
 * a filtered Shop view) have no build HTML: they are counted as not checked. The guard fails when it finds no page with
 * JSON-LD at all, or JSON-LD that does not parse: it never passes by seeing nothing.
 *
 *   node scripts/check-jsonld-ids.mjs [project root]      (after next build; `npm run build` runs it)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const STUB_KEYS = new Set(['@id', '@type', 'name']);

/** The @ids that JSON-LD documents (objects, arrays or @graph documents) define and point at, and the pointers left
    without a definition. */
export function jsonLdIds(docs) {
  const defined = new Set();
  const pointers = new Set();
  const walk = (v, top) => {
    if (Array.isArray(v)) { v.forEach((x) => walk(x, top)); return; }
    if (!v || typeof v !== 'object') return;
    if (Array.isArray(v['@graph'])) {
      for (const [k, x] of Object.entries(v)) if (k !== '@graph') walk(x, false);
      walk(v['@graph'], true);
      return;
    }
    if (typeof v['@id'] === 'string') {
      if (top || Object.keys(v).some((k) => !STUB_KEYS.has(k))) defined.add(v['@id']);
      else pointers.add(v['@id']);
    }
    for (const [k, x] of Object.entries(v)) if (k !== '@id') walk(x, false);
  };
  for (const d of docs) walk(d, true);
  return { defined, pointers, missing: [...pointers].filter((id) => !defined.has(id)) };
}

/** One built page: its JSON-LD blocks, parse problems and undefined pointers. */
export function inspectPage(html) {
  const blocks = [...html.matchAll(/<script\b[^>]*\btype=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  const problems = [];
  const docs = [];
  for (const b of blocks) {
    try { docs.push(JSON.parse(b)); } catch (err) { problems.push(`JSON-LD that does not parse: ${err.message}`); }
  }
  const { pointers, missing } = jsonLdIds(docs);
  for (const id of missing) problems.push(`"@id" referenced but not defined on the page: ${id}`);
  return { blocks: blocks.length, pointers: pointers.size, problems };
}

const routeOf = (rel) => {
  const r = '/' + rel.split(path.sep).join('/').replace(/\.html$/, '').replace(/\/?\([^/)]+\)/g, '');
  return r === '/index' ? '/' : r.replace(/\/index$/, '');
};

/** Every prerendered page of a finished build: { problems, notes }. */
export function checkBuild(root = ROOT) {
  const appDir = path.join(root, '.next', 'server', 'app');
  if (!fs.existsSync(appDir)) return { problems: ['.next/server/app not found: run after `next build`'], notes: [] };
  const files = [];
  (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name.endsWith('.html')) files.push(p); } })(appDir);
  const problems = [];
  let withLd = 0, without = 0, pointers = 0;
  for (const f of files) {
    const route = routeOf(path.relative(appDir, f));
    if (/(^|\/)_[^/]*$|^\/(404|500)$/.test(route)) continue; // Next's own error pages
    const r = inspectPage(fs.readFileSync(f, 'utf8'));
    if (!r.blocks) { without++; continue; }
    withLd++; pointers += r.pointers;
    problems.push(...r.problems.map((x) => `${route}: ${x}`));
  }
  if (!withLd) problems.push('no built page with JSON-LD found: nothing was checked');
  const notes = [`${withLd} built pages with JSON-LD, ${pointers} @id references, all defined on their own page`, `${without} built pages without JSON-LD`];
  const manifest = path.join(root, '.next', 'prerender-manifest.json');
  if (fs.existsSync(manifest)) {
    // a dynamic route with no page built ahead (Shop products and filtered views); /blog/[slug] has all its pages built
    const m = JSON.parse(fs.readFileSync(manifest, 'utf8'));
    const built = new Set(Object.values(m.routes || {}).map((r) => r.srcRoute).filter(Boolean));
    const dyn = Object.keys(m.dynamicRoutes || {}).filter((r) => !built.has(r));
    if (dyn.length) notes.push(`not in the build (made on request, so not checked here): ${dyn.join(', ')}`);
  }
  return { problems, notes };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { problems, notes } = checkBuild(process.argv[2] ? path.resolve(process.argv[2]) : ROOT);
  if (problems.length) {
    console.error(`\ncheck-jsonld-ids: FAILED: ${problems.length} problem(s)\n${problems.map((p) => `  - ${p}`).join('\n')}\n`);
    console.error('Every node a page points at ({"@id": …}) must be on that page: render it through components/PageSchema.tsx with the node from lib/schema.ts, or drop the pointer.\n');
    process.exit(1);
  }
  console.log(`check-jsonld-ids: OK: ${notes.join('; ')}`);
}
