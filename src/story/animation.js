// Only the illustration is painted imperatively. React owns chapter selection and controls.
export function createStory(stage, count, setIndex, setPlaying) {
  const root = stage.parentElement,
    quiet = matchMedia('(prefers-reduced-motion: reduce)')
  const ink = '#211c39',
    white = '#fff6e3',
    gold = '#ffc15b',
    coral = '#fc7253',
    mint = '#61f0ce',
    blue = '#5181c9'
  const p = (d, f = ink, s = 'none', w = 0) =>
    `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`
  const l = (d, s = ink, w = 3) => p(d, 'none', s, w)
  const r = (x, y, w, h, k, f, s = 'none', sw = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${k}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`
  const c = (x, y, rad, f, s = 'none', sw = 0) =>
    `<circle cx="${x}" cy="${y}" r="${rad}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`
  const oval = (x, y, rx, ry, f) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`
  const g = (t, body, id = '') => `<g ${id ? 'data-part="' + id + '"' : ''} transform="${t}">${body}</g>`
  const tr = (x, y, k = 1) => `translate(${x} ${y}) scale(${k})`
  const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')
  const star = (x, y, k, f = white) => g(tr(x, y, k), p('M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12', f))
  const heart = (x, y, k) =>
    g(
      tr(x, y, k),
      p('M0-7C-13-24-33-3 0 16C33-3 13-24 0-7Z', '#ff766f', ink, 2) + l('M-11-5q1-4 5-3', '#ffdcd1', 3),
    )
  const tick = (x, y, k) => g(tr(x, y, k), c(0, 0, 16, mint, ink, 2.5) + l('M-7 0l5 5 10-11', '#173644', 3.5))
  const fill = (name) => 'url(#film-' + name + ')'
  const ramp = (id, colors, radial = false) => {
    const kind = radial ? 'radialGradient' : 'linearGradient'
    return `<${kind} id="film-${id}" ${radial ? '' : 'x2="0" y2="1"'}>${colors.map((color, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`).join('')}</${kind}>`
  }
  const defs = () =>
    '<defs>' +
    ramp('night', ['#10132f', '#353675', '#965594', '#ff9b76', '#ffcc88']) +
    ramp('lamp', ['#fff8acbf', '#ffbd6540', '#ffa64800'], true) +
    ramp('haze', ['#ffd98f66', '#ffda9100'], true) +
    ramp('tarmac', ['#524678', '#292644', '#15172e']) +
    ramp('shell', ['#fffdf2', '#fff1d3', '#dda476']) +
    ramp('visor', ['#195670', '#19223e', '#0e1330']) +
    ramp('roof', ['#fd9165', '#e55253']) +
    ramp('leaves', ['#4ba09a', '#275a76', '#232544']) +
    ramp('glass', ['#ffcc7a', '#fff1a0']) +
    ramp('screen', ['#26365e', '#151832']) +
    ramp('smoke', ['#fee796', '#fc695900']) +
    '</defs>'
  // The skyline repeats seamlessly. Nearer scenery moves faster on each walk.
  let seed = 83
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  function sky() {
    return (
      r(-2400, -80, 4800, 370, 0, fill('night')) +
      times(106, (i) => {
        const x = rand() * 2020 - 1300,
          y = rand() * 202
        return i % 11 ? c(x, y, rand() + 0.3, '#fff9d999') : star(x, y, 0.3 + rand() * 0.28)
      }) +
      c(172, 81, 97, fill('haze')) +
      c(172, 81, 36, '#ffdf97') +
      c(172, 81, 32, '#fff4be') +
      c(154, 74, 6, '#ffe6a9') +
      c(180, 91, 4, '#ffe6a9') +
      c(167, 95, 2, '#ffe6a9') +
      g(
        '',
        star(-158, 93, 0.73, gold) + star(40, 56, 0.47) + star(-64, 42, 0.34) + star(238, 135, 0.55, white),
        'glints',
      ) +
      g('', l('M0 0l53-24', '#fff4ca66', 2) + c(0, 0, 2, white), 'meteor') +
      g(
        '',
        times(12, (i) =>
          g(
            tr(i * 215 - 1640, 85 + rand() * 100, 0.6 + rand() * 0.7),
            p('M-84 0q1-8 31-8q17-23 43-10q20-39 49-6q29-5 38 14q35 0 47 10Z', '#efabd538') +
              r(43, 6, 90, 3, 2, '#ffa6b32e'),
          ),
        ),
        'clouds',
      ) +
      p(
        'M-2400 238L-700 164L-410 212L-257 146L-186 176L-114 154L50 214L135 177L192 189L298 128L457 184L630 143L2400 242V340H-2400Z',
        '#70467e',
      ) +
      p('M-2400 220Q-350 146-235 216T-15 203T183 215T490 193L2400 270V350H-2400Z', '#403565')
    )
  }
  function skyline() {
    const towers = times(24, (i) => {
      const h = 26 + Math.floor(rand() * 95),
        w = 20 + rand() * 17
      return g(
        tr(i * 30, -h),
        r(0, 0, w, h, 1, i % 2 ? '#313260' : '#383568') +
          (i % 3 === 0
            ? r(5, -7, w - 11, 8, 1, '#313260') + r(9, -26, 2, 22, 1, '#343867') + c(10, -26, 1.6, coral)
            : '') +
          times(Math.floor(h / 10), (j) =>
            times(3, (k) =>
              rand() > 0.62
                ? r(k * 6 + 4, j * 10 + 5, 3, 4, 0.6, rand() > 0.4 ? '#ffbe7eb3' : '#a7aaa9a6')
                : '',
            ),
          ),
      )
    })
    return g(
      '',
      times(5, (i) => g(tr((i - 3) * 720, 297), towers)),
      'buildings',
    )
  }
  function palm(x, k, flip) {
    const leaves = times(6, (i) =>
      g(
        'rotate(' + [-68, -25, 15, 50, 87, 118][i] + ')',
        p('M0 0Q19-62 85-59L69-52L60-41L58-46L39-28L36-34L20-12L19-17Z', i % 2 ? '#262347' : '#172444'),
      ),
    )
    return g(
      `translate(${x} 320) scale(${k * flip} ${k})`,
      p('M-9 0Q29-118 5-188Q40-122 8 0Z', '#201e40') + g(tr(6, -180), leaves),
    )
  }
  function street() {
    const hedge = times(23, (i) => c(i * 26, 10, 12 + rand() * 19, i % 3 ? '#202143' : '#27254b'))
    const lantern = g(
      tr(0, -178),
      c(0, 0, 74, fill('lamp')) +
        r(-3, 0, 6, 178, 3, ink) +
        p('M-8 0L-14-26H14L8 0Z', fill('glass'), ink, 3) +
        p('M-18-26H18L6-37H-6Z') +
        c(0, -39, 4, ink) +
        l('M0-25V0', ink, 2) +
        r(-9, -2, 18, 7, 3, ink) +
        c(0, -14, 38, fill('lamp')),
    )
    const strip =
      palm(33, 0.96, -1) +
      palm(81, 0.71, 1) +
      palm(542, 0.6, -1) +
      hedge +
      r(0, 6, 580, 47, 0, '#202142') +
      g(tr(512, 28, 0.92), lantern) +
      l('M-68-137Q-13-82 42-123', ink, 2) +
      times(4, (i) => c(i * 22 - 58, [-128, -116, -112, -115][i], 3.1, '#ffde92')) +
      times(16, (i) =>
        g(
          tr(36 * i + 7, 24, rand() + 0.42),
          p('M0 4Q-24-3-26-32Q-6-29 0-5Q-2-34 10-43Q19-28 7-12Q19-24 29-21Q20-1 0 4', fill('leaves')),
        ),
      )
    return (
      g(
        '',
        times(6, (i) => g(tr((i - 4) * 580 + 290, 299), strip)),
        'garden',
      ) +
      r(-2400, 321, 4800, 90, 0, fill('tarmac')) +
      r(-2400, 321, 4800, 3, 0, '#efb7aaa1') +
      r(-2400, 370, 4800, 4, 1, '#7b638d') +
      r(-2400, 374, 4800, 6, 0, '#1b1933') +
      g(
        '',
        times(42, (i) =>
          g(
            tr((i - 30) * 98, 0),
            p('M0 323H2L-27 370H-30Z', '#2a254654') +
              r(5, 385, 62, 3, 2, '#927ba74f') +
              r(5, 351, 8, 2, 1, '#9580a66e') +
              r(47, 331, 16, 2, 1, '#f2edd050'),
          ),
        ),
        'road',
      )
    )
  }
  function bread(x, y, k) {
    return g(
      tr(x, y, k),
      p(
        'M-25 9Q-35 7-26-9Q-23-15-15-14Q0-26 15-14Q23-15 26-9Q35 7 25 9L11 3Q0 10-11 3Z',
        '#f59e3e',
        '#763436',
        2,
      ) +
        p('M-23-5Q-19-14-13-10Q0-24 13-10Q19-14 23-5Q8-10 0-4Q-8-10-23-5', '#ffdd80') +
        l('M-15-13L-10 2M15-13L10 2M-4-14L-2-9', '#bf5a2f', 2),
    )
  }
  function baker(wave) {
    return g(
      tr(9, -79),
      r(-26, -1, 52, 54, 18, '#f6d6a6', ink, 3) +
        r(-18, 10, 36, 37, 5, '#f27551', ink, 2) +
        c(0, -22, 31, '#48203a', ink, 3) +
        c(-25, -12, 8, '#b65f48', ink, 2) +
        c(24, -12, 8, '#b65f48', ink, 2) +
        r(-26, -42, 51, 49, 22, '#c87c52', ink, 2.5) +
        p('M-28-28Q-16-22-11-33Q-6-22 8-29Q13-18 26-18L21-44H-20Z', '#48203a') +
        c(-15, -16, 3, ink) +
        c(5, -16, 3, ink) +
        l('M-10-7q5 6 10 0', ink, 2.4) +
        oval(-20, -10, 4, 2.5, '#f38c70') +
        oval(12, -10, 4, 2.5, '#f38c70') +
        p('M-24-39L-26-47C-46-48-40-76-20-70C-16-87 10-87 14-74C34-80 41-57 25-51L24-39Z', white, ink, 3) +
        l('M-22-45H22', '#d99775', 3) +
        g('', r(-7, -20, 16, 33, 7, white, ink, 2) + c(0, -21, 9, '#c87c52', ink, 2), wave),
    )
  }
  function shop(wave = 'wave') {
    return (
      oval(0, 1, 155, 13, '#13142f9e') +
      r(-104, -166, 208, 167, 5, '#ba5354', ink, 4) +
      r(-92, -147, 184, 130, 4, '#7f4046', ink, 4) +
      r(-84, -132, 168, 108, 4, fill('glass'), ink, 3) +
      p('M-84-74L-24-134H-6L-84-56ZM15-24L84-93V-80L28-24Z', '#fff5bc65') +
      r(-76, -80, 152, 4, 2, '#c57041') +
      bread(-57, -89, 0.51) +
      bread(57, -89, 0.51) +
      baker(wave) +
      r(-109, -53, 218, 54, 4, '#295271', ink, 3) +
      times(14, (i) => r(i * 15 - 98, -37, 3, 33, 1.5, '#3c7590')) +
      r(-118, -57, 236, 12, 4, '#f99f5e', ink, 3) +
      bread(-62, -65, 0.62) +
      bread(-32, -65, 0.65) +
      bread(57, -67, 0.75) +
      r(-33, -40, 66, 35, 16, ink, '#eea758', 2) +
      bread(0, -20, 0.79) +
      r(-103, -189, 206, 17, 6, '#fdad64', ink, 3) +
      times(9, (i) =>
        g(
          tr(-117 + 26 * i, -154),
          p(
            'M0 0L' + (18 - i * 4) + '-26h22L26 0V4A13 12 0 0 1 0 4Z',
            i % 2 ? white : fill('roof'),
            ink,
            2.5,
          ),
        ),
      ) +
      l('M-117-154H117', ink, 2.5) +
      r(-71, -222, 142, 46, 15, '#24354b', ink, 3) +
      r(-65, -216, 130, 34, 11, '#293955', '#fbd389', 2) +
      '<text x="0" y="-191" text-anchor="middle" font-family="DM, sans-serif" font-weight="700" font-size="22" letter-spacing="2" fill="#ffdb8e">BAKERY</text>' +
      times(2, (i) => g(tr(i ? 92 : -92, -198), c(0, 0, 26, fill('lamp')) + c(0, 0, 6, white, ink, 2))) +
      star(116, -185, 0.8, gold) +
      star(-92, -224, 0.66, white)
    )
  }
  function phone() {
    return (
      r(-50, -88, 100, 176, 17, ink, '#826595', 3) +
      r(-43, -80, 86, 160, 11, '#fff1cf') +
      r(-12, -76, 24, 5, 2, ink) +
      r(-35, -61, 70, 54, 9, '#ffc38b') +
      bread(0, -29, 0.97) +
      r(-34, 3, 39, 6, 3, ink) +
      r(-34, 15, 56, 4, 2, '#ae866d') +
      times(3, (i) => r(-33 + i * 23, 28, 19, 14, 5, i === 1 ? '#359d88' : '#eac89b')) +
      r(-34, 52, 68, 20, 7, '#207774') +
      l('M-6 62l4 4 8-8', white, 3)
    )
  }
  function plan() {
    return (
      oval(0, 2, 151, 10, '#10152fb8') +
      l('M-72-154L-111 0M72-154L111 0M0-184V-217', ink, 12) +
      r(-131, -198, 262, 168, 12, '#de8864', ink, 4) +
      r(-121, -188, 242, 148, 6, white, ink, 3) +
      r(-30, -205, 60, 13, 5, '#6fa7ac', ink, 3) +
      r(-138, -39, 276, 13, 5, gold, ink, 3) +
      g(
        'rotate(-6 -68 -112)',
        r(-108, -151, 73, 70, 4, '#ffd670') + bread(-71, -114, 0.98) + r(-91, -101, 36, 4, 2, '#b45337'),
      ) +
      g(
        '',
        l('M-28-118H4M-2-124l7 6-7 6', ink, 3) + g(tr(42, -114, 0.69), phone()) + tick(91, -67, 1.03),
        'sketch',
      ) +
      g(
        '',
        p('M0 0L7-19H53Q63-19 63-10Q63-1 53-1H7Z', gold, ink, 3) +
          p('M0 0L7-19L14-1Z', white, ink, 2) +
          r(42, -19, 11, 18, 2, coral, ink, 2),
        'pencil',
      )
    )
  }
  function laptop() {
    return (
      oval(0, 0, 153, 12, '#13132fac') +
      r(-116, -181, 232, 167, 17, '#749bbb', ink, 4) +
      r(-105, -169, 210, 138, 7, fill('screen'), ink, 2) +
      r(-128, -26, 256, 21, 8, '#95b5cc', ink, 4) +
      r(-28, -25, 56, 8, 3, '#4d597f') +
      times(3, (i) => c(-92 + 11 * i, -156, 3.4, [coral, gold, mint][i])) +
      l('M-105-144H105', '#617297', 2) +
      g('', r(12, -128, 86, 49, 8, '#292442e6') + l('M44-117l22 26M66-117L44-91', coral, 5), 'sold') +
      l('M-63-129l-11 9 11 9M-27-129l11 9-11 9M-40-132l-10 24', mint, 4) +
      g(tr(55, -89, 0.52), phone()) +
      times(5, (i) =>
        g('', r(0, 0, [67, 48, 77, 52, 27][i], 4, 2, [gold, coral, '#aaa3fb', blue, mint][i]), 'row' + i),
      ) +
      g('', tick(92, -149, 1.4) + star(126, -167, 0.76, gold) + star(121, -130, 0.58, mint), 'compiled')
    )
  }
  function launch() {
    return (
      oval(0, 0, 142, 10, '#15142dc4') +
      r(-90, -19, 180, 20, 7, '#847195', ink, 3) +
      r(-68, -29, 136, 13, 5, '#d19b8e', ink, 3) +
      g(
        '',
        p('M-18 0Q-19 36 0 81Q21 27 18 0Z', fill('smoke')) +
          p('M-12 0Q-11 28 0 49Q10 20 12 0Z', gold) +
          p('M-35-70Q-68-43-55 4L-21-21H21L55 4Q68-43 35-70Z', coral, ink, 4) +
          r(-24, -19, 48, 23, 5, '#526081', ink, 4) +
          p('M0-162Q-58-115-30-16H30Q58-115 0-162Z', fill('shell'), ink, 4) +
          p('M0-162Q-18-146-26-123Q0-116 26-123Q17-147 0-162Z', coral, ink, 3) +
          c(0, -83, 23, blue, ink, 4) +
          c(0, -83, 16, fill('visor'), ink, 2) +
          c(-6, -90, 4, white) +
          p('M-31-34Q0-27 31-34L30-16Q0-10-30-16Z', coral, ink, 3),
        'rocket',
      ) +
      times(8, (i) => g('', c(0, 0, 20, i % 2 ? '#f8c592' : '#fff3cf'), 'steam' + i)) +
      g(
        '',
        r(-75, -45, 150, 90, 14, white, ink, 4) +
          bread(-32, 4, 0.95) +
          r(8, -14, 50, 6, 3, ink) +
          r(8, -2, 31, 6, 3, coral) +
          tick(59, -32, 1.3),
        'order',
      )
    )
  }
  function aftercare() {
    return (
      oval(0, 1, 122, 10, '#1b173cb3') +
      g(tr(-9, -101, 1.13), phone()) +
      g(
        '',
        r(-64, -65, 128, 125, 38, ink, '#557d99', 4) +
          p('M-35 24Q-19 12-21-10C-21-43 21-43 21-10Q19 12 35 24Z', gold, ink, 3) +
          c(0, -32, 6, gold, ink, 3) +
          c(0, 33, 7, gold) +
          l('M-41-16q-6 12 0 26M41-16q6 12 0 26', mint, 4),
        'bell',
      ) +
      g('', c(0, 0, 20, coral, ink, 3) + l('M-7-7L7 7M-7 7L7-7', white, 4), 'alert') +
      g('', tick(0, 0, 1.44) + star(35, -12, 0.62, gold), 'fixed')
    )
  }
  function traveller() {
    return g(
      tr(4, -1),
      oval(0, 0, 88, 10, '#19173794') +
        r(-36, -100, 29, 94, 14, '#51469a', ink, 4) +
        r(4, -100, 29, 94, 14, '#6c5bab', ink, 4) +
        r(-52, -20, 45, 20, 9, white, ink, 3) +
        r(-9, -20, 45, 20, 9, white, ink, 3) +
        r(-41, -155, 86, 89, 28, '#329891', ink, 4) +
        l('M36-122L49-89', '#167f81', 18) +
        c(45, -83, 12, '#ba684b', ink, 3) +
        c(33, -195, 41, '#442338', ink, 3) +
        c(20, -226, 28, '#3c2540', ink, 3) +
        r(-45, -215, 84, 77, 35, '#cf8155', ink, 4) +
        p('M-50-179Q-52-237 6-223Q51-218 42-166Q8-170 4-202Q-8-179-50-179Z', '#482843', ink, 3) +
        c(35, -168, 11, '#cf8155', ink, 3) +
        c(36, -159, 5, gold) +
        l('M-37-172q5-9 11 0M-10-172q5-9 11 0M-26-157q8 8 16 0', ink, 3) +
        oval(8, -163, 7, 4, '#ec8465') +
        p('M-31-144L-43-129Q-10-104 36-129L28-148Q-8-136-31-144Z', gold, ink, 3) +
        g(
          '',
          l('M-21-78Q-19-118 0-118T21-78', '#743936', 6) +
            p('M-36-87H36L44-6H-44Z', '#ffc475', ink, 3) +
            p('M36-87L56-76L63-8L44-6Z', '#d97848', ink, 3) +
            r(-26, -67, 53, 44, 18, white) +
            bread(0, -41, 0.71) +
            l('M20-119L70-112', ink, 26) +
            l('M20-119L70-112', '#4cb9a2', 19) +
            c(3, -119, 13, '#cf8155', ink, 3),
          'bag',
        ),
    )
  }
  function marketing() {
    return (
      g(tr(37, 0, 0.83), shop('waveEnd')) +
      g(
        '',
        p('M-20-3l8 36H5L0-8Z', '#638cb8', ink, 3) +
          c(-21, -1, 14, white, ink, 3) +
          p('M-23-13H0L48-36V34L0 12H-23Z', gold, ink, 3) +
          r(39, -37, 15, 73, 7, coral, ink, 3) +
          r(-21, -13, 24, 26, 5, coral, ink, 3) +
          l('M67 0h19M65-19l13-9M65 19l13 9', gold, 5),
        'broadcast',
      ) +
      times(4, (i) => g('', i % 2 ? heart(0, 0, 1.25) : star(0, 0, 1.3, gold), 'reaction' + i))
    )
  }
  // A little courier with a hinged stride, a spring antenna and a windblown scarf.
  function robot() {
    const leg = (i) =>
      g(
        '',
        r(-7, -2, 15, 30, 6, '#6785a6', ink, 3) +
          r(-10, 11, 20, 15, 5, i ? gold : coral, ink, 3) +
          g(
            '',
            p('M-11-3Q7-8 16-1Q22 3 18 8H-11Z', i ? white : '#c69379', ink, 3) + l('M-9 5H18', '#f0775e', 3),
            'boot' + i,
          ),
        'leg' + i,
      )
    return (
      oval(0, 1, 53, 7, '#12122b99') +
      leg(0) +
      leg(1) +
      g(
        '',
        r(-7, 0, 15, 31, 7, '#56708d', ink, 3) +
          r(-10, 24, 20, 18, 8, white, ink, 3) +
          r(-9, 18, 18, 8, 4, gold, ink, 2),
        'farArm',
      ) +
      g(
        '',
        r(-38, -79, 28, 38, 9, '#dc6843', ink, 3) +
          r(-33, -73, 10, 21, 3, gold, ink, 2) +
          r(-26, -84, 52, 52, 20, fill('shell'), ink, 3.5) +
          r(-14, -44, 32, 5, 2, ink) +
          p('M0-68H6L12-60L21-72H27L15-56L22-48H16L12-52L8-48H1L9-56Z', '#2c3551') +
          g('', p('M0 0Q-19-10-33 0T-59-6L-55 8L-65 11Q-49 26-25 13Q-18 9 0 13Z', coral, ink, 3), 'tail') +
          r(-29, -88, 59, 16, 7, fill('roof'), ink, 3) +
          g(
            '',
            r(-9, 0, 18, 31, 9, '#466386', ink, 3) +
              r(-13, 17, 26, 21, 10, fill('shell'), ink, 3) +
              r(-12, 11, 24, 8, 4, gold, ink, 2),
            'arm',
          ) +
          g(
            '',
            g(
              '',
              l('M0 0L-6-16', ink, 4) + c(-6, -18, 6, gold, ink, 2.5) + c(-8, -20, 1.5, white),
              'antenna',
            ) +
              r(-39, -39, 83, 65, 29, fill('shell'), ink, 3.5) +
              r(-28, -30, 69, 47, 21, fill('visor'), ink, 3) +
              l('M-16-20Q-11-25 4-24', '#4a87a0', 3) +
              g('', r(-7, -10, 7, 19, 4, mint) + r(17, -10, 7, 19, 4, mint), 'eyes') +
              l('M4 5q4 5 9 0', mint, 2) +
              c(-33, -6, 13, coral, ink, 3) +
              c(-33, -6, 6, gold, ink, 2) +
              g(
                '',
                l('M-39-9Q-39-43 0-43Q34-43 40-13', '#273150', 7) +
                  r(-48, -18, 23, 28, 10, '#6addd0', ink, 3) +
                  l('M-36 5Q-29 19-8 15', ink, 4) +
                  r(-12, 11, 13, 8, 3, ink),
                'headset',
              ),
            'head',
          ),
        'torso',
      )
    )
  }
  function assemble() {
    const props = [
      shop() +
        g(
          '',
          r(-27, -37, 54, 69, 6, white, ink, 3) +
            r(-12, -43, 24, 11, 4, gold, ink, 2) +
            times(
              3,
              (i) =>
                l('M-18 ' + (-17 + 16 * i) + 'l3 3 5-6', '#179283', 2.5) +
                r(-4, -21 + i * 16, 21, 4, 2, blue),
            ),
          'notes',
        ),
      plan(),
      laptop(),
      launch(),
      aftercare(),
      traveller() + g('', heart(0, 0, 1.6), 'happy'),
      marketing(),
    ]
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" stroke-linecap="round" stroke-linejoin="round" focusable="false">' +
      defs() +
      sky() +
      skyline() +
      street() +
      props.map((prop, i) => g('', prop, 'set' + i)).join('') +
      g('', robot(), 'bot') +
      '</svg>'
    )
  }
  const seconds = 6.6,
    hold = 4.7,
    total = count
  let playerTime = 0,
    previous = 0,
    raf = 0,
    visible = false,
    running = false,
    chapter = -1,
    parts,
    svg
  const still = () =>
    quiet.matches || document.documentElement.classList.contains('still') || navigator.connection?.saveData
  const clamp = (x) => Math.max(0, Math.min(1, x))
  const ease = (x) => {
    const t = clamp(x)
    return t * t * (3 - 2 * t)
  }
  const turn = (name, t) => parts[name].setAttribute('transform', t)
  const alpha = (name, t) => parts[name].setAttribute('opacity', clamp(t).toFixed(3))
  const rot = (angle) => ' rotate(' + angle + ')'
  function pose(t, walk, journey, i) {
    const pulse = Math.sin(t * 3),
      swing = Math.sin(t * 16),
      bob = walk * Math.abs(Math.cos(t * 16))
    const action = ease(((t % seconds) - 0.4) / 0.7) * (1 - walk)
    const lean = walk * 5 + Math.sin(t * 3.3) * 2
    const weight = Math.sin(t * 3.6) * 1.1 - bob * 4
    turn('bot', tr(-111 + journey, 339, 1.09))
    for (let j = 0; j < 2; j++) {
      const a = (j ? 1 : -1) * walk * swing * 36
      turn('leg' + j, tr(j ? 9 : -11, -34 + weight * 0.44) + rot(a))
      turn('boot' + j, tr(0, 25) + rot(-a))
    }
    turn('torso', tr(0, weight) + rot(lean * 0.4))
    const reach = i === 0 ? ease(((t % seconds) - 1.05) * 2) : 1
    turn(
      'farArm',
      tr(20, -63 + weight) +
        rot(swing * walk * 49 - reach * action * ([88, 105, 94, 119, 36, 94, 103][i] + 6 * pulse)),
    )
    turn(
      'arm',
      tr(-21, -63) + rot(-swing * walk * 46 - action * ([14, 48, 59, 21, 10, 68, 24][i] + 6 * pulse)),
    )
    turn('tail', tr(-21, -84) + rot(4 + Math.sin(t * 9) * 6 + 14 * (1 - walk)))
    turn('head', tr(0, -107) + rot(lean - 7 * action))
    turn('antenna', tr(-12, -36) + rot(-walk * 15 + swing * 6))
    turn('eyes', tr(1, -8) + ' scale(1 ' + (0.11 + 0.89 * ease(Math.abs((t % 3.65) - 2.4) * 10)) + ')')
    alpha('headset', i === 4 ? action : 0)
  }
  function act(i, u) {
    const pop = ease((u - 0.25) * 2),
      sway = Math.sin(u * 3)
    if (i === 0) {
      turn('wave', tr(-25, 12) + rot(-49 + sway * 19))
      const appear = ease((u - 1.05) * 2)
      turn('notes', tr(-144, -66 + 2 * sway, 0.01 + appear * 0.75) + rot(9))
      alpha('notes', appear)
    } else if (i === 1) {
      alpha('sketch', ease((u - 1.5) * 1.2))
      turn(
        'pencil',
        tr(-108 + 145 * ease(u / 3) + sway * 6, -83 - 19 * Math.sin(u * 5)) + rot(-37 + sway * 9),
      )
    } else if (i === 2) {
      for (let j = 0; j < 5; j++)
        turn(
          'row' + j,
          tr(-83 + (j % 2) * 10, -97 + j * 12) + ' scale(' + ease((u - 0.31 - j * 0.47) * 2.9) + ' 1)',
        )
      const tested = ease((u - 2.83) * 3)
      turn('compiled', tr(0, 6 * (1 - tested)))
      alpha('compiled', tested)
      alpha('sold', tested)
    } else if (i === 3) {
      const thrust = clamp((u - 1.1) / 2)
      turn('rocket', tr(Math.sin(53 * u) * thrust * 3, -32 - 380 * thrust * thrust))
      for (let j = 0; j < 8; j++) {
        const v = clamp((u - j * 0.13 - 1) / 1.47)
        turn('steam' + j, tr((j % 2 ? 1 : -1) * (8 + v * 126), -25 - v * (j * 7 + 23), 0.1 + 1.7 * v))
        alpha('steam' + j, Math.sin(v * Math.PI))
      }
      const shown = ease((u - 2.83) * 1.7)
      turn('order', tr(0, -70 - shown * 62, 0.1 + 1.05 * shown))
      alpha('order', shown)
    } else if (i === 4) {
      const fixed = ease((u - 2.16) * 3)
      turn('bell', tr(-10, -99) + rot(17 * fixed * Math.sin(u * 12)))
      turn('alert', tr(43, -160))
      alpha('alert', 1 - fixed)
      turn('fixed', tr(43, -160))
      alpha('fixed', fixed)
    } else if (i === 5) {
      turn('bag', tr(-82 + ease(u * 0.8) * 32, 2 * sway) + rot(sway * 3))
      turn('happy', tr(-64, -200 - pop * 36 + 4 * sway, 0.2 + pop))
      alpha('happy', pop)
    } else {
      turn('waveEnd', tr(-25, 12) + rot(-53 + sway * 21))
      turn('broadcast', tr(-146, -90 + 3 * sway, 0.88) + rot(-28 + 4 * sway))
      for (let j = 0; j < 4; j++) {
        const v = (u / 2 + j / 4) % 1
        turn(
          'reaction' + j,
          tr(-94 + v * (100 + j * 35), -144 - 128 * v - 24 * Math.sin(v * Math.PI), 0.6 + 0.6 * v),
        )
        alpha('reaction' + j, Math.sin(Math.PI * v))
      }
    }
  }

  function paint() {
    const t = playerTime,
      i = Math.floor(t / seconds) % total,
      u = t % seconds,
      next = (i + 1) % total
    const phase = clamp((u - hold) / (seconds - hold)),
      move = ease(phase),
      walk = Math.sin(Math.PI * phase)
    const enter = 1 - ease(t / 1.25)
    if (chapter !== i) {
      setIndex(i)
      chapter = i
      for (let n = 0; n < total; n++) parts['set' + n].style.display = 'none'
    }
    stage.parentElement.style.setProperty('--elapsed', Math.max(0.08, u / seconds))
    const distance = (Math.floor(t / seconds) + move) * 580 - 100 * enter
    turn('buildings', tr(-((distance * 0.185) % 720), 0))
    turn('clouds', tr(-((distance * 0.05 + t * 3) % 215), 0))
    turn('garden', tr(-((distance * 0.61) % 580), 0))
    turn('road', tr(-(distance % 98), 0))
    alpha('glints', 0.56 + 0.44 * Math.sin(t * 3))
    const streak = clamp((t % 10) / 1.2)
    turn('meteor', tr(106 - 315 * streak, 6 + 126 * streak))
    alpha('meteor', Math.sin(Math.PI * streak))
    parts['set' + i].style.display = ''
    turn('set' + i, tr(89 - move * 580, 338))
    alpha('set' + i, 1 - ease((move - 0.24) * 2))
    act(i, u)
    if (phase > 0) {
      parts['set' + next].style.display = ''
      turn('set' + next, tr(89 + (1 - move) * 580, 338))
      alpha('set' + next, ease((move - 0.28) * 2))
      act(next, 0)
    }
    pose(t, Math.max(walk, Math.sin(enter * Math.PI)), walk * 85 - 107 * enter, i)
  }
  function fit() {
    const { width, height } = stage.getBoundingClientRect()
    if (!height || !width) return
    const mobile = matchMedia('(max-width:820px)').matches
    const h = mobile ? 400 : Math.max(400, Math.min(464, (960 * height) / width))
    const w = (h * width) / height
    const focus = mobile ? 0.5 : Math.min(0.72, 0.5 + 335 / width)
    svg.setAttribute('viewBox', [-w * focus, 400 - h, w, h].join(' '))
  }

  const sizing = new ResizeObserver(fit)
  function load() {
    if (parts) return
    const svgDoc = new DOMParser().parseFromString(assemble(), 'image/svg+xml')
    if (svgDoc.querySelector('parsererror')) throw Error('Invalid story illustration')
    svg = document.importNode(svgDoc.documentElement, true)
    stage.replaceChildren(svg)
    parts = Object.fromEntries([...svg.querySelectorAll('[data-part]')].map((el) => [el.dataset.part, el]))
    sizing.observe(stage)
    fit()
    playerTime = still() ? 3.6 : 0
    paint()
  }
  function frame(now) {
    raf = 0
    if (!visible || !running || document.hidden) return
    if (previous) playerTime += Math.min((now - previous) / 1000, 0.12)
    previous = now
    paint()
    raf = requestAnimationFrame(frame)
  }
  function sync() {
    cancelAnimationFrame(raf)
    raf = 0
    previous = 0
    setPlaying(running)
    if (visible && running && !document.hidden) raf = requestAnimationFrame(frame)
  }
  function preference() {
    running = !still()
    if (!running && parts) {
      playerTime = chapter * seconds + 3.7
      paint()
    }
    sync()
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.intersectionRatio >= 0.24
      if (visible) load()
      sync()
    },
    { threshold: [0, 0.24] },
  )
  observer.observe(root)
  preference()
  document.addEventListener('visibilitychange', sync)
  window.addEventListener('motionchange', preference)
  quiet.addEventListener('change', preference)
  return {
    seek(i) {
      load()
      playerTime = i * seconds + (running ? 0.25 : 3.75)
      chapter = -1
      paint()
      sync()
    },
    toggle() {
      load()
      running = !running
      paint()
      sync()
    },
    destroy() {
      observer.disconnect()
      sizing.disconnect()
      cancelAnimationFrame(raf)
      stage.replaceChildren()
      quiet.removeEventListener('change', preference)
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('motionchange', preference)
    },
  }
}
