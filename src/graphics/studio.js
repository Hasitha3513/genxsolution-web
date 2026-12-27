import { icon } from '../layout/icons.jsx'
export function initStudio(scope) {
  const { $, all, ui } = scope,
    brief = $('#brief')
  const navLinks = all('#nav a').filter((a) => a.hash || a.dataset.section || a.pathname === '/services/')
  function markScroll() {
    const over = $('.panorama').getBoundingClientRect().bottom > 100
    $('#header').classList.toggle('over-photo', over)
    $('#header').classList.toggle('scrolled', scrollY > 20 && !over)
    const sel = navLinks
      .filter(
        (a) =>
          $(a.dataset.section || a.hash || '#services').getBoundingClientRect().top < innerHeight * 0.43 ||
          scrollY + innerHeight >= document.body.offsetHeight - 3,
      )
      .pop()
    navLinks.forEach((a) => a.classList.toggle('current', a === sel))
  }
  scope.listen(window, 'resize', markScroll)
  scope.listen(window, 'scroll', markScroll, { passive: true })
  markScroll()
  const io = scope.observe(
    IntersectionObserver,
    (entries) =>
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.remove('pending')
          io.unobserve(e.target)
        }
      }),
    { rootMargin: '0px 0px -3%' },
  )
  all('.reveal').forEach((el) => {
    if (el.getBoundingClientRect().top > innerHeight) {
      el.classList.add('pending')
      io.observe(el)
    }
  })
  all('.listing details').forEach(
    (el) =>
      (el.ontoggle = () => {
        if (el.open)
          all('.listing details').forEach((other) => {
            if (other !== el) other.open = false
          })
      }),
  )
  scope.listen(brief, 'close', wake)
  // Perspective projection for orbit trails, star positions and interactive lighting.
  const canvas = $('#field'),
    ctx = canvas.getContext('2d'),
    stage = $('#studio')
  let W = 0,
    H = 0,
    cx = 0,
    cy = 0,
    r = 0,
    fit = 1,
    clock = 0,
    prev = 0,
    frameId = 0,
    visible = true,
    tx = 0,
    ty = 0,
    mx = 0,
    my = 0,
    lightX = 0,
    lightY = 0,
    light = 0,
    hover = false
  const reduced = matchMedia('(prefers-reduced-motion:reduce)'),
    tau = Math.PI * 2
  function paused() {
    return ui.classList.contains('still')
  }
  function setPaused(v) {
    ui.classList.toggle('still', v)
    for (const control of [$('#motion'), $('#starPause')]) {
      control.innerHTML = icon(v ? 'play' : 'pause')
      control.setAttribute('aria-label', v ? 'Play motion' : 'Pause motion')
      control.title = v ? 'Play motion' : 'Pause motion'
    }
    window.dispatchEvent(new Event('motionchange'))
    wake()
  }
  $('#motion').onclick = $('#starPause').onclick = () => setPaused(!paused())
  scope.listen(reduced, 'change', (e) => setPaused(e.matches))
  let seed = 17433
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const stars = Array.from({ length: 430 }, () => [random(), random(), random(), random() * tau, random()])
  scope.resizeField = resizeField
  function resizeField() {
    W = stage.clientWidth
    H = stage.clientHeight
    fit = Math.min(devicePixelRatio, 1.65)
    canvas.width = Math.round(W * fit)
    canvas.height = Math.round(H * fit)
    ctx.setTransform(fit, 0, 0, fit, 0, 0)
    const box = $('#turnX').getBoundingClientRect(),
      origin = stage.getBoundingClientRect()
    cx = box.left - origin.left + box.width * 0.51
    cy = box.top - origin.top + box.height * 0.5
    r = Math.min(box.height, box.width * 0.79) * 0.5
    wake()
  }
  function glow(x, y, size, color, alpha) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, size)
    g.addColorStop(0, color)
    g.addColorStop(1, 'transparent')
    ctx.globalAlpha = alpha
    ctx.fillStyle = g
    ctx.fillRect(x - size, y - size, 2 * size, 2 * size)
  }
  function ellipsePoint(t, axis, tilt, radius) {
    const a = radius * Math.cos(t),
      b = radius * Math.sin(t),
      depth = b * Math.sin(tilt)
    const p = (4.8 * r) / (4.8 * r + depth),
      q = b * Math.cos(tilt)
    return [
      cx + (a * Math.cos(axis) - q * Math.sin(axis)) * p,
      cy + (a * Math.sin(axis) + q * Math.cos(axis)) * p,
      depth,
    ]
  }
  function orbit(time, i) {
    const rad = r * (1.47 + 0.21 * i),
      angle = -0.43 + 0.1 * i + 0.04 * my,
      tilt = 1.22 + 0.12 * i + 0.07 * mx
    const get = (t) => ellipsePoint(t, angle, tilt, rad)
    const base = time * (i ? 0.23 : 0.32) + i * 2.7 - 0.18
    ctx.lineWidth = 0.8
    ctx.beginPath()
    for (let j = 0; j <= 150; j++) {
      const [x, y, z] = get((j / 150) * tau)
      if (!j || (z > 0 && Math.hypot(x - cx, y - cy) < r * 0.96)) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = i ? '#d6f9ad' : '#dbfc85'
    ctx.globalAlpha = i ? 0.09 : 0.17
    ctx.stroke()
    for (let k = 0; k < 2; k++) {
      let phase = base + k * Math.PI
      const [x, y, z] = get(phase)
      if (z > 0 && Math.hypot(x - cx, y - cy) < r * 1.06) continue
      for (let j = 0; j < 18; j++) {
        const [sx, sy] = get(phase - j * 0.015),
          [ex, ey] = get(phase - (j + 1) * 0.015)
        ctx.globalAlpha = 0.65 * (1 - j / 18)
        ctx.beginPath()
        ctx.moveTo(sx, sy)
        ctx.lineTo(ex, ey)
        ctx.stroke()
      }
      glow(x, y, 12, '#baec14', 0.5)
      ctx.fillStyle = '#edff99'
      ctx.globalAlpha = 0.94
      ctx.beginPath()
      ctx.arc(x, y, 1.75, 0, tau)
      ctx.fill()
    }
  }
  function draw(t) {
    ctx.clearRect(0, 0, W, H)
    ctx.globalCompositeOperation = 'lighter'
    if (r && W > 740) {
      orbit(t, 0)
      orbit(t, 1)
    }
    const count = W < 740 ? 155 : 365
    for (let j = 0; j < count; j++) {
      const [u, v, z0, phase, sz] = stars[j]
      const depth = 0.65 + ((z0 + 1 - ((t * 0.018) % 1)) % 1) * 1.35,
        scale = 1 / depth
      let x = (u - 0.5) * W * 1.7 * scale + W * 0.5 + mx * 12 * scale
      let y = (v - 0.5) * H * 1.7 * scale + H * 0.5 + my * 10 * scale
      if (x < 0 || x > W || y < 0 || y > H) continue
      let alpha = (0.46 + 0.38 * Math.sin(t * 0.9 + phase)) * Math.sin(((depth - 0.65) / 1.35) * Math.PI)
      {
        const d = Math.hypot(x - cx, y - cy) / Math.max(r, 1)
        if (d < 0.74 || d > 2.2) alpha *= 0.19
        if (W > 740 && x < W * 0.49) alpha *= 0.2
        if (W <= 740 && y < cy - r) alpha *= 0.22
      }
      const size = (sz * 1.45 + 0.42) * scale
      ctx.globalAlpha = Math.max(0, alpha * 0.9)
      ctx.fillStyle = j % 3 === 0 ? '#daff68' : '#ebefff'
      ctx.fillRect(x, y, size, size)
      if (sz > 0.92 && alpha > 0.35) glow(x, y, 6, ctx.fillStyle, alpha * 0.32)
    }
    if (light > 0.01) glow(lightX, lightY, Math.min(230, W * 0.19), '#cee962', 0.09 * light)
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
  }
  function tick(time) {
    frameId = 0
    if (
      document.hidden ||
      !visible ||
      document.querySelector('dialog[open]') ||
      stage.hasAttribute('data-intro')
    )
      return
    if (!paused() && time - prev < 1000 / 45) {
      frameId = scope.requestAnimationFrame(tick)
      return
    }
    const dt = prev ? Math.min(time - prev, 50) : 0
    prev = time
    if (!paused()) clock += dt * 0.001
    mx += (tx - mx) * 0.08
    my += (ty - my) * 0.08
    light += ((hover ? 1 : 0) - light) * 0.09
    draw(clock)
    if (!paused()) frameId = scope.requestAnimationFrame(tick)
  }
  function wake() {
    if (!frameId) {
      prev = 0
      frameId = scope.requestAnimationFrame(tick)
    }
  }
  stage.addEventListener(
    'pointermove',
    (e) => {
      if (paused() || e.pointerType === 'touch') return
      const b = stage.getBoundingClientRect()
      lightX = e.clientX - b.left
      lightY = e.clientY - b.top
      tx = lightX / W - 0.5
      ty = lightY / H - 0.5
      hover = true
    },
    { passive: true },
  )
  stage.addEventListener('pointerleave', () => {
    tx = 0
    ty = 0
    hover = false
  })
  scope
    .observe(IntersectionObserver, (entries) => {
      visible = entries[0].isIntersecting
      wake()
    })
    .observe(stage)
  scope.observe(ResizeObserver, resizeField).observe(stage)
  scope.listen(document, 'visibilitychange', wake)
  document.fonts.ready.then(() => {
    if (stage.isConnected) resizeField()
  })
  scope.listen(window, 'resize', resizeField)
  setPaused(paused())
  resizeField()
}
