import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { JSDOM } from 'jsdom'
import { inspectSite, labels } from '../src/audit/inspect.js'

test('SEO heatmap runs all 330 checks against the generated files', async (t) => {
  const { window } = new JSDOM('', { url: 'https://test.example/seo-heatmap/' })
  globalThis.DOMParser = window.DOMParser
  globalThis.location = window.location
  t.after(() => window.close())
  const formats = {
    mp4: 'video/mp4',
    webp: 'image/webp',
    svg: 'image/svg+xml',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
  }
  t.mock.method(globalThis, 'fetch', async (path, { method }) => {
    const url = new URL(path, location.origin)
    assert.equal(url.origin, location.origin)
    const file = 'dist' + url.pathname + (url.pathname.endsWith('/') ? 'index.html' : '')
    const ok = existsSync(file)
    return {
      url: url.href,
      status: ok ? 200 : 404,
      ok,
      headers: new Headers({ 'content-type': formats[file.split('.').pop()] || 'text/html' }),
      text: async () => (method === 'GET' && ok ? readFileSync(file, 'utf8') : ''),
    }
  })
  const { records, key } = await inspectSite()
  assert.equal(Object.keys(key).length, 330)
  const issues = records.flatMap((row) =>
    row.items.flatMap((item, i) =>
      item.state === 'pass' ? [] : [row.path + ' ' + labels[i] + ' ' + item.note],
    ),
  )
  assert.deepEqual(issues, [])
})
