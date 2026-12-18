/*
 * Expired-promo guard. It runs after `next build` inside `npm run build` (so on every Vercel build too) and fails the
 * build when the HTML of the home or Sales page (EN + ES) contains a promotion whose last day is over in store time
 * (America/Chicago): what a crawler that runs no scripts would read as a current sale (December 2026: the Black Friday
 * band was still in the home page, hidden by a script).
 *
 * The whole HTML is read, builder payload and scripts included, for:
 *   - JSON-LD: validThrough / priceValidUntil / endDate of any node except opening hours;
 *   - data-snz-offer-end="YYYY-MM-DD" (the home page's offer band, lib/offer-band.ts);
 *   - dates in the text, English or Spanish: a range ("November 3 – December 1", "3 de noviembre – 1 de diciembre",
 *     "December 9 – 18") ends on its last date; "through / until / ends / hasta / termina …" + a date, also "Ends Fri,
 *     12/18". A date without a year is the one nearest to the day the page was built.
 * The home pages (EN + ES) also fail on a finished sale named anywhere in their HTML: "Black Friday", "Viernes Negro"
 * (Travis, December 18, 2026; the band said "Black Friday Sale · November 3 – December 1" after the sale).
 * "Today" is the moment the page's HTML was written, so a build that runs past midnight doesn't fail on itself.
 * Between builds the pages expire offers on their own: the server filters on every render (ISR, hourly).
 *
 *   node scripts/check-expired-promos.mjs [project root]      (after next build; `npm run build` runs it)
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { builtPages } from './built-pages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PROMO_PAGES = ['/', '/es', '/mattress-sales', '/es/mattress-sales'];
export const HOME_PAGES = ['/', '/es'];
/* sales that are over, by name: never on the home pages */
const RETIRED = /Black Friday|Viernes Negro/gi;
/** The finished sales a page names (case kept as written), with their counts. */
export function retiredPromoNames(html) {
  const n = new Map(); for (const m of html.matchAll(RETIRED)) n.set(m[0], (n.get(m[0]) || 0) + 1);
  return [...n].map(([name, count]) => ({ name, count }));
}

/** YYYY-MM-DD in store time (lib/offer.ts storeToday, restated: this script runs without the TypeScript sources' loader) */
export const storeDay = (now) => new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

const EN = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const ES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const monthOf = (m) => { const k = m.toLowerCase().replace('.', ''); const i = [EN, ES].map((l) => l.findIndex((x) => x === k || (k.length >= 3 && x.startsWith(k)))).find((x) => x >= 0); return i === undefined ? 0 : i + 1; };
const M_EN = '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\\.?';
const M_ES = `(?:${ES.join('|')})`;
const DAY = '\\d{1,2}(?:st|nd|rd|th|º|°)?(?!\\d|[:/.]\\d|%)';
const YEAR = '(?:(?:,| del?)?\\s+(20\\d\\d))?';
/* one date: groups = month EN, day EN, day ES, month ES, year */
const DATE = `(?:\\b(${M_EN})\\s+(${DAY})|\\b(${DAY})\\s+de\\s+(${M_ES})\\b)${YEAR}`;
const DASH = '\\s*(?:[–—-]|to|through|thru|al|hasta(?:\\s+el)?)\\s*';
const RANGE = new RegExp(`${DATE}${DASH}(?:el\\s+)?${DATE}`, 'gi');
const RANGE_SAME_EN = new RegExp(`\\b(${M_EN})\\s+${DAY}\\s*[–—-]\\s*(${DAY})(?!\\s*(?:${M_EN}|AM|PM|[ap]\\.m))${YEAR}`, 'gi');
const RANGE_SAME_ES = new RegExp(`\\b${DAY}\\s*(?:[–—-]|al)\\s*(${DAY})\\s+de\\s+(${M_ES})\\b${YEAR}`, 'gi');
const UNTIL = new RegExp(`\\b(?:through|thru|until|till|ends?|ended|ending|expires?|expired|hasta|termina|terminó|vence|venció)\\b:?(?:\\s+(?:on|el|this|día))*(?:\\s+[A-Za-zÁÉÍÓÚáéíóú]{3,9},)?\\s+${DATE}`, 'gi');
const ENDS_NUM = /\b(?:ends?|ended|expires?|through|until)\s+(?:[A-Za-z]{3,9},?\s+)?(\d{1,2})\/(\d{1,2})(?:\/(20\d\d|\d\d))?(?!\d)/gi;

const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
/** the date's year when the text gives none: the one that puts it nearest to today */
function resolve(month, day, year, today) {
  const m = typeof month === 'number' ? month : monthOf(month); const d = parseInt(day, 10);
  if (!m || !d || d > 31) return null;
  if (year) return iso(String(year).length === 2 ? `20${year}` : year, m, d);
  const t = Date.parse(today); const y = +today.slice(0, 4);
  return [y - 1, y, y + 1].map((x) => iso(x, m, d)).sort((a, b) => Math.abs(Date.parse(a) - t) - Math.abs(Date.parse(b) - t))[0];
}

/** The HTML as text: escapes of the inline payloads undone, tags dropped. */
export function textOf(html) {
  return html.replace(/\\+u003c/gi, '<').replace(/\\+u003e/gi, '>').replace(/\\+u0026/gi, '&').replace(/\\+u2013|&ndash;|&#8211;|&#x2013;/gi, '–').replace(/&mdash;|&#8212;/gi, '—').replace(/&nbsp;|\u00a0|\\+n/g, ' ').replace(/<\/?[a-z!][^<>]*>/gi, ' ').replace(/\s+/g, ' ');
}

/** Every promotion in a page's HTML that is over: [{ end, where, text }], once each. */
export function expiredPromos(html, now = new Date()) {
  const today = storeDay(now); const out = new Map();
  const add = (end, where, text) => { if (end && end < today) out.set(`${end}|${where}|${text}`, { end, where, text }); };
  for (const m of html.matchAll(/data-snz-offer-end=\\*"(\d{4}-\d\d-\d\d)/g)) add(m[1], 'offer band', m[0]);
  for (const m of html.matchAll(/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    const walk = (v) => {
      if (Array.isArray(v)) { v.forEach(walk); return; }
      if (!v || typeof v !== 'object') return;
      if (![v['@type']].flat().includes('OpeningHoursSpecification')) for (const k of ['validThrough', 'priceValidUntil', 'endDate']) {
        const x = v[k]; if (typeof x !== 'string' || !/^\d{4}-\d\d-\d\d/.test(x)) continue;
        add(x.length > 10 && !Number.isNaN(Date.parse(x)) ? storeDay(new Date(x)) : x.slice(0, 10), `JSON-LD ${k}`, v.name || v['@id'] || String([v['@type']].flat()[0]));
      }
      Object.values(v).forEach(walk);
    };
    try { walk(JSON.parse(m[1])); } catch { /* the sales schema guard reports JSON that does not parse */ }
  }
  const text = textOf(html);
  const end5 = (g, i) => resolve(g[i] || g[i + 3], g[i + 1] || g[i + 2], g[i + 4], today);
  for (const m of text.matchAll(RANGE)) add(end5(m, 6), 'text', m[0]);
  for (const m of text.matchAll(UNTIL)) {
    // "through December 15, 2026 – January 5": a range, read by its own end above
    if (!new RegExp(`^${DASH}(?:el\\s+)?(?:${M_EN}\\s+\\d|\\d{1,2}\\s+de\\s)`, 'i').test(text.slice(m.index + m[0].length))) add(end5(m, 1), 'text', m[0]);
  }
  for (const m of text.matchAll(RANGE_SAME_EN)) add(resolve(m[1], m[2], m[3], today), 'text', m[0]);
  for (const m of text.matchAll(RANGE_SAME_ES)) add(resolve(m[2], m[1], m[3], today), 'text', m[0]);
  for (const m of text.matchAll(ENDS_NUM)) add(resolve(+m[1], m[2], m[3], today), 'text', m[0]);
  return [...out.values()].sort((a, b) => (a.end < b.end ? -1 : 1));
}

/** Checks the home and Sales pages of a finished build: { problems, notes }. `now` overrides each page's build time. */
export function checkBuild(root = ROOT, now) {
  const { pages, problems, notes } = builtPages(root, PROMO_PAGES);
  for (const p of pages) {
    const at = now || p.builtAt;
    const found = expiredPromos(p.html, at);
    for (const f of found) problems.push(`${p.path}: ended ${f.end} (store date ${storeDay(at)}), ${f.where}: "${f.text}"`);
    const named = HOME_PAGES.includes(p.path) ? retiredPromoNames(p.html) : [];
    for (const r of named) problems.push(`${p.path}: names a finished sale: "${r.name}" ×${r.count}`);
    if (!found.length && !named.length) notes.push(`${p.path} clean on ${storeDay(at)}`);
  }
  return { problems, notes };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { problems, notes } = checkBuild(process.argv[2] ? path.resolve(process.argv[2]) : ROOT);
  if (problems.length) {
    console.error(`\ncheck-expired-promos: FAILED: ${problems.length} problem(s)\n${problems.map((p) => `  - ${p}`).join('\n')}\n`);
    console.error('An offer that is over must not be in the HTML. The home band comes from lib/offer.ts; the Sales page from the Offer Calendar feed (dates and fine print).\n');
    process.exit(1);
  }
  console.log(`check-expired-promos: OK: ${notes.join('; ')}`);
}
