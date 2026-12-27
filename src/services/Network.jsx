import React from 'react'
import { Icon } from '../layout/icons.jsx'
import { route } from '../content/site.js'
import catalog from '../content/catalog.js'
const locations = [
  [11, 51],
  [33, 15],
  [11, 85],
  [66, 15],
  [34, 85],
  [66, 85],
  [89, 15],
  [89, 51],
  [89, 85],
  [11, 15],
]
const traces = (mobile) =>
  catalog.map((d, i) => {
    const index = [9, 0, 1, 2, 5, 3, 6, 7, 8, 4].indexOf(i)
    const [x, y] = mobile ? [index < 5 ? 18 : 82, 10 + (index % 5) * 20] : locations[i]
    const mid = (50 + x) * 5,
      dy = (y - 50) * 6,
      s = Math.sign(dy),
      k = Math.sign(x - 50)
    const path =
      Math.abs(dy) < 12
        ? `M500 300L${x * 10} ${y * 6}`
        : `M500 300H${mid - 18 * k}Q${mid} 300 ${mid} ${300 + 18 * s}V${y * 6 - 18 * s}Q${mid} ${y * 6} ${mid + 18 * k} ${y * 6}H${x * 10}`

    return (
      <g className="rail" data-wire={i} key={d.id} style={{ '--lag': -i * 0.74 + 's' }}>
        <path d={path} vectorEffect="non-scaling-stroke" />
        <path className="spark" d={path} pathLength="1" vectorEffect="non-scaling-stroke" />
      </g>
    )
  })
export function Lines() {
  return (
    <svg className="railway" aria-hidden="true" viewBox="0 0 1000 600" preserveAspectRatio="none" fill="none">
      <g className="large-wires">{traces(false)}</g>
      <g className="small-wires">{traces(true)}</g>
    </svg>
  )
}
export function Network({ front = false }) {
  return (
    <div className={'network ' + (front ? 'main-net' : 'hub-net')} inert={front}>
      <div className="net-title">
        {front && (
          <h2 tabIndex={-1}>
            Our services<span>.</span>
          </h2>
        )}
      </div>
      <div className="net-board">
        <Lines />
        <div aria-hidden="true" className="core">
          {!front && <img src="/assets/form-0.webp" width="340" height="340" alt="" />}
        </div>
        {catalog.map((d, i) => (
          <a
            className="junction"
            key={d.id}
            data-port={i}
            href={route(d)}
            style={{
              '--x': locations[i][0] + '%',
              '--y': locations[i][1] + '%',
              '--row': 10 + ([9, 0, 1, 2, 5, 3, 6, 7, 8, 4].indexOf(i) % 5) * 20 + '%',
              '--col': ([9, 0, 1, 2, 5].includes(i) ? 18 : 82) + '%',
              '--lag': -i * 1.174 + 's',
              '--gem': d.color,
            }}
            data-caption={d.short}
          >
            <img src={'/assets/form-' + (i + 1) + '.webp'} alt="" width="154" height="154" loading="lazy" />
            <span>{d.name}</span>
          </a>
        ))}
        <div className="net-note" aria-hidden="true">
          Choose a service to explore
        </div>
      </div>
    </div>
  )
}
export function Related({ service }) {
  const indices = [...new Set([...service.related, 9, 6, 8, 7, 3, ...catalog.map((_, i) => i)])]
    .filter((i) => catalog[i] !== service)
    .slice(0, 5)
  return (
    <section className="rail-section">
      <div className="wrap block">
        <h2>
          Explore more services<span>.</span>
        </h2>
        <div className="reel-links">
          {indices.map((i, j) => {
            const item = catalog[i]
            return (
              <a
                key={item.id}
                className={'reel-link' + (j === 0 ? ' focus' : '')}
                href={route(item)}
                style={{ '--gem': item.color }}
              >
                <img
                  alt=""
                  src={'/assets/form-' + (i + 1) + '.webp'}
                  width="300"
                  height="300"
                  loading="lazy"
                />
                <span>{item.name}</span>
                <small>{item.short}</small>
              </a>
            )
          })}
        </div>
        <a className="all-related" href="/services/">
          View all services <Icon name="tiles" />
        </a>
      </div>
    </section>
  )
}
