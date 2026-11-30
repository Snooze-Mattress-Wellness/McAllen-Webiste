// The giveaway rules page (/giveaway-rules, app/(en)/giveaway-rules): the client's text word for word, the store's own
// phone link, noindex, and no way in from the rest of the site (client brief, December 1, 2026). `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { RULES_EN, RULES_ES, type GiveawayRules } from '../app/(en)/giveaway-rules/rules.ts';
import { alternateHref } from '../lib/i18n.ts';
import { LOCATION } from '../lib/location.ts';

const read = (p: string) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const SOURCE = 'D:/Snooze Site/Packages/giveaway/mcallen-giveaway-rules.md';
const md = (x: GiveawayRules) => `# ${x.title}\n\n**${x.notice}**\n\n${x.rules.map((r, i) => `${i + 1}. **${r.name}** ${r.text}`).join('\n')}`;

test('the rules text is the source file word for word (after its notes comment), when the file is on this machine', (t) => {
  if (!existsSync(SOURCE)) return t.skip(`${SOURCE} not present`);
  const body = readFileSync(SOURCE, 'utf8').replace(/\r\n/g, '\n').replace(/^<!--[\s\S]*?-->\s*/, '').trim();
  assert.equal(`${md(RULES_EN)}\n\n---\n\n${md(RULES_ES)}`, body);
});

test('both languages: the title, the no-purchase notice and ten rules', () => {
  assert.equal(RULES_EN.title, 'New Year Sleep Reset Giveaway - Official Rules');
  assert.equal(RULES_ES.title, 'Giveaway New Year Sleep Reset - Reglas oficiales');
  assert.equal(RULES_EN.notice, 'NO PURCHASE NECESSARY TO ENTER OR WIN. A PURCHASE WILL NOT INCREASE YOUR CHANCES OF WINNING.');
  assert.equal(RULES_EN.rules.length, 10);
  assert.equal(RULES_ES.rules.length, 10);
});

test("rule 1 names this store's phone number once; no other phone number, link or email in the text", () => {
  for (const r of [RULES_EN, RULES_ES]) {
    assert.equal(r.rules[0].text.split(LOCATION.phone).length, 2, 'the phone number, once, in rule 1');
    const all = [r.notice, ...r.rules.map((x) => `${x.name} ${x.text}`)].join('\n');
    assert.deepEqual(all.match(/\(?\d{3}\)?[\s.-]?\d{3}-\d{4}/g), [LOCATION.phone], 'one phone number in the whole text');
    assert.ok(!/https?:|www\.|\.com\b|[\w.]+@[\w-]+\.\w/.test(all), 'no URL or email address');
    assert.ok(all.includes(LOCATION.street) && all.includes(`${LOCATION.city}, ${LOCATION.region} ${LOCATION.postalCode}`), "this store's address");
  }
});

test('page: one H1, the Spanish section in lang="es" with the #es anchor, the jump link, the tel: link only for rule 1', () => {
  const page = read('app/(en)/giveaway-rules/page.tsx');
  assert.equal(page.match(/<h1\b/g)?.length, 1);
  assert.ok(page.includes('<section lang="es" aria-labelledby="es">'));
  assert.ok(page.includes('<h2 id="es"'));
  assert.ok(page.includes('<a href="#es" lang="es">Español ↓</a>'), 'the jump link: the only text the page adds');
  assert.ok(page.includes('<a href={LOCATION.phoneHref}>{LOCATION.phone}</a>'));
  assert.equal(page.match(/<a\b/g)?.length, 2, 'two links: the jump link and the phone number');
  assert.ok(page.includes('i === 0 ? withPhoneLink(r.text) : r.text'), 'the phone link in rule 1 only');
  assert.ok(!/PageSchema|application\/ld\+json/.test(page), 'no structured data');
  assert.equal(LOCATION.phoneHref, 'tel:+19565865646');
});

test('head: noindex, follow; self canonical; no hreflang alternates; the title and description', () => {
  const page = read('app/(en)/giveaway-rules/page.tsx');
  assert.ok(page.includes("robots: { index: false, follow: true },"));
  assert.ok(page.includes("alternates: { canonical: '/giveaway-rules' },"));
  assert.ok(!/languages\s*:/.test(page), 'no hreflang');
  assert.ok(page.includes('title: { absolute: `${RULES_EN.title} | Snooze Mattress in ${LOCATION.city}` },'));
  assert.equal(LOCATION.city, 'McAllen');
  const sentenceCase = (t: string) => t.toLowerCase().replace(/(^|[.!?]\s+)([a-z])/g, (_m, p: string, c: string) => p + c.toUpperCase());
  assert.equal(sentenceCase(RULES_EN.notice), 'No purchase necessary to enter or win. A purchase will not increase your chances of winning.');
  assert.ok(page.includes('description: sentenceCase(RULES_EN.notice),'));
});

test('/es/giveaway-rules 308s to /giveaway-rules; the header ES switch jumps to the Spanish section', () => {
  assert.ok(read('next.config.ts').includes("{ source: '/es/giveaway-rules', destination: '/giveaway-rules', permanent: true },"));
  assert.equal(alternateHref('/giveaway-rules', 'es'), '/giveaway-rules#es');
  assert.equal(alternateHref('/giveaway-rules', 'en'), '/giveaway-rules');
  assert.equal(alternateHref('/es/giveaway-rules', 'en'), '/giveaway-rules');
  assert.equal(alternateHref('/contact-us', 'es'), '/es/contact-us', 'other pages unchanged');
});

test('not linked from the site: not in the sitemap, llms.txt, header, footer, menus or any other page source', () => {
  const allowed = new Set(['app/(en)/giveaway-rules/page.tsx', 'app/(en)/giveaway-rules/rules.ts', 'app/(en)/giveaway-rules/GiveawayRules.module.css', 'lib/i18n.ts']);
  const hits: string[] = [];
  const walk = (dir: string) => {
    for (const e of readdirSync(new URL(`../${dir}`, import.meta.url), { withFileTypes: true })) {
      const p = `${dir}/${e.name}`;
      if (e.isDirectory()) walk(p);
      else if (/\.(tsx?|mjs|js|json|txt|css)$/.test(e.name) && !allowed.has(p) && read(p).includes('giveaway-rules')) hits.push(p);
    }
  };
  for (const d of ['app', 'components', 'lib']) walk(d);
  assert.deepEqual(hits, []);
  // lib/i18n.ts names the page only in alternateHref (the page's own language switch), not in any menu or link list
  const i18n = read('lib/i18n.ts');
  assert.equal(i18n.match(/'\/giveaway-rules/g)?.length, 3);
  for (const f of ['public/robots.txt', 'public/llms.txt', 'vercel.json']) if (existsSync(new URL(`../${f}`, import.meta.url))) assert.ok(!read(f).includes('giveaway-rules'), `${f}: no mention (robots.txt must not block it: noindex needs the page crawlable)`);
});
