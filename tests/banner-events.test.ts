// The home banner's click event (lib/banner-events.ts; Orion brief, December 23, 2026).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { bannerClickEvent, slugOf } from '../lib/banner-events.ts';

test('a click on the Orion banner: select_promotion, promotion_id "orion-banner", brand "Orion Sleep System", the slide\'s alt as the name', () => {
  const alt = 'Orion Sleep System. One bed, two temperatures. Cools or warms each side of the bed, from 50°F to 113°F. Try it in store at Snooze Mattress.';
  assert.deepEqual(bannerClickEvent('/orion-sleep-system', alt), { event: 'select_promotion', promotion_id: 'orion-banner', promotion_name: alt, creative_slot: 'home_banner', link_url: '/orion-sleep-system', brand: 'Orion Sleep System' });
  assert.equal(bannerClickEvent('https://mcallen.snoozemattresscompany.com/orion-sleep-system/', alt)?.promotion_id, 'orion-banner', 'a full URL to the page counts too');
});

test('any other linked banner: a slug of its alt text as promotion_id, no brand; no link, no event', () => {
  assert.deepEqual(bannerClickEvent('/mattress-sales', 'End Year Sale'), { event: 'select_promotion', promotion_id: 'end-year-sale', promotion_name: 'End Year Sale', creative_slot: 'home_banner', link_url: '/mattress-sales' });
  assert.equal(bannerClickEvent('/booking', '')?.promotion_id, 'booking');
  assert.equal(bannerClickEvent(null, 'x'), null);
  assert.equal(bannerClickEvent('', 'x'), null);
  assert.equal(slugOf('Venta de Fin de Año: ¡Ahorra!'), 'venta-de-fin-de-ano-ahorra');
});

test('components/PromoBanner.tsx listens on the host (composed click from the Shadow DOM) and removes the listener on unmount', () => {
  const src = readFileSync(new URL('../components/PromoBanner.tsx', import.meta.url), 'utf8');
  assert.match(src, /e\.composedPath\(\)\.find\(/);
  assert.match(src, /host\.addEventListener\('click', onClick\);/);
  assert.match(src, /host\.removeEventListener\('click', onClick\);/);
  assert.match(src, /bannerClickEvent\(a\.getAttribute\('href'\), a\.querySelector\('img'\)\?\.getAttribute\('alt'\)\)/);
});
