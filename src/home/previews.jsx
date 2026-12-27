import React from 'react'
import { Icon, paths } from '../layout/icons.jsx'
import { header, segment, counter, summary, glyph, number, money, saveBtn } from './controls.jsx'
import { initial, views } from './systems.jsx'

const goods = [
  ['Ceylon black tea', 1250, 18],
  ['Cinnamon quills', 870, 14],
  ['Black pepper', 650, 12],
]
const rooms = ['Living room', 'Suite', 'Pool'],
  times = ['2 PM', '5 PM', '8 PM'],
  railTimes = ['08:30', '11:15', '14:40'],
  occupied = [
    [2, 7, 10, 11],
    [0, 5, 8, 9, 15],
    [1, 4, 6, 14],
  ]

export const factory = {
  villa: () => ({ lights: [true, true, true], temperature: 24, brightness: 100 }),
  rail: () => ({ time: 0, seats: [[4, 5], [], []] }),
  ...initial,
  solar: () => ({ panels: 12, hours: 4.5 }),
  retail: () => ({ qty: [1, 1, 0] }),
  booking: () => ({ room: 0, slot: 1 }),
  fleet: () => ({ step: 0 }),
}

export const presets = [
  [[true, true, true], 100],
  [[false, true, false], 45],
  [[false, false, false], 100],
]
export const opacity = ({ lights, brightness }, i) => (lights[i] ? 0.85 * (1 - brightness / 100) : 0.87)
export function power({ lights, brightness, temperature }) {
  return (
    number(
      Math.round(
        (lights.reduce((w, on, j) => w + on * [80, 40, 120][j], 0) * brightness) / 100 +
          460 +
          (30 - temperature) * 57,
      ),
    ) + ' W'
  )
}

function villa(state) {
  const { lights, temperature } = state
  const paths = [
    'M6 13V8a6 6 0 1 1 12 0v5l-3 3v2H9v-2ZM10 21h4',
    'M3 18v-5h18v5M5 13V6h14v7M8 13v-3h8v3M3 18v2m18-2v2',
    'M2 13q2 2 5 0t5 0 5 0 5 0M2 18q2 2 5 0t5 0 5 0 5 0M6 11V6a2 2 0 0 1 4 0m4 5V6a2 2 0 0 1 4 0M6 9h8',
  ]

  return (
    <>
      {header('Villa controls', 'Simulation')}
      <div className="px-temp">
        <div className="px-dial" style={{ '--level': ((temperature - 18) / 12) * 258 + 'deg' }}>
          <span>{temperature}°</span>
        </div>
        <div>
          <small>Air conditioning</small>
          {counter('temp', 'temperature', temperature, 18, 30, '°C')}
          <button className="px-view" data-act="view" aria-haspopup="dialog">
            {glyph('M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6')}Room view
          </button>
        </div>
      </div>
      <div className="px-house">
        {rooms.map((r, i) => (
          <button
            key={r}
            className="px-switch"
            data-act="light"
            data-val={i}
            role="switch"
            aria-checked={lights[i]}
          >
            {glyph(paths[i])}
            {r}
            <i />
          </button>
        ))}
      </div>
      {summary('Estimated power', power(state))}
    </>
  )
}
const seatName = (i) => 'ABCD'[Math.floor(i / 4)] + ((i % 4) + 1)
function rail({ time, seats }) {
  const list = seats[time]
  return (
    <>
      {header('Kandy – Ella', 'Demo')}
      {segment('train', 'Departure', railTimes, time)}
      <div className="px-seats" role="group" aria-label="Coach seats">
        {Array.from({ length: 16 }, (_, i) => (
          <button
            key={i}
            data-act="seat"
            data-val={i}
            aria-pressed={list.includes(i)}
            disabled={occupied[time].includes(i)}
          >
            {seatName(i)}
          </button>
        ))}
      </div>
      {summary(
        list.length + ' seat' + (list.length === 1 ? '' : 's') + ' × Rs. 1,500',
        money(list.length * 1500),
      )}
      {saveBtn('Save demo ticket', !list.length)}
    </>
  )
}
const order = (state) => state.qty.reduce((sum, n, i) => sum + n * goods[i][1], 0)
function retail(state) {
  return (
    <>
      {header('New sale', 'Sample data')}
      {goods.map(([name, cost, total], j) => (
        <div key={name} className="px-row px-sale">
          <div>
            {name}
            <small>
              {money(cost)} · {total - state.qty[j]} left
            </small>
          </div>
          {counter('qty', name, state.qty[j], 0, total, '', j)}
        </div>
      ))}
      {summary('Order total', money(order(state)))}
      {saveBtn('Save receipt', !order(state))}
    </>
  )
}
const bill = (state) => 3200 + state.room * 2300 + state.slot * 500
const session = (state) => times[state.slot].split(' ')[0] + ' – ' + [4, 7, 10][state.slot] + ' PM'
function booking(state) {
  const { room, slot } = state
  return (
    <>
      {header('Cinema lounge', 'Demo')}
      <div className="px-roompick">
        {['Duo', 'Family'].map((name, i) => (
          <button key={name} data-act="room" data-val={i} aria-pressed={i === room}>
            <span className="px-chair">
              {Array.from({ length: i ? 3 : 1 }, (_, j) => (
                <Icon key={j} name="tiles" />
              ))}
            </span>
            <strong>{name}</strong>
            <small>{[2, 6][i]} guests</small>
          </button>
        ))}
      </div>
      {segment('slot', 'Screening time', times, slot)}
      {summary(session(state) + ' · 2 hours', money(bill(state)))}
      {saveBtn('Save demo pass')}
    </>
  )
}
function fleet({ step: s }) {
  return (
    <>
      {header('Delivery GX-204', 'Simulation')}
      <div className="px-map">
        <svg viewBox="0 0 320 138" aria-hidden="true">
          <defs>
            <pattern
              id="px-grid"
              width="70"
              height="40"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-25)"
            >
              <rect width="70" height="40" fill="#223348" />
              <path
                d="M0 0h70v40H0Z M22 0v40m30-40v40M0 21h70"
                fill="none"
                stroke="#3e5365"
                strokeWidth="2"
              />
            </pattern>
          </defs>
          <rect width="320" height="138" fill="url(#px-grid)" />
          <path fill="#0e263a" d="M0 116Q46 105 52 98 T90 104 T156 129 T223 123 T320 91V138H0Z" />
          <path
            d="M29 82L97 48L139 76L211 76L245 45H293"
            fill="none"
            stroke="#fff7"
            strokeWidth="4"
            strokeDasharray="5 3"
          />
          <path
            id="px-path"
            d="M29 82L97 48L139 76L211 76L245 45H293"
            fill="none"
            stroke="var(--hue)"
            pathLength="100"
            strokeWidth="4"
            strokeDasharray="100"
            strokeDashoffset={[100, 50, 0][s]}
          />
          <g fill="var(--hue)">
            <circle cx="29" cy="82" r="5" />
            <circle cx="293" cy="45" r="5" />
          </g>
          <g fill="#fff" fontFamily="DM" fontSize="12">
            <text x="14" y="62">
              Depot
            </text>
            <text x="258" y="27">
              Shop
            </text>
          </g>
          <g key={s} id="px-truck" transform={`translate(${[29, 166, 293][s]} ${[82, 76, 45][s]})`}>
            <circle r="18" fill="#b1f3ff" />
            <path
              d={paths.truck}
              transform="translate(-12 -12)"
              fill="none"
              strokeWidth="1.8"
              stroke="#0b2035"
            />
          </g>
        </svg>
      </div>

      <div className="px-trip">
        {['Packed', 'In transit', 'Delivered'].map((txt, i) => (
          <span key={txt} className={s >= i ? 'reached' : ''}>
            {txt}
            <small>{s >= i ? ['9:10 AM', '10:35 AM', '11:20 AM'][i] : 'Pending'}</small>
          </span>
        ))}
      </div>
      <button className="px-primary" data-act="advance">
        {['Dispatch order', 'Mark as delivered', 'Restart demo'][s]}
      </button>
    </>
  )
}
export function drive(state) {
  const $ = (s) => document.querySelector(s)
  if (!state.step) return
  const line = $('#px-path'),
    truck = $('#px-truck'),
    length = line.getTotalLength(),
    start = (state.step - 1) * 50,
    points = []
  for (let n = 0; n <= 50; n++) {
    const { x, y } = line.getPointAtLength(((start + n) * length) / 100)
    points.push({ transform: 'translate(' + x + 'px,' + y + 'px)' })
  }
  const duration = 1150
  line.animate([{ strokeDashoffset: String(100 - start) }, { strokeDashoffset: String(50 - start) }], {
    duration,
    easing: 'ease-in-out',
  })
  truck.animate(points, { duration, easing: 'ease-in-out', fill: 'forwards' })
}

function solar({ panels, hours: h }, change) {
  const capacity = panels * 0.45
  return (
    <>
      {header('Solar output', 'Estimate')}
      <div className="px-output">
        <strong id="px-kwh">{number(capacity * h * 30 * 0.8)}</strong>
        <span>kWh / month</span>
        <div aria-hidden="true" id="px-sun">
          {Array.from({ length: 28 }, (_, i) => (
            <i
              key={i}
              style={{
                height: 4 + Math.pow(Math.sin((i / 27) * Math.PI), 5 - h * 0.51) * (24 + panels * 2.23) + '%',
              }}
            />
          ))}
        </div>
      </div>
      <label htmlFor="px-panels">
        450 W panels<b id="px-watts">{panels} panels</b>
      </label>
      <input
        type="range"
        id="px-panels"
        min="1"
        max="32"
        value={panels}
        onChange={(e) => change({ panels: +e.target.value })}
      />
      <label htmlFor="px-hours">
        Peak sun hours per day<b id="px-duration">{h} h</b>
      </label>
      <input
        type="range"
        id="px-hours"
        min="1"
        max="8"
        step=".25"
        value={h}
        onChange={(e) => change({ hours: +e.target.value })}
      />
      <small id="px-formula">
        {Number(capacity.toFixed(2))} kW × {h} h × 30 days × 80% efficiency
      </small>
    </>
  )
}
export const previews = { villa, rail, retail, booking, fleet, solar, ...views }
// Draw a portable souvenir. Never generate a live ticket, payment or booking reference.
export function ticket(key, state, notice) {
  const paper = document.createElement('canvas')
  paper.width = 1080
  paper.height = 1350
  const c = paper.getContext('2d'),
    rail = key === 'rail',
    sale = key === 'retail'
  const rows = rail
    ? [
        ['Departure', railTimes[state.time]],
        ['Coach', 'A'],
        ['Seats', state.seats[state.time].map(seatName).join('  ')],
        ['Sample total', money(1500 * state.seats[state.time].length)],
      ]
    : sale
      ? [
          ...goods.flatMap(([title, price], i) =>
            state.qty[i] ? [[state.qty[i] + ' × ' + title, money(state.qty[i] * price)]] : [],
          ),
          ['Sample total', money(order(state))],
        ]
      : [
          ['Room', state.room ? 'Family' : 'Duo'],
          ['Guests', state.room ? '6' : '2'],
          ['Screening', session(state)],
          ['Sample total', money(bill(state))],
        ]
  c.fillStyle = '#111825'
  c.fillRect(0, 0, 1080, 1350)
  const photo = document.querySelector('[data-concept="' + key + '"]').querySelector('img')
  if (photo.naturalWidth) c.drawImage(photo, 0, -33, 1080, 607)
  const fade = c.createLinearGradient(0, 20, 0, 572)
  fade.addColorStop(0, '#11182522')
  fade.addColorStop(1, '#111825')
  c.fillStyle = fade
  c.fillRect(0, 0, 1080, 575)
  function text(t, x, y, size, face, color, max = 930, align = 'left') {
    c.fillStyle = color
    c.font = size + 'px ' + face
    c.textAlign = align
    c.fillText(t, x, y, max)
  }
  text(
    'GENX     /     CONCEPT     ' + document.querySelector('#px-n').textContent,
    64,
    91,
    32,
    'Mono',
    '#fff',
  )
  text(rail ? 'Kandy – Ella' : sale ? 'Tea shop receipt' : 'Private cinema', 64, 536, 93, 'DM', '#fff')
  rows.forEach(([k, v], i) => {
    const y = 680 + i * 116
    c.fillStyle = '#ffffff40'
    c.fillRect(64, y + 40, 952, 2)
    text(k, 64, y, 39, 'DM', '#dbdee6', 510)
    text(v, 1016, y, 43, 'DM', '#fff', k === 'Seats' ? 775 : 445, 'right')
  })
  text(
    sale
      ? 'SAMPLE ONLY   /   NO PAYMENT MADE'
      : rail
        ? 'DEMO   /   NOT VALID FOR TRAVEL'
        : 'DEMO   /   NOT VALID FOR ADMISSION',
    64,
    1235,
    37,
    'Mono',
    '#ffbf74',
  )
  saveCanvas(paper, 'genx-' + key + '-demo.png', notice)
}
function saveCanvas(canvas, file, notice) {
  canvas.toBlob((blob) => {
    if (!blob) {
      notice('Unable to export this image.')
      return
    }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = file
    document.body.append(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(a.href), 45000)
    notice('PNG ready')
  }, 'image/png')
}
