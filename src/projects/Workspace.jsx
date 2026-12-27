import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react'
import { createDemos } from './operations.jsx'
import { csv } from './export.js'
import { card, line, empty, button, list } from './ui.jsx'
function fresh(demo) {
  return { tab: 0, i: 0, log: [], ...demo.initial() }
}
function stored(key, demo) {
  try {
    const saved = JSON.parse(localStorage.getItem(key))
    if (
      !Array.isArray(saved?.log) ||
      !Number.isInteger(saved.tab) ||
      saved.tab < 0 ||
      saved.tab > demo.tabs.length
    )
      return fresh(demo)
    if (saved.tab !== demo.tabs.length) demo.draw(saved, saved.tab, saved.i)
    return saved
  } catch {
    return fresh(demo)
  }
}
export default function Workspace({ app, steps }) {
  const key = 'gx-demo-2-' + app
  const [state, update] = useState(null),
    [message, say] = useState(''),
    [temporary, local] = useState(false),
    [version, bump] = useState(0)
  const timer = useRef(),
    dialog = useRef(),
    bench = useRef(),
    tabList = useRef()
  const toast = useCallback((text) => {
    say(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => say(''), 3000)
  }, [])
  const demo = useMemo(() => createDemos(app, toast)[app], [app, toast])
  useEffect(() => {
    const read = () => update(stored(key, demo)),
      receive = (e) => {
        if (e.key === key) read()
      }
    read()
    window.addEventListener('storage', receive)
    return () => {
      clearTimeout(timer.current)
      window.removeEventListener('storage', receive)
    }
  }, [key, demo])
  useEffect(() => {
    if (!state) return
    const tabs = tabList.current,
      selected = tabs.children[state.tab]
    if (
      selected.offsetLeft < tabs.scrollLeft ||
      selected.offsetLeft + selected.offsetWidth > tabs.scrollLeft + tabs.clientWidth
    )
      tabs.scrollLeft = selected.offsetLeft - 16
  }, [state])
  function persist(next) {
    update(next)
    bump((v) => v + 1)
    try {
      localStorage.setItem(key, JSON.stringify(next))
      local(false)
    } catch {
      local(true)
    }
  }
  function act(action, id = '', values = {}, trigger) {
    if (action === 'export-log') return csv(app + '-activity', [['Local time', 'Action'], ...state.log])
    const next = structuredClone(state)
    function log(text) {
      next.log.unshift([new Date().toLocaleString('en-GB'), text])
      next.log.length = Math.min(200, next.log.length)
      toast(text)
    }
    if (action === 'tab') next.tab = Number(id)
    else if (action === 'pick') next.i = Number(id)
    else if (demo.act(next, action, Number(id), values, log) === false) return
    const keyboard = trigger?.matches(':focus-visible')
    persist(next)
    requestAnimationFrame(() => {
      if (!bench.current) return
      if (keyboard)
        Array.from(bench.current.querySelectorAll('button[data-do]'))
          .find((b) => b.dataset.do === action && b.dataset.id === id && !b.disabled)
          ?.focus({ preventScroll: true })
      if (action === 'tab' || (action === 'pick' && matchMedia('(max-width:760px)').matches)) {
        const panel =
          action === 'tab' ? tabList.current : bench.current.querySelector('.panes>div:last-child')
        const y = panel?.getBoundingClientRect().top
        if (y < 0 || y > innerHeight * 0.8) panel.scrollIntoView({ block: 'start' })
      }
    })
  }
  function click(e) {
    const b = e.target.closest('button[data-do]')
    if (b && !b.disabled) act(b.dataset.do, b.dataset.id, {}, b)
  }
  function submit(e) {
    e.preventDefault()
    const fields = Object.fromEntries([...new FormData(e.target)].map(([k, v]) => [k, String(v).trim()]))
    act(e.target.dataset.submit, '', fields)
  }
  function filter(e) {
    if (e.target.type === 'search')
      for (const item of bench.current.querySelectorAll('.selectrow'))
        item.hidden = !item.textContent.toLowerCase().includes(e.target.value.trim().toLowerCase())
  }
  const views = [...demo.tabs, 'Activity']
  const activity = () =>
    card(
      'Activity log',
      list(state.log.map(([time, text]) => line(text, <small>{time}</small>))) ||
        empty('Actions in this demo will appear here.'),
      button('Export CSV ↓', 'export-log', '', '', !state.log.length),
    )
  return (
    <>
      <div className="bound workspace">
        <div id="bench" ref={bench} onClick={click} onSubmit={submit} onInput={filter}>
          {!state ? (
            <>
              <h2>{steps[0]}</h2>
              <p>
                {steps[1]}. {steps[2]}.
              </p>
              <noscript>Enable JavaScript to use this interactive demo.</noscript>
            </>
          ) : (
            <>
              <div className="tabsw" role="group" aria-label="Workspace views" ref={tabList}>
                {views.map((title, i) => (
                  <button key={title} data-do="tab" data-id={i} aria-pressed={i === state.tab}>
                    {title}
                    {i === demo.tabs.length && state.log.length > 0 && (
                      <>
                        {' '}
                        <sup>{state.log.length}</sup>
                      </>
                    )}
                  </button>
                ))}
              </div>
              <div id="panel" key={version}>
                {state.tab === demo.tabs.length ? activity() : demo.draw(state, state.tab, state.i)}
              </div>
            </>
          )}
        </div>
        <div className="base">
          <span id="save-note">
            {temporary
              ? 'Changes last for this page visit only.'
              : 'Sample data saved in this browser only. Please use fictional details.'}
          </span>
          <button id="clear" onClick={() => dialog.current.showModal()}>
            Reset demo
          </button>
        </div>
      </div>
      <dialog id="ask" ref={dialog} aria-label="Confirm reset">
        <h2>Reset this demo?</h2>
        <p>This clears the current project’s sample records on this device.</p>
        <div className="inline">
          <button className="btnw" data-close="">
            Cancel
          </button>
          <button
            className="btnw prime"
            id="confirm"
            onClick={() => {
              dialog.current.close()
              persist(fresh(demo))
              toast('Demo reset')
            }}
          >
            Reset demo
          </button>
        </div>
      </dialog>
      <div role="status" id="toast" className={message ? 'shown' : ''}>
        {message}
      </div>
    </>
  )
}
