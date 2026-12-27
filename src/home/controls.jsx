import React from 'react'
export const number = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 1 }),
  money = (n) => 'Rs. ' + number(n)
export const glyph = (d) => (
  <svg
    className="ic"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    fill="none"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
)
export const save = glyph('M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5')
const reset = glyph('M4 11a8 8 0 1 1 2 6M4 5v6h6')

export const header = (title, tag) => (
  <div className="px-row px-head">
    <strong>{title}</strong>
    <small>{tag}</small>
    <button className="px-icon" data-act="reset" aria-label="Reset this demo" title="Reset this demo">
      {reset}
    </button>
  </div>
)
export const saveBtn = (text, disabled = false) => (
  <button data-act="save" className="px-primary" disabled={disabled}>
    {save}
    {text}
  </button>
)
export const segment = (key, label, choices, index) => (
  <div className="px-segment" role="group" aria-label={label}>
    {choices.map((val, i) => (
      <button key={val} data-act={key} data-val={i} aria-pressed={i === index}>
        {val}
      </button>
    ))}
  </div>
)
export const counter = (key, name, value, min, max, unit = '', idx = 0) => (
  <div className="px-qty">
    <button
      data-act={key}
      data-val="-1"
      data-index={idx}
      aria-label={'Decrease ' + name}
      disabled={value === min}
    >
      −
    </button>
    <b>
      {value}
      {unit}
    </b>
    <button
      data-act={key}
      data-val="1"
      data-index={idx}
      aria-label={'Increase ' + name}
      disabled={value === max}
    >
      +
    </button>
  </div>
)
export const summary = (key, val) => (
  <div className="px-row px-total">
    <span>{key}</span>
    <strong>{val}</strong>
  </div>
)
