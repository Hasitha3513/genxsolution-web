import React, { useState, useEffect, useRef } from 'react'
import { Brand } from '../layout/Site.jsx'
import { inspectSite, exportCsv, labels, words, symbols } from '../audit/inspect.js'
const historyKey = 'gx.technical.scans.1'
function prior() {
  try {
    const last = JSON.parse(localStorage.getItem(historyKey))
    return Array.isArray(last) ? last : []
  } catch {
    return []
  }
}
export default function Audit() {
  const [busy, setBusy] = useState(true),
    [data, setData] = useState(null),
    [past, save] = useState([]),
    [failure, fail] = useState(false)
  const [chosen, select] = useState(null),
    [temporary, local] = useState(false),
    generation = useRef(0),
    evidence = useRef()
  async function scan() {
    const id = ++generation.current
    setBusy(true)
    setData(null)
    fail(false)
    select(null)
    try {
      const report = await inspectSite()
      if (id !== generation.current) return
      const { key, totals, stamp, records } = report,
        last = prior()
      const changed = last.length ? Object.keys(key).filter((k) => key[k] !== last[0].key[k]) : []
      const history = [{ stamp, key, totals, changed }, ...last].slice(0, 12)
      save(history)
      setData(report)
      const i = records.findIndex((row) => row.items.some((item) => item.state !== 'pass'))
      if (i >= 0) select([i, records[i].items.findIndex((item) => item.state !== 'pass')])
      try {
        localStorage.setItem(historyKey, JSON.stringify(history))
      } catch {
        local(true)
      }
    } catch {
      if (id === generation.current) fail(true)
    } finally {
      if (id === generation.current) setBusy(false)
    }
  }
  useEffect(() => {
    const hide = () => generation.current++,
      show = (e) => {
        if (e.persisted) scan()
      }
    window.addEventListener('pagehide', hide)
    window.addEventListener('pageshow', show)
    scan()
    return () => {
      hide()
      window.removeEventListener('pagehide', hide)
      window.removeEventListener('pageshow', show)
    }
  }, [])
  const row = chosen && data?.records[chosen[0]],
    item = row?.items[chosen?.[1]]
  return (
    <>
      <header className="wrap">
        <Brand />
        <a href="/services/">Services</a>
      </header>
      <main className="wrap">
        <div className="masthead">
          <div>
            <div className="eyebrow">
              <span className="slashes" />
              Site maintenance
            </div>
            <h1>
              SEO <em>heatmap.</em>
            </h1>
          </div>
          <div className="actions">
            <button className="btn solid" id="again" disabled={busy} onClick={scan}>
              Scan again
            </button>
            <button className="btn hollow" id="csv" disabled={!data} onClick={() => exportCsv(data)}>
              Export CSV
            </button>
          </div>
        </div>
        <p className="notice">
          <strong>Technical scan.</strong> This report checks pages available to your browser. Rankings,
          clicks and visitor behaviour are outside this report.
        </p>
        <div className="summary">
          <p id="status" role="status">
            {busy
              ? 'Checking pages…'
              : failure
                ? 'Scan failed. Check the route list, connection and site access, then retry.'
                : data.records.length + ' pages · ' + data.totals}
          </p>
          <div className="key">
            {Object.keys(words).map((key) => (
              <span key={key} className={key}>
                {symbols[key]} {words[key]}
              </span>
            ))}
          </div>
        </div>
        <div id="matrix" tabIndex={0} role="region" aria-label="Technical checks by page" aria-busy={busy}>
          {data && (
            <table>
              <thead>
                <tr>
                  {['Page', ...labels].map((label) => (
                    <th key={label} scope="col">
                      {label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.records.map(({ path, label, items }, i) => (
                  <tr key={path}>
                    <th scope="row">
                      <a href={path}>{label}</a>
                    </th>
                    {items.map(({ state, note }, j) => (
                      <td key={labels[j]}>
                        <button
                          className={state}
                          title={note}
                          aria-label={[label, labels[j], words[state]].join(' · ')}
                          aria-pressed={chosen?.[0] === i && chosen?.[1] === j}
                          onClick={() => {
                            select([i, j])
                            requestAnimationFrame(() =>
                              evidence.current?.scrollIntoView({ block: 'nearest' }),
                            )
                          }}
                        >
                          {symbols[state]}
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <p className="help">Choose a cell to inspect its evidence. Page names open the site.</p>
        <section id="evidence" ref={evidence} aria-live="polite" hidden={!item} className={item?.state}>
          {item && (
            <>
              <h2>
                {row.label} · {labels[chosen[1]]} · {words[item.state]}
              </h2>
              <p>{item.note}</p>
            </>
          )}
        </section>
        <section>
          <h2>Scan history</h2>
          <p id="retention">
            {temporary
              ? 'Browser storage is unavailable. Export the CSV to keep a copy.'
              : 'This page checks the site on every visit. The last 12 scans stay in this browser.'}
          </p>
          <ol id="history">
            {past.map(({ stamp, totals, changed }) => (
              <li key={stamp}>
                <time dateTime={stamp}>{new Date(stamp).toLocaleString()}</time>
                <span>{totals}</span>
                {changed.length > 0 && (
                  <details>
                    <summary>{changed.length} changed</summary>
                    <p>{changed.join(', ').replaceAll('|', ' · ')}</p>
                  </details>
                )}
              </li>
            ))}
          </ol>
        </section>
      </main>
    </>
  )
}
