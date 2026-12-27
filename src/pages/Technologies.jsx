import React, { useEffect, useState, useRef, useMemo } from 'react'
import {
  areas,
  marks,
  total,
  destination,
  groups,
  shortcuts,
  filterTools,
  aliasFor,
} from '../technologies/catalogue.js'
import { Logo } from '../technologies/Stack.jsx'
import { Icon } from '../layout/icons.jsx'
import Site from '../layout/Site.jsx'
import CompanyHero from '../layout/CompanyHero.jsx'
export default function Technologies({ page }) {
  const [term, setTerm] = useState(''),
    [group, setGroup] = useState('All'),
    [expanded, setExpanded] = useState({}),
    [limit, setLimit] = useState(9)
  const search = useRef(null)
  const visible = useMemo(() => filterTools(term, group), [term, group]),
    count = visible.reduce((n, t) => n + t.matches.length, 0)
  function change(text, category) {
    if (location.hash && location.hash !== '#catalogue') history.replaceState(null, '', '#catalogue')
    setTerm(text)
    setGroup(category)
    setExpanded({})
  }
  function reveal() {
    const id = location.hash.slice(1)
    const area = areas.find((a) => a.key === id || a.tools.some((tool) => marks[tool].id === id))
    if (!area) return
    setGroup('All')
    setTerm('')
    setExpanded({ [area.key]: area.key !== id || id === 'aws' })
    requestAnimationFrame(() => {
      const target = document.getElementById(id),
        section = document.getElementById(area.key)
      if (!target || !section) return
      if (target.getBoundingClientRect().top - section.getBoundingClientRect().top > innerHeight * 0.58)
        target.scrollIntoView({ block: 'center', behavior: 'instant' })
      else section.scrollIntoView({ block: 'start', behavior: 'instant' })
    })
  }
  useEffect(() => {
    const query = matchMedia('(max-width:700px)'),
      resize = () => setLimit(query.matches ? 6 : 9)
    resize()
    query.addEventListener('change', resize)
    window.addEventListener('hashchange', reveal)
    reveal()
    return () => {
      query.removeEventListener('change', resize)
      window.removeEventListener('hashchange', reveal)
    }
  }, [])
  return (
    <Site page={page}>
      <CompanyHero page={page} count={total} areaCount={areas.length}>
        <div className="gx-featured" aria-label="Featured technologies">
          {shortcuts.map((name) => (
            <a
              key={name}
              href={'#' + destination(name)}
              onClick={(e) => {
                if (location.hash === e.currentTarget.hash) reveal()
              }}
            >
              <Logo name={name} />
              {name}
            </a>
          ))}
        </div>
      </CompanyHero>
      <section id="catalogue" className="gx-light">
        <div className="wrap gx-section">
          <div className="gx-between">
            <h2>Technology areas</h2>
            <div className="gx-finder">
              <label className="gx-search">
                <Icon name="search" />
                <input
                  id="find-tool"
                  type="search"
                  placeholder="Search tools or languages"
                  aria-label="Search tools or languages"
                  spellCheck={false}
                  autoComplete="off"
                  maxLength={120}
                  ref={search}
                  value={term}
                  onChange={(e) => change(e.target.value, group)}
                />
              </label>
              <select
                id="gx-jump"
                aria-label="Jump to technology area"
                value=""
                onChange={(e) => {
                  const val = e.target.value
                  if (!val) return
                  if ('#' + val === location.hash) reveal()
                  else location.hash = val
                }}
              >
                <option value="">Jump to area</option>
                {areas.map((a) => (
                  <option key={a.key} value={a.key}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="gx-filters" role="group" aria-label="Filter technology areas">
            {groups.map((name) => (
              <button
                type="button"
                key={name}
                aria-pressed={name === group}
                onClick={() => change(term, name)}
              >
                {name}
              </button>
            ))}
            <span id="matches" role="status">
              {count} {count === 1 ? 'technology' : 'technologies'} · {visible.length}{' '}
              {visible.length === 1 ? 'area' : 'areas'}
            </span>
          </div>
          <div id="categories">
            {visible.map(({ key, label, group, icon, matches, related, example, service, photo }) => {
              const foldable = !term && matches.length > limit + 1,
                open = !!expanded[key],
                more = open ? 'Show fewer' : '+ ' + (matches.length - limit) + ' more'
              return (
                <article id={key} key={key} data-group={group}>
                  <div className="gx-category">
                    <Icon name={icon} />
                    <h3>{label}</h3>
                  </div>
                  <div className="gx-example">
                    <div className="gx-tags" id={'tools-' + key}>
                      {matches.map((name, i) => (
                        <span
                          className="gx-tool"
                          id={marks[name].id}
                          key={name}
                          hidden={foldable && !open && i >= limit}
                          data-alias={aliasFor(name, key) || undefined}
                        >
                          <Logo name={name} />
                          {name}
                        </span>
                      ))}
                    </div>
                    {foldable && (
                      <button
                        className="gx-more"
                        type="button"
                        aria-expanded={open}
                        aria-controls={'tools-' + key}
                        aria-label={more + ' in ' + label}
                        onClick={(e) => {
                          const b = e.currentTarget,
                            y = b.getBoundingClientRect().top
                          setExpanded({ ...expanded, [key]: !open })
                          if (open)
                            requestAnimationFrame(() => {
                              const top = b.getBoundingClientRect().top
                              if (top < 90) window.scrollBy({ top: top - y, behavior: 'instant' })
                            })
                        }}
                      >
                        {more}
                      </button>
                    )}
                    {related && <p className="gx-related">{related}</p>}
                    <p>{example}</p>
                    <a href={'/services/' + service + '/'}>Explore service</a>
                  </div>
                  <img loading="lazy" alt="" width="320" height="220" src={'/assets/' + photo + '.webp'} />
                </article>
              )
            })}
          </div>
          {!visible.length && (
            <div id="no-tools">
              <p>No matches in this category. Try another term or clear the filters.</p>
              <button
                className="gx-btn"
                id="reset-tools"
                onClick={() => {
                  change('', 'All')
                  search.current.focus()
                }}
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </section>
    </Site>
  )
}
