import { course, draw } from '../graphics/flight.js'
export function initFlight(scope) {
  const { $, all } = scope,
    button = $('#run-lab'),
    out = (s) => {
      $('#answer').textContent = s
    }
  const panel = $('#hands-on'),
    canvas = $('#course'),
    ctx = canvas.getContext('2d'),
    lanes = all('[data-lane]')
  let elapsed = 0,
    x = 0,
    target = 0,
    score = 0,
    crossed = 0,
    stamp = 0,
    phase = 'ready',
    frame = 0,
    drag = null
  const clamp = (v) => Math.min(0.96, Math.max(-0.96, v))
  function steer(pos) {
    target = clamp(pos)
    lanes.forEach((b) => b.setAttribute('aria-pressed', Number(b.dataset.lane) === Math.round(target / 0.64)))
    if (phase === 'ready') {
      x = target
      draw(ctx, 0, x, 0, 0)
    }
  }
  function setPhase(v) {
    phase = v
    button.textContent = {
      run: 'Pause flight',
      ready: 'Start flight',
      paused: 'Resume flight',
      done: 'Fly again',
    }[v]
    out(
      v === 'done'
        ? score + ' of 3 gates cleared'
        : v === 'run'
          ? 'Flying · ' + score + ' gates cleared'
          : v === 'paused'
            ? 'Flight paused'
            : 'Ready for takeoff',
    )
  }
  function tick(now) {
    if (phase !== 'run') return
    const dt = Math.max(0, Math.min(0.064, (now - stamp) / 1000))
    stamp = now
    elapsed += dt
    x += (target - x) * (1 - Math.exp(-dt * 7.8))
    if (crossed < 3 && elapsed >= (crossed + 1) * 2.5) {
      const hit = Math.abs(x - course[crossed]) < 0.295
      crossed++
      if (hit) score++
      out('Gate ' + crossed + (hit ? ' cleared' : ' missed') + ' · Score ' + score)
    }
    if (elapsed >= 8.1) setPhase('done')
    draw(ctx, elapsed, x, (target - x) * 1.6, score, phase === 'done')
    if (phase === 'run') frame = scope.requestAnimationFrame(tick)
  }
  function pause() {
    if (phase === 'run') {
      scope.cancelAnimationFrame(frame)
      setPhase('paused')
    }
  }
  button.onclick = () => {
    if (phase === 'run') return pause()
    if (phase === 'done') {
      elapsed = x = score = crossed = 0
      steer(0)
    }
    setPhase('run')
    stamp = performance.now()
    frame = scope.requestAnimationFrame(tick)
    canvas.focus({ preventScroll: true })
  }
  lanes.forEach((b) => (b.onclick = () => steer(0.64 * Number(b.dataset.lane))))
  panel.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault()
      if (!e.repeat)
        steer(Math.max(-1, Math.min(1, Math.round(target / 0.64) + (e.key === 'ArrowRight' ? 1 : -1))) * 0.64)
    }
  })
  function follow(e) {
    const r = canvas.getBoundingClientRect()
    steer((((e.clientX - r.left) / r.width - 0.5) * 960) / 334)
  }
  canvas.onpointerdown = (e) => {
    drag = e.pointerId
    canvas.setPointerCapture(drag)
    follow(e)
  }
  canvas.onpointermove = (e) => {
    if (drag === e.pointerId) follow(e)
  }
  canvas.onlostpointercapture = () => (drag = null)
  scope.listen(document, 'visibilitychange', () => {
    if (document.hidden) pause()
  })
  scope
    .observe(IntersectionObserver, ([e]) => {
      if (!e.isIntersecting) pause()
    })
    .observe(canvas)
  const watch = scope.observe(MutationObserver, () => {
    if ($('dialog[open]')) pause()
  })
  all('dialog').forEach((d) => watch.observe(d, { attributes: true, attributeFilter: ['open'] }))
  steer(0)
  setPhase('ready')
}
