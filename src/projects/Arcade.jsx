import React, { useRef, useState, useEffect } from 'react'
import { createArcade, games } from './arcade.js'
import { createScope } from '../graphics/useEngines.js'
import Race from './Race.jsx'
import { picture } from './ui.jsx'

export default function Arcade({ watch }) {
  const engine = useRef(null),
    [current, select] = useState(0),
    [scores, save] = useState({})
  const [art, name, kind, , tone, hint] = games[current]
  useEffect(() => {
    const scope = createScope()
    engine.current = createArcade(scope, (i, value) => save((prev) => ({ ...prev, [i]: value })))
    save(Object.fromEntries(games.map((g, i) => [i, engine.current.best(i)])))
    return () => {
      scope.destroy()
      engine.current = null
    }
  }, [])
  useEffect(() => {
    document.body.style.setProperty('--tone', tone)
  }, [tone])
  function choose(i) {
    select(i)
    if (!matchMedia('(prefers-reduced-motion:reduce)').matches)
      document.querySelector('#scene').animate(
        [
          { opacity: 0.35, scale: '1.04' },
          { opacity: 1, scale: 1 },
        ],
        { duration: 500 },
      )
    if (matchMedia('(max-width:760px)').matches)
      document.querySelector('.cover').scrollIntoView({ block: 'start' })
  }
  return (
    <>
      <section className="cover">
        <img id="scene" src={'/assets/projects/' + art + '.webp'} fetchPriority="high" alt="" />
        <div className="bound">
          <div className="kicker">
            <i />
            Game development <span>/</span> {kind}
          </div>
          <h1>
            <span className="sr">Game arcade · </span>
            {name}
          </h1>
          <p>{hint}</p>
          <div className="arc-tools">
            <button id="launch" className="play" onClick={() => engine.current.launch(current)}>
              ▶ Play {name}
            </button>
            {watch}
          </div>
        </div>
      </section>
      <div className="bound workspace">
        <div id="bench">
          <div id="shelfTitle">
            <h2>Choose a game</h2>
            <span id="personal">
              Best · {scores[current] || 0}
              {current === 4 ? ' goals' : ' pts'}
            </span>
          </div>
          <div className="game-grid">
            {games.map(([id, title, type, period], i) => (
              <button
                key={id}
                aria-label={'Choose ' + title}
                aria-pressed={i === current}
                onClick={() => choose(i)}
              >
                {picture(id)}
                <strong>{title}</strong>
                <small>
                  {type} · {period}
                </small>
              </button>
            ))}
          </div>
        </div>
        <div className="base">
          <span id="save-note">Personal bests are saved on this device.</span>
        </div>
      </div>
      <Race />
      <dialog id="console" aria-label="Arcade game">
        <div className="dlg-bar">
          <b id="gamename"></b>
          <span id="score"></span>
          <button id="pause" aria-label="Pause game">
            Ⅱ
          </button>
          <button data-close aria-label="Exit game">
            ×
          </button>
        </div>
        <div className="playfield">
          <canvas width="960" height="540" id="display" tabIndex="0"></canvas>
          <div id="end" hidden>
            <b></b>
            <span></span>
            <button className="play" id="again">
              Resume
            </button>
          </div>
        </div>
        <p id="how"></p>
      </dialog>
    </>
  )
}
