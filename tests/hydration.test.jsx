import React, { act } from 'react'
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import { JSDOM } from 'jsdom'
import { routes, pageKind } from '../src/content/site.js'
import { screens } from '../src/screens.js'

// Hydrate the actual production HTML. Avoid network, real timers for animation
// frames and graphics hardware. The media suite checks the real videos and meshes.
const noop = () => {}
function installDom(page) {
  const html = fs.readFileSync('dist' + page.path + 'index.html', 'utf8')
  const { window: w } = new JSDOM(html, { url: 'https://test.example' + page.path, pretendToBeVisual: true })
  class Observer {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  w.matchMedia = () => Object.assign(new w.EventTarget(), { matches: false })
  w.document.fonts = { ready: Promise.resolve() }
  // jsdom does not initialize the live muted property from the HTML attribute.
  for (const media of w.document.querySelectorAll('video[muted]')) media.muted = media.defaultMuted
  w.requestAnimationFrame = () => 0
  w.Element.prototype.animate = () => ({ cancel: noop, finished: Promise.resolve() })
  w.Element.prototype.scrollIntoView = noop
  w.HTMLImageElement.prototype.decode = async () => {}
  w.HTMLMediaElement.prototype.play = async () => {}
  w.HTMLMediaElement.prototype.pause = w.HTMLMediaElement.prototype.load = noop
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  w.HTMLDialogElement.prototype.close = function () {
    this.open = false
    this.dispatchEvent(new w.Event('close'))
  }
  w.HTMLCanvasElement.prototype.getContext = function (kind) {
    if (kind !== '2d') return null
    const gradient = () => ({ addColorStop: noop })
    return new Proxy(
      {
        canvas: this,
        createLinearGradient: gradient,
        createRadialGradient: gradient,
        measureText: () => ({ width: 50 }),
      },
      { get: (obj, prop) => obj[prop] ?? noop },
    )
  }
  Object.assign(globalThis, {
    window: w,
    IS_REACT_ACT_ENVIRONMENT: true,
    ResizeObserver: Observer,
    IntersectionObserver: Observer,
    fetch: async () => {
      throw Error('Offline component tests')
    },
  })
  for (const key of 'document history location localStorage innerHeight innerWidth scrollY scrollX devicePixelRatio HTMLElement HTMLInputElement Element DOMParser Image Event CustomEvent MutationObserver AbortController FormData matchMedia requestAnimationFrame cancelAnimationFrame'.split(
    ' ',
  ))
    globalThis[key] = w[key]
  for (const key of ['getComputedStyle', 'addEventListener', 'removeEventListener', 'dispatchEvent'])
    globalThis[key] = w[key].bind(w)
  return w
}
const click = (el) => act(async () => el.click())
for (const page of routes) {
  test('Hydrates ' + page.path, async () => {
    const w = installDom(page)
    const { hydrateRoot } = await import('react-dom/client')
    const { default: Page } = await screens[pageKind(page)]()
    const errors = []
    const record = (error) => errors.push(String(error))
    w.addEventListener('error', (event) => record(event.error))
    const log = console.error
    console.error = (...args) => record(args.join(' '))
    let root
    try {
      const find = (selector) => document.querySelector(selector)
      const title = find('h1')
      await act(async () => {
        root = hydrateRoot(find('#root'), <Page page={page} />, {
          onRecoverableError: record,
          onCaughtError: record,
          onUncaughtError: record,
        })
      })
      assert.deepEqual(errors, [])
      assert.ok(title && title === find('h1'), 'Retains prerendered heading')
      if (page.path === '/') {
        for (const item of document.querySelectorAll('[data-concept]')) {
          await click(item)
          assert.equal(find('#projects').dataset.active, item.dataset.concept)
          assert.equal(find('#px-open').pathname, '/projects/' + item.dataset.concept + '/')
          const panel = find('#px-app')
          assert.ok(panel.children.length)
          assert.doesNotMatch(panel.textContent, /NaN|undefined|\[object Object\]/)
          const primary = panel.querySelector(
            '[data-act="course"],[data-act="stay"],[data-act="leave"],[data-act="transfer"],[data-act="produce"],[data-act="cycle"],[data-act="call"],[data-act="trip"],[data-act="edit"],[data-act="temp"],[data-act="seat"]:not([disabled]),[data-act="room"][data-val="1"],[data-act="qty"]',
          )
          if (primary) {
            const before = panel.innerHTML
            await click(primary)
            assert.notEqual(panel.innerHTML, before)
            if (item.dataset.concept === 'analytics') {
              find('#gx-data').value = '10 20 30 40 50 60'
              await click(find('[data-act="fit"]'))
              assert.match(panel.textContent, /70 units/)
            }
          }
        }
        await click(find('#px-brief'))
        assert.ok(find('#brief').open)
        assert.ok(find('#builder').elements.goal.value.includes(find('#px-title').textContent))
        await act(async () => find('#brief').close())
        await click(find('#menu'))
        assert.ok(find('#sitemap').open)
        await act(async () => find('#sitemap').close())
        for (const button of document.querySelectorAll('.gx-tracks button')) {
          await click(button)
          assert.equal(button.getAttribute('aria-current'), 'step')
          assert.ok(find('.gx-illustration svg [data-part]'))
          assert.equal(
            find('.gx-chapter:not([hidden]) .gx-phase').textContent,
            button.getAttribute('aria-label'),
          )
        }
      }
      if (page.service) {
        await click(find('#run-lab'))
        assert.ok(find('#answer').textContent)
      }
      if (page.project?.[0] === 'game') {
        const games = document.querySelectorAll('.game-grid button')
        assert.equal(games.length, 5)
        for (const button of games) {
          await click(button)
          assert.equal(find('#launch').textContent, '▶ Play ' + button.querySelector('strong').textContent)
          await click(find('#launch'))
          const dialog = find('dialog[open]')
          assert.ok(dialog)
          await act(async () => dialog.close())
        }
      }
    } finally {
      if (root) await act(async () => root.unmount())
      console.error = log
      w.close()
    }
    assert.deepEqual(errors, [])
  })
}
