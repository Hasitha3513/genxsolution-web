import Tide from '../graphics/tide.js'
import { range } from './ui.jsx'
export const games = [
  [
    'game',
    'Tide Rush',
    'Boat racing',
    '30 sec',
    '#76f2ff',
    'Steer through glowing gates. Use A and D, the arrow keys or tap a lane to race the coast.',
  ],
  [
    'orbit',
    'Orbit Breaker',
    'Space shooter',
    '40 sec',
    '#cfabff',
    'Drag or use arrow keys to dodge asteroids. Your ship fires automatically. Protect all three shields.',
  ],
  [
    'jump',
    'Canopy Run',
    'Endless runner',
    'Survival',
    '#cafc77',
    'Jump over ruins and collect energy rings. Tap or press Space twice for a double jump.',
  ],
  [
    'gems',
    'Prism Pop',
    'Puzzle',
    '20 moves',
    '#f5a9ff',
    'Clear groups of two or more touching gems. Tap a group or move with arrows and press Space. Bigger groups score more.',
  ],
  [
    'rally',
    'Neon Rally',
    'Air hockey',
    'First to 5',
    '#76efff',
    'Move the cyan paddle with your pointer or arrow keys. Defend the left goal and score five to win.',
  ],
]

export function createArcade(scope, onScore) {
  const { $, all } = scope
  const race = Tide.bind({ scope, $, all, icon: (k) => (k === 'pause' ? 'Ⅱ' : '▶') })
  const modal = $('#console'),
    surface = $('#display'),
    c = surface.getContext('2d'),
    end = $('#end')
  const kBest = (i) => 'genx-arcade-' + games[i][0],
    best = (i) => {
      if (!i) return race.best()
      try {
        return +localStorage.getItem(kBest(i)) || 0
      } catch {
        return 0
      }
    }
  let mode = 0,
    running = false,
    ended = false,
    state,
    elapsed,
    stamp,
    raf,
    score,
    keys = {},
    sparks = []
  const { min, max, abs, hypot, sin, cos, PI, random, floor } = Math,
    clamp = (v, low, high) => max(low, min(high, v)),
    rand = (n) => floor(random() * n)
  const xDir = () => Number(!!(keys.arrowright || keys.d)) - Number(!!(keys.arrowleft || keys.a)),
    yDir = () => Number(!!(keys.arrowdown || keys.s)) - Number(!!(keys.arrowup || keys.w))

  function pick(i) {
    onScore(i, best(i))
  }
  function launch(selected) {
    mode = selected
    if (!mode) {
      race.open()
      return
    }
    $('#gamename').textContent = games[mode][1]
    $('#how').textContent = games[mode][5]
    surface.setAttribute('aria-label', games[mode][5])
    modal.showModal()
    start()
  }
  scope.listen($('#px-race'), 'close', () => pick(0))
  function haze(x, y, r, tint) {
    const g = c.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, tint)
    g.addColorStop(1, '#2a0d6700')
    c.fillStyle = g
    c.fillRect(x - r, y - r, r * 2, r * 2)
  }
  const rect = (x, y, w, h, r, fill) => {
    c.fillStyle = fill
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.fill()
  }
  const disc = (x, y, r, fill) => {
    c.fillStyle = fill
    c.beginPath()
    c.arc(x, y, r, 0, PI * 2)
    c.fill()
  }
  const poly = (points, fill) => {
    c.fillStyle = fill
    c.beginPath()
    points.forEach(([x, y]) => c.lineTo(x, y))
    c.closePath()
    c.fill()
  }
  const sky = (a, b) => {
    const g = c.createLinearGradient(0, 0, 0, 540)
    g.addColorStop(0, a)
    g.addColorStop(1, b)
    c.fillStyle = g
    c.fillRect(0, 0, 960, 540)
  }
  function glow(color, blur = 20) {
    c.shadowColor = color || 'transparent'
    c.shadowBlur = blur
  }
  const label = (txt, x, y, size, color = '#fff') => {
    c.fillStyle = color
    c.font = '700 ' + size + 'px DM, sans-serif'
    c.textAlign = 'center'
    c.fillText(txt, x, y)
  }
  function burst(x, y, color) {
    for (let j = 0; j < 17; j++) {
      const a = random() * PI * 2,
        s = 80 + random() * 230
      sparks.push({ x, y, vx: cos(a) * s, vy: sin(a) * s, t: 0.5, color })
    }
  }
  function effects(dt) {
    for (const p of sparks) {
      p.t -= dt
      p.x += dt * p.vx
      p.y += dt * p.vy
      p.vy += dt * 160
      disc(p.x, p.y, max(0, p.t * 9), p.color)
    }
    sparks = sparks.filter((p) => p.t > 0)
  }
  function stars(speed) {
    for (let i = 1; i < 120; i++) {
      const z = (i % 4) + 1
      disc((i * 137) % 960, (i * 113 + elapsed * speed * z) % 540, z * 0.58, i % 4 ? '#fff9' : '#b8a1ff')
    }
  }
  const shooter = {
    init: () => ({ x: 480, y: 450, shots: [], rocks: [], spawn: 0, fire: 0, hp: 3, protect: 0 }),
    update(o, dt) {
      sky('#120c32', '#362055')
      haze(790, 117, 260, '#a579ffd0')
      haze(190, 405, 420, '#733fda8f')
      haze(315, 260 + 90 * sin(elapsed * 0.28), 310, '#a9408f70')
      disc(790, 117, 85, '#9871ce')
      disc(765, 135, 92, '#231448')
      stars(29)
      if (xDir() || yDir()) o.target = null
      const dx = o.target ? o.target.x - o.x : dt * xDir() * 600,
        dy = o.target ? o.target.y - o.y : dt * yDir() * 490
      o.x = clamp(o.x + clamp(dx, -dt * 960, dt * 960), 30, 930)
      o.y = clamp(o.y + clamp(dy, -dt * 960, dt * 960), 60, 504)
      if ((o.spawn -= dt) <= 0) {
        o.spawn = max(0.19, 0.53 - elapsed * 0.008)
        o.rocks.push({
          x: 45 + rand(870),
          dx: rand(119) - 59,
          y: -46,
          r: 18 + rand(23),
          v: 120 + rand(80) + elapsed * 4,
          spin: random() * 6,
        })
      }
      if ((o.fire -= dt) <= 0) {
        o.fire = 0.13
        o.shots.push({ x: o.x, y: o.y - 22 })
      }
      for (const b of o.shots) {
        b.y -= dt * 740
        glow('#77f8ff')
        rect(b.x - 3, b.y, 6, 19, 3, '#a7ffff')
        glow('', 0)
      }
      for (const r of o.rocks) {
        r.y += r.v * dt
        r.x += r.dx * dt
        r.spin += dt
        const b = o.shots.find((v) => !v.gone && hypot(r.x - v.x, r.y - v.y) < r.r + 5)
        if (b) {
          b.gone = r.gone = true
          score += 50
          burst(r.x, r.y, '#ffad73')
          continue
        }
        if (elapsed >= o.protect && hypot(r.x - o.x, r.y - o.y) < r.r + 18) {
          r.gone = true
          o.hp--
          o.protect = elapsed + 1.25
          burst(o.x, o.y, '#f7578a')
        }
        c.save()
        c.translate(r.x, r.y)
        c.rotate(r.spin)
        poly(
          range(9).map((i) => [
            cos((i * PI * 2) / 9) * r.r * (i % 2 ? 1.1 : 0.86),
            sin((i * PI * 2) / 9) * r.r,
          ]),
          '#ff9971',
        )
        disc(0, 0, r.r * 0.89, '#654466')
        disc(-4, 4, r.r * 0.7, '#372641')
        disc(-r.r * 0.36, -r.r * 0.3, r.r * 0.22, '#92638a')
        disc(r.r * 0.38, r.r * 0.28, r.r * 0.19, '#170e2a')
        c.restore()
      }
      o.shots = o.shots.filter((b) => b.y > 0 && !b.gone)
      o.rocks = o.rocks.filter((r) => r.y < 596 && !r.gone)
      c.save()
      c.translate(o.x, o.y)
      c.rotate(xDir() * 0.17)
      glow('#20dfff')
      poly(
        [
          [-9, 20],
          [0, 39 + 8 * sin(elapsed * 51)],
          [9, 20],
        ],
        '#66faff',
      )
      glow('', 0)
      poly(
        [
          [0, -35],
          [34, 24],
          [9, 15],
          [0, 22],
          [-9, 15],
          [-34, 24],
        ],
        '#eaffff',
      )
      poly(
        [
          [0, -32],
          [9, 12],
          [0, 5],
          [-9, 12],
        ],
        '#28b1e5',
      )
      poly(
        [
          [-30, 18],
          [-18, 0],
          [-15, 14],
        ],
        '#ff8130',
      )
      poly(
        [
          [30, 18],
          [18, 0],
          [15, 14],
        ],
        '#ff8130',
      )
      if (o.protect > elapsed) {
        c.strokeStyle = '#90faff'
        c.lineWidth = 4
        c.beginPath()
        c.arc(0, 0, 42, 0, 7)
        c.stroke()
      }
      c.restore()
      for (let i = 0; i < 3; i++) rect(24 + i * 48, 25, 40, 13, 6, i < o.hp ? '#79fcf4' : '#79708d')
      if (o.hp <= 0 || elapsed >= 40) finish(o.hp <= 0 ? 'Shields down' : 'Sector clear')
    },
  }
  const runner = {
    init: () => ({ y: 424, v: 0, jumps: 0, dist: 0, next: 620, items: [], rings: 0 }),
    jump(o) {
      if (o.jumps < 2) {
        o.jumps++
        o.v = -660
        burst(175, o.y, '#eaffab')
      }
    },
    update(o, dt) {
      sky('#76cbea', '#fff3b0')
      disc(688, 105, 63, '#fff5c5')
      const speed = min(620, 310 + elapsed * 7)
      o.dist += dt * speed
      for (let j = 1; j < 4; j++)
        for (let i = 0; i < 9; i++) {
          const x = i * 162 - ((o.dist * j * 0.115) % 162),
            h = 80 + 42 * j + 55 * cos(i * 14 + j)
          poly(
            [
              [x - 240, 430],
              [x - 48, h + 18],
              [x + 20, h],
              [x + 245, 429],
            ],
            ['', '#97c8b5', '#59a694', '#166a61'][j],
          )
          if (j === 3) {
            const ty = h - 34
            rect(x - 10, ty, 15, 52, 6, '#12504d')
            for (let k = 0; k < 6; k++) {
              const a = -2.9 + k * 0.54
              poly(
                [
                  [x - 2, ty],
                  [x + 36 * cos(a - 0.25), ty + 34 * sin(a - 0.25)],
                  [x + 68 * cos(a), ty + 49 * sin(a) + 13],
                  [x + 24 * cos(a + 0.25), ty + 20 * sin(a + 0.25)],
                ],
                k % 2 ? '#216555' : '#267f5e',
              )
            }
          }
          if (j === 2) {
            rect(x, h + 34, 18, 260, 6, '#b0f5ff')
            rect(x + 23, h + 52, 6, 255, 2, '#b0f5ff')
          }
        }
      rect(0, 424, 960, 116, 0, '#384644')
      for (let i = 0; i < 17; i++) rect(i * 64 - (o.dist % 64), 430, 60, 91, 6, '#536157')
      rect(0, 422, 960, 16, 2, '#a2d945')
      if (o.dist + 320 >= o.next) {
        o.items.push({ x: o.next + 320, h: 50 + rand(45), gold: true })
        o.next += 330 + speed * 0.48 + rand(120)
      }
      o.v += dt * 1660
      o.y += o.v * dt
      if (o.y >= 424) {
        o.v = 0
        o.y = 424
        o.jumps = 0
      }
      for (const r of o.items) {
        const x = r.x - o.dist
        rect(x, 424 - r.h, 52, r.h, 6, '#342b2c')
        rect(x - 5, 422 - r.h, 62, 16, 4, '#f58654')
        rect(x + 9, 445 - r.h, 34, r.h - 28, 4, '#855142')
        if (r.gold) {
          glow('#fff28b')
          disc(x + 26, 251, 17, '#ffe676')
          disc(x + 26, 251, 9, '#df8324')
          glow('', 0)
          if (hypot(x + 26 - 165, o.y - 30 - 251) < 43) {
            o.rings++
            r.gold = false
            burst(x + 26, 251, '#fff095')
          }
        }
        if (x < 188 && x + 52 > 143 && o.y > 429 - r.h) {
          finish('Run complete')
          return
        }
      }
      o.items = o.items.filter((o2) => o2.x - o.dist > -80)
      c.save()
      c.translate(165, o.y - 32)
      c.rotate(clamp(o.v / 2800, -0.26, 0.26))
      for (const dx of [-18, 18]) {
        disc(dx, 19, 14, '#1d2029')
        disc(dx, 19, 8, '#879589')
        disc(dx + 5 * cos(o.dist / 12), 19 + 5 * sin(o.dist / 12), 3, '#fff')
      }
      rect(-31, -27, 62, 42, 11, '#ffb623')
      rect(-14, -22, 45, 28, 10, '#142632')
      disc(1, -9, 4, '#66f9ff')
      disc(19, -9, 4, '#66f9ff')
      c.restore()
      score = floor(o.dist / 10) + o.rings * 50
      rect(20, 18, 175, 53, 24, '#0b263ac9')
      label(o.rings + ' rings', 107, 53, 25)
    },
  }

  const jewels = ['#3acbff', '#f055ac', '#9af450', '#ffaf34', '#b779ff']
  const neighbours = (i) =>
    [i - 10, i + 10, i % 10 ? i - 1 : -1, i % 10 !== 9 ? i + 1 : -1].filter((n) => n >= 0 && n < 60)
  function pop(o, i) {
    if (o.fall > 0) return
    o.cursor = i
    const cells = [i]
    for (const n of cells)
      for (const v of neighbours(n)) if (o.board[v] === o.board[i] && !cells.includes(v)) cells.push(v)
    if (cells.length < 2) {
      o.hint = elapsed + 1.2
      return
    }
    o.hint = 0
    score += 10 * cells.length ** 2
    o.moves--
    o.fall = 0.24
    for (const n of cells) {
      burst(280 + (n % 10) * 69, 96 + floor(n / 10) * 69, jewels[o.board[n]])
      o.board[n] = -1
    }
    for (let col = 0; col < 10; col++) {
      const from = range(6)
        .map((r) => 50 - r * 10 + col)
        .filter((n) => o.board[n] >= 0)
      for (let j = 0; j < 6; j++) {
        const dest = 50 - j * 10 + col
        o.board[dest] = j < from.length ? o.board[from[j]] : rand(5)
        o.shift[dest] = (j < from.length ? (dest - from[j]) / 10 : 6 - from.length) * 69
      }
    }
    if (!o.board.some((v, i) => neighbours(i).some((n) => o.board[n] === v))) o.board[0] = o.board[1]
    if (!o.moves) finish('Board complete')
  }
  const puzzle = {
    init: () => {
      const board = range(60).map(() => rand(5))
      board[1] = board[0]
      return { board, moves: 20, fall: 0, shift: [], cursor: 0 }
    },
    update(o, dt) {
      sky('#110d35', '#311540')
      stars(5)
      o.fall = max(0, o.fall - dt)
      label('MOVES', 114, 234, 22, '#d0c4fa')
      label(o.moves, 114, 301, 64)
      rect(236, 52, 710, 434, 21, '#090922cc')
      for (let i = 0; i < 60; i++) {
        const v = o.board[i],
          x = 280 + (i % 10) * 69,
          y = 96 + floor(i / 10) * 69 - (o.shift[i] || 0) * (o.fall / 0.24) ** 2
        if (i === o.cursor) rect(x - 34, y - 34, 68, 68, 12, '#fff')
        rect(x - 30, y - 30, 60, 60, 10, jewels[v])
        poly(
          [
            [x - 30, y - 22],
            [x - 18, y - 30],
            [x + 23, y - 30],
            [x + 10, y - 12],
            [x - 13, y - 9],
            [x - 30, y + 19],
          ],
          '#fff7',
        )
        poly(
          [
            [x - 30, y + 19],
            [x - 13, y + 10],
            [x + 13, y + 10],
            [x + 30, y - 19],
            [x + 28, y + 26],
            [x - 26, y + 28],
          ],
          '#2005424d',
        )
        label(['●', '◆', '▲', '■', '✦'][v], x, y + 9, 26, '#311f4aa6')
      }
      if (o.hint > elapsed) label('Pick at least two touching gems', 590, 526, 25)
    },
  }
  const puckReset = (o, dir) => {
    o.x = 480
    o.y = 270
    o.vx = dir * 370
    o.vy = (random() - 0.5) * 300
    o.wait = 0.55
  }
  const hockey = {
    init() {
      const o = { a: { x: 127, y: 270 }, b: { x: 830, y: 270 }, opponent: 0 }
      puckReset(o, -1)
      return o
    },
    update(o, dt) {
      const { a, b } = o
      sky('#14132f', '#09142d')
      for (let j = 0; j < 8; j++) rect(25, 32 + j * 68, 910, 1, 0, '#5768943d')
      rect(478, 30, 4, 480, 2, '#a2b2da42')
      c.strokeStyle = '#b8a8ef4a'
      c.lineWidth = 4
      c.beginPath()
      c.arc(480, 270, 89, 0, PI * 2)
      c.stroke()
      label(score, 390, 110, 60, '#7ff9ff99')
      label(o.opponent, 570, 110, 60, '#ff7fda99')
      for (const [x, col] of [
        [24, '#3ef7ff'],
        [936, '#fd42bd'],
      ]) {
        glow(col)
        rect(x - 4, 24, 8, 156, 4, col)
        rect(x - 4, 360, 8, 156, 4, col)
        for (const y of [24, 508]) rect(x === 24 ? 24 : 480, y, 456, 8, 3, col)
      }
      glow('', 0)
      if (xDir() || yDir()) o.target = null
      const dx = o.target ? o.target.x - a.x : xDir() * 680 * dt,
        dy = o.target ? o.target.y - a.y : yDir() * 680 * dt
      a.x = clamp(a.x + clamp(dx, -dt * 1200, dt * 1200), 64, 440)
      a.y = clamp(a.y + clamp(dy, -dt * 1200, dt * 1200), 69, 471)
      const chase = o.vx > 0 || o.x > 600
      b.x += clamp((chase ? clamp(o.x + 72, 565, 845) : 813) - b.x, -dt * 285, dt * 285)
      b.y = clamp(
        b.y + clamp((chase ? o.y + sin(elapsed * 6) * 49 : 270) - b.y, -dt * 310, dt * 310),
        68,
        472,
      )
      if (o.wait > 0) o.wait -= dt
      else
        for (let j = 0; j < 4; j++) {
          o.x += (o.vx * dt) / 4
          o.y += (o.vy * dt) / 4
          if (o.y < 47 || o.y > 493) {
            o.y = clamp(o.y, 47, 493)
            o.vy *= -1
          }
          if (o.x < 44 || o.x > 916) {
            if (o.y > 185 && o.y < 355) {
              const won = o.x > 480
              if (won) score++
              else o.opponent++
              burst(o.x, o.y, won ? '#44ffff' : '#fc50ba')
              puckReset(o, won ? 1 : -1)
              if (max(score, o.opponent) >= 5) finish(won ? 'You win!' : 'Match over')
              break
            }
            o.x = clamp(o.x, 44, 916)
            o.vx *= -1
          }
          for (const p of [a, b]) {
            const x = o.x - p.x,
              y = o.y - p.y,
              d = hypot(x, y)
            if (d < 52) {
              const angle = clamp(y / 52, -0.95, 0.95),
                dir = p === a ? 1 : -1
              const v = min(875, hypot(o.vx, o.vy) * 1.065 + 48)
              o.vy = angle * v
              o.vx = dir * max(260, v * Math.sqrt(1 - angle ** 2))
              o.x = p.x + dir * Math.sqrt(53 ** 2 - y * y)
              o.y = clamp(o.y, 47, 493)
            }
          }
        }
      for (const [p, col] of [
        [a, '#4af5ff'],
        [b, '#ff41b3'],
      ]) {
        glow(col)
        disc(p.x, p.y, 35, col)
        glow('', 0)
        disc(p.x, p.y, 29, '#162442')
        disc(p.x, p.y, 21, col)
        disc(p.x, p.y, 15, '#162442')
      }
      glow('#ffe082')
      disc(o.x, o.y, 17, '#ffe783')
      glow('', 0)
      disc(o.x, o.y, 11, '#ff8b2b')
    },
  }
  const engines = [null, shooter, runner, puzzle, hockey]
  function hud() {
    $('#score').textContent =
      mode === 4
        ? score + ' – ' + state.opponent
        : score +
          ' pts' +
          (mode === 1
            ? ' · ' + max(0, Math.ceil(40 - elapsed)) + 's'
            : mode === 2
              ? ' · ' + floor(elapsed) + 's'
              : '')
  }
  function tick(now) {
    if (!running) return
    const dt = min(0.055, max(0, (now - stamp) / 1000))
    stamp = now
    elapsed += dt
    engines[mode].update(state, dt)
    effects(dt)
    hud()
    if (running) raf = scope.requestAnimationFrame(tick)
  }
  function finish(msg, pause = false) {
    running = false
    ended = !pause
    scope.cancelAnimationFrame(raf)
    hud()
    if (!pause) {
      try {
        localStorage.setItem(kBest(mode), String(max(score, best(mode))))
      } catch {}
      pick(mode)
    }
    $('#pause').disabled = ended
    $('#pause').setAttribute('aria-label', 'Resume game')
    $('#pause').textContent = '▶'
    end.hidden = false
    $('#end b').textContent = msg
    $('#end span').textContent = pause
      ? games[mode][1]
      : mode === 4
        ? 'Final score ' + score + ' – ' + state.opponent
        : score + ' pts · Best ' + max(score, best(mode)) + ' pts'
    $('#again').textContent = pause ? 'Resume' : 'Play again'
    $('#again').focus({ preventScroll: true })
  }
  function resume() {
    if (running || !modal.open) return
    $('#pause').disabled = false
    $('#pause').textContent = 'Ⅱ'
    $('#pause').setAttribute('aria-label', 'Pause game')
    keys = {}
    end.hidden = true
    running = true
    stamp = performance.now()
    raf = scope.requestAnimationFrame(tick)
    surface.focus({ preventScroll: true })
  }
  function start() {
    elapsed = score = 0
    ended = false
    sparks = []
    state = engines[mode].init()
    resume()
  }
  function pause() {
    if (running) finish('Paused', true)
  }
  $('#pause').onclick = () => (running ? pause() : resume())
  $('#again').onclick = () => (ended ? start() : resume())
  modal.onclose = () => {
    running = false
    scope.cancelAnimationFrame(raf)
    keys = {}
  }
  scope.listen(window, 'blur', pause)
  scope.listen(document, 'visibilitychange', () => {
    if (document.hidden) pause()
  })
  surface.onpointerdown = (ev) => {
    surface.setPointerCapture(ev.pointerId)
    move(ev, true)
  }
  surface.onpointermove = (ev) => {
    if (ev.buttons || ev.pointerType === 'mouse') move(ev, false)
  }
  function move(ev, down) {
    if (!running) return
    const box = surface.getBoundingClientRect(),
      x = ((ev.clientX - box.left) * 960) / box.width,
      y = ((ev.clientY - box.top) * 540) / box.height
    if (mode === 1 || mode === 4) state.target = { x, y }
    if (mode === 2 && down) runner.jump(state)
    if (mode === 3 && down) {
      const col = floor((x - 245.5) / 69),
        row = floor((y - 61.5) / 69)
      if (col >= 0 && col < 10 && row >= 0 && row < 6) pop(state, row * 10 + col)
    }
  }
  modal.onkeydown = (ev) => {
    const k = ev.key.toLowerCase()
    if (k === 'p' && !ev.repeat && !ended) {
      running ? pause() : resume()
      return
    }
    if (
      !running ||
      ev.target !== surface ||
      ![' ', 'enter', 'w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)
    )
      return
    ev.preventDefault()
    keys[k] = true
    if (mode === 2 && !ev.repeat && [' ', 'w', 'arrowup'].includes(k)) runner.jump(state)
    if (mode === 3) {
      if (k === ' ' || k === 'enter') {
        if (!ev.repeat) pop(state, state.cursor)
      } else state.cursor = clamp(state.cursor + xDir() + 10 * yDir(), 0, 59)
    }
  }
  modal.onkeyup = (ev) => {
    keys[ev.key.toLowerCase()] = false
  }

  return { launch, best }
}
