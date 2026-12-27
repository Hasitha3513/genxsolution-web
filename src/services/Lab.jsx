import React, { useState } from 'react'
import { Flag } from '../layout/Site.jsx'
import { Icon } from '../layout/icons.jsx'
import { labs } from './labs.js'
import { useEngines } from '../graphics/useEngines.js'
import { initFlight } from './canyon.js'
function Canyon() {
  useEngines(initFlight)
  return (
    <>
      <canvas
        id="course"
        width="960"
        height="720"
        tabIndex="0"
        aria-label="Canyon flight. Use left and right arrow keys to change lanes."
      />
      <div className="steer" role="group" aria-label="Flight lane">
        {['Left', 'Centre', 'Right'].map((title, i) => (
          <button key={title} data-lane={i - 1}>
            {title}
          </button>
        ))}
      </div>
    </>
  )
}
const drafts = [
  'Would you prefer Friday morning or afternoon? I can check availability.',
  'Could you share your order reference so we can check its delivery status?',
  'I’ll ask our billing team to check both transactions before we take further action.',
]
export default function Lab({ id }) {
  const [image, title, guide, label, action] = labs[id]
  const [held, toggle] = useState(false),
    [online, connect] = useState(true),
    [synced, sync] = useState(false)
  const [room, choose] = useState(3200),
    [hour, time] = useState(0),
    [request, ask] = useState(0),
    [reply, respond] = useState(''),
    [tries, attempt] = useState(0)
  const [values, set] = useState({ degrees: 24, leads: 35, hours: 2, stock: 12, scale: 110 })
  const { degrees, leads, hours, stock, scale } = values
  const setValue = (k, v) => set((prev) => ({ ...prev, [k]: v }))
  function slider(text, id, min, max, unit = '', step = 1, disabled = false) {
    return (
      <label>
        {text}{' '}
        <b data-meter={id}>
          {values[id]}
          {unit}
        </b>
        <input
          id={id}
          type="range"
          min={min}
          max={max}
          step={step}
          value={values[id]}
          disabled={disabled}
          onChange={(e) => setValue(id, +e.target.value)}
        />
      </label>
    )
  }
  const network = (title) => (
    <label className="toggle">
      <input
        id="connected"
        type="checkbox"
        checked={online}
        onChange={(e) => {
          connect(e.target.checked)
          if (held && e.target.checked) sync(true)
        }}
      />
      {title}
    </label>
  )
  const price = (n) => 'Rs. ' + n.toLocaleString('en-US')
  const playing = id === 'game-development'
  let fields,
    answer = '',
    name = action,
    run = () => toggle(!held),
    extra,
    style
  switch (id) {
    case 'game-development':
      fields = <Canyon />
      run = undefined
      break
    case 'web-applications':
      fields = (
        <>
          <label>
            Room
            <select id="room" disabled={held} value={room} onChange={(e) => choose(+e.target.value)}>
              <option value="3200">Duo · 2 seats</option>
              <option value="5500">Family · 6 seats</option>
            </select>
          </label>
          <label>
            Session
            <select id="hour" value={hour} disabled={held} onChange={(e) => time(+e.target.value)}>
              <option value="0">2 PM – 4 PM</option>
              <option value="500">5 PM – 7 PM</option>
              <option value="1000">8 PM – 10 PM</option>
            </select>
          </label>
        </>
      )
      answer = (held ? 'Held for review · ' : 'Total · ') + price(room + hour)
      if (held) name = 'Release hold'
      break
    case 'business-systems':
      fields = slider('Order size', 'stock', 1, 60, '', 1, held)
      answer = 60 - (held ? stock : 0) + ' available · ' + (held ? stock : 0) + ' reserved'
      if (held) name = 'Cancel reservation'
      break
    case 'mobile-apps':
      fields = (
        <>
          {network('Network available')}
          <div className="stub">GX-204 · Park Street</div>
        </>
      )
      run = () => {
        sync(!held && online)
        toggle(!held)
      }
      answer = held
        ? synced
          ? 'Delivered · Proof synced'
          : 'Delivered · Waiting to sync'
        : 'In transit · Proof pending'
      if (held) name = 'Restart delivery'
      break
    case 'ai-automation':
      fields = (
        <>
          <label>
            Customer message
            <select
              id="request"
              value={request}
              onChange={(e) => {
                ask(+e.target.value)
                respond('')
              }}
            >
              {['Can I move to Friday?', 'Where is my order?', 'I was charged twice.'].map((q, i) => (
                <option key={q} value={i}>
                  {q}
                </option>
              ))}
            </select>
          </label>
          <div className="stub" id="draft">
            {drafts[request]}
          </div>
        </>
      )
      answer =
        reply ||
        ['Reschedule · Review draft', 'Order status · Review draft', 'Billing · Review draft'][request]
      if (reply) name = 'Start again'
      run = () => respond(reply ? '' : 'Approved · Ready for the agent')
      extra = (
        <button id="escalate" disabled={!!reply} onClick={() => respond('Escalated · Manager review')}>
          Escalate
        </button>
      )
      break
    case 'cloud-integrations':
      fields = <div className="stub">Order GX-204 · 12 items</div>
      run = () => attempt(tries + 1)
      answer =
        tries +
        (tries === 1 ? ' attempt' : ' attempts') +
        ' · ' +
        (tries ? '1 ERP record' : '0 ERP records') +
        (tries > 1 ? ' · Duplicate ignored' : '')
      if (tries) name = 'Retry order'
      extra = (
        <button id="reset-lab" onClick={() => attempt(0)}>
          Reset
        </button>
      )
      break
    case 'ui-ux-design':
      style = { fontSize: scale / 100 + 'rem' }
      fields = (
        <>
          {slider('Text size', 'scale', 100, 200, '%', 10)}
          <div id="ticket" style={style}>
            <strong>Design forum</strong>
            <span>Saturday · Day pass</span>
          </div>
        </>
      )
      answer = held ? 'One day pass selected' : 'No pass selected'
      if (held) name = 'Remove pass'
      break
    case 'iot-solutions':
      fields = (
        <>
          {slider('Temperature', 'degrees', 16, 40, '°C')}
          {network('Cloud connected')}
        </>
      )
      answer =
        (degrees >= 30 ? 'Fan on' : 'Fan off') +
        ' · ' +
        (online ? 'Cloud synced' : 'Local control') +
        ' · 30°C threshold'
      if (degrees >= 30) name = 'Cool greenhouse'
      run = () => setValue('degrees', degrees >= 30 ? 26 : 32)
      break
    case 'digital-marketing':
      fields = (
        <>
          {slider('Page B leads', 'leads', 0, 100)}
          <div id="baseline" className="stub">
            Page A · 20 leads · 4%
          </div>
        </>
      )
      answer =
        'Page B · ' +
        (leads / 5).toFixed(1) +
        '% · ' +
        (leads === 20 ? 'Equal rates' : Math.abs(leads - 20) + (leads > 20 ? ' more' : ' fewer') + ' leads')
      run = () => setValue('leads', 35)
      break
    case 'custom-software':
      fields = slider('Hours', 'hours', 1, 12, '', 1, held)
      answer = price(hours * 600) + (held ? ' · Pending approval' : ' · Draft')
      if (held) name = 'Edit quote'
      break
  }
  return (
    <section id="hands-on" className="hands-on" data-lab={id}>
      <img loading="lazy" className="lab-image" alt="" src={'/assets/stories/' + image + '.webp'} />
      <div className="wrap block lab-content">
        <div className="lab-title">
          <Flag>Interactive example</Flag>
          <h2>{title}.</h2>
          <p>{guide}</p>
          {playing ? (
            <a className="btn hollow" href="/projects/game/">
              Play all 5 arcade games <Icon name="game" />
            </a>
          ) : (
            <a className="btn hollow" href="#workflow">
              How it works
            </a>
          )}
        </div>
        <div className="experiment">
          <div className="sample-title">
            <b>{label}</b>
            <small>{playing ? 'Playable demo' : 'Sample data'}</small>
          </div>
          {fields}
          <output id="answer" aria-live="polite">
            {answer}
          </output>
          <div className="lab-actions">
            <button id="run-lab" style={style} onClick={run}>
              {name}
            </button>
            {extra}
          </div>
        </div>
      </div>
    </section>
  )
}
