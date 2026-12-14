/*
 * Shop store-data check (Travis's rollout check, December 14, 2026): with SHOP_ENABLED, reads the Shopify master-list
 * record for SHOP_STORE_ID (metaobject snooze_store, the same query the package makes) and compares it with this
 * site's own store data (lib/location.ts: city, phone, name). A disagreement prints a loud banner in the build log
 * (and `npm run build` keeps going: the package tags carts with the master list's values, Shop pages show the site's
 * address, so the two must be reconciled by hand, not by failing a deploy). Runs inside `npm run build` before
 * `next build`, so it is in every Vercel build log; also `node scripts/check-shop-store.mjs` locally with the
 * Shopify variables in the environment (Sensitive values cannot be pulled, so locally it usually reports "skipped").
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** the site's values, read from lib/location.ts as text (the file is TypeScript) */
export function siteStore(root = ROOT) {
  const src = readFileSync(path.join(root, 'lib', 'location.ts'), 'utf8');
  const pick = (key) => (src.match(new RegExp(`^\\s*${key}:\\s*'([^']*)'`, 'm')) || [])[1] || '';
  return { name: pick('city'), phone: pick('phone'), city: pick('city'), street: pick('street') };
}

const digits = (s) => (s || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
const norm = (s) => (s || '').trim().toLowerCase().replace(/\s+/g, ' ');

/** the differences between the master-list fields and the site's values (the package's storeDifferences, restated) */
export function differences(fields, site) {
  const out = [];
  if (fields.store_name && norm(fields.store_name) !== norm(site.name)) out.push({ field: 'store_name', site: site.name, masterList: fields.store_name });
  if (fields.phone && digits(fields.phone) !== digits(site.phone)) out.push({ field: 'phone', site: site.phone, masterList: fields.phone });
  if (fields.address && site.city && !norm(fields.address).includes(norm(site.city))) out.push({ field: 'city', site: site.city, masterList: fields.address });
  return out;
}

export async function readMasterList(env = process.env) {
  const domain = (env.SHOPIFY_STORE_DOMAIN || '').replace(/^https?:\/\//, '').replace(/\/+$/, '');
  const token = env.SHOPIFY_STOREFRONT_PRIVATE_TOKEN || '';
  const version = env.SHOPIFY_API_VERSION || '';
  const id = (env.SHOP_STORE_ID || '').trim().toLowerCase();
  if (!/^(true|1|yes|on)$/i.test(env.SHOP_ENABLED || '')) return { skipped: 'SHOP_ENABLED is not true' };
  if (!domain || !token || !version || !id) return { skipped: 'Shopify variables or SHOP_STORE_ID not set in this environment' };
  const res = await fetch(`https://${domain}/api/${version}/graphql.json`, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'Shopify-Storefront-Private-Token': token }, body: JSON.stringify({ query: 'query StoreRecord($handle: String!) { metaobject(handle: { type: "snooze_store", handle: $handle }) { handle fields { key value } } }', variables: { handle: id } }) });
  const json = await res.json();
  if (!res.ok || json.errors || !json.data) return { error: `Storefront ${res.status}: ${JSON.stringify(json.errors || {}).slice(0, 200)}` };
  if (!json.data.metaobject) return { id, missing: true };
  return { id, fields: Object.fromEntries(json.data.metaobject.fields.map((f) => [f.key, f.value])) };
}

export function report(result, site) {
  if (result.skipped) return { level: 'info', lines: [`check-shop-store: skipped (${result.skipped})`] };
  if (result.error) return { level: 'warn', lines: [`check-shop-store: could not read the master list (${result.error})`] };
  if (result.missing) return { level: 'warn', lines: [`check-shop-store: !!!!!!!! the master list has NO record for SHOP_STORE_ID=${result.id} !!!!!!!!`, `check-shop-store:   the Shop will tag carts and show pages with the site's own data (${site.name}, ${site.phone}); add the store to the "Snooze Store" master list or fix SHOP_STORE_ID`] };
  const diffs = differences(result.fields, site);
  if (!diffs.length) return { level: 'ok', lines: [`check-shop-store: OK: the site's store data (${site.name}, ${site.phone}, ${site.street}) matches the master-list record ${result.id} (store_name "${result.fields.store_name}", phone "${result.fields.phone}")`] };
  return { level: 'warn', lines: [`check-shop-store: !!!!!!!! STORE DATA MISMATCH for SHOP_STORE_ID=${result.id} !!!!!!!!`, ...diffs.map((d) => `check-shop-store:   ${d.field}: the site says "${d.site}", the master list says "${d.masterList}"`), 'check-shop-store:   Shop pages show the site\'s address and phone; carts are tagged with the master list\'s store_name / store_phone. Reconcile the two.'] };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const site = siteStore();
  const result = await readMasterList().catch((err) => ({ error: err instanceof Error ? err.message : String(err) }));
  const r = report(result, site);
  for (const line of r.lines) (r.level === 'warn' ? console.error : console.log)(line);
}
