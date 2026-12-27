import React, { useState } from 'react'
import { intro, marks, destination } from './catalogue.js'
import { Icon } from '../layout/icons.jsx'
import { Flag } from '../layout/Site.jsx'
export function Logo({ name, preview = false }) {
  const mark = marks[name]
  return (
    <svg className="gx-brand" width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <use
        width="24"
        height="24"
        href={'/assets/marks/' + (preview ? 'featured' : mark.group) + '.svg#' + mark.id}
      />
    </svg>
  )
}
export default function Stack() {
  const [selected, set] = useState(0)
  function move(e, i) {
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return
    e.preventDefault()
    e.currentTarget.parentElement.children[
      (i + (e.key === 'ArrowDown' ? 1 : -1) + intro.length) % intro.length
    ].focus()
  }
  return (
    <section id="technologies" className="gx-light">
      <div className="wrap gx-stack-layout">
        <div>
          <Flag>Technologies</Flag>
          <h2>Our tech stack.</h2>
          <div className="gx-switch" aria-label="Technology categories">
            {intro.map(({ key, label, icon, tools }, i) => (
              <button
                key={key}
                type="button"
                aria-controls={'panel-' + key}
                aria-pressed={selected === i}
                onClick={() => set(i)}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') set(i)
                }}
                onFocus={() => set(i)}
                onKeyDown={(e) => move(e, i)}
              >
                <Icon name={icon} />
                {label}
                <i className="gx-trio" aria-hidden="true">
                  {tools.slice(0, 3).map((name) => (
                    <Logo name={name} key={name} preview />
                  ))}
                </i>
                <span aria-hidden="true">
                  <Icon name="check" />
                </span>
              </button>
            ))}
          </div>
          <a className="gx-btn" href="/technologies/">
            Explore all technologies
          </a>
        </div>
        <div className="gx-exhibit">
          {intro.map(({ key, label, photo, tools }, i) => (
            <article className="gx-pane" key={key} id={'panel-' + key} hidden={i !== selected}>
              <img loading="lazy" alt="" src={'/assets/' + photo + '.webp'} />
              <div>
                <h3>{label}</h3>
                <div className="gx-panel-logos">
                  {tools.slice(0, 6).map((name) => (
                    <a key={name} className="gx-preview-logo" href={'/technologies/#' + destination(name)}>
                      <Logo name={name} preview />
                      {name}
                    </a>
                  ))}
                </div>
                <a className="gx-see" href={'/technologies/#' + key}>
                  See all {tools.length} in this area
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
