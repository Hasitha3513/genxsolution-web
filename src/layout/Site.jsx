import React, { useEffect, useRef, useState } from 'react'
import { Icon } from './icons.jsx'
import catalog from '../content/catalog.js'
import { route, featured } from '../content/site.js'
import Footer from '../story/Footer.jsx'
const links = [
  ['Services', '/services/'],
  ['Projects', '/#projects'],
  ['Process', '/#process'],
  ['Technologies', '/technologies/'],
  ['About', '/#about'],
  ['Careers', '/careers/'],
]
export function Brand({ home = false }) {
  return (
    <a href={home ? '#home' : '/'} className="brand">
      <img src="/assets/genx.png" width="1050" height="146" alt="GenX Solutions (Pvt) Ltd. home" />
    </a>
  )
}
export function Flag({ children }) {
  return (
    <div className="eyebrow">
      <span className="slashes" />
      {children}
    </div>
  )
}
function Header({ page }) {
  const dialog = useRef(null),
    [expanded, setExpanded] = useState(false),
    home = page.path === '/'
  const link = (title, path, drawer = false) => {
    const current = !drawer && (page.path === path || (page.service && path === '/services/'))
    return (
      <a
        key={path}
        href={home && path.startsWith('/#') ? path.slice(1) : path}
        className={current ? 'current' : undefined}
        aria-current={current ? (page.service ? 'true' : 'page') : undefined}
        data-section={title === 'Technologies' && !drawer ? '#technologies' : undefined}
      >
        {title}
      </a>
    )
  }
  useEffect(() => {
    if (!page.company) return
    const onScroll = () => document.querySelector('#header').classList.toggle('scrolled', scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [page])
  return (
    <>
      <a id="skip" className="skip" href="#main">
        Skip to content
      </a>
      <header className={'top' + (home ? ' lightbar' : '')} id="header">
        <div className="wrap bar">
          <Brand home={home} />
          <nav id="nav" aria-label="Main menu">
            {links.map(([title, path]) => link(title, path))}
          </nav>
          <div className="end">
            <button className="talk" data-brief="">
              Start a project <Icon name="plus" />
            </button>
            <button
              id="menu"
              className="circle"
              aria-expanded={expanded}
              aria-controls="sitemap"
              aria-haspopup="dialog"
              aria-label="Open menu"
              onClick={() => {
                setExpanded(true)
                dialog.current.showModal()
              }}
            >
              <Icon name="menu" />
            </button>
          </div>
        </div>
      </header>
      <dialog
        ref={dialog}
        id="sitemap"
        aria-label="Explore GenX"
        onClose={() => setExpanded(false)}
        onClick={(e) => {
          if (e.target.closest('a')) dialog.current.close()
        }}
      >
        <div className="dlg-content">
          <div className="dlg-bar">
            <Brand />
            <button className="circle" data-close="" aria-label="Close menu">
              <Icon name="x" />
            </button>
          </div>
          <div className="sitemap-grid">
            <div className="big-links">
              {link('Home', '/', true)}
              {links.map(([title, path]) => link(title, path, true))}
            </div>
            <div className="deep-links">
              {catalog.map((d, i) => (
                <a key={d.id} href={route(d)}>
                  <img
                    loading="lazy"
                    width="60"
                    height="60"
                    alt=""
                    src={'/assets/form-' + (i + 1) + '.webp'}
                  />
                  {d.name}
                </a>
              ))}
            </div>
          </div>
          <button className="btn solid" data-brief="">
            Start a project
            <Icon name="plus" />
          </button>
        </div>
      </dialog>
    </>
  )
}
function Brief({ service, modal }) {
  const form = useRef(null),
    [message, setMessage] = useState(''),
    [manual, setManual] = useState('')
  function clear() {
    setManual('')
    setMessage('')
    form.current.elements.goal.setCustomValidity('')
  }
  function getBrief() {
    const fields = new FormData(form.current),
      goal = fields.get('goal').trim()
    form.current.elements.goal.setCustomValidity(goal ? '' : 'Please describe the project goal.')
    if (!form.current.reportValidity()) return
    return [
      'GenX Solutions (Pvt) Ltd.',
      'Project brief',
      '',
      fields.get('type'),
      '',
      goal,
      '',
      'Ideal launch date — ' + (fields.get('when') || 'Flexible'),
    ].join('\n')
  }
  function save(e) {
    e.preventDefault()
    const text = getBrief()
    if (!text) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
    a.download = 'GenX-Project-Brief.txt'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 5000)
    setMessage('Your brief is ready. Check your downloads.')
  }
  async function copy() {
    const text = getBrief()
    if (!text) return
    try {
      await navigator.clipboard.writeText(text)
      setMessage('Brief copied to your clipboard.')
    } catch {
      setMessage('Select and copy your brief below.')
      setManual(text)
    }
  }
  return (
    <dialog ref={modal} id="brief" aria-labelledby="briefheading">
      <div className="dlg-content">
        <div className="dlg-bar">
          <div className="eyebrow">
            <span className="slashes"></span>Project brief
          </div>
          <button className="circle" data-close aria-label="Close">
            <Icon name="x" />
          </button>
        </div>
        <h2 id="briefheading">What do you need?</h2>
        <p className="note">
          Create a brief to share with the team. Save a copy on your device or copy the text. Nothing is sent
          automatically.
        </p>
        <form id="builder" ref={form} onSubmit={save} onInput={clear}>
          <label>
            Project type
            <select defaultValue={service?.type} name="type" required>
              {featured.map((d) => (
                <option key={d.id}>{d.type}</option>
              ))}
              <option>Multiple services</option>
              <option>Something else</option>
            </select>
          </label>
          <label>
            Project goal
            <textarea
              name="goal"
              placeholder="Who is it for, and what should it help them do?"
              required
              rows="4"
              maxLength="1500"
            ></textarea>
          </label>
          <label>
            Ideal launch date <small>(optional)</small>
            <input type="date" name="when" />
          </label>
          <div className="actions">
            <button className="btn solid" type="submit">
              <Icon name="file" />
              Save brief
            </button>
            <button className="btn hollow" type="button" id="copy" onClick={copy}>
              <Icon name="copy" />
              Copy brief
            </button>
          </div>
          <output id="message" aria-live="polite">
            {message}
          </output>
          {manual && (
            <textarea
              readOnly
              id="manual"
              aria-label="Your brief"
              value={manual}
              ref={(el) => {
                el?.select()
              }}
            />
          )}
        </form>
      </div>
    </dialog>
  )
}
export default function Site({ page, children }) {
  const modal = useRef(null)
  useEffect(() => {
    function click(e) {
      const close = e.target.closest('[data-close]')
      if (close) close.closest('dialog')?.close()
      else if (e.target.matches('dialog')) e.target.close()
      const trigger = e.target.closest('[data-brief]')
      if (!trigger) return
      document.querySelector('#sitemap')?.close()
      const form = modal.current.querySelector('form')
      if (trigger.dataset.projectType) form.elements.type.value = trigger.dataset.projectType
      form.dispatchEvent(new Event('input', { bubbles: true }))
      modal.current.showModal()
    }
    document.addEventListener('click', click)
    return () => document.removeEventListener('click', click)
  }, [])
  return (
    <>
      <Header page={page} />
      <main id="main">{children}</main>
      <Footer home={page.path === '/'} company={!!page.company} />
      <Brief service={page.service} modal={modal} />
    </>
  )
}
