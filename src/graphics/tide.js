/* Tide Rush. The gallery, game and project film share one procedural renderer. */
const Tide = (() => {
  'use strict'
  const { sin, cos, PI, exp } = Math,
    clamp = (v, a = -1, b = 1) => Math.min(b, Math.max(a, v))
  const gateTime = (i) => 2.6 + i * 1.76 - 0.019 * i * i
  const count = Array.from({ length: 30 }, (_, i) => gateTime(i)).filter((v) => v < 29.9).length
  function course(random = Math.random) {
    const result = [0]
    for (let i = 1; i < count; i++) {
      const next = result[i - 1] === 0 ? (random() > 0.5 ? 1 : -1) : random() < 0.54 ? 0 : -result[i - 1]
      result.push(next)
    }
    return result
  }
  function render(canvas, t, boat, tilt, track, notice = '', flash = 0) {
    const c = canvas.getContext('2d')
    c.save()
    c.scale(canvas.width / 1024, canvas.height / 576)
    const rect = (x, y, w, h, a) => {
      c.fillStyle = a
      c.fillRect(x, y, w, h)
    }
    const orb = (x, y, rx, ry, a) => {
      c.beginPath()
      c.ellipse(x, y, rx, ry, 0, 0, PI * 2)
      c.fillStyle = a
      c.fill()
    }
    const grad = (y, h, ...cs) => {
      const g = c.createLinearGradient(0, y, 0, h)
      cs.forEach((a, i) => g.addColorStop(i / (cs.length - 1), a))
      return g
    }
    function path(pts, col, w = 0) {
      c.beginPath()
      c.moveTo(pts[0], pts[1])
      for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1])
      if (w) {
        c.lineWidth = w
        c.strokeStyle = col
        c.stroke()
      } else {
        c.closePath()
        c.fillStyle = col
        c.fill()
      }
    }
    const seed = (n) => Math.abs(sin(n * 549.23) * 479.185) % 1
    const sunX = 600 - boat * 13
    rect(0, 0, 1024, 202, grad(0, 201, '#121644', '#463580', '#bd4f94', '#ff8c65', '#ffda7b'))
    const haze = c.createRadialGradient(sunX, 174, 12, sunX, 174, 235)
    haze.addColorStop(0, '#fff5bd')
    haze.addColorStop(0.32, '#ffae5b8c')
    haze.addColorStop(1, '#ff743900')
    rect(0, 0, 1024, 201, haze)
    orb(sunX, 179, 54, 54, '#fff7c8')
    for (let i = 0; i < 24; i++)
      rect(
        ((i * 221 + t * (2 + (i % 2))) % 1260) - 211,
        45 + seed(i) * 146,
        72 + 100 * seed(i + 1),
        2 + 3 * seed(i + 3),
        '#ffe7f237',
      )
    // Layered volcanic headlands and passing palms.
    for (let r = 0; r < 3; r++)
      for (const side of [-1, 1]) {
        c.save()
        c.translate(side === -1 ? 0 : 1024, 0)
        c.scale(-side, 1)
        const end = 466 - r * 98 + (side > 0 ? -52 : 4) + boat * side * (8 + r * 11) + 15 * sin(0.5 * t + r),
          color = ['#965489', '#462e68', '#101e42'][r]
        let rock = [0, 207]
        for (let x = 0; x < end; x += 5) {
          let a = 1 - x / end,
            h = (55 + r * 40 + 50 * sin(x / 39 + r * 2) + 16 * sin(x / 11 + r) + 10 * seed(x + r)) * a
          rock.push(x, 202 - h)
        }
        rock.push(end + 18, 206)
        path(rock, color)
        if (r === 2)
          for (let p = 0; p < 4; p++) {
            const x = end * (0.17 + p * 0.18),
              y = 197 - 25 * (3 - p),
              h = 65 + 28 * seed(p),
              lean = h * (p % 2 ? 0.24 : -0.09)
            path(
              [
                x - 6,
                y + 10,
                x + lean * 0.28,
                y - h * 0.49,
                x + lean,
                y - h,
                x + lean + 3,
                y - h,
                x + 7,
                y + 10,
              ],
              color,
            )
            for (let f = 0; f < 9; f++) {
              const dx = cos(f * 2.4) * 45,
                dy = sin(f * 2.4) * 28
              c.beginPath()
              c.moveTo(x + lean, y - h)
              c.quadraticCurveTo(x + lean + dx * 0.56, y - h + dy * 0.45 - 24, x + lean + dx, y - h + dy + 9)
              c.quadraticCurveTo(x + lean + dx * 0.51, y - h + dy * 0.45 - 9, x + lean, y - h)
              c.fillStyle = color
              c.fill()
            }
          }
        c.restore()
      }
    rect(0, 202, 1024, 374, grad(202, 576, '#936895', '#215a8c', '#0a4271', '#06244d', '#081535'))
    for (let i = 0; i < 430; i++) {
      const z = (seed(i) + t * 0.43) % 1,
        q = z * z,
        y = 203 + q * 377
      let dx = (seed(i + 911) - 0.5) * (90 + q * 322)
      if (i < 110) rect(sunX + dx - 8, y, 9 + 24 * q, 1 + q * 3, '#ffae8570')
      else
        rect(
          (i * 139.12 + sin(i + q * 8) * 34) % 1024,
          y,
          q * 72 + 5,
          1 + 2 * q,
          i % 3 ? '#7ed9ff38' : '#0e1b454d',
        )
    }
    for (const l of [-1.5, -0.5, 0.5, 1.5]) {
      for (let m = 0; m < 19; m++) {
        const z = (m / 19 + t * 0.62) % 1,
          q = z ** 3,
          v = (z + 0.014) ** 3,
          X = l * 352
        path(
          [512 + X * q, 202 + 374 * q, 512 + X * v, 202 + 374 * v],
          Math.abs(l) > 1 ? '#94fffdba' : '#fffbf875',
          1 + 5 * q,
        )
      }
    }
    for (let i = track.length - 1; i >= 0; i--) {
      const gap = gateTime(i) - t
      if (gap < -0.18 || gap > 5.1) continue
      const q = 1 / (1 + gap * 1.37),
        x = 512 + track[i] * 246 * q,
        y = 202 + 259 * q
      c.save()
      c.translate(x, y)
      c.scale(q, q)
      c.globalAlpha = clamp((5.1 - gap) * 0.62, 0, 1)
      const hue = gap > 0 ? '#6efbff' : '#ffdf81'
      for (const s of [-1, 1]) {
        const x = s * 99
        orb(x, 0, 22, 6, '#081d3f')
        rect(x - 8, -115, 16, 113, '#092555')
        rect(x - 7, -89, 14, 28, '#ff5e1d')
        rect(x - 3, -114, 6, 108, '#fff9d6')
        orb(x, -115, 11, 11, hue)
        path([x - 4, 6, x + 4, 6, x + 30 * s, 73, x + 15 * s, 73], '#73feff77')
      }
      c.shadowBlur = 12
      c.shadowColor = hue
      c.beginPath()
      c.arc(0, -94, 99, Math.PI, 2 * Math.PI)
      c.strokeStyle = hue
      c.lineWidth = 11
      c.stroke()
      c.lineWidth = 3
      c.strokeStyle = '#fff'
      c.stroke()
      c.restore()
    }
    c.save()
    c.translate(512 + boat * 246, 463 + sin(15 * t) * 2)
    c.rotate(tilt * 0.12)
    orb(0, 9, 96, 16, '#082340a1')
    for (let j of [-1, 1]) {
      path([j * 42, -13, j * 88, -5, j * 231, 119, j * 130, 121], '#a8fcff52')
      for (let n = 0; n < 72; n++) {
        const q = (seed(n) + t * 1.9) % 1,
          x = j * (56 + q * (66 + seed(n + 2) * 130)),
          y = q * 154 - 112 * sin(q * PI) * seed(n + 4)
        path([x, y, x + j * (q * 32 + 5), y + q * 29], '#d8ffffa9', seed(n) * 4 + 1)
      }
    }
    path([-86, -8, -32, -75, 0, -100, 32, -75, 86, -8, 55, 23, -55, 23], '#ff5a14')
    path([-77, -18, -28, -72, 0, -98, 28, -72, 77, -18, 0, 0], '#e9fbff')
    path([-43, -41, -17, -83, 17, -83, 43, -41, 28, -23, -28, -23], grad(-80, -22, '#1f3c68', '#061328'))
    path([-87, -13, 0, -4, 87, -13, 54, 24, -54, 24], '#091933')
    path([-79, -7, 0, 4, 79, -7], '#75fbff', 5)
    for (const s of [-1, 1]) {
      orb(s * 36, 13, 18, 11, '#37b7de')
      orb(s * 36, 13, 13, 8, 'white')
      path([s * 33, 18, s * 48, 18, s * 84, 140, s * 33, 140], grad(15, 120, '#85ffffcc', '#45dfff00'))
    }
    c.restore()
    if (notice && flash > 0) {
      c.globalAlpha = flash
      c.font = 'bold 45px DM,Arial'
      c.fillStyle = '#fff'
      c.textAlign = 'center'
      c.shadowColor = '#071023'
      c.shadowBlur = 12
      c.fillText(notice, 512, 104 - (1 - flash) * 30)
    }
    c.restore()
  }
  function bind({ $, all, icon, scope, onBest }) {
    const modal = $('#px-race'),
      surface = $('#tr-track'),
      message = $('#tr-message'),
      pause = $('#tr-pause'),
      resume = $('#tr-resume'),
      controls = all('[data-lane]')
    let playing = false,
      stamp = 0,
      time = 0,
      lane = 0,
      x = 0,
      score = 0,
      cleared = 0,
      streak = 0,
      gate = 0,
      frame = 0,
      feedback = '',
      flash = 0,
      track = [],
      best = 0
    try {
      best = +localStorage.getItem('gx-tide-best') || 0
    } catch {}
    function steer(n) {
      lane = clamp(n)
      controls.forEach((b) => b.setAttribute('aria-pressed', +b.dataset.lane === lane))
    }
    function hud() {
      $('#tr-clock').textContent = Math.ceil(30 - time) + ' s'
      $('#tr-score').textContent = score + ' pts'
    }
    function stop(finish = false) {
      playing = false
      scope.cancelAnimationFrame(frame)
      message.hidden = false
      pause.disabled = finish
      pause.innerHTML = icon('play')
      pause.setAttribute('aria-label', 'Resume game')
      if (finish) {
        best = Math.max(best, score)
        try {
          localStorage.setItem('gx-tide-best', String(best))
        } catch {}
        onBest?.(best)
      }
      $('#tr-result').textContent = finish ? score + ' points' : 'Race paused'
      $('#tr-caption').textContent = finish
        ? cleared + ' of ' + count + ' gates · Best ' + best + ' pts'
        : 'Steer through the glowing gates'
      resume.textContent = finish ? 'Race again' : 'Resume'
      resume.focus({ preventScroll: true })
    }
    function tick(now) {
      if (!playing) return
      const dt = Math.min((now - stamp) / 1000, 0.1)
      stamp = now
      time = Math.min(30, time + dt)
      flash = Math.max(0, flash - dt * 1.6)
      x += (lane - x) * (1 - exp(-dt * 13))
      if (gate < count && time >= gateTime(gate)) {
        if (Math.abs(track[gate] - x) < 0.37) {
          cleared++
          streak++
          const plus = 100 + Math.min(streak - 1, 5) * 20
          score += plus
          feedback = '+' + plus
        } else {
          streak = 0
          feedback = 'Miss'
        }
        flash = 1
        gate++
        $('#tr-speak').textContent = feedback + ' · ' + score + ' points'
      }
      render(surface, time, x, lane - x, track, feedback, flash)
      hud()
      if (time >= 30) stop(true)
      else frame = scope.requestAnimationFrame(tick)
    }
    function run() {
      if (playing) return
      if (time >= 30 || !track.length) {
        track = course()
        time = x = score = cleared = streak = gate = flash = 0
        steer(0)
      }
      message.hidden = true
      playing = true
      pause.disabled = false
      pause.innerHTML = icon('pause')
      pause.setAttribute('aria-label', 'Pause game')
      stamp = performance.now()
      frame = scope.requestAnimationFrame(tick)
      hud()
      surface.focus({ preventScroll: true })
    }
    function open() {
      track = []
      modal.showModal()
      run()
    }
    surface.tabIndex = 0
    pause.onclick = () => (playing ? stop() : run())
    resume.onclick = run
    controls.forEach(
      (b) =>
        (b.onclick = () => {
          if (playing) steer(+b.dataset.lane)
        }),
    )
    function pointer(e) {
      if (!playing) return
      const r = surface.getBoundingClientRect()
      steer(Math.floor(((e.clientX - r.left) / r.width) * 3) - 1)
    }
    surface.onpointerdown = (e) => {
      surface.setPointerCapture(e.pointerId)
      pointer(e)
    }
    surface.onpointermove = (e) => {
      if (e.buttons) pointer(e)
    }
    modal.onkeydown = (e) => {
      if (e.key === ' ' && (e.target === surface || controls.includes(e.target))) {
        e.preventDefault()
        if (playing) stop()
        else run()
        return
      }
      const d = { a: -1, d: 1, arrowleft: -1, arrowright: 1 }[e.key.toLowerCase()]
      if (d && playing) {
        e.preventDefault()
        if (!e.repeat) steer(lane + d)
        surface.focus({ preventScroll: true })
      }
    }
    modal.onclose = () => {
      playing = false
      scope.cancelAnimationFrame(frame)
    }
    scope.listen(document, 'visibilitychange', () => {
      if (document.hidden && playing) stop()
    })
    scope.listen(window, 'blur', () => {
      if (playing) stop()
    })
    return { open, best: () => best, preview: (canvas) => render(canvas, 1.77, 0, 0, [0, 1, -1]) }
  }
  return { render, bind, course, count }
})()
export default Tide
