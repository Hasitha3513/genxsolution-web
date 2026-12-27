import React from 'react'
export const fmt = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 2 }),
  rs = (n) => 'Rs. ' + fmt(n),
  sum = (arr) => arr.reduce((a, b) => a + b, 0),
  range = (n) => Array.from({ length: n }, (_, i) => i)
export const today = (offset = 0) => {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
export const date = (d) =>
  new Date(d + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
export function list(children) {
  const entries = children.filter(Boolean).map((child, i) => <React.Fragment key={i}>{child}</React.Fragment>)
  return entries.length ? entries : null
}
export const picture = (id, alt = '') => <img src={'/assets/projects/' + id + '.webp'} alt={alt} />
export const button = (text, action, id = '', cls = '', off = false, aria = '') => (
  <button
    className={'btnw ' + cls}
    type="button"
    data-do={action}
    data-id={id}
    disabled={!!off}
    aria-label={aria || undefined}
  >
    {text}
  </button>
)
export const mainBtn = (txt, act, id = '', off = false) => button(txt, act, id, 'prime', off)
export const badge = (title, kind = '') => <span className={'tag ' + kind}>{title}</span>
export const intro = (t) => <p className="muted">{t}</p>
export const line = (a, b, c = '') => (
  <div className={'entry ' + c}>
    <div>{a}</div>
    <div>{b}</div>
  </div>
)
export const field = (txt, name, value = '', type = 'text', attrs = {}) => (
  <label>
    {txt}
    <input
      name={name}
      type={type}
      defaultValue={value}
      required
      {...(type === 'text' ? { maxLength: 42, pattern: '.*\\S.*' } : {})}
      {...attrs}
    />
  </label>
)
export const num = (txt, name, v, min = 1, max = 10000, step = 1) =>
  field(txt, name, v, 'number', { min, max, step })
export const select = (txt, name, opts, i = 0) => (
  <label>
    {txt}
    <select name={name} defaultValue={i}>
      {opts.map((o, n) => (
        <option key={n} value={n}>
          {o}
        </option>
      ))}
    </select>
  </label>
)
export const form = (act, inputs, submit, disabled = false) => (
  <form data-submit={act}>
    {inputs}
    <button className="btnw prime" disabled={disabled}>
      {submit}
    </button>
  </form>
)
export const flex = (...arr) => <div className="inline">{list(arr)}</div>
export const btns = (labels, current, act = 'pick') => (
  <div className="options">
    {list(labels.map((l, i) => button(l, act, i, i === current ? 'picked' : '')))}
  </div>
)
export const card = (title, body, extra = '') => (
  <section className="block">
    <div className="b-head">
      <h2>{title}</h2>
      {extra}
    </div>
    {body}
  </section>
)
export const split = (a, b) => (
  <div className="panes">
    <div>{a}</div>
    <div>{b}</div>
  </div>
)
export const empty = (txt) => <div className="empty">{txt}</div>
export const stats = (...pairs) => (
  <div className="metrics">
    {pairs.map(([key, val]) => (
      <div key={key}>
        <span>{key}</span>
        <b>{val}</b>
      </div>
    ))}
  </div>
)
export const meter = (part, total) => (
  <div className="meter">
    <span style={{ width: Math.min(100, (100 * part) / (total || 1)) + '%' }} />
  </div>
)
export const steps = (labels, index) => (
  <div className="steps">
    {labels.map((label, i) => (
      <span key={label} className={i <= index ? 'done' : ''}>
        {label}
      </span>
    ))}
  </div>
)
export const row = (i, title, note, end, active, icon = '', act = 'pick') => (
  <button data-do={act} data-id={i} aria-pressed={!!active} className="selectrow">
    {icon}
    <span>
      <b>{title}</b>
      <small>{note}</small>
    </span>
    {end}
  </button>
)
export const initials = (name) => (
  <i className="face">
    {name
      .split(/\s+/)
      .map((o) => o[0])
      .slice(0, 2)
      .join('')
      .toUpperCase()}
  </i>
)
