/* The prerendered HTML of some pages of a finished `next build`, for the build guards (check-sales-schema.mjs,
   check-expired-promos.mjs). A page that redirects to another page of the same list is covered by that page. A page with
   neither HTML nor such a redirect is a problem: a guard must never pass because it saw nothing. */
import fs from 'node:fs';
import path from 'node:path';

export function builtPages(root, paths) {
  const problems = [];
  const notes = [];
  const pages = [];
  const manifest = path.join(root, '.next', 'routes-manifest.json');
  if (!fs.existsSync(manifest)) return { pages, problems: ['.next/routes-manifest.json not found: run after `next build`'], notes };
  const redirects = new Map(JSON.parse(fs.readFileSync(manifest, 'utf8')).redirects.filter((r) => !r.internal).map((r) => [r.source, r.destination]));
  for (const p of paths) {
    const to = redirects.get(p);
    if (to) {
      if (paths.includes(to) && to !== p && !redirects.has(to)) notes.push(`${p} redirects to ${to}`);
      else problems.push(`${p} redirects to ${to}, which this guard does not check`);
      continue;
    }
    const file = path.join(root, '.next', 'server', 'app', `${p === '/' ? 'index' : p.slice(1)}.html`);
    if (!fs.existsSync(file)) { problems.push(`${p} has no prerendered HTML and no redirect: it can't be checked`); continue; }
    pages.push({ path: p, html: fs.readFileSync(file, 'utf8'), builtAt: fs.statSync(file).mtime });
  }
  return { pages, problems, notes };
}
