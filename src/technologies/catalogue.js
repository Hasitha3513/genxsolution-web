import areas from '../content/technologies.js'
import marks from '../content/technology-marks.json'
export { areas, marks }
export const total = areas.reduce((count, area) => count + area.tools.length, 0)
const byKey = (key) => areas.find((a) => a.key === key)
export const groups = [
  'All',
  'Development',
  'AI & data',
  'Cloud & security',
  'Engineering',
  'Products & media',
]
export const intro = ['languages', 'tools', 'ai', 'security', 'cloud', 'devices'].map(byKey)
export const shortcuts = [
  'AWS',
  'ChatGPT',
  'Claude',
  'Gemini',
  'DeepSeek',
  'Microsoft Copilot',
  'GitHub Copilot',
]
const names = {
  AWS: 'Amazon Web Services',
  ChatGPT: 'OpenAI Chat GPT',
  'OpenAI API': 'Open AI',
  Claude: 'Anthropic Claude',
  Gemini: 'Google Gemini',
  'GitHub Copilot': 'Github Copilot',
  'Microsoft Copilot': 'MS Copilot',
  'VS Code': 'Visual Studio Code',
  Grok: 'xAI',
  'Microsoft Azure': 'Azure cloud',
  'Google Cloud': 'GCP Google Cloud Platform',
  'Power BI': 'Microsoft Power BI',
  'C++': 'cpp cplusplus',
  'C#': 'csharp c sharp',
  'F#': 'fsharp f sharp',
  'Google Analytics 4': 'GA4',
  'Google Tag Manager': 'GTM',
  'Google Search Console': 'GSC',
  'Node.js': 'nodejs',
  JavaScript: 'JS',
  TypeScript: 'TS',
  PostgreSQL: 'postgres',
  ESP32: 'Espressif',
  'Microsoft SQL Server': 'MSSQL',
  Go: 'Golang',
  'AWS IAM': 'identity and access management',
  'Cloud Run': 'GCP Google Cloud Run',
  Codex: 'OpenAI Codex',
  'Claude Code': 'Anthropic Claude Code',
  'GitHub Actions': 'CI CD',
  'OWASP ZAP': 'Zed Attack Proxy',
}
export const destination = (name) => (name === 'AWS' ? 'aws' : marks[name].id)
export function aliasFor(name, key) {
  const alias = [
    names[name],
    ['ai', 'assistants', 'creative-ai', 'ml'].includes(key) ? 'AI' : '',
    key === 'aws' ? `AWS ${name.replace(/^(Amazon|AWS) /, '')} Amazon Web Services` : '',
    key === 'cloud-services' && !name.startsWith('Azure') ? 'Google Cloud GCP' : '',
  ]
    .filter(Boolean)
    .join(' ')
  return alias
}
const normalize = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[\s._-]+/g, ' ')
const compact = (text) => text.replace(/[\s._-]+/g, '')
const exactNames = new Set(areas.flatMap((a) => a.tools.map(normalize)))
function test(str, q) {
  const text = normalize(str)
  return q.length <= 2
    ? text.split(/[, /]+/).includes(q)
    : text.includes(q) || compact(text).includes(compact(q))
}
export function filterTools(term, group) {
  const q = normalize(term)
  return areas
    .filter((area) => group === 'All' || group === area.group)
    .map((area) => {
      const related = !q || (q.length > 1 && !exactNames.has(q) && test(area.related, q))
      const matches = q
        ? area.tools.filter((name) => test(name + ' ' + aliasFor(name, area.key), q))
        : area.tools
      const showAll = !matches.length && q.length > 1 && (test(area.label, q) || related)
      return { ...area, related: related ? area.related : '', matches: showAll ? area.tools : matches }
    })
    .filter((a) => a.matches.length)
}
