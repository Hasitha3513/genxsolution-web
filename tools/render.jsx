import React from 'react'
import { renderToString } from 'react-dom/server'
import { metadata } from './seo.js'
import { pageKind } from '../src/content/site.js'
import catalog from '../src/content/catalog.js'
import Home from '../src/pages/Home.jsx'
import Services from '../src/pages/Services.jsx'
import Careers from '../src/pages/Careers.jsx'
import Technologies from '../src/pages/Technologies.jsx'
import Project from '../src/pages/Project.jsx'
import Audit from '../src/pages/Audit.jsx'

const components = {
  home: Home,
  services: Services,
  careers: Careers,
  technologies: Technologies,
  project: Project,
  audit: Audit,
}
const marketing = ['cinema', 'signal', 'technology', 'story', 'company']
const sheets = {
  home: ['motion', ...marketing, 'projects'],
  services: ['services', ...marketing.slice(0, -1)],
  careers: marketing,
  technologies: marketing,
  project: ['projects', 'work'],
  audit: ['audit'],
}
export function render(page, entry = '/src/client.jsx') {
  const kind = pageKind(page),
    Page = components[kind],
    ion = !['project', 'audit'].includes(kind)
  const color = page.service?.color || catalog[0].color
  const htmlAttr = ion ? 'data-mode="ion"' + (kind === 'services' ? ' style="--acc:' + color + '"' : '') : ''
  const bodyAttr =
    kind === 'home'
      ? 'class="front"'
      : page.company
        ? 'id="top" class="gx-company gx-' + page.company + '-page"'
        : page.project
          ? 'data-app="' + page.project[0] + '" style="--tone:' + page.project[6] + '"'
          : kind === 'services'
            ? 'id="top" class="' +
              (page.service ? 'detail' : 'directory') +
              '" data-service="' +
              (page.service?.id || 'all') +
              '"'
            : ''
  const html = renderToString(<Page page={page} />)
  const preloads = html.match(/^(?:<link [^>]*\/>)+/)?.[0] || ''
  const head =
    kind === 'audit'
      ? '<meta name="robots" content="noindex,nofollow,noarchive"><title>' + page.title + '</title>'
      : metadata(page)
  return `<!doctype html>
<html lang="en" ${htmlAttr}><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="${page.service?.color || (kind === 'home' ? '#f2f2ef' : '#0b0b0d')}">
${head}
<link rel="icon" type="image/svg+xml" href="/assets/icon.svg">
<link rel="preload" as="font" href="/assets/type/sans.woff" crossorigin>
${preloads}
${['main', ...sheets[kind]].map((s) => '<link rel="stylesheet" href="/styles/' + s + '.css">').join('\n')}
<script>if(matchMedia('(prefers-reduced-motion:reduce)').matches||navigator.connection?.saveData)document.documentElement.classList.add('still')</script>
</head><body ${bodyAttr}><div id="root" style="display:contents">${html.slice(preloads.length)}</div><script type="module" src="${entry}"></script></body></html>`
}
