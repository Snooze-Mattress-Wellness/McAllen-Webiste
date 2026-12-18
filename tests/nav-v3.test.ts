// Navigation v3 (December 10, 2026, client-approved): About ▾ · Products & Brands ▾ · Financing · Sales ▾ · Blog ▾ ·
// Sleep Quiz · Shop. About keeps its link and opens the Locations group + four pages; Sales is a button with Current
// Sales and Clearance; Sleep Quiz is back on desktop; Shop is the last item, a pill in one of two approved colours
// (lib/nav-config.ts), only while SHOP_ENABLED is true. `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { localizeHref, ui } from '../lib/i18n.ts';
import { SHOP_NAV_COLORS, SHOP_NAV_STYLE } from '../lib/nav-config.ts';

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').split('\r\n').join('\n');
const src = read('components/SiteHeader.tsx');
const css = read('components/SiteHeader.module.css');
const block = (start: string, end: string) => { const s = src.indexOf(start); assert.ok(s >= 0, start); return src.slice(s, src.indexOf(end, s)); };

test('desktop order: About, Products & Brands, Financing, Sales, Blog, Sleep Quiz, Shop (last, a pill, only with the Shop on)', () => {
  const primary = block('const PRIMARY: NavItem[] = [', '\n  ];');
  const order = primary.split('label: t.nav.').slice(1).map((s) => s.slice(0, s.indexOf(',')));
  assert.deepEqual(order, ['about', 'products', 'financing', 'sales', 'blog', 'quiz', 'shop']);
  assert.ok(primary.includes("{ label: t.nav.about, href: '/about-us', menu: 'about' }"), 'About: link to /about-us + dropdown');
  assert.ok(primary.includes("{ label: t.nav.sales, href: '/mattress-sales', menu: 'sales' }"), 'Sales: dropdown');
  assert.ok(primary.includes("...(shop ? [{ label: t.nav.shop, href: '/shop', prefix: '/shop', pill: true }] : [])"), 'Shop only with SHOP_ENABLED, as a pill');
  for (const gone of ["menu: 'locations'", 't.nav.clearance, href', 't.nav.home']) assert.ok(!primary.includes(gone), `no top-level ${gone}`);
});

test('About ▾: Locations group, Dream Mapping, How to Choose a Mattress, FAQ, Get in Touch (EN + ES routes exist)', () => {
  assert.ok(src.includes("const ABOUT_ITEMS = [['dreamMapping', '/dream-mapping', 'map'], ['howToChoose', '/how-to-choose-a-mattress', 'bed'], ['faq', '/faq', 'help'], ['contact', '/contact-us', 'mail']] as const;"));
  assert.deepEqual(['dreamMapping', 'howToChoose', 'faq', 'contact'].map((k) => ui('en').nav[k as 'faq']), ['Dream Mapping', 'How to Choose a Mattress', 'FAQ', 'Get in Touch']);
  for (const p of ['about-us', 'dream-mapping', 'how-to-choose-a-mattress', 'faq', 'contact-us']) {
    assert.ok(existsSync(new URL(`../app/(en)/${p}/page.tsx`, import.meta.url)), `EN /${p}`);
    assert.ok(existsSync(new URL(`../app/es/${p}/page.tsx`, import.meta.url)), `ES /es/${p}`);
    assert.equal(localizeHref(`/${p}`, 'es'), `/es/${p}`);
  }
  // desktop: the label stays a link (aria-current on /about-us only), the chevron is the keyboard/touch trigger
  assert.ok(src.includes("aria-current={(item.menu === 'about' ? pathname === item.href : isActive(item)) ? 'page' : undefined}"));
  const panel = block(") : item.menu === 'about' ? (", ") : item.menu === 'sales' ? (");
  assert.ok(panel.indexOf('{t.nav.locations}') < panel.indexOf('{storeRows()}') && panel.indexOf('{storeRows()}') < panel.indexOf('ABOUT_LINKS'), 'stores first, then the four pages');
});

test('Sales ▾: a button (aria-expanded, no href) with Current Sales → /mattress-sales (ES /es/mattress-sales) and Clearance → /clearance (both languages)', () => {
  assert.ok(src.includes("const SALES_ITEMS = [['currentSales', '/mattress-sales', 'tag', false], ['clearance', '/clearance', 'percent', true]] as const;"));
  assert.ok(src.includes('const SALES_LINKS: MenuLink[] = SALES_ITEMS.map(([k, href, icon, noLocale]) => ({ label: t.nav[k], href, icon, noLocale }));'));
  assert.equal(localizeHref('/mattress-sales', 'es'), '/es/mattress-sales');
  assert.ok(existsSync(new URL('../app/es/mattress-sales/page.tsx', import.meta.url)), 'the Spanish Sales page');
  assert.ok(src.includes("{item.menu === 'products' || item.menu === 'sales' ? ("), 'rendered with the Products & Brands button');
  const button = block("{item.menu === 'products' || item.menu === 'sales' ? (", '</button>');
  assert.ok(button.includes('<button') && button.includes('aria-expanded={openMenu === item.menu}') && button.includes('aria-controls={panelIds[item.menu]}'));
  assert.ok(!button.includes('href='), 'no href on the trigger');
  assert.deepEqual([ui('en').nav.sales, ui('en').nav.currentSales, ui('en').nav.clearance], ['Sales', 'Current Sales', 'Clearance']);
  assert.ok(existsSync(new URL('../app/(en)/mattress-sales/page.tsx', import.meta.url)) && existsSync(new URL('../app/(en)/clearance/page.tsx', import.meta.url)));
});

test('Spanish: the site wording where it exists (footer company links); the new labels are listed', () => {
  const es = ui('es');
  const footer = Object.fromEntries(es.footer.companyLinks.map(([label, href]) => [href, label]));
  assert.equal(es.nav.about, 'Nosotros');
  assert.equal(es.nav.dreamMapping, footer['/dream-mapping']);
  assert.equal(es.nav.howToChoose, footer['/how-to-choose-a-mattress']);
  assert.equal(es.nav.faq, footer['/faq']);
  assert.equal(es.nav.contact, footer['/contact-us']);
  assert.deepEqual([es.nav.sales, es.nav.clearance, es.nav.blog, es.nav.quiz, es.nav.shop], ['Ofertas', 'Liquidación', 'Blog', 'Quiz de Sueño', 'Compra']);
  // new in navigation v3
  assert.deepEqual([es.nav.aboutUs, es.nav.currentSales, es.nav.locations], ['Acerca de nosotros', 'Ofertas actuales', 'Ubicaciones']);
  assert.equal(ui('en').nav.aboutUs, 'About Us');
});

test('Shop pill: both approved colours carry white text at WCAG AA (4.5:1) or better, background and hover', () => {
  const lum = (hex: string) => {
    const n = parseInt(hex.slice(1), 16);
    const c = [Math.floor(n / 65536), Math.floor(n / 256) % 256, n % 256].map((v) => { const s = v / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const contrast = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  assert.ok(['blue', 'orange'].includes(SHOP_NAV_STYLE));
  assert.equal(SHOP_NAV_COLORS.blue.bg, '#001489', 'the brand navy');
  assert.equal(SHOP_NAV_COLORS.orange.bg, '#b8520f', 'the accessible orange of the Shop pages');
  for (const [name, c] of Object.entries(SHOP_NAV_COLORS)) {
    for (const bg of [c.bg, c.hover]) assert.ok(contrast(c.text, bg) >= 4.5, `${name} ${bg}: ${contrast(c.text, bg).toFixed(2)}`);
  }
  assert.ok(src.includes('data-shop-style={SHOP_NAV_STYLE} style={SHOP_NAV_VARS}'), 'the colours reach the header as CSS variables');
  assert.ok(css.includes('background: var(--snz-shop-bg, #001489);') && css.includes('.shopLink:hover .shopPill { background: var(--snz-shop-bg-hover, #0b2aa8);'));
  assert.ok(css.includes('.header .shopLink:focus-visible .shopPill { outline: 2px solid var(--snz-navy); outline-offset: 3px; }'), 'visible focus');
  assert.ok(css.includes('.shopLink.active .shopPill::after {'), 'current-page marker inside the pill');
});

test('Sleep Quiz is no longer hidden on desktop; the old Locations button styles are gone', () => {
  assert.ok(!css.includes('.quizItem { display: none'), 'no rule hides the quiz item');
  for (const gone of ['.locItem', '.linkBtn', '.panelLoc']) assert.ok(!css.includes(gone), gone);
});

test('drawer: About (About Us first, then the stores and the four pages), Products & Brands, Financing, Sales, Blog, Sleep Quiz, Shop pill', () => {
  const about = block("{item.menu === 'about' ? (", ") : item.menu === 'sales' ? (");
  const parts = ["{ label: t.nav.aboutUs, href: '/about-us', icon: 'info' }", '{t.nav.locations}', '{mobileStoreRows()}', 'renderMobileLinks(ABOUT_LINKS)'].map((s) => about.indexOf(s));
  assert.ok(parts.every((i, n) => i > 0 && (n === 0 || i > parts[n - 1])), `order ${parts}`);
  assert.ok(src.includes('<div>{renderMobileLinks(SALES_LINKS)}</div>'));
  assert.ok(src.includes('{item.pill ? <span className={styles.mShopPill}>{item.label}</span> : item.label}'));
  // the drawer keeps its dialog semantics, Escape and the focus trap
  for (const s of ['role="dialog"', 'aria-modal="true"', "if (e.key === 'Escape') { e.preventDefault(); closeMobile(); return; }", "if (e.key !== 'Tab' || !drawerRef.current) return;", 'aria-expanded={openAcc === item.menu}']) assert.ok(src.includes(s), s);
});

test('keyboard: a closing dropdown is inert at once (Tab right after Esc must not land in its fading panel); the language links name their visible text', () => {
  assert.ok(src.includes('inert={openMenu !== item.menu}'));
  assert.ok(src.includes("aria-label={`${l.toUpperCase()}, ${l === 'en' ? 'English' : 'Español'}`}"));
});
