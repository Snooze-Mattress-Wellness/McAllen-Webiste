/*
 * Spanish Sales page guard (Travis, December 18, 2026: "Spanish offers go live"). It runs after `next build` inside
 * `npm run build` (so on every Vercel build too) and fails the build when /es/mattress-sales:
 *   - shows any of the shared renderer's own English words. lib/snooze/sales-es.ts swaps them for Spanish by exact
 *     match; a new version of lib/snooze/snooze-sales.js with new or changed English would otherwise leak into the
 *     Spanish page. Only the renderer's words, in their markup, are looked for: offer text is the feed's (Spanish, or
 *     English where a Spanish field is blank, Travis's per-field rule) and never fails the build. Analytics attributes
 *     (data-snz-*) are English on purpose and are skipped.
 *   - is not <html lang="es">, not self-canonical, lacks the hreflang pair (en-US, es-US, x-default → English) or the
 *     site's tab icon (without one the browser asks for /favicon.ico, a 404);
 *   - has JSON-LD whose WebPage isn't Spanish (inLanguage es-US) or whose breadcrumb / FAQ is the renderer's English;
 *   - lists a different number of offers than /mattress-sales (every offer shows in Spanish).
 *
 *   node scripts/check-es-sales.mjs [project root]      (after next build; `npm run build` runs it)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { builtPages } from './built-pages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SITE = 'https://mcallen.snoozemattresscompany.com';
export const EN_PAGE = '/mattress-sales';
export const ES_PAGE = '/es/mattress-sales';

/* the renderer's English (lib/snooze/snooze-sales.js), each with the markup around it */
export const ENGLISH_UI = [
  /· Through [A-Z][a-z]+ \d{1,2}<\/p>/, '>Mattress deals at Snooze Mattress</p>', /Mattress (?:Deals|Sales)<\/span>/,
  'Get fitted free first', 'every day at Snooze Mattress in', 'This month at a glance',
  /<div class="snz-s-stat-l">[^<]*(?:on sale|live today|this month|this week|run through)<\/div>/,
  '>Ending next<', 'See everything ending soon', '>Book your Dream Mapping<', '>See all deals<',
  '>Mattress sales at Snooze Mattress in ', 'Sale summary · updated', /Snooze Mattress in [^<]{1,40} has \d+ offers?/, 'Dream Mapping is always free',
  '>Last chance<', 'Ending <strong>soon</strong>', 'Flash = an offer',
  ">This month's offers<", 'Mattress deals by <strong>brand</strong>', /<span class="snz-s-sr">[^<]* deals<\/span>/,
  /<span class="snz-s-count">\d+ offers?<\/span>/, /<summary>\+\d+ more<\/summary>/, />Explore [^<]* <span/, />Try [^<]* in store <span/,
  /<span class="snz-s-flash">Flash<\/span>/, / · Flash</, />(?:<\/svg>)?Ends (?:today|tomorrow|(?:Sun|Mon|Tue|Wed|Thu|Fri|Sat), \d)/,
  '>Only at this store<', '<strong>clearance</strong> deals in', 'See all clearance in', '<span class="snz-s-badge">Floor model<', '<span class="snz-s-badge">Clearance<',
  /snz-s-badge--o">Save \d+%/, / left at this store</,
  'Every day at Snooze Mattress', 'Better Sleep. For Every Body', "On top of this month's deals", '>Free Dream Mapping</p>',
  'Not Every Mattress Fits Every', 'Before you pick a deal', '</span>Better Sleep</li>', 'Visit Snooze Mattress in <span', '>Get directions<', '>Call the store<',
  'Mattress sale <strong>questions</strong>', '<summary>When does the ', '<summary>Is Dream Mapping free during the sale?', '<summary>Where is Snooze Mattress in ', "We&#x27;re at ", "We're at ",
  'alt="A Sleep Coach in Snooze Blues',
];

/** The page's HTML without scripts, styles and analytics attributes (what a shopper or crawler reads). */
export const shown = (html) => html.replace(/<script\b[\s\S]*?<\/script>/gi, '').replace(/<style\b[\s\S]*?<\/style>/gi, '').replace(/\sdata-snz-[a-z-]+="[^"]*"/g, '');

/** The renderer's English still in the page: the matching entries of ENGLISH_UI, as text. */
export function englishLeft(html) {
  const h = shown(html);
  return ENGLISH_UI.filter((x) => (typeof x === 'string' ? h.includes(x) : x.test(h))).map(String);
}

/** Offers on a Sales page: one data-snz-slot="brand_card" per offer (its row, or the single offer of its brand card). */
export const offerCount = (html) => (html.match(/data-snz-slot="brand_card"/g) || []).length;

const attrs = (tag) => Object.fromEntries([...tag.matchAll(/([a-zA-Z-]+)="([^"]*)"/g)].map((m) => [m[1].toLowerCase(), m[2]]));
const absolute = (href) => (href.startsWith('/') ? SITE + href : href);

/** The Spanish page's problems, given its HTML and the English page's. */
export function inspectEs(es, en) {
  const problems = [];
  for (const x of englishLeft(es)) problems.push(`the renderer's English is shown: ${x}`);
  if (!/<html[^>]*\blang="es"/.test(es)) problems.push('<html> is not lang="es"');
  const links = [...es.matchAll(/<link\b[^>]*>/gi)].map((m) => attrs(m[0]));
  const canonical = links.find((l) => l.rel === 'canonical');
  if (!canonical || absolute(canonical.href) !== SITE + ES_PAGE) problems.push(`canonical is ${canonical ? canonical.href : 'missing'}, not ${SITE + ES_PAGE}`);
  const alt = Object.fromEntries(links.filter((l) => l.rel === 'alternate' && l.hreflang).map((l) => [l.hreflang, absolute(l.href)]));
  for (const [lang, want] of [['en-US', EN_PAGE], ['es-US', ES_PAGE], ['x-default', EN_PAGE]]) if (alt[lang] !== SITE + want) problems.push(`hreflang ${lang} is ${alt[lang] || 'missing'}, not ${SITE + want}`);
  if (!links.some((l) => /(^|\s)icon$/.test(l.rel || '') && l.href)) problems.push('no <link rel="icon"> (the browser would ask for /favicon.ico, a 404)');
  const nodes = [];
  for (const m of es.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { const d = JSON.parse(m[1]); nodes.push(...(Array.isArray(d['@graph']) ? d['@graph'] : [d])); } catch { problems.push('a JSON-LD block is not valid JSON'); }
  }
  const page = nodes.find((n) => n['@id'] === `${SITE}${ES_PAGE}#webpage`);
  if (!page) problems.push(`no WebPage ${SITE}${ES_PAGE}#webpage in the JSON-LD`);
  else if (page.inLanguage !== 'es-US') problems.push(`the WebPage's inLanguage is ${page.inLanguage}, not es-US`);
  const crumbs = nodes.find((n) => n['@id'] === `${SITE}${ES_PAGE}#breadcrumb`);
  if (crumbs && JSON.stringify(crumbs).includes('"Mattress Sales"')) problems.push('the breadcrumb is in English');
  const faq = nodes.find((n) => n['@id'] === `${SITE}${ES_PAGE}#faq`);
  if (faq && /"(?:Is Dream Mapping free during the sale\?|Where is Snooze Mattress in [^"]*)"/.test(JSON.stringify(faq))) problems.push('the FAQ JSON-LD is in English');
  if (en !== undefined && offerCount(es) !== offerCount(en)) problems.push(`${offerCount(es)} offers, the English page has ${offerCount(en)}`);
  return problems;
}

/** Checks the two Sales pages of a finished build: { problems, notes }. */
export function checkBuild(root = ROOT) {
  const { pages, problems, notes } = builtPages(root, [EN_PAGE, ES_PAGE]);
  const html = Object.fromEntries(pages.map((p) => [p.path, p.html]));
  if (html[ES_PAGE] === undefined) {
    if (!problems.some((p) => p.startsWith(ES_PAGE))) problems.push(`${ES_PAGE}: no Spanish page in this build (a redirect?): it must be its own page`);
  } else {
    problems.push(...inspectEs(html[ES_PAGE], html[EN_PAGE]).map((x) => `${ES_PAGE}: ${x}`));
    notes.push(`${ES_PAGE} Spanish (lang es, self-canonical, hreflang pair, no English from the renderer), ${offerCount(html[ES_PAGE])} offers = ${EN_PAGE} ${offerCount(html[EN_PAGE] || '')}`);
  }
  return { problems, notes };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { problems, notes } = checkBuild(process.argv[2] ? path.resolve(process.argv[2]) : ROOT);
  if (problems.length) {
    console.error(`\ncheck-es-sales: FAILED: ${problems.length} problem(s) on the Spanish Sales page\n${problems.map((p) => `  - ${p}`).join('\n')}\n`);
    console.error('lib/snooze/sales-es.ts translates the shared renderer\'s words by exact match: add the new English there (and its Spanish), or fix the page head in app/es/mattress-sales/page.tsx.\n');
    process.exit(1);
  }
  console.log(`check-es-sales: OK: ${notes.join('; ')}`);
}
