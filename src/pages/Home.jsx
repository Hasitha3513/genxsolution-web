import React from 'react'
import Site from '../layout/Site.jsx'
import { Icon } from '../layout/icons.jsx'
import { featured, route } from '../content/site.js'
import catalog from '../content/catalog.js'
import Stack from '../technologies/Stack.jsx'
import Gallery from '../home/Gallery.jsx'
import Hero from '../home/Hero.jsx'
import { Network } from '../services/Network.jsx'
import { useEngines } from '../graphics/useEngines.js'
import { initStudio } from '../graphics/studio.js'
import { initMotion } from '../graphics/motion.js'
import { initScene } from '../graphics/scene.js'
import { initSignal } from '../graphics/signal.js'
const services = [
  ['blocks', 'Custom software'],
  ['spark', 'AI solutions'],
  ['sensor', 'IoT solutions'],
  ['phone', 'Mobile apps'],
  ['game', 'Game development'],
  ['speaker', 'Digital marketing'],
  ['code', 'Web development'],
  ['layers', 'Business systems'],
  ['pen', 'UI/UX design'],
  ['cloud', 'Cloud solutions'],
]
export default function Home({ page }) {
  useEngines(initStudio, initMotion, initScene, initSignal)
  return (
    <Site page={page}>
      {' '}
      <div id="home"></div>
      <Hero />
      <div id="identity" className="journey">
        <section className="stage" id="studio" aria-label="Introduction">
          <div className="prologue" id="opening">
            <div className="intro-type">
              <div className="discipline">Technology, design &amp; marketing</div>
              <div className="signature" aria-hidden="true">
                <span>Gen</span>
                <span>Solutions</span>
              </div>
              <div className="jump">
                <a className="btn solid" href="/services/">
                  Explore services <Icon name="tiles" />
                </a>
                <a className="btn hollow" href="#projects">
                  View projects
                </a>
              </div>
            </div>
            <div className="cutaway wrap" aria-hidden="true">
              <div>
                <strong>Design.</strong>
                <p>Make the next step clear on every screen.</p>
              </div>
              <div>
                <strong>Engineering.</strong>
                <p>Keep data in sync across the tools your team uses.</p>
              </div>
            </div>
            <div className="wrap commands">
              <button className="scroll" id="explore">
                <span className="mouse"></span>Explore the network
              </button>
              <span className="gesture">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  stroke="currentColor"
                  fill="none"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                >
                  <ellipse cx="12" cy="12" rx="10" ry="4.6" transform="rotate(-24 12 12)" />
                  <circle cx="12" cy="12" r="7.5" />
                  <circle cx="20.6" cy="6.8" r="1.8" fill="currentColor" />
                </svg>
                Drag to rotate
              </span>
              <div className="orbit-controls">
                <button
                  className="circle restart"
                  id="replay"
                  aria-label="Replay the 3D turn"
                  title="Replay animation"
                >
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 10a8.2 8.2 0 1 1 1.5 7M4 4v6h6" />
                  </svg>
                </button>
                <button className="circle" id="starPause" aria-label="Pause motion">
                  <Icon name="pause" />
                </button>
              </div>
            </div>
          </div>
          <button
            className="artifact"
            id="turnX"
            data-form="0"
            aria-label="Rotate the 3D GenX mark by dragging or using the arrow keys. Press Home to reset."
          >
            <img width="1250" height="1250" src="assets/form-0.webp" alt="" fetchPriority="high" />
            <canvas aria-hidden="true"></canvas>
          </button>
          <div className="studio-grid" aria-hidden="true"></div>
          <div className="wrap stagecontent">
            <div className="hero-copy">
              <div className="eyebrow">
                <span className="slashes" aria-hidden="true"></span>
                <span id="kicker">Technology, design &amp; marketing</span>
              </div>
              <div className="other-title" tabIndex="-1" role="heading" aria-level="1">
                <span className="ion-only">
                  Software, AI
                  <br />
                  <em>and IoT.</em>
                </span>
              </div>
              <p id="lead">
                We build digital products, connect devices and help companies reach new customers.
              </p>
              <div className="actions">
                <button data-brief className="btn solid">
                  Start a project <Icon name="plus" />
                </button>
                <a href="#projects" className="btn hollow">
                  <Icon name="tiles" /> Explore projects
                </a>
              </div>
            </div>
          </div>
          <Network front />
          <canvas id="field" aria-hidden="true"></canvas>
          <div className="wrap tools">
            <a href="#services" className="scroll">
              <span className="mouse"></span>Scroll to explore
            </a>
            <div className="controls">
              <button id="motion" className="circle" aria-label="Pause motion">
                <Icon name="pause" />
              </button>
            </div>
          </div>
        </section>
      </div>
      <div className="marquee" aria-hidden="true">
        <div className="ticker" id="ticker">
          {[0, 1, 2].map((i) => (
            <div className="belt" key={i}>
              {services.map(([icon, title]) => (
                <span key={icon}>
                  <Icon name={icon} />
                  {title}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
      <section id="services" className="wrap block duo">
        <div className="section-head reveal">
          <div className="eyebrow">
            <span className="slashes"></span>Services
          </div>
          <h2>
            What we <em>do.</em>
          </h2>
          <p>
            Choose a service or combine several. A connected product might need a sensor, a mobile app and a
            campaign to bring it to market.
          </p>
          <a className="btn hollow all-offers" href="/services/">
            Explore all services <Icon name="tiles" />
          </a>
          <button
            className="ion-model sculpture"
            id="serviceModel"
            aria-label="Rotate the service illustration using the arrow keys or drag"
          >
            <canvas id="serviceArt" aria-hidden="true"></canvas>
          </button>
        </div>
        <div className="listing reveal">
          {featured.map((d, i) => (
            <details key={d.id} data-shape={catalog.indexOf(d)} open={i === 0}>
              <summary>
                <Icon name={d.icon} />
                {d.name}
              </summary>
              <p>
                {d.lead}
                <a className="detail-link" href={route(d)}>
                  Explore {d.name}
                </a>
              </p>
            </details>
          ))}
        </div>
      </section>
      <Gallery />
      <section id="process" className="wrap block">
        <div className="eyebrow reveal">
          <span className="slashes"></span>Process
        </div>
        <h2 className="reveal">
          How we <em>work.</em>
        </h2>
        <div className="step-line" aria-hidden="true"></div>
        <div className="steps reveal">
          <article>
            <Icon name="search" />
            <h3>Discover</h3>
            <p>
              Tell us who will use the product, how they work or play and what success means for your
              business.
            </p>
          </article>
          <article>
            <Icon name="pen" />
            <h3>Prototype</h3>
            <p>
              Test a working screen, a sensor or a playable level. We use your feedback to decide what belongs
              in the first release.
            </p>
          </article>
          <article>
            <Icon name="code" />
            <h3>Build</h3>
            <p>
              Review working features in small releases. We test on your target devices and check how the
              product handles real conditions.
            </p>
          </article>
          <article>
            <Icon name="launch" />
            <h3>Launch</h3>
            <p>
              Launch the product and its campaign together. Use data from customers, devices and support
              requests to guide the next release.
            </p>
          </article>
        </div>
      </section>
      <Stack />
      <section id="about">
        <img
          className="desk"
          src="/assets/stories/workspace.webp"
          width="828"
          height="462"
          alt=""
          loading="lazy"
        />
        <div className="wrap block duo">
          <div className="section-head reveal">
            <div className="eyebrow">
              <span className="slashes"></span>About GenX
            </div>
            <h2>
              Meet <em>GenX.</em>
            </h2>
            <button
              className="ion-model sculpture"
              id="aboutModel"
              aria-label="Rotate the continuous loop using arrow keys or drag"
            >
              <canvas id="aboutArt" aria-hidden="true"></canvas>
            </button>
          </div>
          <div className="about-text reveal">
            <p>
              GenX Solutions (Pvt) Ltd. brings software engineering, AI, connected devices, game design and
              digital marketing together.
            </p>
            <p>
              You can bring us a single challenge or a whole product. We can take a sensor reading from a
              factory floor to a mobile screen, or a game from its first playable level to a launch campaign.
            </p>
            <button data-brief className="btn solid">
              Start a project
              <Icon name="plus" />
            </button>
          </div>
        </div>
      </section>
    </Site>
  )
}
