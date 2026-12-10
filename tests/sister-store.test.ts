// The sister store (December 8, 2026 brief): the "Our Locations" header dropdown, its mobile drawer section and the
// footer's "Visit Our Sister Store" block, built the way the Castle Rock site links Parker, with Brownsville as McAllen's
// sister store. The store data is the Brownsville site's own (lib/location.ts SISTER_STORE); the labels are Castle
// Rock's exact wording in both languages; the click event is Castle Rock's sister_store_click. `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LOCATION, SISTER_STORE, SISTER_STORE_URL } from '../lib/location.ts';
import { ui } from '../lib/i18n.ts';

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');

test('labels: Castle Rock wording, EN + ES (the About dropdown group is "Locations" / "Ubicaciones" since December 10, 2026)', () => {
  assert.equal(ui('en').nav.locations, 'Locations');
  assert.equal(ui('es').nav.locations, 'Ubicaciones');
  assert.equal(ui('en').menu.thisStore, 'This store');
  assert.equal(ui('es').menu.thisStore, 'Esta tienda');
  assert.equal(ui('en').footer.sisterTitle, 'Visit Our Sister Store');
  assert.equal(ui('es').footer.sisterTitle, 'Visita Nuestra Tienda Hermana');
  assert.equal(ui('en').footer.sisterLink('Brownsville'), 'Visit the Brownsville site');
  assert.equal(ui('es').footer.sisterLink('Brownsville'), 'Visita el sitio de Brownsville');
});

test("store data: exactly the Brownsville site's (Brownsville-Webiste lib/location.ts, main a3dacdc)", () => {
  assert.deepEqual(
    { ...SISTER_STORE, hours: { en: [...SISTER_STORE.hours.en], es: [...SISTER_STORE.hours.es] }, url: { ...SISTER_STORE.url } },
    {
      name: 'Snooze Mattress + Wellness',
      city: 'Brownsville',
      street: '3831 Frontage Rd, Suite 2',
      region: 'TX',
      postalCode: '78520',
      phone: '(956) 303-3666',
      phoneHref: 'tel:+19563033666',
      hours: { en: ['Mon–Sat 10 AM–7 PM', 'Sun 12–6 PM'], es: ['Lun–Sáb 10 AM–7 PM', 'Dom 12–6 PM'] },
      url: { en: 'https://brownsville.snoozemattresscompany.com/', es: 'https://brownsville.snoozemattresscompany.com/es' },
    },
  );
  assert.equal(SISTER_STORE.url, SISTER_STORE_URL, 'one place for the link target');
  assert.notEqual(SISTER_STORE.phoneHref, LOCATION.phoneHref);
});

test('header: the stores are the Locations group of the About dropdown (desktop + drawer); this store is not a link, the sister store is a same-tab link with data-sister-store', () => {
  const src = read('components/SiteHeader.tsx');
  assert.ok(!src.includes("menu: 'locations'"), 'no top-level Locations item since December 10, 2026');
  const desktop = src.indexOf(") : item.menu === 'about' ? (");
  assert.ok(desktop > 0 && src.indexOf('{storeRows()}', desktop) > desktop, 'desktop About panel shows the store rows');
  const drawer = src.indexOf("{item.menu === 'about' ? (");
  assert.ok(drawer > 0 && src.indexOf('{mobileStoreRows()}', drawer) > drawer, 'drawer About section shows the store rows');
  assert.equal(src.split('{t.nav.locations}').length - 1, 2, 'the group heading, desktop + drawer');
  assert.equal(src.split('aria-current="true"').length - 1, 2, 'the "this store" row, desktop + drawer');
  const sisterLinks = src.match(/<a href=\{SISTER_STORE\.url\[locale\]\}[^>]*>/g) ?? [];
  assert.equal(sisterLinks.length, 2, 'desktop panel + drawer');
  for (const a of sisterLinks) {
    assert.ok(a.includes('data-sister-store={SISTER_STORE.city}'));
    assert.ok(a.includes('rel="noopener"'));
    assert.ok(!a.includes('target='), 'same tab, like Castle Rock');
  }
});

test('footer: the sister block after the map, with its tel: link, hours and the site link', () => {
  const src = read('components/SiteFooter.tsx');
  const map = src.indexOf('className={styles.mapCard}');
  const block = src.indexOf('className={styles.sister}');
  assert.ok(map > 0 && block > map, 'under the Visit Us map');
  assert.ok(src.includes('<a href={SISTER_STORE.phoneHref} className={styles.phone}>'), 'tel: link (phone_click)');
  assert.ok(src.includes('SISTER_STORE.hours[locale]'));
  assert.ok(src.includes('<a href={SISTER_STORE.url[locale]} rel="noopener" className={styles.sisterLink} data-sister-store={SISTER_STORE.city}>'));
});

test('tracking: every existing dataLayer event kept, sister_store_click added (Castle Rock), both layouts load ?v=ev4 (ev4 since the Simpli.fi click-to-call tag, December 11, 2026)', () => {
  const js = read('public/snz-events.js');
  for (const ev of ['phone_click', 'directions_click', 'booking_confirmation', 'optin_submit', 'booking_widget_message']) {
    assert.ok(js.includes(`push('${ev}'`), ev);
  }
  assert.ok(js.includes("if (a.hasAttribute('data-sister-store')) { push('sister_store_click', { to: a.getAttribute('data-sister-store') }); return; }"));
  for (const layout of ['app/(en)/layout.tsx', 'app/es/layout.tsx']) assert.ok(read(layout).includes('/snz-events.js?v=ev4'), layout);
});

test('navigation only: the sister store is not in the structured data', () => {
  const schema = read('lib/schema.ts');
  assert.ok(!/SISTER_STORE|brownsville/i.test(schema));
});
