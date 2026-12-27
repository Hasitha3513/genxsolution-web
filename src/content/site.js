import catalog from './catalog.js'
import flows from './flows.js'
import { concepts } from './projects.js'
export const origin = 'https://genx-solutions-motion-lab.black-grass-2345.chatgpt.site'
export const route = (d) => '/services/' + d.id + '/'
export const media = (d) => '/media/' + d.id
export const featured = [9, 3, 6, 1, 7, 8, 0, 2, 4, 5].map((i) => catalog[i])
export const companyPages = [
  {
    company: 'careers',
    path: '/careers/',
    label: 'Careers',
    title: 'Careers & Job Openings | GenX Solutions',
    cover: '/assets/projects/hr.webp',
    desc: 'Explore careers at GenX Solutions, check open positions and send your CV for a specific vacancy or a general application.',
  },
  {
    company: 'technologies',
    path: '/technologies/',
    label: 'Technologies',
    title: 'Technologies, AI Tools & Cybersecurity | GenX Solutions',
    cover: '/assets/projects/circuits.webp',
    desc: 'Explore programming languages, AI tools, cybersecurity, cloud platforms and connected devices, with examples of how each fits into a GenX project.',
  },
]
export const pages = [
  {
    path: '/',
    label: 'Home',
    title: 'GenX Solutions | Software, AI, IoT, Games & Marketing',
    desc: 'GenX Solutions builds custom software, mobile apps, AI systems, connected devices and games. Explore our technology and digital marketing services.',
  },
  {
    path: '/services/',
    label: 'Services',
    title: 'Technology & Digital Marketing Services | GenX Solutions',
    desc: 'Explore ten GenX services, including custom software, AI, IoT, mobile apps, games, digital marketing, web, cloud, business systems and UX design.',
  },
  ...catalog.map((d) => ({
    path: route(d),
    label: d.name,
    title: d.title + ' | GenX Solutions',
    desc: d.lead,
    service: d,
  })),
]

for (const project of concepts) {
  const key = project[0],
    [label, , , , hint] = flows[key]
  pages.push({
    project,
    label,
    path: '/projects/' + key + '/',
    title: label + ' Demo | GenX Solutions',
    desc: hint + ' Explore this interactive ' + project[5].toLowerCase() + ' demo by GenX Solutions.',
  })
}
pages.push(...companyPages)

export const audit = { path: '/seo-heatmap/', title: 'Technical SEO heatmap | GenX Solutions' }
export const routes = [...pages, audit]
export function pageKind(p) {
  return p === audit
    ? 'audit'
    : p.company || (p.project ? 'project' : p.service || p.path === '/services/' ? 'services' : 'home')
}
export const findPage = (path) => routes.find((p) => p.path === path.replace(/\/?$/, '/'))
