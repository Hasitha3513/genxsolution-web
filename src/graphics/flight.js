/* Project concept. Coordinates are projected onto a 960 by 720 flight window.
   This renderer is shared by the silent film and the playable browser demo. */

const { sin, cos, PI, abs } = Math
const course = [-0.58, 0.46, -0.22]
function draw(c, time, x, bank, score, done = false) {
  c.save()
  const poly = (a, col) => {
    c.beginPath()
    for (const [x, y] of a) c.lineTo(x, y)
    c.closePath()
    c.fillStyle = col
    c.fill()
  }
  const grad = (y1, y2, stops) => {
    const g = c.createLinearGradient(0, y1, 0, y2)
    stops.forEach(([t, col]) => g.addColorStop(t, col))
    return g
  }
  const sky = grad(0, 370, [
    [0, '#211445'],
    [0.5, '#944f8d'],
    [0.8, '#fa8181'],
    [1, '#ffcf93'],
  ])
  c.fillStyle = sky
  c.fillRect(0, 0, 960, 380)
  for (let j = 1; j <= 65; j++) {
    c.fillStyle = 'rgba(255,255,246,' + (0.44 + 0.27 * sin(j + time)) + ')'
    c.fillRect((j * j * 71) % 960, (j * 107) % 195, 2 + (j % 3), 2)
  }
  const sunX = 606 - x * 31
  c.save()
  c.fillStyle = '#fff1bf'
  c.shadowBlur = 90
  c.shadowColor = '#ffe088'
  c.beginPath()
  c.arc(sunX, 318, 88, 0, PI * 2)
  c.fill()
  c.restore()
  for (let i = 0; i < 4; i++) {
    const range = [[0, 390]]
    for (let j = -2; j < 45; j++)
      range.push([
        j * 25 - x * 8 * i,
        338 -
          i * 6 -
          (0.82 + 0.16 * sin(1.7 * j + i)) * abs(j - 19) * (4 + i * 1.4) +
          sin(j * 11 + 7 * i) * 16,
      ])
    range.push([960, 390])
    poly(range, ['#de777a', '#b05a82', '#653e72', '#382b5c'][i])
  }
  c.fillStyle = grad(355, 720, [
    [0, '#ee9687'],
    [0.24, '#774684'],
    [1, '#140f36'],
  ])
  c.fillRect(0, 355, 960, 365)
  for (let i = 0; i < 88; i++) {
    const z = ((i / 88 + 0.19 * time) % 1) ** 2
    c.fillStyle = '#ffdeba64'
    c.fillRect(sunX - 19 + 42 * sin(3 * i) - x * z * 40, 355 + z * 370, 15 + 50 * z, 1 + 3 * z)
  }
  const loc = (s, y) => [480 + s * 334, y]
  for (const s of [-1, 1])
    for (let j = 13; j >= 0; j--) {
      const d = j + 1 - ((time * 2) % 1),
        f = 1 / (0.28 + d * 0.21),
        left = 480 + ((300 + sin((j + Math.floor(time * 2)) * 4) * 56) * s - x * 68) * f
      const top = 360 - (109 + sin((j + Math.floor(time * 2)) * 3.4) * 60) * f,
        y = 360 + 129 * f
      const outer = 480 + s * 1500
      poly(
        [
          [outer, top - 100 * f],
          [left + s * 105 * f, top - 61 * f],
          [left, top + 20 * f],
          [left - s * 12 * f, y],
          [outer, y],
        ],
        'hsl(' + (262 - j) + ',42%,' + (14 + j * 2.6) + '%)',
      )
      poly(
        [
          [left, top + 20 * f],
          [left + s * 105 * f, top - 61 * f],
          [left + s * 28 * f, y - 42 * f],
          [left - s * 12 * f, y],
        ],
        '#f094b32a',
      )
      poly(
        [
          [left - s * 14 * f, y],
          [left + 62 * s * f, y - 9 * f],
          [outer, y + 8 * f],
        ],
        '#f4afbd66',
      )
    }
  course
    .slice()
    .reverse()
    .forEach((goal, n) => {
      const delta = (3 - n) * 2.5 - time
      if (delta < -0.5) return
      const scale = 1 / (1 + delta * 1.35),
        [cx, cy] = loc(goal * scale, 350 + 176 * scale),
        r = 122 * scale
      c.save()
      c.translate(cx, cy)
      c.rotate(time * 0.82)
      c.shadowColor = '#76f7ff'
      c.shadowBlur = 22
      c.strokeStyle = delta > 0 ? '#bdfaff' : '#ffe4bc'
      c.lineWidth = Math.max(2, 8 * scale)
      for (let j = 0; j < 4; j++) {
        c.beginPath()
        c.arc(0, 0, r, (j * PI) / 2 + 0.09, ((j + 1) * PI) / 2 - 0.09)
        c.stroke()
      }
      c.lineWidth = Math.max(1, scale * 2)
      c.strokeStyle = '#f8ceff'
      c.beginPath()
      c.arc(0, 0, r * 1.1, 0, PI * 2)
      c.stroke()
      c.restore()
    })
  c.save()
  c.translate(...loc(x, 526 + 6 * sin(time * 4)))
  c.rotate(bank * 0.29)
  for (const s of [-1, 1]) {
    const exhaust = grad(23, 213, [
      [0, '#fff'],
      [0.12, '#55e8ff'],
      [1, '#407eff00'],
    ])
    poly(
      [
        [26 * s, 19],
        [45 * s, 12],
        [s * 86, 224],
        [s * 57, 224],
      ],
      exhaust,
    )
    poly(
      [
        [0, -52],
        [103 * s, 18],
        [93 * s, 32],
        [31 * s, 21],
        [13 * s, 37],
        [0, 29],
      ],
      s < 0 ? '#f2eaff' : '#c2aedb',
    )
    poly(
      [
        [0, -47],
        [23 * s, -9],
        [79 * s, 19],
        [26 * s, 17],
        [0, 1],
      ],
      s < 0 ? '#ffca73' : '#e97443',
    )
    poly(
      [
        [23 * s, 9],
        [50 * s, 10],
        [51 * s, 28],
        [25 * s, 30],
      ],
      '#302741',
    )
    poly(
      [
        [26 * s, 16],
        [48 * s, 15],
        [48 * s, 24],
        [26 * s, 25],
      ],
      '#78edff',
    )
  }
  poly(
    [
      [0, -38],
      [21, 11],
      [0, 18],
      [-21, 11],
    ],
    '#181936',
  )
  poly(
    [
      [0, -32],
      [14, 7],
      [0, 1],
      [-14, 7],
    ],
    '#7eaed7',
  )
  c.restore()
  if (score !== null) {
    c.fillStyle = '#120f2aaf'
    c.beginPath()
    c.roundRect(41, 44, 233, 65, 32)
    c.fill()
    c.font = 'bold 30px Gensans, Arial, sans-serif'
    c.textBaseline = 'middle'
    c.textAlign = 'left'
    c.fillStyle = 'white'
    c.fillText('Gates   ' + score + ' / 3', 76, 77)
    if (done) {
      c.fillStyle = '#120f2ae6'
      c.beginPath()
      c.roundRect(226, 281, 508, 113, 28)
      c.fill()
      c.fillStyle = 'white'
      c.font = 'bold 49px Gensans, Arial, sans-serif'
      c.textAlign = 'center'
      c.fillText(score === 3 ? 'Perfect flight' : 'Run complete', 480, 340)
    }
  }
  c.restore()
}
export { course, draw }
