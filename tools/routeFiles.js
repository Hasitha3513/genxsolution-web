import { origin, pages } from '../src/content/site.js'
export const files = {
  '/routes.json': JSON.stringify(
    {
      origin,
      pages: pages.map(({ path, label, service, project }) => ({
        path,
        label,
        kind: project ? 'WebPage' : service ? 'Service' : path === '/' ? 'WebSite' : 'CollectionPage',
      })),
    },
    null,
    2,
  ),
  '/sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => '  <url><loc>' + origin + p.path + '</loc></url>').join('\n')}
</urlset>`,
  '/robots.txt': 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml',
}
