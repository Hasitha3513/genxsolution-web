/* Run from the project root after editing the static site. Optional --media
   uses ffmpeg/ffprobe for stream duration, format and decoded-frame tests. */
const fs = require('node:fs'),
  assert = require('node:assert/strict'),
  { execFileSync } = require('node:child_process')
const { origin, pages } = JSON.parse(fs.readFileSync('dist/routes.json', 'utf8'))
const read = (p) => fs.readFileSync('dist' + p + (p.endsWith('/') ? 'index.html' : ''), 'utf8')
const map = read('/sitemap.xml'),
  sources = new Map(pages.map(({ path }) => [path, read(path)]))
assert(!fs.existsSync('dist/careers/admin') && !map.includes('/careers/admin/'))
assert(!read('/careers/').includes('Hiring login'))
const homeLink = (path) => sources.get('/').includes('href="' + path + '"')
const titles = new Set(),
  descriptions = new Set(),
  videos = new Set(),
  links = new Map()
assert.equal((map.match(/<loc>/g) || []).length, pages.length)
assert(!map.includes('/seo-heatmap/'))
assert(read('/seo-heatmap/').includes('noindex'))
assert(read('/robots.txt').includes(origin + '/sitemap.xml'))
assert.equal(pages.length, require('../src/content/catalog.js').default.length + 4 + 16)
for (const { path, kind } of pages) {
  const body = sources.get(path)
  assert.equal((body.match(/<h1\b/g) || []).length, 1, path)
  assert(!body.includes('<!-- metadata -->'))
  assert(body.includes('<link rel="canonical" href="' + origin + path + '">'), path)
  assert(map.includes('<loc>' + origin + path + '</loc>'))
  const title = body.match(/<title>([^<]+)<\/title>/)[1]
  const desc = body.match(/name="description" content="([^"]+)"/)[1]
  assert(!titles.has(title) && !descriptions.has(desc), 'Repeated metadata — ' + path)
  titles.add(title)
  descriptions.add(desc)
  const graph = JSON.parse(body.match(/<script type="application\/ld\+json">(.*?)<\/script>/)[1])['@graph']
  assert(
    graph.some((x) => x['@type'] === kind),
    path,
  )
  const ids = [...body.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])
  assert.equal(new Set(ids).size, ids.length, 'Repeated ID — ' + path)
  for (const m of body.matchAll(/(?:src|href|poster)="([^"]+)"/g)) {
    const url = new URL(m[1], origin + path)
    if (url.origin !== origin) continue
    if (sources.has(url.pathname)) {
      if (path !== url.pathname) links.set(url.pathname, true)
      if (url.hash)
        assert(
          sources.get(url.pathname).includes('id="' + url.hash.slice(1) + '"'),
          path + ' missing ' + url.hash,
        )
    } else assert(fs.statSync('dist' + url.pathname).isFile(), m[1])
  }
  if (kind === 'Service' || kind === 'WebPage') {
    const obj = graph.find((x) => x['@type'] === 'VideoObject')
    const src = new URL(obj.contentUrl).pathname
    assert(!videos.has(src))
    videos.add(src)
    assert(
      body.includes('src="' + src + '"') &&
        body.includes('poster="' + new URL(obj.thumbnailUrl).pathname + '"'),
    )
    if (kind === 'WebPage') assert(body.includes('id="bench"') && homeLink(path))
    else assert(body.includes('<option selected="">') && body.includes('id="workflow"'))
    if (process.argv.includes('--media')) {
      const file = 'dist' + src
      const { streams } = JSON.parse(
        execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', file]),
      )
      const { duration, codec_name, width, height, nb_frames } = streams[0]
      assert.equal(streams.length, 1)
      assert.equal(obj.duration, 'PT' + Number(duration) + 'S')
      assert.deepEqual(
        [codec_name, width, height, +nb_frames],
        kind === 'Service' ? ['h264', 1280, 960, 216] : ['h264', 1280, 720, 192],
      )
      const frames = execFileSync(
        'ffmpeg',
        ['-v', 'error', '-i', file, '-vf', 'fps=1,scale=128:-1', '-f', 'framemd5', '-'],
        { encoding: 'utf8' },
      )
        .split('\n')
        .filter((s) => s.startsWith('0,'))
        .map((line) => line.split(',').pop())
      assert.equal(new Set(frames).size, kind === 'Service' ? 9 : 8, 'Static frames in ' + file)
    }
  }
}
const home = sources.get('/')
assert(home.indexOf('id="process"') < home.indexOf('id="technologies"'))
assert(home.indexOf('id="technologies"') < home.indexOf('id="about"'))
for (const { path } of pages.filter((p) => !p.path.startsWith('/projects/'))) {
  const page = sources.get(path)
  const nav = page.match(/<nav id="nav"[^>]*>([\s\S]*?)<\/nav>/)[1]
  const menu = page.match(/<div class="big-links">([\s\S]*?)<\/div>/)[1]
  for (const links of [nav, menu]) {
    assert.match(links, /Process<\/a><a href="\/technologies\/"[^>]*>Technologies<\/a><a [^>]*>About<\/a>/)
    assert(links.includes('href="/careers/"'), path)
  }
  if (['/careers/', '/technologies/'].includes(path))
    assert(nav.includes('href="' + path + '" class="current" aria-current="page"'))
  const footer = page.match(/<footer[^>]*>([\s\S]*?)<\/footer>/)[1]
  assert(!/href="\/(careers|technologies)\//.test(footer), path)
  assert(
    footer.includes('id="story"') &&
      /<script type="module" src="\/bundles\/client-[^"]+\.js"/.test(page) &&
      page.includes('href="/styles/story.css"'),
    path,
  )
  assert.equal((footer.match(/class="gx-chapter"/g) || []).length, 7, path)
  assert.equal((footer.match(/<button type="button" aria-label=/g) || []).length, 7, path)
}
console.log('Main navigation, section order and all seven story chapters verified.')
const areas = require('../src/content/technologies.js').default,
  marks = require('../src/content/technology-marks.json')
const tech = sources.get('/technologies/'),
  tools = areas.flatMap((a) => a.tools),
  files = new Map()
assert.equal(new Set(tools).size, tools.length, 'Duplicate technology')
assert.equal(Object.keys(marks).length, tools.length, 'Missing or unused marks')
for (const name of tools) {
  const { group, id } = marks[name],
    file = '/assets/marks/' + group + '.svg'
  if (!files.has(file)) {
    const svg = read(file)
    assert(
      !/<script|<foreignObject|<image|<iframe|(?:xlink:)?href="[^#]|url\([^#]|javascript:/i.test(svg),
      file,
    )
    const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])
    const known = new Set(ids)
    assert.equal(ids.length, known.size, 'Duplicate fragment ' + file)
    for (const ref of svg.matchAll(/(?:href="#|url\(#)([^")]+)/g)) assert(known.has(ref[1]), ref[1])
    files.set(file, svg)
  }
  assert(files.get(file).includes('<symbol id="' + id + '"'), name)
  assert(tech.includes('id="' + id + '"') && tech.includes('href="' + file + '#' + id + '"'), name)
}
for (const name of ['AWS', 'Claude', 'Gemini', 'DeepSeek', 'GitHub Copilot', 'Microsoft Copilot']) {
  assert(home.includes('featured.svg#' + marks[name].id + '"'), name)
}
console.log(
  areas.length +
    ' technology areas, ' +
    tools.length +
    ' brand marks and ' +
    files.size +
    ' SVG files verified.',
)
const catalog = require('../src/content/catalog.js').default,
  alloy = require('../src/graphics/alloy.js').default
assert.equal(catalog.length + 1, alloy.views.length)
assert.equal((home.match(/data-shot="/g) || []).length, 10)
const { concepts } = require('../src/content/projects.js')
assert.equal((home.match(/data-concept="/g) || []).length, 16)
for (const [key] of concepts) {
  assert(home.includes('data-concept="' + key + '"') && home.includes('data-pick="' + key + '"'))
  assert(fs.statSync('dist/assets/projects/' + key + '.webp').size > 5000)
}
assert.equal(new Set(concepts.map((c) => c[0])).size, 16)
assert(!home.includes('data-concept="studio"') && !home.includes('data-shot="studio"'))
const { forecastSales } = require('../src/projects/forecast.js')
assert.equal(forecastSales([100, 120, 140, 160, 180, 200, 220, 240]).value, 260)
assert.equal(forecastSales([84, 46, 82, 45, 84, 46, 82, 45]).value, 84)
assert.equal(forecastSales(Array(52).fill(0)).value, 0)
for (let n = 6; n <= 52; n++) {
  const result = forecastSales(Array.from({ length: n }, (_, i) => (i * 5119) % 1237))
  assert(Number.isFinite(result.value) && result.value >= 0 && Number.isFinite(result.error))
}
const tide = require('../src/graphics/tide.js').default
assert.equal(tide.count, 20)
for (const fixed of [0, 0.3, 0.7, 1]) {
  const laps = tide.course(() => fixed)
  assert(laps.length === 20 && laps.every((v, i) => [-1, 0, 1].includes(v) && v !== laps[i - 1]))
}
console.log('16 demos, race courses and sales forecasts verified.')
if (process.argv.includes('--media')) {
  const movie = 'dist/media/project-reel.mp4'
  const { streams } = JSON.parse(
    execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-of', 'json', movie]),
  )
  const { width, height, codec_name, nb_frames, duration } = streams[0]
  assert.deepEqual(
    [streams.length, codec_name, width, height, +nb_frames, +duration],
    [1, 'h264', 1280, 720, concepts.length * 96, concepts.length * 4],
  )
  const frames = execFileSync(
    'ffmpeg',
    ['-v', 'error', '-i', movie, '-vf', 'fps=1,scale=128:-1', '-f', 'framemd5', '-'],
    { encoding: 'utf8' },
  )
    .split('\n')
    .filter((line) => line.startsWith('0,'))
    .map((line) => line.split(',').pop())
  assert.equal(new Set(frames).size, concepts.length * 4)
  console.log('16 concept chapters with 64s of decoded project film verified.')
}
assert.equal((home.match(/data-asset="\/media\//g) || []).length, catalog.length)
for (const [i, d] of catalog.entries()) {
  const page = sources.get('/services/' + d.id + '/')
  assert(page.includes('data-form="' + (i + 1) + '"'))
  assert(page.includes('data-lab="' + d.id + '"') && page.includes('id="run-lab"'))
  assert(page.includes('<option selected="">' + d.type.replace('&', '&amp;') + '</option>'), d.id)
  assert(home.includes('data-asset="/media/' + d.id + '"'))
  for (const body of [home, sources.get('/services/')])
    assert(body.includes('data-port="' + i + '" href="/services/' + d.id + '/"'), d.id)
}
if (process.argv.includes('--media')) {
  for (const [i] of alloy.views.entries()) {
    const mesh = alloy.mesh(i)
    assert(mesh.length && mesh.length % 24 === 0 && mesh.every(Number.isFinite), '3D mesh ' + i)
    for (let j = 0; j < 36; j++) {
      const filename = 'dist/assets/' + (j ? 'spin/' + i + '-' + j : 'form-' + i) + '.webp'
      const b = fs.readFileSync(filename)
      assert(b.toString('ascii', 8, 12) === 'WEBP' && b.readUInt32LE(4) + 8 === b.length, filename)
    }
  }
  console.log(alloy.views.length + ' models and ' + alloy.views.length * 36 + ' animation assets verified.')
}
assert.equal(links.size, pages.length, 'Orphan pages')
for (const js of fs.readdirSync('dist/bundles').filter((name) => name.endsWith('.js')))
  execFileSync(process.execPath, ['--check', 'dist/bundles/' + js])
console.log(
  pages.length +
    ' pages validated, ' +
    videos.size +
    ' distinct films' +
    (process.argv.includes('--media') ? ' decoded' : '') +
    '.',
)
