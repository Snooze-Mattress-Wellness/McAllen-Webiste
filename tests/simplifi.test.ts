// Simpli.fi conversion tags (December 11, 2026, client-approved): A on the Dream Mapping thank-you page only, B on
// the contact thank-you page only (EN + ES, next/script afterInteractive, async + referrerpolicy), the click-to-call
// tag injected at click time by public/snz-events.js (never on load), the site tag unchanged. `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { SIMPLIFI_REFERRER_POLICY, SIMPLIFI_TAGS, simplifiConversionFor, simplifiTagUrl } from '../lib/simplifi.ts';
import { EXCLUDE } from '../scripts/route-manifest.mjs';

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').split('\r\n').join('\n');
const tracking = read('components/Tracking.tsx');
const events = read('public/snz-events.js');

test('simplifi: A on the Dream Mapping thank-you page, B on the contact thank-you page, EN and ES; nothing elsewhere', () => {
  assert.deepEqual(simplifiConversionFor('/dream/map/thank/you'), { key: 'dreamMappingThankYou', id: 'c12e1802-8361-445d-8138-f64b0af0d79b' });
  assert.deepEqual(simplifiConversionFor('/es/dream/map/thank/you'), { key: 'dreamMappingThankYou', id: 'c12e1802-8361-445d-8138-f64b0af0d79b' });
  assert.deepEqual(simplifiConversionFor('/thank/you'), { key: 'contactThankYou', id: 'bbe1f4c5-7c3a-475d-8258-5924f2739bc4' });
  assert.deepEqual(simplifiConversionFor('/es/thank/you/'), { key: 'contactThankYou', id: 'bbe1f4c5-7c3a-475d-8258-5924f2739bc4' });
  for (const p of ['/', '/es', '/booking', '/contact-us', '/es/contact-us', '/dream-mapping', '/thank', '/thank/you/x', '/shop', '/shop/cart', '/tempur-pedic', '/dream/map']) assert.equal(simplifiConversionFor(p), null, p);
  assert.equal(simplifiTagUrl(SIMPLIFI_TAGS.clickToCall), 'https://tag.simpli.fi/sifitag/3677c5a0-3e5c-4862-900b-ee3b4521bd99');
  assert.equal(SIMPLIFI_REFERRER_POLICY, 'no-referrer-when-downgrade');
});

test('simplifi: the thank-you pages exist, are noindex and are left out of the sitemap manifest', () => {
  for (const f of ['app/(en)/dream/map/thank/you/page.tsx', 'app/es/dream/map/thank/you/page.tsx', 'app/(en)/thank/you/page.tsx', 'app/es/thank/you/page.tsx']) {
    assert.match(read(f), /"robots": \{ "index": false, "follow": true \}/, f);
  }
  for (const p of ['/thank/you', '/es/thank/you', '/dream/map/thank/you', '/es/dream/map/thank/you']) assert.ok(EXCLUDE.includes(p), p);
});

test('simplifi: TrackingBody renders the conversion through next/script afterInteractive, async, with the referrer policy; the site tag is unchanged', () => {
  assert.match(tracking, /import Script from 'next\/script';/);
  assert.match(tracking, /<SimplifiConversion \/>/);
  assert.match(tracking, /const conversion = simplifiConversionFor\(usePathname\(\) \|\| '\/'\);\n  if \(!conversion\) return null;/);
  assert.match(tracking, /<Script id=\{`simplifi-\$\{conversion\.key\}`\} src=\{simplifiTagUrl\(conversion\.id\)\} strategy="afterInteractive" async referrerPolicy=\{SIMPLIFI_REFERRER_POLICY\} \/>/);
  // the existing site tag, exactly once, as before
  assert.equal((tracking.match(/sifitag\/b781856a-502d-46d8-a1da-c8e46665edab/g) || []).length, 1);
  assert.match(tracking, /<script async src="https:\/\/tag\.simpli\.fi\/sifitag\/b781856a-502d-46d8-a1da-c8e46665edab" onLoad=\{keep\} \/>/);
  // the conversion ids never appear anywhere else than lib/simplifi.ts (no site-wide load)
  for (const f of ['components/Tracking.tsx', 'app/(en)/layout.tsx', 'app/es/layout.tsx']) assert.doesNotMatch(read(f), /c12e1802|bbe1f4c5|3677c5a0/, f);
});

test('simplifi: snz-events.js injects the click-to-call tag only inside the tel: click handler, one script per click, async + referrerpolicy, and keeps the phone_click push', () => {
  assert.match(events, /if \(window\.__snzEvents\) return; window\.__snzEvents = true;/, 'one listener per page view');
  assert.match(events, /var CALL_TAG = 'https:\/\/tag\.simpli\.fi\/sifitag\/3677c5a0-3e5c-4862-900b-ee3b4521bd99';/);
  assert.match(events, /function callTag\(\) \{ var s = document\.createElement\('script'\); s\.async = true; s\.referrerPolicy = 'no-referrer-when-downgrade'; s\.setAttribute\('referrerpolicy', 'no-referrer-when-downgrade'\);/);
  assert.match(events, /if \(\/\^tel:\/i\.test\(href\)\) \{ push\('phone_click', withStore\(\{ phone_number: href\.replace\(\/\^tel:\/i, ''\), link_text: text\(a\) \}\)\); callTag\(\); \}/);
  // callTag() is called exactly once, from that handler; nothing prevents the default (the call still opens)
  assert.equal((events.match(/(?<!function )callTag\(\)/g) || []).length, 1);
  assert.doesNotMatch(events, /preventDefault/);
  for (const f of ['app/(en)/layout.tsx', 'app/es/layout.tsx']) assert.match(read(f), /snz-events\.js\?v=ev4/, `${f}: the events script version is bumped`);
});
