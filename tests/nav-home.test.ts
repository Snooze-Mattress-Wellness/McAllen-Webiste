// The nav without a Home item (December 9, 2026, client request): the logo is the home link in both languages (desktop
// bar and drawer head, with an accessible name). Since December 10, 2026 (navigation v3, tests/nav-v3.test.ts) the
// stores are the "Locations" / "Ubicaciones" group of the About dropdown. `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { localizeHref, ui } from '../lib/i18n.ts';

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');

test('labels: no Home item; "Locations" / "Ubicaciones" (the About dropdown group); the other labels unchanged', () => {
  assert.ok(!('home' in ui('en').nav) && !('home' in ui('es').nav), 'nav.home is gone');
  assert.equal(ui('en').nav.locations, 'Locations');
  assert.equal(ui('es').nav.locations, 'Ubicaciones');
  assert.deepEqual(Object.keys(ui('en').nav), ['about', 'aboutUs', 'products', 'financing', 'sales', 'currentSales', 'clearance', 'shop', 'blog', 'quiz', 'locations', 'dreamMapping', 'howToChoose', 'faq', 'contact', 'allArticles']);
  assert.deepEqual(Object.values(ui('es').nav), ['Nosotros', 'Acerca de nosotros', 'Productos y marcas', 'Financiamiento', 'Ofertas', 'Ofertas actuales', 'Liquidación', 'Compra', 'Blog', 'Quiz de Sueño', 'Ubicaciones', 'Dream Mapping', 'Cómo elegir un colchón', 'Preguntas frecuentes', 'Contáctanos', 'Todos los artículos']);
});

test('header: the primary list starts with About; the logo is the home link (bar + drawer head) with an accessible name', () => {
  const src = read('components/SiteHeader.tsx');
  assert.ok(!src.includes('t.nav.home'), 'no Home nav item');
  const start = src.indexOf('const PRIMARY: NavItem[] = [');
  assert.ok(start > 0);
  assert.ok(src.slice(start).replace(/\s+/g, ' ').startsWith("const PRIMARY: NavItem[] = [ { label: t.nav.about, href: '/about-us', menu: 'about' },"), 'About is the first item');
  const logoLinks = src.match(/<a href=\{L\('\/'\)\}[^>]*aria-label=\{t\.menu\.homeAria\}[^>]*>/g) ?? [];
  assert.equal(logoLinks.length, 2, 'desktop bar + drawer head');
  assert.equal(localizeHref('/', 'en'), '/');
  assert.equal(localizeHref('/', 'es'), '/es');
  assert.equal(ui('en').menu.homeAria, 'Snooze Mattress + Wellness — home');
  assert.equal(ui('es').menu.homeAria, 'Snooze Mattress + Wellness — inicio');
});

test('styles: no rule hides the first nav item any more (it used to be "Inicio"; today it would hide "Nosotros")', () => {
  const css = read('components/SiteHeader.module.css');
  assert.ok(!/\.item:first-child\s*\{\s*display:\s*none/.test(css));
  assert.ok(!css.includes(':first-child'), 'no :first-child rule at all');
});
