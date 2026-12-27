import React, { useEffect, useRef, useState } from 'react'
import { scenes } from '../content/scenes.js'
import catalog from '../content/catalog.js'
import { route, media } from '../content/site.js'
import { Icon } from '../layout/icons.jsx'
const reelOrder = [9, 3, 6, 7, 8, 1, 0, 2, 4, 5].map((i) => catalog[i])
const image = (key) =>
  '/assets/' + (['villa', 'game'].includes(key) ? 'projects' : 'stories') + '/' + key + '.webp'
const still = () =>
  document.documentElement.classList.contains('still') ||
  matchMedia('(prefers-reduced-motion:reduce)').matches
function Showreel({ index }) {
  const ref = useRef(null),
    video = useRef(null),
    [current, set] = useState(0)
  const demo = reelOrder[current]
  function select(i) {
    set(i)
    const v = video.current
    v.src = media(reelOrder[i]) + '.mp4'
    v.play().catch(() => {})
  }
  return (
    <>
      <button
        className="watch-show"
        id="watch-show"
        onClick={() => {
          ref.current.showModal()
          select([0, 1, 2, 3, 4, 3, 7, 5, 6, 2][index])
        }}
      >
        <span>
          <Icon name="play" />
        </span>
        Showreel
      </button>
      <dialog
        id="showreel"
        ref={ref}
        aria-label="GenX showreel"
        onClose={() => {
          video.current.pause()
          video.current.removeAttribute('src')
          video.current.load()
        }}
      >
        <div className="dlg-content">
          <div className="dlg-bar">
            <h2>GenX showreel</h2>
            <button data-close="" className="circle" aria-label="Close showreel">
              <Icon name="x" />
            </button>
          </div>
          <div className="film-body">
            <div className="reel-stage">
              <video
                ref={video}
                controls
                muted
                playsInline
                src="/media/custom-software.mp4"
                poster={media(demo) + '.webp'}
                preload="none"
                aria-label={demo.name + ' demo'}
                aria-describedby="reel-description"
                width="1280"
                height="960"
                onEnded={() => {
                  if (current + 1 < reelOrder.length && ref.current.open) select(current + 1)
                }}
              />
              <p id="reel-description">{demo.summary}</p>
              <a href={route(demo)} id="reel-service">
                Explore {demo.name}
              </a>
            </div>
            <div className="reel-chapters" role="group" aria-label="Select a demo">
              {reelOrder.map((d, i) => (
                <button
                  key={d.id}
                  data-asset={media(d)}
                  aria-pressed={i === current}
                  onClick={() => select(i)}
                >
                  <Icon name={d.icon} />
                  {d.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </dialog>
    </>
  )
}
export default function Hero() {
  const [index, show] = useState(0),
    [pause, setPause] = useState(false),
    [hover, setHover] = useState(false),
    [focus, setFocus] = useState(false),
    [visible, setVisible] = useState(false)
  const touch = useRef(),
    clock = useRef(null),
    manual = useRef(false),
    elapsed = useRef(0)
  const [key, , , , , , href, cta] = scenes[index]
  const projects = index >= 5,
    stopped = pause || hover || focus || !visible
  function choose(n) {
    if (index === n) return
    show(n)
    manual.current = true
    setPause(true)
  }
  function pick(k) {
    if (['retail', 'booking', 'fleet', 'villa', 'game'].includes(k))
      window.dispatchEvent(new CustomEvent('genx:select', { detail: k }))
  }
  const hoverEvents = {
    onPointerEnter: (e) => {
      if (e.pointerType === 'mouse') setHover(true)
    },
    onPointerLeave: () => setHover(false),
  }
  useEffect(() => {
    const el = clock.current
    let inView = false
    const refresh = () => setVisible(inView && !document.hidden && !document.querySelector('dialog[open]'))
    const observer = new IntersectionObserver(
      ([e]) => {
        inView = e.intersectionRatio > 0.4
        refresh()
      },
      { threshold: [0, 0.4] },
    )
    observer.observe(el.parentElement)
    const watch = new MutationObserver(refresh)
    document
      .querySelectorAll('dialog')
      .forEach((d) => watch.observe(d, { attributes: true, attributeFilter: ['open'] }))
    const quiet = () => {
      if (still() || !manual.current) setPause(still())
    }
    const offset = () => {
      if (!inView || still()) return
      const ratio = Math.min(1, scrollY / el.parentElement.offsetHeight)
      el.style.setProperty('--offset', ratio * 11 + '%')
      el.style.setProperty('--lower', ratio * 5 + 'svh')
    }
    quiet()
    window.addEventListener('motionchange', quiet)
    window.addEventListener('scroll', offset, { passive: true })
    document.addEventListener('visibilitychange', refresh)
    return () => {
      observer.disconnect()
      watch.disconnect()
      window.removeEventListener('motionchange', quiet)
      window.removeEventListener('scroll', offset)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])
  useEffect(() => {
    elapsed.current = 0
    clock.current.style.setProperty('--elapsed', 0)
  }, [index])
  useEffect(() => {
    if (stopped) return
    let previous = performance.now()
    const timer = setInterval(() => {
      const now = performance.now()
      elapsed.current += Math.min(now - previous, 350)
      previous = now
      if (elapsed.current >= 14500) {
        elapsed.current = 0
        show((i) => (i + 1) % scenes.length)
      }
      clock.current.style.setProperty('--elapsed', elapsed.current / 14500)
    }, 65)
    return () => clearInterval(timer)
  }, [stopped])
  return (
    <section
      className="panorama"
      aria-label="GenX services and project concepts"
      aria-roledescription="carousel"
    >
      <div
        ref={clock}
        className={'pan-window' + (projects ? ' in-projects' : '') + (stopped ? ' rest' : '')}
        data-slide={key}
        onPointerMove={(e) => {
          if (still() || e.pointerType !== 'mouse') return
          const s = e.currentTarget.style
          s.setProperty('--mx', (0.5 - e.clientX / innerWidth) * 16 + 'px')
          s.setProperty('--my', (0.5 - e.clientY / innerHeight) * 12 + 'px')
        }}
        onTouchStart={(e) => (touch.current = e.touches.length === 1 ? e.touches[0] : null)}
        onTouchEnd={(e) => {
          if (!touch.current) return
          const dx = e.changedTouches[0].clientX - touch.current.clientX,
            dy = e.changedTouches[0].clientY - touch.current.clientY
          if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 1.6)
            choose((index + (dx < 0 ? 1 : -1) + scenes.length) % scenes.length)
          touch.current = null
        }}
        onFocus={(e) => setFocus(e.target.id !== 'scene-pause')}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false)
        }}
      >
        <div className="pan-photos" aria-hidden="true">
          {scenes.map(([id], i) => (
            <img
              key={id}
              className={'pan-photo' + (i === index ? ' live' : '')}
              src={image(id)}
              alt=""
              width={i && i !== 5 && id !== 'villa' ? 833 : 1672}
              height={i && i !== 5 && id !== 'villa' ? 467 : 941}
              fetchPriority={i ? 'low' : 'high'}
            />
          ))}
        </div>
        <div className="pan-copy">
          {scenes.map(([id, , , line, end, intro], i) => {
            const Title = i ? 'div' : 'h1'
            return (
              <div
                key={id}
                className={'pan-message' + (i === index ? ' live' : '')}
                id={'scene-' + id}
                aria-hidden={i !== index}
              >
                <Title className="pan-title" role={i ? 'heading' : undefined} aria-level={i ? 1 : undefined}>
                  <span>
                    <b>{line}</b>
                  </span>{' '}
                  <span>
                    <b>
                      {end}
                      <i>.</i>
                    </b>
                  </span>
                </Title>
                <p>{intro}</p>
              </div>
            )
          })}
        </div>
        <div className="pan-bottom">
          <div className="pan-buttons">
            <button
              className="circle"
              id="scene-pause"
              aria-label={pause ? 'Play slideshow' : 'Pause slideshow'}
              onClick={() => {
                manual.current = true
                setPause(!pause)
              }}
            >
              <Icon name={pause ? 'play' : 'pause'} />
            </button>
            <a className="scroll" href="#identity">
              <span className="mouse" />
              Scroll to explore
            </a>
          </div>
          <div className="deck" {...hoverEvents}>
            <div className="banks" role="group" aria-label="Slideshow collection">
              {['Solutions', 'Projects'].map((s, i) => (
                <button
                  key={s}
                  aria-pressed={i === Number(projects)}
                  onClick={() => {
                    if (i !== Number(projects)) choose(i * 5)
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            <div className="stills" role="group" aria-label="Choose a scene">
              {scenes.map(([id, name, icon, , , , url, label], i) => (
                <div
                  key={id}
                  className={'still-card' + (i === index ? ' picked' : '')}
                  hidden={i >= 5 !== projects}
                >
                  <button
                    className="choose-shot"
                    data-shot={id}
                    aria-label={'Show ' + name + ' scene'}
                    aria-controls={'scene-' + id}
                    aria-pressed={i === index}
                    onClick={() => choose(i)}
                    onKeyDown={(e) => {
                      const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key]
                      if (!dir) return
                      e.preventDefault()
                      const n = (index + dir + scenes.length) % scenes.length
                      choose(n)
                      requestAnimationFrame(() =>
                        clock.current.querySelectorAll('[data-shot]')[n].focus({ preventScroll: true }),
                      )
                    }}
                  >
                    <img src={image(id)} alt="" width="150" height="150" fetchPriority="low" />
                    <span>
                      <Icon name={icon} />
                      {name}
                    </span>
                  </button>
                  <div className="still-info">
                    <span>
                      <Icon name={icon} />
                      {name}
                    </span>
                    <a
                      href={url}
                      data-scene-link={id}
                      aria-label={label}
                      tabIndex={i === index ? 0 : -1}
                      onClick={(e) => {
                        if (index !== i) {
                          e.preventDefault()
                          choose(i)
                        } else pick(id)
                      }}
                    >
                      {i === 0 ? 'Services' : i === 3 || i === 5 ? 'Play' : i > 5 ? 'Try demo' : 'Explore'}{' '}
                      <Icon name={i === 3 || i >= 5 ? 'play' : 'tiles'} />
                    </a>
                  </div>
                  <div className="clock" aria-hidden="true" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="spot-actions" {...hoverEvents}>
          <a id="main-action" className="btn solid" href={href} onClick={() => pick(key)}>
            <Icon name={index === 3 || index >= 5 ? 'play' : 'tiles'} />
            <span>{cta}</span>
          </a>
          <Showreel index={index} />
        </div>
        <div id="pan-status" className="sr" role="status">
          {manual.current ? scenes[index].slice(3, 6).join(' ') : ''}
        </div>
      </div>
    </section>
  )
}
