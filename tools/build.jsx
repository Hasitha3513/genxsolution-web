import { build } from 'vite'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { render } from './render.jsx'
import { routes, pages, origin } from '../src/content/site.js'
import { files } from './routeFiles.js'

const result = await build()
const entry = result.output.find((item) => item.type === 'chunk' && item.isEntry)
function write(name, body) {
  const file = join('dist', name)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, body + '\n')
}
for (const page of routes) write(page.path + 'index.html', render(page, '/' + entry.fileName))
for (const [name, body] of Object.entries(files)) write(name, body)
console.log('Prerendered', pages.length, 'public routes and the SEO heatmap for', origin)
