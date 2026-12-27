import React, { useEffect, useRef, useState } from 'react'
import Site, { Flag } from '../layout/Site.jsx'
import CompanyHero from '../layout/CompanyHero.jsx'
import { Icon } from '../layout/icons.jsx'
import entries from '../../tools/vacancies.json'
import { recipient, general, checkedJobs, displayDate, today, validateCV } from '../careers/rules.js'
import { origin } from '../content/site.js'
const vacancies = checkedJobs(entries)
export default function Careers({ page }) {
  return (
    <Site page={page}>
      <CompanyHero page={page} />
      <Applications jobs={vacancies} />
    </Site>
  )
}
export function Applications({ jobs }) {
  const [returnOrigin, setOrigin] = useState(origin)
  const [date, setDate] = useState(''),
    [selection, select] = useState(''),
    [closed, setClosed] = useState(false)
  const [file, setFile] = useState(null),
    [error, setError] = useState(''),
    [checking, setChecking] = useState(false)
  const [busy, setBusy] = useState(false),
    [submitted, setSubmitted] = useState(false)
  const input = useRef(null),
    form = useRef(null),
    timer = useRef(null),
    seq = useRef(0)
  const roles = jobs.filter((j) => !j.deadline || date <= j.deadline)
  const role = roles.find((j) => j.id === selection)
  const position = (j) => (j ? j.title + ' [' + j.id + ']' : general)
  function choose(id) {
    const now = today(new Date())
    const exists = !id || jobs.some((j) => j.id === id && (!j.deadline || now <= j.deadline))
    select(exists ? id : '')
    setDate(now)
    setClosed(!exists)
    return exists
  }
  function remove() {
    seq.current++
    setError('')
    setChecking(false)
    setFile(null)
    input.current.value = ''
    input.current.setCustomValidity('')
  }
  async function validate() {
    const current = ++seq.current,
      item = input.current.files[0]
    if (!item) {
      remove()
      return
    }
    setChecking(true)
    setFile(item)
    setError('')
    const message = await validateCV(item)
    if (seq.current !== current) return
    input.current.setCustomValidity(message)
    setError(message)
    setChecking(false)
  }
  useEffect(() => {
    function navigate() {
      const hash = location.hash,
        success = hash === '#submitted'
      setDate(today(new Date()))
      setBusy(false)
      setSubmitted(success)
      let anchor = hash.slice(1)
      if (success) {
        form.current.reset()
        select('')
        remove()
        anchor = 'apply'
      }
      if (hash.startsWith('#job-')) {
        if (choose(hash.slice(5)))
          document.getElementById(anchor)?.querySelector('details')?.setAttribute('open', '')
        else anchor = 'openings'
      }
      if (anchor)
        requestAnimationFrame(() => document.getElementById(anchor)?.scrollIntoView({ block: 'start' }))
    }
    const resume = () => {
      setBusy(false)
      if (input.current.files.length) validate()
    }
    setOrigin(location.origin)
    navigate()
    window.addEventListener('hashchange', navigate)
    window.addEventListener('pageshow', resume)
    return () => {
      window.removeEventListener('hashchange', navigate)
      window.removeEventListener('pageshow', resume)
      clearTimeout(timer.current)
      seq.current++
    }
  }, [jobs])
  function submit(e) {
    if (!choose(selection) || busy || checking || error || form.current.elements._honey.value) {
      e.preventDefault()
      return
    }
    if (!file || file !== input.current.files[0]) {
      e.preventDefault()
      validate()
      return
    }
    setBusy(true)
    timer.current = setTimeout(() => setBusy(false), 10000)
  }
  const ready = file && !checking && !error
  const hint = checking
    ? 'Checking PDF…'
    : ready
      ? 'PDF · ' +
        (file.size < 1048576 ? Math.ceil(file.size / 1024) + ' KB' : (file.size / 1048576).toFixed(1) + ' MB')
      : 'Drop a PDF here or browse files · Up to 5 MB'
  return (
    <>
      <section id="openings" className="gx-light">
        <div className="wrap gx-section">
          <div className="gx-between">
            <h2>Open positions</h2>
            <a className="gx-cv-link" href="#apply" onClick={() => choose('')}>
              Send your CV
            </a>
          </div>
          <div id="vacancies">
            {roles.map((j) => (
              <article
                key={j.id}
                className="gx-job"
                id={'job-' + j.id}
                data-job={j.id}
                data-deadline={j.deadline}
              >
                <div className="gx-job-intro">
                  <span className="gx-caption">{j.department}</span>
                  <h3>{j.title}</h3>
                  <p>{[j.location, j.arrangement, j.contract, j.salary].filter(Boolean).join(' · ')}</p>
                  {j.deadline && (
                    <p>
                      Apply by <time dateTime={j.deadline}>{displayDate(j.deadline)}</time> · Sri Lanka time
                    </p>
                  )}
                </div>
                <a className="gx-btn" data-apply={j.id} href="#apply" onClick={() => choose(j.id)}>
                  Apply for this role
                </a>
                <details className="gx-role-details">
                  <summary>Role details</summary>
                  <h4>What you’ll do</h4>
                  <p>{j.description}</p>
                  <h4>What you’ll need</h4>
                  <p>{j.requirements}</p>
                </details>
              </article>
            ))}
          </div>
          {!roles.length && (
            <div className="gx-empty" id="no-roles">
              <Icon name="file" />
              <div>
                <h3>No current openings</h3>
                <p>Interested in joining GenX? Send your CV for consideration when a suitable role opens.</p>
              </div>
              <a className="gx-text" href="/#projects">
                Explore projects
              </a>
            </div>
          )}
          {closed && (
            <p id="expired-role" role="status">
              This position has closed. You can still send a general application.
            </p>
          )}
        </div>
      </section>
      <section id="apply" className="wrap gx-section gx-apply">
        <div className="gx-apply-copy">
          <Flag>Applications</Flag>
          <h2>Send your CV.</h2>
          <p>
            Choose an opening or send a general application. Tell us what you’d like to work on and share a
            project you’re proud of.
          </p>
          <a className="gx-text" href="/technologies/">
            Explore our technologies
          </a>
          <div className="gx-mailbox">
            <Icon name="message" />
            <span>Need help applying?</span>
            <a href={'mailto:' + recipient}>{recipient}</a>
          </div>
        </div>
        <div className="gx-cv">
          {submitted && (
            <div id="submission-result" role="status" tabIndex={-1}>
              <h3>Thank you for applying.</h3>
              <p>Our team can contact you at the email address you provided.</p>
              <a className="gx-text" href="#apply">
                Send another application
              </a>
            </div>
          )}
          <form
            ref={form}
            hidden={submitted}
            className="gx-form"
            id="cv-form"
            action={'https://formsubmit.co/' + recipient}
            method="post"
            encType="multipart/form-data"
            onSubmit={submit}
          >
            <input type="hidden" name="_subject" value={'GenX Careers | ' + position(role)} />
            <input type="hidden" name="_template" value="table" />
            <input type="hidden" name="_next" value={returnOrigin + '/careers/#submitted'} />
            <input type="text" name="_honey" tabIndex={-1} autoComplete="off" hidden />
            <label className="wide">
              Position
              <select
                name="Position"
                id="position"
                required
                value={position(role)}
                onChange={(e) => choose(e.target.selectedOptions[0].dataset.role)}
              >
                <option value={general} data-role="">
                  {general}
                </option>
                {roles.map((j) => (
                  <option key={j.id} data-role={j.id} value={position(j)}>
                    {j.title} · {j.location}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Full name
              <input name="name" autoComplete="name" required maxLength="100" pattern={String.raw`.*\S.*`} />
            </label>
            <label>
              Email address
              <input type="email" name="email" autoComplete="email" required maxLength="254" />
            </label>
            <label>
              Phone <span>(optional)</span>
              <input type="tel" name="Phone" autoComplete="tel" maxLength="32" />
            </label>
            <label>
              Portfolio <span>(optional)</span>
              <input
                type="url"
                name="Portfolio"
                autoComplete="url"
                maxLength="500"
                placeholder="https://"
                pattern="https://.+"
              />
            </label>
            <label className="wide">
              About your work <span>(optional)</span>
              <textarea
                name="Message"
                rows="4"
                maxLength="1800"
                placeholder="Tell us about your experience and interests."
              ></textarea>
            </label>

            <div className="wide">
              <label className={'gx-drop' + (ready ? ' ready' : '')} htmlFor="cv">
                <Icon name="file" />
                <span>
                  <strong id="cv-label">{file?.name || 'Choose your CV'}</strong>
                  <small id="cv-hint">{hint}</small>
                </span>
                <b id="cv-pick">{file ? 'Replace' : 'Browse'}</b>
                <input
                  ref={input}
                  type="file"
                  name="attachment"
                  id="cv"
                  accept=".pdf,application/pdf"
                  aria-label="Attach CV as a PDF"
                  aria-describedby="cv-hint cv-error"
                  required
                  onChange={validate}
                  onDrop={(e) => {
                    if (e.dataTransfer.files.length !== 1) {
                      e.preventDefault()
                      remove()
                      setError('Choose one PDF file at a time.')
                    }
                  }}
                />
              </label>
              {file && (
                <button
                  id="remove-cv"
                  type="button"
                  className="gx-text"
                  onClick={() => {
                    remove()
                    input.current.focus()
                  }}
                >
                  Remove file
                </button>
              )}
              <p id="cv-error" role="alert" className="gx-error">
                {error}
              </p>
            </div>
            <p className="gx-muted wide gx-disclosure">
              FormSubmit forwards your details and CV to GenX Solutions by email. It keeps the form text for
              30 days and excludes uploaded files from its archive. Please leave out sensitive information
              such as ID numbers.
            </p>
            <label className="wide gx-check">
              <input type="checkbox" name="Consent" value="Agreed" required />
              <span>
                I agree to send my details and CV through FormSubmit to GenX Solutions for recruitment.
              </span>
            </label>
            <div className="wide gx-form-end">
              <button disabled={busy || checking} type="submit" className="gx-btn">
                Submit application <Icon name="check" />
              </button>
              <p>Complete the verification on FormSubmit to finish.</p>
            </div>
          </form>
        </div>
      </section>
    </>
  )
}
