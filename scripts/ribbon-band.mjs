/*
 * Where the crossing-ribbons band goes (October 2026; the band itself is written by the server since December 17, 2026:
 * lib/offer.ts holds the offer and its dates, lib/offer-band.ts the HTML). This script only prepares the generated
 * builder pages (app/**／content.ts):
 *  - home (/ and /es): the empty custom-code section section-x8iH4TeG-J right after the hero holds the placeholder
 *    OFFER_BAND_SLOT, in the markup and in the hydration payload (scripts/builder-section.mjs), so the band survives
 *    Vue hydration. components/GhlPage.tsx fills it on every render while the offer runs; otherwise it stays a comment.
 *    No offer text and no date is ever written into these files, so nothing can go stale in them.
 *  - every other page: no band section, and no band text left in the payload (records of removed sections).
 *  - all pages: removes the old home ticker section (the announcement ticker is components/AnnouncementTicker.tsx), the
 *    brown address/phone strip sections and the offer item the old ticker script put into the logo marquee, and the old
 *    ticker's custom code that removing its section left in the payload (it still said "King for a Queen Specials or
 *    0% Financing!"; December 18, 2026).
 * Idempotent.   node scripts/ribbon-band.mjs   (npm run ribbon)   [--check]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { listContentFiles, readPage, writePage, loadTemplate, removeSection, placeAfterHero } from './builder-section.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const SLOT = (fs.readFileSync(path.join(ROOT, 'lib/offer-band.ts'), 'utf8').match(/OFFER_BAND_SLOT = '([^']+)'/) || [])[1];
if (!SLOT) throw new Error('OFFER_BAND_SLOT not found in lib/offer-band.ts');

const T = { section: 'section-x8iH4TeG-J', row: 'row-EdKIR9VJhr', col: 'col-44O5Jbh-BJ', cc: 'custom-code-pO-5dtepaB' };
const HOME = new Set(['app/(en)/content.ts', 'app/es/content.ts']);
const STRIP_SECTIONS = ['section-ZJqP1gmkX-', 'section-TdwlaucWWz', 'section--kgEfG5qpr', 'section-LyNiGFNVB_', 'section-z3JZmHy_Yy', 'section-RoGpWzwIrG', 'section-DZE9FzkB6N'];
const TICKER_SECTIONS = ['section-XXfgRYmP-7'];
const OFFER_TICKER_ITEM = /<!--snz-offer-ticker-->[\s\S]*?<!--\/snz-offer-ticker-->\s*/g;
/* the band's own HTML, in any of its versions: a custom-code string that starts with the band element */
const BAND_HTML = /^\s*<(?:a|div)\b[^>]*\bclass="snz-cross"/;
/* the old home ticker's custom code (its own marquee markup); the ticker is a React component now, never builder code */
const OLD_TICKER_CODE = /class="snooze-ticker-(?:wrap|track|item|text)"/;
const TEMPLATE = loadTemplate(path.join(ROOT, 'app/(en)/content.ts'), T);

let changed = 0; const report = []; const files = listContentFiles(ROOT);
for (const file of files) {
  const rel = path.relative(ROOT, file).split(path.sep).join('/'); const home = HOME.has(rel);
  const page = readPage(file); if (!page) continue; const { $, nodes } = page;
  const notes = [];
  // 1. the old home ticker section and the brown strips
  for (const id of [...TICKER_SECTIONS, ...STRIP_SECTIONS]) if (removeSection(page, id)) notes.push(`−${id.replace('section-', '')}`);
  // 2. the offer item the old ticker script put into the logo marquee custom code (markup + payload)
  $('.custom-code-container').each((_, el) => { const h = $(el).html() || ''; if (OFFER_TICKER_ITEM.test(h)) { OFFER_TICKER_ITEM.lastIndex = 0; $(el).html(h.replace(OFFER_TICKER_ITEM, '')); notes.push('−offer-ticker-item'); } OFFER_TICKER_ITEM.lastIndex = 0; });
  for (let i = 0; i < nodes.length; i++) if (typeof nodes[i] === 'string' && OFFER_TICKER_ITEM.test(nodes[i])) { OFFER_TICKER_ITEM.lastIndex = 0; nodes[i] = nodes[i].replace(OFFER_TICKER_ITEM, ''); } OFFER_TICKER_ITEM.lastIndex = 0;
  // 3. the band: its placeholder on the home pages, nothing anywhere else
  if (home) notes.push(placeAfterHero(page, TEMPLATE, SLOT));
  else if ($(`[id="${T.section}"]`).length > 0 && removeSection(page, T.section)) notes.push('−band');
  // 4. band HTML a previous run left in the payload (whoever still points at such a string wanted the band, so '' is right)
  let stale = 0; for (let i = 0; i < nodes.length; i++) if (typeof nodes[i] === 'string' && BAND_HTML.test(nodes[i])) { nodes[i] = ''; stale++; }
  if (stale) notes.push(`−${stale} stale band text`);
  // 5. the old ticker's custom code left in the payload (no element shows it: its section is gone from the markup)
  let oldTicker = 0; for (let i = 0; i < nodes.length; i++) if (typeof nodes[i] === 'string' && OLD_TICKER_CODE.test(nodes[i]) && !$.html().includes('snooze-ticker-')) { nodes[i] = ''; oldTicker++; }
  if (oldTicker) notes.push(`−${oldTicker} old ticker code`);
  const res = writePage(page, { check: CHECK }); if (res.changed) changed++;
  report.push(`  ${rel.padEnd(44)} ${notes.join(' ') || '(nothing to do)'}${res.changed ? '' : ' (no change)'}`);
}
console.log(report.join('\n'));
console.log(`${files.length} pages, ${changed} files ${CHECK ? 'would change' : 'changed'}`);
