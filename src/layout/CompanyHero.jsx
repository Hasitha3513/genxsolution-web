import React from 'react'
import { Flag } from './Site.jsx'
export default function CompanyHero({ page, count, areaCount, children }) {
  const careers = page.company === 'careers'
  function shift(e) {
    if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const { style } = e.currentTarget
    style.setProperty('--shift-x', (e.clientX / innerWidth - 0.5) * -24 + 'px')
    style.setProperty('--shift-y', (e.clientY / innerHeight - 0.5) * -17 + 'px')
  }
  return (
    <section
      className="gx-hero"
      onPointerMove={shift}
      onPointerLeave={(e) => {
        e.currentTarget.style.removeProperty('--shift-x')
        e.currentTarget.style.removeProperty('--shift-y')
      }}
    >
      <img src={page.cover} fetchPriority="high" alt="" width="1672" height="941" />
      <div className="wrap">
        <Flag>{careers ? 'Join the team' : 'Technologies'}</Flag>
        <h1>{careers ? 'Careers at GenX.' : 'Our tech stack.'}</h1>
        <p>
          {careers
            ? 'Build software, train models or design a game’s first level. Explore where your skills could take you at GenX.'
            : 'Explore ' +
              count +
              ' languages, tools and platforms across ' +
              areaCount +
              ' areas, from game development to AI and cloud infrastructure.'}
        </p>
        <a className="gx-btn" href={careers ? '#openings' : '#catalogue'}>
          {careers ? 'View openings' : 'Browse technologies'}
        </a>
        {children}
      </div>
    </section>
  )
}
