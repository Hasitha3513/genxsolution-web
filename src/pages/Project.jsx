import React, { useEffect, useRef } from 'react'
import { concepts } from '../content/projects.js'
import flows from '../content/flows.js'
import Workspace from '../projects/Workspace.jsx'
import Arcade from '../projects/Arcade.jsx'
import { Brand } from '../layout/Site.jsx'
const Grid = () => (
  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor">
    <path d="M1 1h5v5H1zM10 1h5v5h-5zM1 10h5v5H1zM10 10h5v5h-5z" />
  </svg>
)
const Play = () => (
  <svg aria-hidden="true" width="13" height="13" viewBox="0 0 16 16" fill="currentColor">
    <path d="M2.5 1v14L15 8z" />
  </svg>
)
export default function Project({ page }) {
  const { project, label } = page,
    [app, , , , , sector] = project,
    game = app === 'game'
  const [, a, b, c, hint] = flows[app],
    img = '/assets/projects/' + app + '.webp',
    back = '/?project=' + app + '#projects'
  const library = useRef(),
    film = useRef(),
    player = useRef()
  useEffect(() => {
    function close(e) {
      if (e.target.closest('[data-close]')) e.target.closest('dialog')?.close()
      if (e.target.matches('dialog')) {
        const rect = e.target.getBoundingClientRect()
        if (e.clientX < rect.left || e.clientX > rect.right) e.target.close()
      }
    }
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [])
  const watch = (
    <button
      id="watch"
      aria-haspopup="dialog"
      onClick={() => {
        film.current.showModal()
        player.current.currentTime = 0
        player.current.play().catch(() => {})
      }}
    >
      <Play />
      {game ? (
        'Arcade reel'
      ) : (
        <>
          Watch preview <span>0:08</span>
        </>
      )}
    </button>
  )
  return (
    <>
      <header className="mast">
        <div className="bound">
          <Brand />
          <a className="back" href={back}>
            ← <span>Gallery</span>
          </a>
          <button
            className="switcher"
            id="choose"
            aria-haspopup="dialog"
            onClick={() => library.current.showModal()}
          >
            <Grid /> All projects
          </button>
        </div>
      </header>
      <main>
        {game ? (
          <Arcade watch={watch} />
        ) : (
          <>
            <section
              className="cover"
              onPointerMove={(e) => {
                if (e.pointerType === 'mouse' && !matchMedia('(prefers-reduced-motion:reduce)').matches)
                  e.currentTarget.querySelector('img').style.translate =
                    12 * (e.clientX / innerWidth - 0.5) + 'px 0'
              }}
              onPointerLeave={(e) => (e.currentTarget.querySelector('img').style.translate = '0px 0')}
            >
              <img id="scene" src={img} fetchPriority="high" alt="" />
              <div className="bound">
                <div className="kicker">
                  <i />
                  {sector} <span>/</span> Interactive demo
                </div>
                <h1>{label}</h1>
                <p>{hint}</p>
                {watch}
              </div>
            </section>
            <Workspace app={app} steps={[a, b, c]} />
          </>
        )}
      </main>
      <footer className="bound">
        <a href={back}>← Back to gallery</a>
        <a href="/services/">Explore services ↗</a>
      </footer>
      <dialog ref={library} id="project-list" aria-label="Switch project">
        <div className="dlg-bar">
          <b>All projects</b>
          <button data-close="" aria-label="Close project list">
            ×
          </button>
        </div>
        <div className="switch-grid">
          {concepts.map(([id], i) => (
            <a key={id} href={'/projects/' + id + '/'} aria-current={app === id ? 'page' : undefined}>
              <img src={'/assets/projects/' + id + '.webp'} loading="lazy" alt="" />
              <span>{String(i + 1).padStart(2, '0')}</span>
              <b>{flows[id][0]}</b>
            </a>
          ))}
        </div>
      </dialog>
      <dialog ref={film} id="film" aria-label={label + ' preview'} onClose={() => player.current.pause()}>
        <div className="dlg-bar">
          <b>{label} preview</b>
          <button data-close="" aria-label="Close preview">
            ×
          </button>
        </div>
        <video
          ref={player}
          controls
          playsInline
          muted
          src={'/media/projects/' + app + '.mp4'}
          poster={img}
          preload="none"
          aria-label={a + '. ' + b + '. ' + c + '.'}
          width="1280"
          height="720"
        />
        <p>
          {a} → {b} → {c}
        </p>
      </dialog>
    </>
  )
}
