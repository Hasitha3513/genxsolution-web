import React, { useState, useEffect, useRef, useCallback } from 'react'
import { Icon, icon } from '../layout/icons.jsx'
import { concepts } from '../content/projects.js'
import Race from '../projects/Race.jsx'
import { createScope } from '../graphics/useEngines.js'
import Tide from '../graphics/tide.js'
import { act } from './systems.jsx'
import { previews, factory, drive, ticket, power, opacity, presets } from './previews.jsx'
const quiet = () =>
  document.documentElement.classList.contains('still') ||
  matchMedia('(prefers-reduced-motion:reduce)').matches
const $ = (s) => document.querySelector(s)
const route = (key) => '/projects/' + key + '/'
function RacePreview({ best }) {
  const canvas = useRef()
  useEffect(() => Tide.render(canvas.current, 1.77, 0, 0, [0, 1, -1]), [])
  return (
    <>
      <div className="px-row px-head">
        <strong>Game development</strong>
        <small>30 seconds</small>
      </div>
      <button className="gx-preview" data-act="play" aria-label="Race on the ocean course">
        <canvas ref={canvas} width="720" height="405" id="gx-screen" />
      </button>
      <div className="gx-line">
        <span>Personal best</span>
        <b>
          <span id="gx-best">{best} pts</span>
        </b>
      </div>
      <button className="px-primary" data-act="play">
        <Icon name="play" />
        Play Tide Rush
      </button>
      <small className="gx-note">20 gates · Chain hits for bonus points</small>
    </>
  )
}
export default function Gallery() {
  const [current, select] = useState(0),
    [memory, store] = useState({ game: {} }),
    [chapter, mark] = useState(0)
  const [notification, notify] = useState(null),
    [status, say] = useState(''),
    [best, updateBest] = useState(0)
  const lastGoal = useRef(''),
    recent = useRef([0, 8]),
    timer = useRef(),
    race = useRef(),
    film = useRef(),
    stage = useRef(),
    shelf = useRef()
  const [key, , title, type, intro, category, hue] = concepts[current],
    state = memory[key],
    bank = Math.floor(current / 8)
  const room = memory.villa || factory.villa(),
    dimmed = !room.lights.some(Boolean)
  function notice(text, link = '') {
    clearTimeout(timer.current)
    notify({ text, link })
    timer.current = setTimeout(() => notify(null), link ? 13000 : 3200)
  }
  async function share() {
    const link = new URL(route(key), location.href).href
    try {
      await navigator.clipboard.writeText(link)
      notice('Project link copied')
    } catch {
      notice('Copy this project link', link)
    }
  }
  function brief() {
    const field = $('#builder').elements.goal
    if (field.value.trim() && field.value !== lastGoal.current) return
    field.value = lastGoal.current = 'I’d like to build a project like the ' + title + ' demo. '
    field.setCustomValidity('')
  }
  function move(e) {
    if (e.pointerType !== 'mouse' || quiet()) return
    const node = stage.current,
      r = node.getBoundingClientRect()
    node.style.setProperty('--px-x', (0.5 - (e.clientX - r.left) / r.width) * 18 + 'px')
    node.style.setProperty('--px-y', (0.5 - (e.clientY - r.top) / r.height) * 14 + 'px')
  }
  function release() {
    stage.current.style.removeProperty('--px-x')
    stage.current.style.removeProperty('--px-y')
  }
  const choose = useCallback((i, update = true) => {
    const [id] = concepts[i]
    for (const el of [$('#px-villa'), $('#px-race')]) if (el.open) el.close()
    recent.current[Math.floor(i / 8)] = i
    store((old) => (old[id] ? old : { ...old, [id]: factory[id]() }))
    notify(null)
    select(i)
    if (update) {
      const url = new URL(location.href)
      url.searchParams.set('project', id)
      history.replaceState(history.state, '', url)
    }
  }, [])
  function arrows(e, i) {
    const n = concepts.length,
      next = { ArrowLeft: (i + n - 1) % n, ArrowRight: (i + 1) % n, Home: 0, End: n - 1 }[e.key]
    if (next === undefined) return
    e.preventDefault()
    choose(next)
    requestAnimationFrame(() => shelf.current?.children[next]?.focus({ preventScroll: true }))
  }
  useEffect(() => {
    const scope = createScope()
    race.current = Tide.bind({ ...scope, scope, icon, onBest: updateBest })
    updateBest(race.current.best())
    const navigate = (k, update) =>
      choose(
        Math.max(
          0,
          concepts.findIndex(([id]) => id === (k === 'inbox' ? 'hr' : k)),
        ),
        update,
      )
    const fromURL = () => navigate(new URLSearchParams(location.search).get('project'), false)
    scope.listen(window, 'genx:select', (e) => navigate(e.detail, true))
    scope.listen(window, 'popstate', fromURL)
    scope.listen(window, 'motionchange', release)
    fromURL()
    return () => {
      clearTimeout(timer.current)
      scope.destroy()
    }
  }, [choose])
  useEffect(() => {
    if (!quiet())
      for (const el of [$('.px-copy'), $('.px-panel')])
        el.animate(
          [
            { transform: 'translateY(13px)', opacity: 0.25 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 480 },
        )
    say(title + '. ' + intro)
  }, [title, intro])
  useEffect(() => {
    const total = $('#px-app .px-total')
    if (total) say([...total.children].map((el) => el.textContent).join(', '))
    else if (key === 'solar') say($('#px-kwh').textContent + ' kilowatt hours per month')
    else if (key === 'fleet') {
      if (!quiet()) drive(state)
      say(['Packed', 'In transit', 'Delivered'][state.step])
    } else if (key !== 'game') say($('#px-app').textContent)
  }, [key, state])
  function view(n) {
    film.current.currentTime = n * 4
    mark(n)
    film.current.play().catch(() => {})
  }
  function change(patch) {
    store((old) => ({ ...old, [key]: { ...old[key], ...patch } }))
  }
  function light(i) {
    change({ lights: room.lights.map((on, j) => (i === j ? !on : on)) })
  }
  function handle(e) {
    const button = e.target.closest('[data-act]')
    if (!button || button.disabled) return
    const { act: id, val, index } = button.dataset,
      n = Number(val)
    const next = structuredClone(state)
    switch (id) {
      case 'play':
        race.current.open()
        return
      case 'reset':
        store((old) => ({ ...old, [key]: factory[key]() }))
        return
      case 'view':
        $('#px-villa').showModal()
        return
      case 'light':
        light(n)
        return
      case 'temp':
        next.temperature += n
        break
      case 'train':
        next.time = n
        break
      case 'seat': {
        const list = next.seats[next.time]
        if (list.includes(n)) list.splice(list.indexOf(n), 1)
        else {
          list.push(n)
          list.sort((a, b) => a - b)
        }
        break
      }
      case 'qty':
        next.qty[index] += n
        break
      case 'slot':
      case 'room':
        next[id] = n
        break
      case 'advance':
        next.step = (next.step + 1) % 3
        break
      case 'save':
        ticket(key, state, notice)
        return
      default:
        if (!act(key, next, id, n, +index, notice)) return
    }
    change(next)
  }
  return (
    <>
      <section
        id="projects"
        className="showroom"
        aria-label="Interactive project concepts"
        ref={stage}
        data-active={key}
        style={{ '--hue': hue }}
        onPointerMove={move}
        onPointerLeave={release}
      >
        <div className="px-backdrop" aria-hidden="true">
          <div className="px-pan">
            <div id="px-photo">
              <img
                src={'/assets/projects/' + key + '.webp'}
                onLoad={(e) => {
                  if (!quiet())
                    e.currentTarget.animate([{ opacity: 0.23 }, { opacity: 1 }], { duration: 540 })
                }}
                alt=""
                width="1672"
                height="941"
                loading="lazy"
              />
              {room.lights.map((_, i) => (
                <i key={i} className={'px-room px-' + i} style={{ opacity: opacity(room, i) }} />
              ))}
            </div>
          </div>
        </div>
        <div className="wrap px-layout">
          <div className="px-label">
            <span className="slashes"></span>Interactive project concepts
          </div>
          <div className="px-tools">
            <button
              id="px-watch"
              onClick={() => {
                $('#px-cinema').showModal()
                view(0)
              }}
              aria-haspopup="dialog"
            >
              <Icon name="play" />
              Play film <span>1:04</span>
            </button>
            <button id="px-share" onClick={share} aria-label="Copy project link" title="Copy project link">
              <svg viewBox="0 0 24 24" className="ic" fill="none" stroke="currentColor" strokeLinecap="round">
                <path
                  d="m10 14 4-4m-4 0 4-4a4.24 4.24 0 0 1 6 6l-4 4m-2-2-4 4a4.24 4.24 0 0 1-6-6l4-4"
                  transform="rotate(-7 12 12)"
                />
              </svg>
            </button>
            <output id="px-notice">
              {notification?.text}
              {notification?.link && (
                <input
                  aria-label="Project URL"
                  readOnly
                  value={notification.link}
                  ref={(el) => {
                    el?.select()
                  }}
                />
              )}
            </output>
          </div>
          <div className="px-copy">
            <div className="px-category">
              <span id="px-n">{String(current + 1).padStart(2, '0')}</span>
              <i></i>
              <span id="px-category">{category}</span>
            </div>
            <h2 id="px-title">{title}</h2>
            <p id="px-intro">{intro}</p>
            <div className="px-actions">
              <a id="px-open" href={route(key)}>
                {key === 'game' ? 'Play all 5 games ↗' : 'Open full demo ↗'}
              </a>
              <button id="px-brief" data-brief data-project-type={type} onClick={brief}>
                Plan a similar project <Icon name="plus" />
              </button>
            </div>
          </div>
          <div className="px-panel">
            <div id="px-app" key={key} onClick={handle}>
              {key === 'game' ? <RacePreview best={best} /> : previews[key](state, change)}
            </div>
            <span id="px-status" className="sr" role="status">
              {status}
            </span>
          </div>
          <div className="px-shelf">
            <div className="px-banks" role="group" aria-label="Project collections">
              <button data-bank="0" onClick={() => choose(recent.current[0])} aria-pressed={bank === 0}>
                Featured
              </button>
              <button data-bank="1" onClick={() => choose(recent.current[1])} aria-pressed={bank === 1}>
                More projects
              </button>
              <button id="px-all" onClick={() => $('#px-library').showModal()} aria-haspopup="dialog">
                <Icon name="tiles" />
                All 16
              </button>
            </div>
            <div className="px-picks" ref={shelf} role="group" aria-label="Choose a project">
              {concepts.map(([key, label, title, type, intro, category, hue], i) => (
                <button
                  key={key}
                  hidden={Math.floor(i / 8) !== bank}
                  onClick={() => choose(i)}
                  onKeyDown={(e) => arrows(e, i)}
                  data-concept={key}
                  data-title={title}
                  data-type={type}
                  data-intro={intro}
                  data-category={category}
                  data-accent={hue}
                  aria-pressed={i === current}
                  aria-controls="px-app"
                >
                  <img
                    src={'/assets/projects/' + key + '.webp'}
                    loading="lazy"
                    width="190"
                    height="128"
                    alt=""
                  />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
      <dialog id="px-library" aria-label="All project concepts">
        <div>
          <div className="dlg-bar">
            <strong>All projects</strong>
            <button className="circle" data-close aria-label="Close project list">
              <Icon name="x" />
            </button>
          </div>
          <div className="px-catalogue">
            {concepts.map(([k, , name, , , industry]) => (
              <a key={k} href={'/projects/' + k + '/'} data-pick={k} aria-current={k === key}>
                <img src={'/assets/projects/' + k + '.webp'} loading="lazy" alt="" />
                <strong>{k === 'game' ? 'Game arcade' : name}</strong>
                <small>{industry}</small>
              </a>
            ))}
          </div>
        </div>
      </dialog>
      <Race />
      <dialog id="px-villa" aria-label="Smart villa room view">
        <div>
          <div className="dlg-bar">
            <strong>
              Smart villa <span> / Room view</span>
            </strong>
            <button className="circle" aria-label="Close room view" data-close>
              <Icon name="x" />
            </button>
          </div>
          <div className="px-scene">
            <div className="px-property">
              <img
                src="/assets/projects/villa.webp"
                loading="lazy"
                width="1672"
                height="941"
                alt="Coastal villa at dusk, with an upstairs suite and a living room overlooking the pool"
              />
              {['Living room', 'Suite', 'Pool'].map((name, i) => (
                <React.Fragment key={name}>
                  <i className={'px-room px-zone-' + i} style={{ opacity: opacity(room, i) }}></i>
                  <button
                    className="px-spot"
                    data-zone={i}
                    role="switch"
                    aria-checked={room.lights[i]}
                    onClick={() => light(i)}
                  >
                    <i></i>
                    {name}
                  </button>
                </React.Fragment>
              ))}
            </div>
          </div>
          <div className="px-controlbar">
            <div className="px-segment" role="group" aria-label="Lighting preset">
              {['Evening', 'Night', 'Away'].map((label, i) => {
                const [lights, brightness] = presets[i]
                return (
                  <button
                    key={label}
                    data-light={i}
                    aria-pressed={
                      lights.every((on, j) => on === room.lights[j]) &&
                      (i === 2 || brightness === room.brightness)
                    }
                    onClick={() => change({ lights, brightness })}
                  >
                    {label}
                  </button>
                )
              })}
            </div>
            <label htmlFor="px-dimmer">
              Brightness <span id="px-percent">{dimmed ? 'Off' : room.brightness + '%'}</span>
            </label>
            <input
              type="range"
              step="5"
              min="10"
              max="100"
              value={room.brightness}
              disabled={dimmed}
              onChange={(e) => change({ brightness: +e.target.value })}
              id="px-dimmer"
            />
            <div className="px-reading">
              Estimated power{' '}
              <strong id="px-use" aria-live="polite">
                {power(room)}
              </strong>
            </div>
          </div>
        </div>
      </dialog>
      <dialog id="px-cinema" onClose={() => film.current.pause()} aria-label="Project concept film">
        <div>
          <div className="dlg-bar">
            <b>GenX &nbsp; / &nbsp; Project concepts</b>
            <button className="circle" aria-label="Close project film" data-close>
              <Icon name="x" />
            </button>
          </div>
          <video
            ref={film}
            onTimeUpdate={(e) =>
              mark(Math.min(concepts.length - 1, Math.floor(e.currentTarget.currentTime / 4)))
            }
            src="/media/project-reel.mp4"
            poster="/assets/projects/game.webp"
            aria-label="Sixteen animated examples of GenX software, without audio"
            playsInline
            muted
            preload="none"
            controls
            width="1280"
            height="720"
          ></video>
          <div className="px-chapters" role="group" aria-label="Film chapters">
            {concepts.map(([, label], i) => (
              <button key={label} onClick={() => view(i)} aria-pressed={chapter === i}>
                {label}
              </button>
            ))}
          </div>
          <button id="px-try" onClick={() => location.assign(route(concepts[chapter][0]))}>
            Try {concepts[chapter][2]} <Icon name="tap" />
          </button>
        </div>
      </dialog>
    </>
  )
}
