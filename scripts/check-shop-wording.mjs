/*
 * Shop wording guard (Shop tab brief, OFFERS AND WORDING): the in-store offers Shopify checkout does not honour must
 * never appear on a Shop page: "free delivery over $999", 0%, 60 months, no credit check (both languages). It runs
 * inside `npm run build` before `next build` (so on every Vercel build too) over this site's shop routes, its shop
 * integration files and the installed @snooze-mattress-wellness/shop package, and fails the build naming the file.
 * The patterns are the package's own (its ./wording export), so the site and the package agree.
 *
 *   node scripts/check-shop-wording.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findBannedWording } from '@snooze-mattress-wellness/shop/wording';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** The files that render a Shop page: this site's shop routes and integration, and the package's built code. */
export function shopFiles(root = ROOT) {
  const out = [];
  const walk = (dir, test) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p, test);
      else if (test(e.name)) out.push(p);
    }
  };
  const src = (n) => /\.(tsx?|jsx?|mjs|css|json)$/.test(n) && !/\.map$/.test(n);
  walk(path.join(root, 'app', '(en)', 'shop'), src);
  walk(path.join(root, 'app', 'es', 'shop'), src);
  walk(path.join(root, 'app', 'api', 'shop'), src);
  walk(path.join(root, 'components', 'shop'), src);
  for (const f of ['lib/shop.ts', 'middleware.ts']) if (fs.existsSync(path.join(root, f))) out.push(path.join(root, f));
  walk(path.join(root, 'node_modules', '@snooze-mattress-wellness', 'shop', 'dist'), src);
  return out;
}

export function checkShopWording(root = ROOT) {
  const problems = [];
  const files = shopFiles(root);
  for (const f of files) {
    if (/[\\/]dist[\\/]wording\.js$/.test(f)) continue; // the patterns themselves
    const found = findBannedWording(fs.readFileSync(f, 'utf8'));
    if (found.length) problems.push(`${path.relative(root, f).split(path.sep).join('/')}: ${found.join(', ')}`);
  }
  return { files: files.length, problems };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { files, problems } = checkShopWording();
  if (!files) { console.error('check-shop-wording: no shop files found (is @snooze-mattress-wellness/shop installed?)'); process.exit(1); }
  if (problems.length) {
    console.error(`\ncheck-shop-wording: FAILED: banned in-store offer wording in ${problems.length} file(s)\n${problems.map((p) => `  - ${p}`).join('\n')}\n`);
    process.exit(1);
  }
  console.log(`check-shop-wording: OK: ${files} files, none carries free delivery over $999, 0%, 60 months or no credit check`);
}
