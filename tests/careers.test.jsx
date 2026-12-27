import React from 'react'
import test from 'node:test'
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { JSDOM } from 'jsdom'
import { Applications } from '../src/pages/Careers.jsx'
import { checkedJobs, recipient, validateCV, today } from '../src/careers/rules.js'

test('Public careers renders a multipart form without a login or applicant storage', () => {
  const content = fs.readFileSync('dist/careers/index.html', 'utf8')
  const form = JSDOM.fragment(content).querySelector('#cv-form')
  assert.equal(form.action, 'https://formsubmit.co/' + recipient)
  assert.equal(form.method, 'post')
  assert.equal(form.getAttribute('enctype'), 'multipart/form-data')
  const partial = form.outerHTML
  assert(partial.includes('name="attachment"') && partial.includes('type="file"'))
  assert(partial.includes('name="email"') && partial.includes('name="Consent"'))
  assert(!partial.includes('_captcha'))
  assert(!/\/api\/hiring|careers\/admin|Sign in with ChatGPT|Hiring login/i.test(content))
  assert(!fs.existsSync('dist/hiring.js'))
  assert(!fs.existsSync('dist/careers/admin'))
  assert(
    !/localStorage|indexedDB|sessionStorage|fetch\(/.test(fs.readFileSync('src/pages/Careers.jsx', 'utf8')),
  )
})
test('Vacancies escape text and enforce unique IDs and valid closing dates in Colombo', () => {
  const job = {
    id: 'engineer',
    title: 'QA & <engineering>',
    location: 'Colombo',
    department: 'Delivery',
    contract: 'Full-time',
    arrangement: 'Hybrid',
    description: 'Test a product.',
    requirements: 'Read requirements.',
    deadline: '2099-11-11',
  }
  const sample = renderToStaticMarkup(<Applications jobs={checkedJobs([job])} />)
  assert(sample.includes('data-role="engineer"') && sample.includes('data-apply="engineer"'))
  assert(sample.includes('QA &amp; &lt;engineering&gt;') && !sample.includes('<engineering>'))
  assert.throws(() => checkedJobs([job, job]))
  assert.throws(() => checkedJobs([{ ...job, id: 'bad id' }]))
  assert.throws(() => checkedJobs([{ ...job, deadline: '2026-02-30' }]))
  assert.equal(today(new Date('2026-12-27T18:29:59Z')), '2026-12-27')
  assert.equal(today(new Date('2026-12-27T18:30:00Z')), '2026-12-28')
})
test('CV validation checks extensions, file type, PDF signature and the 5 MB limit offline', async () => {
  const pdf = (str, name = 'test.pdf', type = 'application/pdf') => new File([str], name, { type })
  assert.equal(await validateCV(pdf('%PDF-1.7\n', 'document.PDF')), '')
  assert.equal(await validateCV(pdf('%PDF-1.4\n', 'cv.pdf', '')), '')
  assert(await validateCV(null))
  assert(await validateCV(pdf('')))
  assert(await validateCV(pdf('%PDF-1.4', 'bad.txt', 'text/plain')))
  assert(await validateCV(pdf('not a PDF')))
  assert(await validateCV(pdf('%PDF-' + 'a'.repeat(5242880))))
  assert.equal(await validateCV(pdf('%PDF-' + 'a'.repeat(5242880 - 5))), '')
})
