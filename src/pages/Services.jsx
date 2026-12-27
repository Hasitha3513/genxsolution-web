import React from 'react'
import catalog from '../content/catalog.js'
import { media, route } from '../content/site.js'
import { Icon } from '../layout/icons.jsx'
import Site, { Flag } from '../layout/Site.jsx'
import { useEngines } from '../graphics/useEngines.js'
import { initScene } from '../graphics/scene.js'
import { initSignal } from '../graphics/signal.js'
import { initServices } from '../services/film.js'
import { Network, Related, Lines } from '../services/Network.jsx'
import Lab from '../services/Lab.jsx'
function Player({ d }) {
  const src = media(d)
  return (
    <figure className="cinema" aria-label="Product demonstration">
      <div className="screen">
        <video
          id="reel"
          muted
          loop
          playsInline
          preload="none"
          controls
          width="1280"
          height="960"
          src={src + '.mp4'}
          poster={src + '.webp'}
          aria-label={d.film}
          aria-describedby="transcript"
        ></video>
        <div className="reflection" aria-hidden="true"></div>
      </div>
      <div className="transport" hidden>
        <button id="play" aria-label="Play video">
          <Icon name="play" />
        </button>
        <button id="restart" aria-label="Replay video">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinejoin="round"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6" />
          </svg>
        </button>
        <input
          type="range"
          min="0"
          max="9"
          step="0.01"
          defaultValue="0"
          aria-label="Video position in seconds"
          id="seek"
        />
        <span className="counter">0:00 / 0:09</span>
        <button id="expand" aria-label="Expand video">
          <svg
            className="ic"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeLinejoin="round"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5" />
          </svg>
        </button>
      </div>
      <figcaption>
        <details>
          <summary>
            <span id="film-title">{d.film}</span>
          </summary>
          <p id="transcript">{d.summary}</p>
        </details>
        <span hidden id="playback-issue" role="status">
          Video unavailable. Open the description above to read the demo.
        </span>
      </figcaption>
    </figure>
  )
}
function Callout({ text }) {
  return (
    <section className="closer" style={{ '--paint': 'var(--acc)' }}>
      <div className="wrap block closing reveal paper">
        <div>
          <h2>{text}</h2>
          <p>Tell us about your audience, your goals and your timeline.</p>
        </div>
        <button className="btn solid" data-brief="">
          Start a project <Icon name="plus" />
        </button>
      </div>
    </section>
  )
}
function Directory() {
  return (
    <>
      <section className="collection paper" data-layout="network">
        <div className="wrap">
          <div className="catalog-heading">
            <h1>Our services.</h1>
            <div className="browse-controls">
              <div role="group" aria-label="Service layout">
                <button data-layout="network" aria-pressed="true">
                  <Icon name="spark" /> Network
                </button>
                <button data-layout="grid" aria-pressed="false">
                  <Icon name="tiles" /> Grid
                </button>
              </div>
              <a className="btn hollow" href="#films">
                <Icon name="play" /> Demos
              </a>
            </div>
          </div>
          <Network />
          <div className="covers">
            {catalog.map((d, i) => (
              <a className="cover" key={d.id} href={route(d)} style={{ '--paint': d.color }}>
                <div className="cover-art">
                  <img alt="" width="850" height="850" src={'/assets/form-' + (i + 1) + '.webp'} />
                </div>
                <div>
                  <h2>{d.name}</h2>
                  <p>{d.short}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>
      <section id="films" className="wrap mast">
        <div className="intro">
          <Flag>Product demos</Flag>
          <h2>
            See it in <em>action.</em>
          </h2>
          <div className="choices">
            {catalog.map((d) => (
              <a
                key={d.id}
                className="rowlink"
                href={route(d)}
                data-source={media(d)}
                data-color={d.color}
                data-title={d.film}
                data-caption={d.summary}
              >
                <Icon name={d.icon} />
                <span>
                  {d.name}
                  <small>{d.short}</small>
                </span>
              </a>
            ))}
          </div>
        </div>
        <div className="preview-reel">
          <Player d={catalog[0]} />
        </div>
      </section>
      <Callout text="Where should we start?" />
    </>
  )
}
function Service({ d }) {
  const [noun, ...rest] = d.name.replace(' & ', '\u00A0& ').split(' '),
    [what, why, mode, result] = d.exception
  const idx = catalog.indexOf(d),
    shape = idx + 1,
    game = d.id === 'game-development'
  return (
    <>
      <section
        className="sequence"
        style={{ '--paint': d.color, '--axis': [37, 54, 50.5, 36, 45, 47.5, 43, 40, 43, 46][idx] + '%' }}
      >
        <div className="service-pin">
          <div className="etched" aria-hidden="true">
            <Lines />
          </div>
          <div className="wrap print">
            <div className="print-copy paper">
              <a className="eyebrow back" href="/services/">
                <Icon name="tiles" />
                All services
              </a>
              <h1>
                {noun} <br />
                {rest.join(' ')}.
              </h1>
              <p>{d.lead}</p>
              <div className="actions">
                {game ? (
                  <>
                    <a className="btn solid" href="/projects/game/">
                      <Icon name="game" />
                      Play 5 games
                    </a>
                    <a className="btn hollow" href="#film">
                      Watch demo
                    </a>
                  </>
                ) : (
                  <>
                    <a className="btn solid" href="#film">
                      <Icon name="play" />
                      Watch demo
                    </a>
                    <button className="btn hollow" data-brief="">
                      Start a project <Icon name="plus" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
          <div
            className="echo"
            style={{ '--echo-size': [8.4, 12, 8.18, 9.1, 7, 11.25, 10.7, 7.6, 8.5, 8.4][idx] + 'vw' }}
            aria-hidden="true"
          >
            <span>{noun}</span> <span>{rest.join(' ')}</span>
          </div>
          <button
            className="artifact"
            data-form={shape}
            aria-label={
              'Rotate the 3D ' + d.name + ' model by dragging or using the arrow keys. Press Home to reset.'
            }
          >
            <img
              alt=""
              width="850"
              height="850"
              fetchPriority="high"
              src={'/assets/form-' + shape + '.webp'}
            />
            <canvas aria-hidden="true" />
          </button>
          <div className="wrap commands paper">
            <a className="scroll" href="#film">
              <span className="mouse" />
              Scroll to explore
            </a>
            <span className="gesture">Drag to rotate</span>
            <div className="orbit-controls">
              <button className="circle" id="toggle-art" aria-label="Pause motion">
                <Icon name="pause" />
              </button>
            </div>
          </div>
        </div>
      </section>
      <section className="wrap mast" id="film">
        <div className="intro">
          <Flag>Demo film</Flag>
          <h2>{d.film}.</h2>
          <p>{d.summary}</p>
          <div className="actions">
            <a className="btn solid" href="#hands-on">
              {game ? 'Play the game' : 'Try it yourself'} <Icon name={d.icon} />
            </a>
            <a className="btn hollow" href="#workflow">
              How it works
            </a>
          </div>
        </div>
        <div className="preview-reel">
          <Player d={d} />
        </div>
      </section>
      <Lab id={d.id} />
      <section id="workflow" className="band">
        <div className="wrap block">
          <Flag>Inside the workflow</Flag>
          <h2 className="prompt reveal">{d.prompt}</h2>
          <div className="flow">
            <div className="pin">
              <div className="circuit" aria-hidden="true">
                <canvas id="signal" />
                <div className="readout">
                  <span id="phase">{d.steps[0][2]}</span>
                  <strong id="event">{d.steps[0][3]}</strong>
                </div>
              </div>
              <div className="nodes" aria-label="Workflow stages">
                {d.steps.map(([s], i) => (
                  <a key={s} href={'#step-' + i} aria-label={s}>
                    <Icon name={[d.icon, 'layers', 'check'][i]} />
                  </a>
                ))}
              </div>
            </div>
            <div className="explain">
              {d.steps.map(([s, body, tag, event], i) => (
                <article key={s} id={'step-' + i} data-label={tag} data-value={event}>
                  <h3>{s}</h3>
                  <p>{body}</p>
                </article>
              ))}
              <details className="edge" data-label={mode} data-value={result}>
                <summary>{what}</summary>
                <p>{why}</p>
              </details>
            </div>
          </div>
        </div>
      </section>
      <section className="wrap block split-info reveal">
        <h2>
          What you <em>get.</em>
        </h2>
        <ul className="scope">
          {d.deliver.map((s) => (
            <li key={s}>
              <Icon name="check" />
              {s}
            </li>
          ))}
        </ul>
      </section>
      <section className="wrap block split-info reveal">
        <h2>
          Common <em>questions.</em>
        </h2>
        <div className="listing">
          {d.faq.map(([q, ans]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{ans}</p>
            </details>
          ))}
        </div>
      </section>
      <Related service={d} />
      <Callout text="Tell us about your project." />
    </>
  )
}
export default function Services({ page }) {
  useEngines(initServices, initScene, initSignal)
  return <Site page={page}>{page.service ? <Service d={page.service} /> : <Directory />}</Site>
}
