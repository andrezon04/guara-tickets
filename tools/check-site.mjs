// Checks the built site in dist/. Run it after `npm run build` with `npm run check`.
// It fails with a list of problems, so a broken page never reaches the live site.
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'node-html-parser';

const DIST = path.resolve('dist');
const SITE = 'https://guaratickets.com.br';
const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);

// Every dist/**/index.html is a page; its route is the folder, e.g. dist/taxas/index.html -> /taxas/.
const pageFiles = fs.readdirSync(DIST, { recursive: true }).filter(f => path.basename(f) === 'index.html');
const routes = pageFiles.map(f => '/' + path.dirname(f).split(path.sep).join('/').replace(/^\.$/, '') + (path.dirname(f) === '.' ? '' : '/'));
const docs = new Map(routes.map((route, i) => [route, parse(fs.readFileSync(path.join(DIST, pageFiles[i]), 'utf8'))]));

const fileFor = urlPath => path.join(DIST, decodeURIComponent(urlPath), urlPath.endsWith('/') ? 'index.html' : '');
const seen = { title: new Map(), description: new Map() };

for (const [route, doc] of docs) {
  const one = (selector, attr) => doc.querySelectorAll(selector).map(el => attr ? el.getAttribute(attr) : el.textContent);

  if (one('h1').length !== 1) fail(route, 'must have exactly one <h1>');
  for (const [kind, values] of [['title', one('title')], ['description', one('meta[name="description"]', 'content')]]) {
    if (values.length !== 1 || !values[0]) { fail(route, `missing ${kind}`); continue; }
    if (seen[kind].has(values[0])) fail(route, `same ${kind} as ${seen[kind].get(values[0])}`);
    seen[kind].set(values[0], route);
  }
  if (one('link[rel="canonical"]', 'href').join() !== SITE + route) fail(route, 'canonical must be ' + SITE + route);
  if (one('meta[name="robots"]', 'content').join().includes('noindex')) fail(route, 'is marked noindex');

  const ids = one('[id]', 'id');
  const repeated = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (repeated.length) fail(route, 'repeated ids: ' + [...new Set(repeated)].join(', '));

  const jsonLd = one('script[type="application/ld+json"]');
  try {
    const graph = jsonLd.flatMap(text => JSON.parse(text)['@graph']);
    if (!graph.some(item => item['@type'] === 'WebPage' && item.url === SITE + route)) fail(route, 'JSON-LD has no WebPage for this URL');
  } catch { fail(route, 'JSON-LD is not valid JSON'); }

  for (const img of doc.querySelectorAll('img')) {
    if (!img.hasAttribute('alt') || !img.getAttribute('width') || !img.getAttribute('height')) fail(route, `image ${img.getAttribute('src')} needs alt, width and height`);
  }

  // The CSP in public/_headers blocks inline code: every script and stylesheet must be a file.
  for (const s of doc.querySelectorAll('script')) {
    if (!s.getAttribute('src') && s.getAttribute('type') !== 'application/ld+json') fail(route, 'inline <script> would be blocked by the CSP');
  }
  if (doc.querySelectorAll('style, [style]').length) fail(route, 'inline styles would be blocked by the CSP');

  // Every local link and asset must exist, including the #anchor on the target page.
  for (const el of doc.querySelectorAll('[href], [src]')) {
    const ref = el.getAttribute('href') ?? el.getAttribute('src');
    const url = new URL(ref, SITE + route);
    if (url.origin !== SITE) continue;
    const file = fileFor(url.pathname);
    if (!fs.existsSync(file)) { fail(route, 'broken link ' + ref); continue; }
    const target = docs.get(url.pathname);
    if (url.hash && target && !target.querySelector(`[id="${decodeURIComponent(url.hash.slice(1))}"]`)) fail(route, 'missing anchor ' + ref);
  }
}

// The sitemap must list exactly the pages that were built.
const sitemap = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
const listed = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replace(SITE, '')).sort();
const built = [...docs.keys()].sort();
for (const r of built) if (!listed.includes(r)) fail('sitemap.xml', 'missing page ' + r + ' (add it to src/data/menu.json)');
for (const r of listed) if (!built.includes(r)) fail('sitemap.xml', 'lists a page that was not built: ' + r);

const robots = fs.readFileSync(path.join(DIST, 'robots.txt'), 'utf8');
if (/^Disallow: \/$/m.test(robots)) fail('robots.txt', 'blocks the whole site');
if (!robots.includes(SITE + '/sitemap.xml')) fail('robots.txt', 'must point to the sitemap');

const notFound = parse(fs.readFileSync(path.join(DIST, '404.html'), 'utf8'));
if (!notFound.querySelector('meta[name="robots"]')?.getAttribute('content').includes('noindex')) fail('404.html', 'must be noindex');

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`${docs.size} pages OK: titles, descriptions, h1, canonical, JSON-LD, images, CSP, links, sitemap, robots.txt and 404.`);
