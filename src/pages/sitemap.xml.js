// Builds /sitemap.xml, the list of pages that Google should index.
// The list comes from data/menu.json (menu + footer), so a new page only needs to be
// added there; `npm run check` fails if a built page is missing from the sitemap.
import { menu, footerOnly } from '../data/menu.json';

export function GET({ site }) {
  const urls = [...menu, ...footerOnly].map(item => `<url><loc>${new URL(item.href, site).href}</loc></url>`);
  const xml = '<?xml version="1.0" encoding="UTF-8"?>\n'
    + '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + urls.join('') + '</urlset>\n';
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
}
