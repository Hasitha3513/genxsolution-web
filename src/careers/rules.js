const recipient = 'generationxsolutions3513@gmail.com'
const general = 'General application'
const fields = ['title', 'location', 'department', 'contract', 'arrangement', 'description', 'requirements']
function checkedJobs(entries) {
  const ids = new Set()
  return entries.map((job) => {
    if (!job || typeof job.id !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(job.id) || ids.has(job.id))
      throw Error('Expected a unique vacancy id such as software-engineer')
    ids.add(job.id)
    for (const field of fields) {
      if (typeof job[field] !== 'string' || !job[field].trim())
        throw Error('Missing ' + field + ' for ' + job.id)
    }
    const deadline = job.deadline ?? ''
    if (
      deadline &&
      (!/^\d{4}-\d\d-\d\d$/.test(deadline) ||
        !Number.isFinite(Date.parse(deadline)) ||
        new Date(deadline).toISOString().slice(0, 10) !== deadline)
    )
      throw Error('Invalid closing date for ' + job.id)
    if (job.salary != null && typeof job.salary !== 'string') throw Error('Salary should be text')
    return { ...job, deadline }
  })
}
const displayDate = (date) =>
  new Date(date + 'T00:00:00+05:30').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Colombo',
  })
const MAX_BYTES = 5 * 1024 * 1024
const today = (date) => new Date(date.getTime() + 19800000).toISOString().slice(0, 10)
async function validateCV(file) {
  if (!file) return 'Please choose a PDF of your CV.'
  if (!/\.pdf$/i.test(file.name) || (file.type && file.type !== 'application/pdf'))
    return 'Please use a PDF file.'
  if (!file.size) return 'The file is empty. Choose another PDF.'
  if (file.size > MAX_BYTES) return 'Your CV must be 5 MB or smaller.'
  try {
    if ((await file.slice(0, 5).text()) !== '%PDF-')
      return 'This file does not appear to be a PDF. Export your CV as a PDF and try again.'
  } catch {
    return 'Unable to read this file. Please choose it again.'
  }
  return ''
}

export { recipient, general, checkedJobs, displayDate, today, validateCV }
