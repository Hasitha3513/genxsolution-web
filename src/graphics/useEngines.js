import { useEffect } from 'react'
// One resource lifetime per mounted screen. Canvas and WebGL loops never cause a
// React render on every frame, and all document listeners are local to this scope.
export function createScope() {
  const controller = new AbortController(),
    observers = [],
    frames = new Set(),
    intervals = new Set(),
    timeouts = new Set()
  const scope = {
    $: (selector) => document.querySelector(selector),
    all: (selector) => [...document.querySelectorAll(selector)],
    ui: document.documentElement,
    listen(target, type, fn, options = {}) {
      target.addEventListener(type, fn, { ...options, signal: controller.signal })
    },
    observe(Observer, ...args) {
      const observer = new Observer(...args)
      observers.push(observer)
      return observer
    },
    requestAnimationFrame(fn) {
      if (controller.signal.aborted) return 0
      const id = requestAnimationFrame((now) => {
        frames.delete(id)
        fn(now)
      })
      frames.add(id)
      return id
    },
    cancelAnimationFrame(id) {
      frames.delete(id)
      cancelAnimationFrame(id)
    },
    setInterval(fn, ms) {
      const id = setInterval(fn, ms)
      intervals.add(id)
      return id
    },
    clearInterval(id) {
      clearInterval(id)
      intervals.delete(id)
    },
    setTimeout(fn, ms) {
      const id = setTimeout(() => {
        timeouts.delete(id)
        fn()
      }, ms)
      timeouts.add(id)
      return id
    },
    clearTimeout(id) {
      clearTimeout(id)
      timeouts.delete(id)
    },
    destroy() {
      controller.abort()
      observers.forEach((o) => o.disconnect())
      frames.forEach((id) => cancelAnimationFrame(id))
      intervals.forEach(clearInterval)
      timeouts.forEach(clearTimeout)
    },
  }
  return scope
}
export function useEngines(...engines) {
  useEffect(() => {
    const scope = createScope()
    const cleanups = engines.map((init) => init(scope))
    return () => {
      scope.destroy()
      cleanups.forEach((fn) => {
        if (typeof fn === 'function') fn()
      })
    }
  }, engines)
}
