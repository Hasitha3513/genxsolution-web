export function initMotion(scope) {
  const root = document.documentElement,
    el = (s) => document.querySelector(s)
  const quiet = () => root.classList.contains('still')
  const tau = 2 * Math.PI,
    { sin, cos, pow, abs, min, max } = Math
  const clamp = (x) => min(1, max(0, x)),
    smooth = (a, b, x) => {
      const p = clamp((x - a) / (b - a))
      return p * p * (3 - 2 * p)
    }
  const mix = (a, b, t) => a + (b - a) * t
  let seed = 171532
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const normal = () => rand() + rand() + rand() - 1.5
  const fadeColor = (rgb, a) => 'rgba(' + rgb + ',' + a + ')'
  // Reuse small, pre-rendered point spread functions instead of making a gradient per star.
  function brush(rgb, flare = false) {
    const c = document.createElement('canvas'),
      sz = flare ? 144 : 48
    c.width = c.height = sz
    const g = c.getContext('2d'),
      h = sz / 2
    const halo = g.createRadialGradient(h, h, 0, h, h, h)
    for (const [offset, alpha] of [
      [0, 1],
      [0.07, 1],
      [0.13, 0.89],
      [0.2, 0.46],
      [0.32, 0.16],
      [0.55, 0.058],
      [1, 0],
    ])
      halo.addColorStop(offset, fadeColor(offset < 0.08 && flare ? '255,255,255' : rgb, alpha))
    g.fillStyle = halo
    g.fillRect(0, 0, sz, sz)
    if (flare) {
      g.globalCompositeOperation = 'lighter'
      g.translate(h, h)
      for (let i = 0; i < 2; i++) {
        const k = g.createLinearGradient(-h, 0, h, 0)
        k.addColorStop(0, fadeColor(rgb, 0))
        k.addColorStop(0.5, fadeColor(rgb, 0.96))
        k.addColorStop(1, fadeColor(rgb, 0))
        g.fillStyle = k
        g.beginPath()
        g.moveTo(-h, 0)
        g.lineTo(0, -2.3)
        g.lineTo(h, 0)
        g.lineTo(0, 2.3)
        g.fill()
        g.rotate(Math.PI / 2)
        g.scale(0.88, 0.75)
      }
    }
    return c
  }
  const palette = ['200,255,46', '244,255,182', '188,227,255', '255,255,255', '226,255,127', '255,219,157']
  const paint = palette.map((rgb) => brush(rgb)),
    sparks = palette.map((rgb) => brush(rgb, true))
  const haze = document.createElement('canvas')
  haze.width = haze.height = 160
  const hazeCtx = haze.getContext('2d'),
    air = hazeCtx.createRadialGradient(80, 80, 0, 80, 80, 80)
  air.addColorStop(0, '#f6ffd2')
  air.addColorStop(0.22, '#c7ff6f6e')
  air.addColorStop(0.52, '#b9f34722')
  air.addColorStop(1, '#a3e6ab00')
  hazeCtx.fillStyle = air
  hazeCtx.fillRect(0, 0, 160, 160)
  function pathSampler(paths) {
    const parts = []
    let total = 0
    for (const chain of paths) {
      for (let j = 1; j < chain.length; j++) {
        const a = chain[j - 1],
          b = chain[j],
          size = Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0))
        if (size > 0) {
          parts.push({ a, b, start: total, size })
          total += size
        }
      }
    }
    return (u) => {
      const v = u * total
      const part = parts.find((s) => v <= s.start + s.size) || parts[parts.length - 1],
        { a, b } = part
      const f = (v - part.start) / part.size
      return [mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2] || 0, b[2] || 0, f)]
    }
  }
  function outline(points) {
    return points.concat([points[0]])
  }
  const boxes = (x, y, z = 0, r = 0.065) => {
    const points = []
    ;[
      [x - r, y - r],
      [-x + r, y - r],
      [-x + r, -y + r],
      [x - r, -y + r],
    ].forEach(([cx, cy], i) => {
      for (let j = 0; j <= 7; j++) {
        const t = ((i + j / 7) * tau) / 4
        points.push([cx + r * cos(t), cy + r * sin(t), z])
      }
    })
    return outline(points)
  }
  const ring = (a, b, f) => Array.from({ length: 97 }, (_, i) => f(a + ((b - a) * i) / 96))
  const shapes = [
    pathSampler([
      boxes(0.93, 0.61),
      [
        [-0.93, -0.41],
        [0.93, -0.41],
      ],
      [
        [-0.81, -0.51],
        [-0.78, -0.51],
      ],
      [
        [-0.68, -0.51],
        [-0.65, -0.51],
      ],
      [
        [-0.55, -0.51],
        [-0.52, -0.51],
      ],
      [
        [-0.24, -0.11, 0.04],
        [-0.47, 0.1, 0.04],
        [-0.24, 0.31, 0.04],
      ],
      [
        [0.24, -0.11, 0.04],
        [0.47, 0.1, 0.04],
        [0.24, 0.31, 0.04],
      ],
      [
        [0.087, -0.19, 0.045],
        [-0.087, 0.39, 0.045],
      ],
    ]),
    pathSampler([
      boxes(0.446, 0.869, 0.07, 0.12),
      boxes(0.446, 0.869, -0.07, 0.12),
      [
        [-0.12, -0.755, 0.07],
        [0.12, -0.755, 0.07],
      ],
      [
        [-0.14, 0.74, 0.07],
        [0.14, 0.74, 0.07],
      ],
      boxes(0.162, 0.162, 0.084, 0.038),
    ]),
    pathSampler(
      [-0.36, 0, 0.36].map((offset) =>
        outline([
          [-0.98, offset, 0],
          [0, offset - 0.36, -0.65],
          [0.98, offset, 0],
          [0, offset + 0.36, 0.65],
        ]),
      ),
    ),
    pathSampler(
      Array.from({ length: 4 }, (_, i) =>
        ring(0, tau, (t) => {
          const a = (i * tau) / 8
          return [
            0.94 * cos(t) * cos(a) - 0.32 * sin(t) * sin(a),
            0.94 * cos(t) * sin(a) + 0.32 * sin(t) * cos(a),
            sin(t) * 0.47,
          ]
        }),
      ),
    ),
    pathSampler([
      [
        [-0.6, 0.52],
        ...ring(1.57, 4.75, (t) => [-0.61 + 0.34 * cos(t), 0.18 + 0.34 * sin(t)]),
        ...ring(-3.05, -0.2, (t) => [-0.065 + 0.551 * cos(t), -0.096 + 0.52 * sin(t)]),
        ...ring(-1.89, 1.57, (t) => [0.588 + 0.38 * cos(t), 0.14 + 0.38 * sin(t)]),
        [-0.6, 0.52],
      ],
    ]),
    pathSampler([
      boxes(0.88, 0.68),
      [
        [-0.88, -0.44],
        [0.88, -0.44],
      ],
      [
        [-0.38, -0.44],
        [-0.38, 0.68],
      ],
      [
        [0.06, -0.18, 0.06],
        [0.64, 0.06, 0.06],
        [0.37, 0.16, 0.06],
        [0.59, 0.42, 0.06],
        [0.48, 0.5, 0.06],
        [0.25, 0.24, 0.06],
        [0.13, 0.41, 0.06],
        [0.06, -0.18, 0.06],
      ],
    ]),
    pathSampler([
      boxes(0.71, 0.71),
      ...[-1, 1].flatMap((k) =>
        [-0.46, -0.23, 0, 0.23, 0.46].flatMap((t) => [
          [
            [t, k * 0.71],
            [t, k * 0.87],
          ],
          [
            [k * 0.71, t],
            [k * 0.87, t],
          ],
        ]),
      ),
      ...[0.14, 0.32, 0.51].map((r) => ring(-1, 1, (t) => [r * sin(t), 0.22 - r * cos(t), 0.05])),
    ]),
    pathSampler([
      outline([
        [-0.98, 0.52],
        [-0.81, -0.43],
        [-0.57, -0.58],
        [0.57, -0.58],
        [0.81, -0.43],
        [0.98, 0.52],
        [0.74, 0.63],
        [0.36, 0.22],
        [-0.36, 0.22],
        [-0.74, 0.63],
      ]),
      [
        [-0.68, -0.12],
        [-0.24, -0.12],
      ],
      [
        [-0.46, -0.34],
        [-0.46, 0.1],
      ],
      ...[0, 1, 2, 3].map((j) =>
        ring(0, tau, (t) => [
          0.46 + 0.19 * sin((j * tau) / 4) + 0.075 * sin(t),
          -0.12 + 0.19 * cos((j * tau) / 4) + 0.075 * cos(t),
        ]),
      ),
    ]),
    pathSampler([
      outline([
        [-0.82, -0.46],
        [-0.34, -0.46],
        [0.52, -0.86],
        [0.52, 0.46],
        [-0.34, 0.06],
        [-0.82, 0.06],
      ]),
      outline([
        [-0.69, 0.06],
        [-0.37, 0.06],
        [-0.17, 0.74],
        [-0.48, 0.74],
      ]),
      ...[-1, 0, 1].map((k) => [
        [0.65, -0.2 + k * 0.21],
        [0.95, -0.2 + k * 0.39],
      ]),
    ]),
    pathSampler(
      [-1, 1].flatMap((x) =>
        [-1, 1].map((y) =>
          boxes(0.34, 0.34, x * y * 0.18).map(([u, v, z]) => [u + x * 0.41, v + y * 0.41, z]),
        ),
      ),
    ),
  ]
  const loop = (u) => {
    const a = u * tau
    return [1.17 * cos(a), 0.515 * sin(2 * a), 0.32 * sin(a)]
  }
  function makePoint(i, type) {
    const u = rand(),
      kind = rand(),
      b = rand()
    const phase = rand() * tau,
      flow = rand(),
      spread = pow((i % 37) / 36, 4)
    let loc, amount, depth, colour, flare
    loc = type === 'loop' ? loop(u) : shapes[0](u)
    amount = 0.018 + 0.084 * spread
    depth = 0.062
    const v = rand()
    colour = v < 0.3 ? 0 : v < 0.47 ? 4 : v < 0.66 ? 1 : v < 0.8 ? 2 : v < 0.956 ? 3 : 5
    flare = b > 0.991
    if (flare && colour === 0) colour = 1
    return {
      u,
      phase,
      flow,
      loc,
      ox: normal() * amount,
      oy: normal() * amount,
      oz: normal() * depth,
      light: 0.24 + rand() * 0.65,
      size: 0.62 + 1.21 * rand() + pow(b, 9) * 4.4 + (flare ? 1.65 : 0),
      colour,
      flare,
      launch: rand(),
      spiral: tau * rand(),
      dist: rand() * 0.84 + 1.07,
      speed: rand() * 0.9 + 0.7,
    }
  }
  let dirty = true,
    changed = true,
    queued = 0,
    tPrev = 0,
    hidden = false
  const sceneList = []
  function invalidate() {
    dirty = true
    start()
  }
  function start() {
    if (!queued && !document.hidden && !hidden) queued = scope.requestAnimationFrame(tick)
  }
  class Scene {
    constructor(id, type, count) {
      this.canvas = el(id)
      this.surface = this.canvas.parentNode
      this.type = type
      this.ctx = this.canvas.getContext('2d', { alpha: true })
      this.live = false
      this.w = 0
      this.h = 0
      this.yaw = this.pitch = this.vx = this.vy = 0
      this.atX = this.atY = this.hoverX = this.hoverY = 0
      this.active = -1
      this.t = 0
      this.play = 2.7
      this.morphTime = 0
      this.selected = 0
      this.points = Array.from({ length: count }, (_, i) => makePoint(i, type))
      this.bind()
      sceneList.push(this)
      scope
        .observe(ResizeObserver, () => {
          changed = true
          invalidate()
        })
        .observe(this.surface)
      scope
        .observe(
          IntersectionObserver,
          ([e]) => {
            this.live = e.isIntersecting
            invalidate()
          },
          { rootMargin: '55px' },
        )
        .observe(this.surface)
    }
    dimensions() {
      const { width: w, height: h } = this.surface.getBoundingClientRect()
      if (!w || !h) return
      const res = min(devicePixelRatio || 1, w < 640 ? 1.75 : 1.45)
      this.w = w
      this.h = h
      if (this.canvas.width !== Math.round(w * res) || this.canvas.height !== Math.round(h * res)) {
        this.canvas.width = Math.round(w * res)
        this.canvas.height = Math.round(h * res)
        this.ctx.setTransform(res, 0, 0, res, 0, 0)
      }
    }
    reset(replay = false) {
      this.yaw = this.pitch = this.vx = this.vy = this.atX = this.atY = this.hoverX = this.hoverY = 0
      if (replay) this.play = 0
      invalidate()
    }
    bind() {
      const btn = this.surface
      btn.addEventListener('pointerdown', (e) => {
        if (!e.isPrimary || e.button !== 0) return
        btn.setPointerCapture(e.pointerId)
        this.active = e.pointerId
        this.px = e.clientX
        this.py = e.clientY
        this.last = e.timeStamp
        this.vx = this.vy = 0
      })
      btn.addEventListener('pointermove', (e) => {
        if (!e.isPrimary) return
        if (this.active === e.pointerId) {
          const dx = ((e.clientX - this.px) * 4.2) / min(this.w, this.h),
            dy = ((e.clientY - this.py) * 3.6) / min(this.w, this.h)
          const ms = max(10, e.timeStamp - this.last)
          this.yaw += dx
          this.pitch -= dy
          this.vx = (dx * 600) / ms
          this.vy = (-dy * 600) / ms
          this.last = e.timeStamp
          this.px = e.clientX
          this.py = e.clientY
          this.play = 3
          invalidate()
        } else if (!quiet() && e.pointerType !== 'touch') {
          const rect = btn.getBoundingClientRect()
          this.atX = (e.clientX - rect.left) / this.w - 0.5
          this.atY = (e.clientY - rect.top) / this.h - 0.5
        }
      })
      const up = (e) => {
        if (this.active !== e.pointerId) return
        this.active = -1
        if (quiet() || e.timeStamp - this.last > 80 || e.type === 'pointercancel') this.vx = this.vy = 0
        invalidate()
      }
      ;['pointercancel', 'pointerup', 'lostpointercapture'].forEach((s) => btn.addEventListener(s, up))
      btn.addEventListener('pointerleave', () => {
        this.atX = this.atY = 0
      })
      btn.addEventListener('keydown', (e) => {
        const turn = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]
        if (turn) {
          e.preventDefault()
          this.play = 3
          this.yaw += turn[0] * 0.24
          this.pitch += turn[1] * 0.24
          this.vx = this.vy = 0
          invalidate()
        }
        if (e.key === 'Home') {
          e.preventDefault()
          this.reset()
        }
      })
      btn.addEventListener('click', (e) => {
        if (e.detail === 0) this.reset(!quiet())
      })
      btn.addEventListener('dblclick', () => this.reset())
    }
    select(index) {
      if (this.selected === index) return
      this.selected = index
      this.morphTime = quiet() ? 1 : 0
      for (const p of this.points) {
        p.from = p.loc.slice()
        p.to = shapes[index](p.u)
        if (quiet()) p.loc = p.to.slice()
      }
      this.reset()
    }
    render(dt) {
      const { ctx: g, w, h, points } = this,
        inf = this.type === 'loop'
      if (!w || !h || !this.live) return
      this.t += dt
      this.play += dt
      const t = this.t,
        still = quiet()
      if (this.active < 0 && !still) {
        this.yaw += min(3, max(-3, this.vx)) * dt
        this.pitch += min(3, max(-3, this.vy)) * dt
        this.vx *= Math.exp(-5.2 * dt)
        this.vy *= Math.exp(-5.2 * dt)
      }
      this.hoverX += (this.atX - this.hoverX) * min(1, dt * 5.3)
      this.hoverY += (this.atY - this.hoverY) * min(1, dt * 5.3)
      const yaw = this.yaw + 0.31 * sin(t * 0.52) + this.hoverX * 0.37
      const pitch = this.pitch + 0.129 * cos(t * 0.71) + this.hoverY * 0.24
      const ca = cos(yaw),
        sa = sin(yaw),
        cb = cos(pitch),
        sb = sin(pitch)
      const radius = min(w * (inf ? 0.344 : 0.445), h * (inf ? 0.71 : 0.465)),
        midX = w / 2,
        midY = h / 2
      const scale = min(1.32, max(0.39, pow(radius / 322, 0.71)))
      g.clearRect(0, 0, w, h)
      g.globalCompositeOperation = 'lighter'
      const blending = this.morphTime < 1 && this.type === 'service'
      if (blending) this.morphTime = still ? 1 : min(1, this.morphTime + dt * 1.15)
      const n = points.length
      const sweep = (t * 0.093) % 1
      for (let i = 0; i < n; i++) {
        const p = points[i]
        if (blending && p.from) {
          const f = smooth(p.launch * 0.21, 0.75 + p.launch * 0.23, this.morphTime)
          for (let j = 0; j < 3; j++) p.loc[j] = mix(p.from[j], p.to[j], f)
        }
        let [x, y, z] = p.loc
        if (inf) {
          const phi = p.u * tau + t * 0.26
          x = 1.17 * cos(phi)
          y = 0.515 * sin(2 * phi)
          z = 0.32 * sin(phi)
        }
        const oscillation = sin(p.phase + t * p.speed),
          spark = cos(p.phase + t * p.speed * 0.67)
        x += p.ox + oscillation * 0.006
        y += p.oy + spark * 0.005
        z += p.oz + oscillation * 0.019
        const rotX = x * ca + z * sa,
          z1 = z * ca - x * sa
        const rotY = y * cb - z1 * sb,
          depth = y * sb + z1 * cb
        const perspective = 3.85 / (3.85 - depth)
        const xx = midX + rotX * radius * perspective,
          yy = midY + rotY * radius * perspective
        if (xx < -32 || xx > w + 32 || yy < -32 || yy > h + 32) continue
        const offset = abs(p.u - sweep)
        const pulse = max(0, 1 - min(offset, 1 - offset) * 29)
        const scint = 0.78 + 0.22 * oscillation
        const size = scale * perspective * p.size * (scint + pulse * 0.34)
        const alpha = clamp(p.light * (1.05 + depth * 0.45 + pulse * 0.54) * (0.8 + 0.2 * spark))
        if (p.flare) {
          g.globalAlpha = 0.115 * alpha
          let fog = size * 14
          g.drawImage(haze, xx - fog / 2, yy - fog / 2, fog, fog)
        }
        g.globalAlpha = alpha
        const width = size * 5.6
        g.drawImage(
          p.flare ? sparks[p.colour] : paint[p.colour],
          xx - width / 2,
          yy - width / 2,
          width,
          width,
        )
      }
      g.globalAlpha = 1
      g.globalCompositeOperation = 'source-over'
    }
  }
  const illustration = new Scene('#serviceArt', 'service', 2350)
  new Scene('#aboutArt', 'loop', 1800)
  const details = [...document.querySelectorAll('.listing details')]
  details.forEach((d, i) =>
    d.addEventListener('toggle', () => {
      if (d.open) illustration.select(Number(d.dataset.shape))
    }),
  )
  illustration.select(Number(details[0].dataset.shape))
  function tick(now) {
    queued = 0
    if (hidden || document.hidden) return
    if (changed) {
      sceneList.forEach((s) => s.dimensions())
      changed = false
    }
    const elapsed = now - tPrev
    if (!dirty && elapsed < 1000 / 52) {
      start()
      return
    }
    const dt = quiet() ? 0 : min(0.065, elapsed / 1000)
    dirty = false
    tPrev = now
    for (const scene of sceneList) if (scene.live) scene.render(dt)
    if (!quiet() && sceneList.some((s) => s.live)) start()
  }
  scope.listen(window, 'motionchange', invalidate)
  scope.listen(window, 'resize', () => {
    changed = true
    invalidate()
  })
  scope.listen(document, 'visibilitychange', invalidate)
  const syncDialogs = () => {
    hidden = !!document.querySelector('dialog[open]')
    if (!hidden) invalidate()
  }
  const observer = scope.observe(MutationObserver, syncDialogs)
  document
    .querySelectorAll('dialog')
    .forEach((d) => observer.observe(d, { attributes: true, attributeFilter: ['open'] }))
  syncDialogs()
}
