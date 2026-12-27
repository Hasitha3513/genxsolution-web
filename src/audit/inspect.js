export const labels = [
  'HTTP',
  'Title',
  'Summary',
  'Headings',
  'Canonical',
  'Robots',
  'Schema',
  'Media',
  'Links',
  'Sitemap',
  'Social',
]
export const symbols = { pass: '✓', warn: '!', fail: '×', skipcheck: '–' },
  words = { pass: 'Pass', warn: 'Review', fail: 'Fix', skipcheck: 'Unchecked' }
const result = (ok, good, bad, soft = false) => ({
  state: ok ? 'pass' : soft ? 'warn' : 'fail',
  note: ok ? good : bad,
})

const assets = new Map()
const fetchNow = (url, method = 'GET') =>
  fetch(url, { cache: 'no-store', method, signal: AbortSignal.timeout(15000), credentials: 'same-origin' })
async function resource(url) {
  try {
    const r = await fetchNow(url)
    if (r.ok) return await r.text()
  } catch {}
  return ''
}
async function inspect(page) {
  try {
    const response = await fetchNow(page.path),
      html = await response.text()
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const all = (selector) => Array.from(doc.querySelectorAll(selector))
    const links = all('a[href]')
      .map((a) => new URL(a.getAttribute('href'), location.origin + page.path))
      .filter((a) => a.origin === location.origin)
    const meta = (name) => doc.querySelector('meta[name="' + name + '"]')?.content?.trim() || ''
    const og = (name) => doc.querySelector('meta[property="og:' + name + '"]')?.content?.trim() || ''
    return {
      ...page,
      doc,
      all,
      meta,
      og,
      links,
      title: doc.title.trim(),
      desc: meta('description'),
      status: response.status,
      ok:
        response.status === 200 &&
        doc.querySelector('main') !== null &&
        new URL(response.url).pathname.replace(/\/$/, '') === page.path.replace(/\/$/, ''),
      robots: response.headers.get('x-robots-tag') || '',
      canonical: doc.querySelector('link[rel="canonical"]')?.getAttribute('href') || '',
    }
  } catch {
    return { ...page, ok: false }
  }
}
function exists(url, kind) {
  if (!url) return Promise.resolve(false)
  const key = kind + url
  if (!assets.has(key))
    assets.set(
      key,
      fetchNow(url, 'HEAD')
        .then((res) => res.ok && (res.headers.get('content-type') || '').startsWith(kind + '/'))
        .catch(() => false),
    )
  return assets.get(key)
}
async function check(page, pages, origin, map, robots) {
  const { path, kind, meta, og, all, canonical, desc, title } = page,
    target = origin + path
  const http = result(
    page.ok,
    'HTTP 200 with a main content area at ' + path,
    'Check the HTTP response and page route. ' +
      (page.status ? 'Received ' + page.status + ' for ' + path : 'The request failed or timed out.'),
  )
  if (!page.ok)
    return [
      http,
      ...labels
        .slice(1)
        .map(() => ({
          state: 'skipcheck',
          note: 'This page could not be checked. Resolve the HTTP failure and scan again.',
        })),
    ]
  const unique = (key) => pages.filter((p) => p[key]?.toLowerCase() === page[key].toLowerCase()).length === 1
  const h1 = all('h1'),
    sub = all('h2').length
  const types =
    kind === 'WebPage'
      ? ['WebPage', 'BreadcrumbList', 'VideoObject']
      : kind === 'WebSite'
        ? ['WebPage', 'WebSite', 'Organization']
        : kind === 'Service'
          ? ['WebPage', 'Service', 'BreadcrumbList', 'VideoObject']
          : ['CollectionPage', 'BreadcrumbList']
  let graph = []
  try {
    graph = all('script[type="application/ld+json"]').flatMap((script) => {
      const json = JSON.parse(script.textContent)
      return json['@graph'] || [json]
    })
  } catch {}
  const hasSchema = types.every((type) => graph.some((n) => n?.['@type'] === type))
  const images = all('img'),
    alt = images.every((img) => img.hasAttribute('alt'))
  const mediaChecks = images.map((img) =>
    exists(new URL(img.getAttribute('src'), location.origin + path).pathname, 'image'),
  )
  const sprites = new Set(
    all('svg.gx-brand use[href]').map(
      (use) => new URL(use.getAttribute('href'), location.origin + path).pathname,
    ),
  )
  for (const url of sprites) mediaChecks.push(exists(url, 'image'))
  let videoMatched = true
  const videos = all('video')
  for (const video of videos) {
    const src = video.getAttribute('src'),
      poster = video.getAttribute('poster')
    mediaChecks.push(exists(src, 'video'), exists(poster, 'image'))
    if (kind === 'Service' || kind === 'WebPage')
      videoMatched = graph.some(
        (n) =>
          n?.['@type'] === 'VideoObject' &&
          n.contentUrl === origin + src &&
          n.thumbnailUrl === origin + poster &&
          n.duration &&
          n.uploadDate,
      )
  }
  if (['Service', 'WebPage'].includes(kind) && !videos.length) videoMatched = false
  for (const chapter of all('.reel-chapters button[data-asset]')) {
    const src = chapter.dataset.asset
    mediaChecks.push(exists(src + '.mp4', 'video'), exists(src + '.webp', 'image'))
  }
  const mediaOk = (await Promise.all(mediaChecks)).every(Boolean)
  const incoming = pages.filter(
    (other) => other !== page && other.links?.some((url) => url.pathname === path),
  )
  const broken = page.links.filter((url) => {
    const other = pages.find((p) => p.path === url.pathname)
    return !other?.ok || (url.hash && !other.doc.getElementById(decodeURIComponent(url.hash.slice(1))))
  })
  const robotRules = [meta('robots'), meta('googlebot'), page.robots].join(' ')
  const blocked =
    /\b(noindex|none)\b/i.test(robotRules) ||
    robots.split(/\r?\n/).some((line) => {
      const prefix = line.match(/^\s*disallow:\s*(\/[^\s#]*)/i)?.[1]
      return prefix && path.startsWith(prefix)
    })
  const cover = og('image'),
    shareImage = cover.startsWith(origin + '/') && (await exists(cover.slice(origin.length), 'image'))
  return [
    http,
    result(
      title.length > 0 && unique('title') && all('title').length === 1,
      title + ' (' + title.length + ' characters).',
      'Use one descriptive title unique to this page.',
    ),
    result(
      desc.length > 0 && unique('desc') && all('meta[name="description"]').length === 1,
      desc + ' (' + desc.length + ' characters).',
      'Add a single meta description that differs from the other pages.',
    ),
    result(
      h1.length === 1 && !!h1[0].textContent.trim() && sub > 0,
      'One main heading and ' + sub + ' section headings.',
      'Use one non-empty H1 and descriptive H2 headings.',
    ),
    result(
      canonical === target && all('link[rel="canonical"]').length === 1,
      canonical,
      'Use a single canonical pointing to ' + target + '. Found ' + (canonical || 'none') + '.',
    ),
    result(
      !blocked && /user-agent:\s*\*/i.test(robots) && !!meta('robots'),
      'Page directives and basic robots.txt path rules allow crawling. Account access is separate.',
      blocked
        ? 'Inspect the noindex response or page directive and robots.txt path rules.'
        : 'Check the page robots tag and robots.txt file.',
      true,
    ),
    result(
      hasSchema && videoMatched,
      'JSON-LD includes ' + types.join(', ') + '. Rich result eligibility requires separate validation.',
      !videoMatched
        ? 'Match the video file and poster in the VideoObject and include duration and upload date.'
        : 'Check JSON-LD syntax and include ' + types.join(', ') + '.',
    ),
    result(
      mediaChecks.length > 0 && mediaOk && alt && videoMatched,
      'Image alt attributes present. Verified ' +
        mediaChecks.length +
        ' image, video and poster references by response type.',
      'Check image alt attributes, file URLs, MIME types and the service video poster.',
    ),
    result(
      !broken.length && incoming.length > 0,
      incoming.length +
        ' other pages link here. All ' +
        page.links.length +
        ' internal links and fragments resolve.',
      broken.length
        ? 'Check these link targets — ' + broken.map((u) => u.pathname + u.hash).join(', ')
        : 'Add a link from another site page.',
    ),
    result(
      map.includes(target) && robots.includes(origin + '/sitemap.xml'),
      'Canonical URL listed in sitemap.xml. The sitemap is referenced by robots.txt.',
      'Add the canonical URL to the XML sitemap and include the sitemap URL in robots.txt.',
    ),
    result(
      og('title') === title &&
        og('description') === desc &&
        og('url') === target &&
        shareImage &&
        !!meta('twitter:card'),
      'Open Graph text and URL match the page. The preview image responded.',
      'Check the social title, description, URL, card format and reachable preview image.',
      true,
    ),
  ]
}

export async function inspectSite() {
  assets.clear()
  const [manifest, xml, robots] = await Promise.all(
    ['/routes.json', '/sitemap.xml', '/robots.txt'].map(resource),
  )
  const { origin, pages } = JSON.parse(manifest)
  const sitemap = new DOMParser().parseFromString(xml, 'application/xml')
  const map = [...sitemap.getElementsByTagName('loc')].map((loc) => loc.textContent.trim())
  const live = await Promise.all(pages.map(inspect))
  const next = await Promise.all(
    live.map(async (p) => ({
      path: p.path,
      label: p.label,
      items: await check(p, live, origin, map, robots),
    })),
  )

  const key = {}
  for (const row of next) row.items.forEach((item, j) => (key[row.path + '|' + labels[j]] = item.state))
  const states = Object.values(key),
    count = (state) => states.filter((s) => s === state).length
  const totals =
    count('pass') +
    ' passed · ' +
    count('warn') +
    ' review · ' +
    count('fail') +
    ' to fix · ' +
    count('skipcheck') +
    ' unchecked'
  return { records: next, key, totals, stamp: new Date().toISOString() }
}
export function exportCsv({ records, stamp }) {
  const scanDate = new Date(stamp)
  const rows = [['Timestamp (UTC)', 'Path', 'Page', 'Check', 'Result', 'Evidence']]
  for (const row of records)
    row.items.forEach((item, j) =>
      rows.push([scanDate.toISOString(), row.path, row.label, labels[j], words[item.state], item.note]),
    )
  const quote = (value) => '"' + (/^\s*[=+\-@]/.test(value) ? "'" : '') + value.replaceAll('"', '""') + '"'
  const url = URL.createObjectURL(
    new Blob(['\uFEFF' + rows.map((row) => row.map(quote).join(',')).join('\r\n')], {
      type: 'text/csv;charset=utf-8',
    }),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = 'GenX-SEO-' + scanDate.toISOString().slice(0, 10) + '.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
