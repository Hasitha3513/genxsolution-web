import catalog from '../src/content/catalog.js'
import { origin, pages, media, route } from '../src/content/site.js'
function esc(s) {
  return s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
}
export function metadata(page) {
  const { path: url, title, desc, service: d } = page,
    canonical = origin + url,
    cover =
      origin +
      (page.cover
        ? page.cover
        : page.project
          ? '/assets/projects/' + page.project[0] + '.webp'
          : d
            ? media(d) + '.webp'
            : url === '/'
              ? '/assets/stories/technology.webp'
              : media(catalog[0]) + '.webp')
  const org = {
    '@type': 'Organization',
    '@id': origin + '/#company',
    name: 'GenX Solutions (Pvt) Ltd.',
    url: origin + '/',
    logo: origin + '/assets/genx.png',
    knowsAbout: catalog.map((d) => d.title),
  }
  const site = {
    '@type': 'WebSite',
    '@id': origin + '/#site',
    name: 'GenX Solutions',
    url: origin + '/',
    publisher: { '@id': org['@id'] },
  }
  const info = {
    '@type': page.company || page === pages[1] ? 'CollectionPage' : 'WebPage',
    '@id': canonical + '#page',
    name: title,
    url: canonical,
    description: desc,
    inLanguage: 'en',
    isPartOf: { '@id': site['@id'] },
  }
  const graph = [org, site, info]
  if (url !== '/') {
    const trail =
      page.company || page.project ? [pages[0], page] : d ? [pages[0], pages[1], page] : pages.slice(0, 2)
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': canonical + '#breadcrumb',
      itemListElement: trail.map((entry, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: entry.label,
        item: origin + entry.path,
      })),
    })
    info.breadcrumb = { '@id': canonical + '#breadcrumb' }
  }
  if (d) {
    info.mainEntity = { '@id': canonical + '#service' }
    graph.push(
      {
        '@type': 'Service',
        '@id': canonical + '#service',
        name: d.name,
        serviceType: d.title,
        description: desc,
        url: canonical,
        provider: { '@id': org['@id'] },
      },
      {
        '@type': 'VideoObject',
        '@id': canonical + '#demo',
        name: d.film,
        description: d.summary,
        thumbnailUrl: cover,
        uploadDate: '2026-12-27T09:15:00+05:30',
        duration: 'PT9S',
        contentUrl: origin + media(d) + '.mp4',
        about: info.mainEntity,
      },
    )
    info.video = { '@id': canonical + '#demo' }
  } else if (page.project) {
    info.video = { '@id': canonical + '#tour' }
    graph.push({
      '@type': 'VideoObject',
      '@id': canonical + '#tour',
      name: page.label + ' walkthrough',
      description: desc,
      thumbnailUrl: cover,
      uploadDate: '2026-12-27T14:30:00+05:30',
      duration: 'PT8S',
      contentUrl: origin + '/media/projects/' + page.project[0] + '.mp4',
      about: { '@id': info['@id'] },
    })
  } else if (url === '/services/') {
    info.mainEntity = {
      '@type': 'ItemList',
      itemListElement: catalog.map((o, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: o.name,
        url: origin + route(o),
      })),
    }
  }
  return `<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="website">
<meta property="og:site_name" content="GenX Solutions">
<meta property="og:url" content="${canonical}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${cover}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`
}
