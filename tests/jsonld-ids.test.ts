// JSON-LD @id guard for every page (Travis, December 18, 2026; scripts/check-jsonld-ids.mjs): a pointer — a bare
// {"@id"} or a stub with only @type/name — must be defined on the same page; the home pages define the Dream Mapping
// Service from the shared function. `npm test`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const guard = (await import('../scripts/check-jsonld-ids.mjs')) as {
  jsonLdIds: (docs: unknown[]) => { defined: Set<string>; pointers: Set<string>; missing: string[] };
  inspectPage: (html: string) => { blocks: number; pointers: number; problems: string[] };
};
const X = 'https://x';
const page = (doc: unknown) => `<script type="application/ld+json">${JSON.stringify(doc)}</script>`;

test('a pointer must be defined on the page', () => {
  assert.deepEqual(guard.jsonLdIds([{ '@graph': [{ '@type': 'WebPage', '@id': `${X}/#p`, about: { '@id': `${X}/#store` } }] }]).missing, [`${X}/#store`]);
  assert.deepEqual(guard.jsonLdIds([{ '@graph': [{ '@type': 'WebPage', '@id': `${X}/#p`, about: { '@id': `${X}/#store` } }, { '@type': 'Store', '@id': `${X}/#store`, name: 'S' }] }]).missing, [], 'a top-level node defines its @id');
});

test("a stub (@type, @id, name) is a pointer: the home page's old Dream Mapping offer would fail", () => {
  const store = { '@type': 'Store', '@id': `${X}/#store`, name: 'S', makesOffer: { '@type': 'Offer', price: '0', itemOffered: { '@type': 'Service', '@id': `${X}/dream-mapping#service`, name: 'Dream Mapping' } } };
  assert.deepEqual(guard.jsonLdIds([{ '@graph': [store] }]).missing, [`${X}/dream-mapping#service`]);
  assert.deepEqual(guard.jsonLdIds([{ '@graph': [store, { '@type': 'Service', '@id': `${X}/dream-mapping#service`, name: 'Dream Mapping', provider: { '@id': `${X}/#store` } }] }]).missing, []);
  assert.deepEqual(guard.jsonLdIds([{ '@type': 'BlogPosting', '@id': `${X}/b#post`, mainEntityOfPage: { '@type': 'WebPage', '@id': `${X}/b` } }]).missing, [`${X}/b`], 'the blog posts\' old mainEntityOfPage');
  assert.deepEqual(guard.jsonLdIds([{ '@type': 'BlogPosting', '@id': `${X}/b#post`, mainEntityOfPage: `${X}/b` }]).missing, [], 'a plain URL points at nothing');
});

test('a nested node that describes itself defines its @id (the logo inside #organization)', () => {
  const org = { '@type': 'Organization', '@id': `${X}/#organization`, logo: { '@type': 'ImageObject', '@id': `${X}/#logo`, url: `${X}/l.png` } };
  assert.deepEqual(guard.jsonLdIds([{ '@graph': [org, { '@type': 'WebSite', '@id': `${X}/#website`, image: { '@id': `${X}/#logo` } }] }]).missing, []);
});

test('a built page: parse problems and undefined pointers are reported, every block counts', () => {
  assert.deepEqual(guard.inspectPage('<p>no JSON-LD</p>'), { blocks: 0, pointers: 0, problems: [] });
  assert.match(guard.inspectPage('<script type="application/ld+json">{oops</script>').problems.join(), /does not parse/);
  const a = page({ '@type': 'WebPage', '@id': `${X}/#p`, about: { '@id': `${X}/#store` } });
  assert.match(guard.inspectPage(a).problems.join(), /referenced but not defined on the page: https:\/\/x\/#store/);
  assert.deepEqual(guard.inspectPage(a + page({ '@type': 'Store', '@id': `${X}/#store`, address: 'A' })).problems, []);
});

test('the home pages (EN + ES) define the Dream Mapping Service with the shared function, like /dream-mapping and /booking', () => {
  for (const [f, l] of [['../app/(en)/schema.ts', 'en'], ['../app/es/schema.ts', 'es']]) {
    const src = readFileSync(new URL(f, import.meta.url), 'utf8');
    assert.ok(src.includes("import { dreamMappingService } from '@/lib/schema';"), f);
    assert.equal(src.split(`dreamMappingService('${l}')`).length, 2, `${f}: once, in its language`);
  }
  for (const f of ['../lib/pages/dream-mapping.ts', '../components/BookingPage.tsx']) assert.match(readFileSync(new URL(f, import.meta.url), 'utf8'), /dreamMappingService\(locale\)/, f);
  assert.equal(readFileSync(new URL('../lib/schema.ts', import.meta.url), 'utf8').split("'@type': 'Service'").length, 2, 'one Service definition in the shared code');
});

test('the build runs the guard, on Vercel too', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.match(pkg.scripts.build, /next build && .*node scripts\/check-jsonld-ids\.mjs/);
  assert.match(readFileSync(new URL('../.vercelignore', import.meta.url), 'utf8'), /^!scripts\/check-jsonld-ids\.mjs$/m);
});
