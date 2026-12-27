import React, { useEffect, useRef, useState } from 'react'
import { createStory } from './animation.js'
import { Brand } from '../layout/Site.jsx'
// One illustrative story shared by every page with the main GenX navigation.
const scenes = [
  [
    'Data gathering',
    'The morning rush.',
    'We count orders at a busy bakery and ask customers what slows them down. Everyone waits in the same queue.',
  ],
  [
    'Planning',
    'A quicker pickup.',
    'The baker helps us sketch a simpler way to order. Choose a pastry, pay online and pick a time.',
  ],
  [
    'Coding',
    'The last croissant.',
    'We connect the app to the till. When the last croissant sells in the shop, it disappears from the app.',
  ],
  [
    'Deployment',
    'Opening day.',
    'We launch online orders before breakfast. The first order lands on the baker’s screen.',
  ],
  [
    'Aftercare',
    'A missing alert.',
    'The baker calls about a silent order alert. We fix it and test the next notification together.',
  ],
  [
    'Customer benefits',
    'Skip the queue.',
    'A customer walks in, picks up a warm pastry and still has time to catch the train.',
  ],
  [
    'Marketing',
    'Word gets around.',
    'We share a breakfast offer with the neighbourhood and track how many visits turn into orders.',
  ],
]

export default function Footer({ home, company }) {
  const stage = useRef(null),
    player = useRef(null),
    [index, setIndex] = useState(0),
    [playing, setPlaying] = useState(false)
  useEffect(() => {
    const view = createStory(stage.current, scenes.length, setIndex, setPlaying)
    player.current = view
    return () => {
      view.destroy()
      player.current = null
    }
  }, [])
  const label = playing ? 'Pause story' : 'Play story'
  function navigate(e, i) {
    const count = scenes.length
    const next = { ArrowLeft: (i + count - 1) % count, ArrowRight: (i + 1) % count, Home: 0, End: count - 1 }[
      e.key
    ]
    if (next === undefined) return
    e.preventDefault()
    e.currentTarget.parentElement.children[next].focus()
    player.current.seek(next)
  }
  return (
    <footer className="gx-end">
      <section className="gx-story" id="story" aria-label="A bakery’s story with GenX">
        <div ref={stage} className="gx-illustration" aria-hidden="true" />
        <div className="wrap gx-script">
          <div className="gx-captions">
            {scenes.map(([phase, title, text], i) => (
              <div key={phase} className="gx-chapter" hidden={index !== i}>
                <div className="gx-phase">{phase}</div>
                <h2>{title}</h2>
                <p>{text}</p>
              </div>
            ))}
          </div>
          <div className="gx-playback">
            <button
              type="button"
              className="gx-toggle"
              aria-label={label}
              title={label}
              onClick={() => player.current.toggle()}
            >
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="currentColor">
                <path className="gx-pause" d="M6 5h4v14H6zM14 5h4v14h-4z" />
                <path className="gx-play" d="M7 4l13 8-13 8z" />
              </svg>
            </button>
            <div className="gx-tracks" role="group" aria-label="Choose a chapter">
              {scenes.map(([phase], i) => (
                <button
                  type="button"
                  aria-label={phase}
                  aria-current={index === i ? 'step' : undefined}
                  key={phase}
                  style={{ '--amount': index === i ? 'var(--elapsed,.08)' : i < index ? 1 : 0 }}
                  onClick={() => player.current.seek(i)}
                  onKeyDown={(e) => navigate(e, i)}
                >
                  <span aria-hidden="true">{phase}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
      <div className="wrap foot">
        <Brand home={home} />
        {!home && <a href="/services/">{company ? 'Services' : 'All services'}</a>}
        <a href={home ? '#home' : '#top'}>Back to top</a>
      </div>
    </footer>
  )
}
