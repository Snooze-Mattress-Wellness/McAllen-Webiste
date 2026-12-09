// Header spacing (December 10, 2026, client-approved): wider, even gaps between the desktop nav items (a grid with
// minmax spacer columns: 14px to 30px between labels, at least 20px before the Shop pill), 24px between the nav, the cart
// and the phone button, a roomier Shop pill; desktop only, the drawer untouched. Also pins the header / footer phone
// number to this store's data (lib/location.ts). `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SITE } from '../components/site-config.ts';
import { LOCATION, SISTER_STORE } from '../lib/location.ts';

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').split('\r\n').join('\n');
const css = read('components/SiteHeader.module.css');
const section = css.slice(css.indexOf('/* ---- header spacing (December 10, 2026'));

test('the header button, top bar and footer show this store\'s phone number, never the sister store\'s', () => {
  assert.equal(SITE.phone, LOCATION.phone);
  assert.equal(SITE.phoneHref, LOCATION.phoneHref);
  assert.notEqual(SITE.phone, SISTER_STORE.phone);
  assert.ok(read('components/TopBar.tsx').includes('href={L.phoneHref}') && read('components/TopBar.tsx').includes('const L = LOCATION;'));
  assert.ok(read('components/SiteHeader.tsx').includes('<a href={SITE.phoneHref} className={styles.cta}'));
});

test('spacing: a grid with even spacer columns (14-30px between labels, >= 20px before Shop), 24px bar gaps, the Shop pill padding', () => {
  assert.ok(section.length > 100, 'the spacing section exists');
  assert.ok(section.includes('grid-template-columns: max-content repeat(5, minmax(6px, 22px) max-content);'));
  assert.ok(section.includes('grid-template-columns: max-content repeat(5, minmax(6px, 22px) max-content) minmax(12px, 22px) max-content;'));
  assert.ok(section.includes('.header[data-site-header][data-locale] .list > .item > .link { padding: 0 4px; }'), 'links: 4px each side (spacer + 8 = the visible gap)');
  assert.ok(section.includes('.header[data-site-header][data-locale] .bar { gap: 24px; }'));
  assert.ok(section.includes('.header[data-site-header] .shopPill { padding: 0 22px; }'));
  for (let n = 1; n <= 7; n++) assert.ok(section.includes(`.list > .item:nth-child(${n}) { grid-column: ${2 * n - 1}; }`), `item ${n} in column ${2 * n - 1}`);
});

test('spacing: desktop only (every rule inside a min-width: 1025px query); the drawer and the tablet header are untouched', () => {
  const blocks = section.split('\n@media').slice(1);
  assert.equal(blocks.length, 3);
  for (const b of blocks) assert.ok(/^ \(min-width: (1025|1280)px\)/.test(b), b.slice(0, 40));
  for (const drawer of ['.drawer', '.mList', '.mLink', '.mToggle', '.mShopPill', '.burger']) assert.ok(!section.includes(drawer), drawer);
});
