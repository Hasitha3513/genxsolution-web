import React from 'react'
import { forecastSales } from './forecast.js'
import { csv, saveImage } from './export.js'
import {
  fmt,
  rs,
  sum,
  range,
  today,
  date,
  list,
  picture,
  button,
  mainBtn,
  badge,
  intro,
  line,
  field,
  num,
  select,
  form,
  flex,
  btns,
  card,
  split,
  empty,
  stats,
  meter,
  steps,
  row,
  initials,
} from './ui.jsx'
export function createDemos(app, toast = () => {}) {
  const sampleImage = saveImage(app, toast)
  /* Each project owns its records. No live transactions or identities. */
  ;('use strict')

  const demos = {}
  const refuse = (text) => {
    toast(text)
    return false
  }
  const search = (label) => <input type="search" aria-label={label} placeholder={label} />
  const banner = (key, label = '') => (
    <div className="banner">
      {picture(key)}
      <strong>{label}</strong>
    </div>
  )
  const goods = [
    ['Ceylon tea', 1250, 'tea'],
    ['Cinnamon', 870, 'spice'],
    ['Black pepper', 650, 'pepper'],
    ['Roast coffee', 1650, 'coffee'],
  ]
  const menu = [
    ['Pepper steak', 3100, 'steak'],
    ['Garden salad', 950, 'salad'],
    ['Lime soda', 450, 'lime'],
    ['Vegetable rice', 1100, 'rice'],
  ]
  const payTotal = (qty, items) => sum(qty.map((v, i) => v * items[i][1]))
  const cart = (items, qty, limit, locked) =>
    list(
      qty.map((v, i) =>
        !v
          ? ''
          : line(
              <>
                <b>{items[i][0]}</b>
                <small>{rs(v * items[i][1])}</small>
              </>,
              locked
                ? '× ' + v
                : flex(
                    button('−', 'minus', i, 'sq', false, 'Remove one ' + items[i][0]),
                    v,
                    button('+', 'plus', i, 'sq', v >= limit[i], 'Add one ' + items[i][0]),
                  ),
            ),
      ),
    ) || empty('Choose an item to start an order.')
  const products = (items, qty, limit, stock = false) => (
    <div className="products">
      {items.map(([name, price, img], i) => (
        <button key={name} data-do="plus" data-id={i} disabled={qty[i] >= limit[i]}>
          {picture(img)}
          <b>{name}</b>
          <span>{rs(price)}</span>
          {stock && <small>{limit[i]} on hand</small>}
          <i>+</i>
        </button>
      ))}
    </div>
  )
  const zero = () => [0, 0, 0, 0],
    newTable = () => ({
      stage: 0,
      q: zero(),
    })
  const tableStates = ['Open', 'In kitchen', 'Ready', 'Served'],
    tableActions = ['Send to kitchen', 'Mark ready', 'Serve table', 'Settle bill']
  demos.restaurant = {
    tabs: ['Dining room', 'Kitchen', 'Paid bills'],
    initial: () => ({
      tables: [
        {
          stage: 0,
          q: [1, 0, 2, 0],
        },
        {
          stage: 1,
          q: [0, 2, 1, 1],
        },
        ...range(4).map(newTable),
      ],
      paid: [],
    }),
    draw(s, t, i) {
      const table = s.tables[i],
        { q, stage: p } = table,
        limits = menu.map(() => 25),
        active = s.tables.filter((o) => o.stage === 1).length
      const total = stats(
        ['Open tables', s.tables.filter((o) => sum(o.q)).length + ' / 6'],
        ['In kitchen', active],
        ['Collected', rs(sum(s.paid.map((b) => b.total)))],
      )
      if (t === 2)
        return (
          <>
            {total}
            {card(
              'Closed bills',
              list(s.paid.map((b) => line('Table ' + b.table + ' · ' + b.items, rs(b.total)))) ||
                empty('Settle a served table to see the bill.'),
            )}
          </>
        )
      if (t === 1)
        return (
          <>
            {total}
            {card(
              'Kitchen tickets',
              list(
                s.tables.map((o, n) =>
                  o.stage === 1 || o.stage === 2
                    ? line(
                        <>
                          <b>Table {n + 1}</b>
                          <small>
                            {o.q
                              .map((v, j) => (v ? v + ' × ' + menu[j][0] : ''))
                              .filter(Boolean)
                              .join(' · ')}
                          </small>
                        </>,
                        mainBtn(tableActions[o.stage], 'stage', n),
                      )
                    : '',
                ),
              ) || empty('All tickets served.'),
            )}
          </>
        )
      return (
        <>
          {total}
          {split(
            card(
              'Dining room',
              <>
                {btns(
                  s.tables.map((o, n) => 'T' + (n + 1) + (sum(o.q) ? ' •' : '')),
                  i,
                )}
                {p
                  ? banner('restaurant', 'Table ' + (i + 1) + ' · ' + tableStates[p])
                  : products(menu, q, limits)}
              </>,
              badge('Dinner service'),
            ),
            card(
              'Table ' + (i + 1),
              <>
                {steps(tableStates, p)}
                {cart(menu, q, limits, p)}
                {line(
                  'Total',
                  <>
                    <b>{rs(payTotal(q, menu))}</b>
                  </>,
                  'total',
                )}
                {mainBtn(tableActions[p], 'stage', i, !sum(q))}
              </>,
              badge(tableStates[p], p ? 'ok' : ''),
            ),
          )}
        </>
      )
    },
    act(s, a, n, f, log) {
      if (a === 'stage') {
        const o = s.tables[n],
          total = payTotal(o.q, menu)
        if (!total) return false
        if (++o.stage === 4) {
          s.paid.unshift({
            table: n + 1,
            total,
            items: sum(o.q) + ' items',
          })
          s.tables[n] = newTable()
        }
        log('Table ' + (n + 1) + ' · ' + (tableStates[o.stage] || 'Paid ' + rs(total)))
      } else {
        const o = s.tables[s.i]
        if (!o.stage) o.q[n] = Math.max(0, Math.min(25, o.q[n] + (a === 'plus' ? 1 : -1)))
      }
    },
  }
  demos.retail = {
    tabs: ['Register', 'Receipts', 'Replenish'],
    initial: () => ({
      q: zero(),
      limit: [18, 14, 12, 8],
      receipts: [],
      discount: 0,
    }),
    draw(s, t) {
      const { q, limit, discount, receipts } = s,
        sub = payTotal(q, goods),
        bill = Math.round(sub * (1 - discount / 100))
      const top = stats(
        ['Sales', receipts.length],
        ['Revenue', rs(sum(receipts.map((r) => r.bill)))],
        ['Stock on hand', sum(limit)],
      )
      if (t === 2)
        return (
          <>
            {top}
            {split(
              card(
                'Products',
                list(goods.map(([title, , img], n) => line(flex(picture(img), title), limit[n] + ' units'))),
              ),
              card(
                'Goods received',
                form(
                  'add',
                  <>
                    {select(
                      'Product',
                      'item',
                      goods.map((x) => x[0]),
                    )}
                    {num('Units', 'count', 5)}
                  </>,
                  'Add stock',
                ),
              ),
            )}
          </>
        )
      if (t === 1)
        return (
          <>
            {top}
            {card(
              'Sale receipts',
              list(
                receipts.map((r, n) =>
                  line(
                    <>
                      <b>
                        Sale #{r.id} · {rs(r.bill)}
                      </b>
                      <small>{r.detail.join(' · ')}</small>
                    </>,
                    button('Save PNG receipt ↓', 'receipt', n),
                  ),
                ),
              ) || empty('Paid sales will appear here.'),
            )}
          </>
        )
      return (
        <>
          {top}
          {split(
            card('Shop', products(goods, q, limit, true), badge('Point of sale')),
            card(
              'Basket',
              <>
                {cart(goods, q, limit, false)}
                {line('Subtotal', rs(sub))}
                {btns(['No discount', '5% off', '10% off'], discount / 5, 'discount')}
                {line(
                  'Total due',
                  <>
                    <b>{rs(bill)}</b>
                  </>,
                  'total',
                )}
                {form(
                  'pay',
                  num('Cash received (Rs.)', 'cash', bill, bill, 99999999),
                  'Complete sale',
                  !bill,
                )}
              </>,
            ),
          )}
        </>
      )
    },
    act(s, a, n, f, log) {
      if (a === 'add') {
        s.limit[+f.item] += +f.count
        log('Received ' + f.count + ' × ' + goods[+f.item][0])
      }
      if (a === 'receipt') {
        const r = s.receipts[n]
        sampleImage('Receipt', r.id, r.detail)
        return false
      }
      if (a === 'discount') s.discount = n * 5
      if (a === 'minus' || a === 'plus')
        s.q[n] = Math.max(0, Math.min(s.limit[n], s.q[n] + (a === 'plus' ? 1 : -1)))
      if (a === 'pay') {
        const bill = Math.round(payTotal(s.q, goods) * (1 - s.discount / 100))
        if (!bill || +f.cash < bill) return refuse('Check the cash amount')
        const detail = s.q
          .map((v, i) => (v ? v + ' × ' + goods[i][0] + ' ' + rs(v * goods[i][1]) : ''))
          .filter(Boolean)
          .concat([
            s.discount + '% off',
            'Total ' + rs(bill),
            'Cash ' + rs(+f.cash),
            'Change ' + rs(+f.cash - bill),
          ])
        s.receipts.unshift({
          id: 1001 + s.receipts.length,
          bill,
          detail,
        })
        s.limit = s.limit.map((v, i) => v - s.q[i])
        s.q = zero()
        s.discount = 0
        s.tab = 1
        log('Sale recorded · Change ' + rs(+f.cash - bill))
      }
    },
  }
  const rooms = [
    ['Garden room', 12500, 'garden'],
    ['Ocean suite', 21500, 'hotel'],
    ['Penthouse', 38000, 'suite'],
  ]
  const roomStatus = ['Available', 'Reserved', 'Checked in', 'Cleaning']
  demos.hotel = {
    tabs: ['Front desk', 'Housekeeping', 'Folio'],
    initial: () => ({
      list: range(6).map((n) => ({
        no: (1 + Math.floor(n / 2)) * 100 + 1 + (n % 2),
        type: Math.floor(n / 2),
        phase: [0, 1, 0, 2, 3, 0][n],
        guest: n === 1 ? 'M. Silva' : 'S. Perera',
        nights: 2,
        extras: 0,
      })),
      paid: [],
    }),
    draw(s, t, i) {
      const r = s.list[i],
        [name, price, img] = rooms[r.type],
        bill = price * r.nights + r.extras
      const top = stats(
        ['Available', s.list.filter((x) => !x.phase).length + ' rooms'],
        ['In house', s.list.filter((x) => x.phase === 2).length],
        ['Revenue', rs(sum(s.paid.map((x) => x.bill)))],
      )
      if (t === 1)
        return (
          <>
            {top}
            {card(
              'Room turnover',
              list(
                s.list.map((o, j) =>
                  line(
                    o.no + ' · ' + rooms[o.type][0],
                    o.phase === 3 ? mainBtn('Mark clean', 'clean', j) : badge(roomStatus[o.phase]),
                  ),
                ),
              ),
            )}
          </>
        )
      if (t === 2)
        return (
          <>
            {top}
            {card(
              'Settled stays',
              list(
                s.paid.map((o) =>
                  line(
                    'Room ' +
                      o.no +
                      ' · ' +
                      o.guest +
                      ' · ' +
                      o.nights +
                      (o.nights === 1 ? ' night' : ' nights'),
                    rs(o.bill),
                  ),
                ),
              ) || empty('Check out a guest to close their folio.'),
            )}
          </>
        )
      return (
        <>
          {top}
          {split(
            card(
              'Room status',
              list(
                s.list.map((o, j) =>
                  row(
                    j,
                    o.no + ' · ' + rooms[o.type][0],
                    rs(rooms[o.type][1]) + ' per night',
                    badge(roomStatus[o.phase], !o.phase ? 'ok' : ''),
                    i === j,
                    picture(rooms[o.type][2]),
                  ),
                ),
              ),
            ),
            card(
              'Room ' + r.no,
              <>
                {banner(img, name)}
                {!r.phase ? (
                  form(
                    'reserve',
                    <>
                      {field('Guest alias', 'guest', 'Alex')}
                      {num('Nights from today', 'nights', 2, 1, 30)}
                    </>,
                    'Reserve room',
                  )
                ) : r.phase === 3 ? (
                  mainBtn('Mark clean', 'clean', i)
                ) : (
                  <>
                    {line(r.guest, r.nights + (r.nights === 1 ? ' night' : ' nights'))}
                    {line('Extras', rs(r.extras))}
                    {line('Room total', rs(bill), 'total')}
                    {r.phase === 1 ? (
                      flex(mainBtn('Check in', 'checkin'), button('Cancel booking', 'cancel'))
                    ) : (
                      <>
                        {form('extra', num('Room charge (Rs.)', 'charge', 1500, 1, 999999), 'Post charge')}
                        {mainBtn('Settle and check out', 'checkout')}
                      </>
                    )}
                  </>
                )}
              </>,
              badge(roomStatus[r.phase]),
            ),
          )}
        </>
      )
    },
    act(s, a, n, f, log) {
      const o = s.list[a === 'clean' ? n : s.i]
      let msg
      if (a === 'reserve') {
        Object.assign(o, {
          phase: 1,
          nights: +f.nights,
          guest: f.guest,
          extras: 0,
        })
        msg = 'Reserved for ' + f.guest
      }
      if (a === 'checkin') {
        o.phase = 2
        msg = 'Guest checked in'
      }
      if (a === 'cancel') {
        o.phase = 0
        msg = 'Reservation cancelled'
      }
      if (a === 'extra') {
        o.extras += +f.charge
        msg = 'Posted ' + rs(+f.charge)
      }
      if (a === 'checkout') {
        const bill = rooms[o.type][1] * o.nights + o.extras
        s.paid.unshift({
          ...o,
          bill,
        })
        o.phase = 3
        msg = rs(bill) + ' settled'
      }
      if (a === 'clean') {
        o.phase = 0
        msg = 'Ready for guests'
      }
      log('Room ' + o.no + ' · ' + msg)
    },
  }
  const teams = ['Engineering', 'Operations', 'People', 'Design', 'Sales']
  const employee = (name, dept, days = 14) => ({
    name,
    dept,
    days,
    in: false,
    shifts: 0,
  })
  demos.hr = {
    tabs: ['Team', 'Leave desk', 'Attendance', 'Add employee'],
    initial: () => ({
      people: [
        employee('Amaya Fernando', 0, 12),
        employee('Ravi Silva', 1, 8),
        employee('Nila Raman', 3, 10),
        employee('Sam Perera', 2),
        employee('Maya Ali', 4, 9),
      ],
      requests: [
        {
          index: 1,
          days: 2,
          from: today(2),
          state: 0,
        },
      ],
    }),
    draw(s, t, i) {
      const { people, requests } = s,
        o = people[i],
        pending = requests.filter((r) => !r.state),
        busy = pending.some((r) => r.index === i)
      const top = stats(
        ['Employees', people.length],
        ['Clocked in', people.filter((x) => x.in).length],
        ['Pending leave', pending.length],
      )
      if (t === 3)
        return (
          <>
            {top}
            {split(
              card(
                'New team member',
                form(
                  'new',
                  <>
                    {field('Employee alias', 'name', '')}
                    {select('Department', 'dept', teams)}
                    {num('Annual leave allowance (days)', 'days', 14, 0, 60)}
                  </>,
                  'Add employee',
                ),
              ),
              card(
                'Onboarding',
                <>
                  {banner('hr', 'Welcome to the team')}
                  {intro('The new employee will appear in Team, Attendance and the leave request form.')}
                </>,
              ),
            )}
          </>
        )
      if (t === 2)
        return (
          <>
            {top}
            {card(
              'Attendance register',
              list(
                people.map((p, j) =>
                  line(
                    flex(
                      initials(p.name),
                      <>
                        <span>
                          <b>{p.name}</b>
                          <small>{p.shifts} completed shifts</small>
                        </span>
                      </>,
                    ),
                    button(p.in ? 'Clock out' : 'Clock in', 'clock', j, p.in ? 'picked' : ''),
                  ),
                ),
              ),
            )}
          </>
        )
      if (t === 1)
        return (
          <>
            {top}
            {card(
              'Leave requests',
              list(
                requests.map((r, j) =>
                  line(
                    <>
                      <b>{people[r.index].name}</b>
                      <small>
                        {date(r.from)} · {r.days} days · Annual leave
                      </small>
                    </>,
                    r.state
                      ? badge(r.state === 1 ? 'Approved' : 'Declined', r.state === 1 ? 'ok' : 'warn')
                      : flex(mainBtn('Approve', 'approve', j), button('Decline', 'decline', j)),
                  ),
                ),
              ) || empty('No requests'),
              badge('Manager view'),
            )}
          </>
        )
      return (
        <>
          {top}
          {split(
            card(
              'Employee directory',
              <>
                {search('Find a team member')}
                {list(
                  people.map((p, j) =>
                    row(
                      j,
                      p.name,
                      'GX-' + (101 + j) + ' · ' + teams[p.dept],
                      badge(p.in ? 'Working' : 'Off shift', p.in ? 'ok' : ''),
                      j === i,
                      initials(p.name),
                    ),
                  ),
                )}
              </>,
              button('+ Add employee', 'tab', 3),
            ),
            card(
              o.name,
              <>
                {line(teams[o.dept], button(o.in ? 'Clock out' : 'Clock in', 'clock', i))}
                {line(
                  'Annual leave',
                  <>
                    <b>{o.days} days left</b>
                  </>,
                  'total',
                )}
                {busy
                  ? mainBtn('Review pending request', 'tab', 1)
                  : !o.days
                    ? empty('All annual leave has been used.')
                    : form(
                        'leave',
                        <>
                          {field('First day of leave', 'from', today(1), 'date', {
                            min: today(),
                          })}
                          {num('Calendar days', 'days', 1, 1, o.days)}
                        </>,
                        'Request leave',
                      )}
                {list(
                  requests
                    .filter((r) => r.index === i)
                    .map((r) =>
                      line(
                        date(r.from) + ' · ' + r.days + (r.days === 1 ? ' day' : ' days'),
                        badge(['Pending', 'Approved', 'Declined'][r.state]),
                      ),
                    ),
                )}
              </>,
              badge('GX-' + (101 + i)),
            ),
          )}
        </>
      )
    },
    act(s, a, n, f, log) {
      if (a === 'new') {
        if (s.people.some((p) => p.name.toLowerCase() === f.name.toLowerCase()))
          return refuse('Choose a different employee alias')
        s.i = s.people.length
        s.people.push(employee(f.name, +f.dept, +f.days))
        s.tab = 0
        log(f.name + ' joined ' + teams[+f.dept])
        return
      }
      if (a === 'clock') {
        const p = s.people[n]
        p.in = !p.in
        if (!p.in) p.shifts++
        log(p.name + (p.in ? ' clocked in' : ' clocked out'))
        return
      }
      if (a === 'leave') {
        const start = Date.parse(f.from),
          end = start + 86400000 * +f.days
        if (
          s.requests.some(
            (r) =>
              r.index === s.i &&
              r.state !== 2 &&
              Date.parse(r.from) < end &&
              start < Date.parse(r.from) + 86400000 * r.days,
          )
        )
          return refuse('These dates overlap existing leave')
        s.requests.unshift({
          index: s.i,
          days: +f.days,
          from: f.from,
          state: 0,
        })
        s.tab = 1
        log('Leave request sent to manager')
        return
      }
      const r = s.requests[n],
        p = s.people[r.index]
      if (r.state) return false
      if (a === 'approve') {
        if (p.days < r.days) return refuse('Insufficient balance')
        p.days -= r.days
        r.state = 1
      } else r.state = 2
      log(p.name + ' · Leave ' + (r.state === 1 ? 'approved' : 'declined') + ' · ' + p.days + ' days left')
    },
  }
  const parts = [
    ['Sensor board', 1, 2],
    ['Control hub', 2, 4],
  ]
  const orderStatus = ['Allocated', 'Assembly', 'Inspection', 'Rework', 'Packed', 'Dispatched']
  const orderNo = (i) => 'WO-' + (1042 + i)
  demos.factory = {
    tabs: ['Work orders', 'Materials', 'Dispatch'],
    initial: () => ({
      orders: [
        {
          type: 0,
          qty: 60,
          stage: 0,
          bad: 0,
        },
        {
          type: 1,
          qty: 24,
          stage: 2,
          bad: 0,
        },
        {
          type: 0,
          qty: 35,
          stage: 4,
          bad: 1,
        },
      ],
      raw: [260, 700],
    }),
    draw(s, t, i) {
      const { orders, raw } = s,
        o = orders[i],
        p = o.stage
      const units = (stage) => sum(orders.filter((x) => x.stage === stage).map((x) => x.qty))
      const header = stats(
        ['In production', sum(orders.filter((x) => x.stage < 4).map((x) => x.qty)) + ' units'],
        ['Packed', units(4)],
        ['Dispatched', units(5)],
      )
      const materials = () => (
        <>
          {line('Circuit boards', raw[0] + ' pcs')}
          {line('Connectors', raw[1] + ' pcs')}
        </>
      )
      if (t === 1)
        return (
          <>
            {header}
            {split(
              card(
                'Component inventory',
                <>
                  {banner('circuits')}
                  {materials()}
                  {form(
                    'receive',
                    flex(num('Boards', 'boards', 100, 0), num('Connectors', 'plugs', 200, 0)),
                    'Receive materials',
                  )}
                </>,
              ),
              card(
                'New work order',
                <>
                  {list(
                    parts.map(([name, b, c]) =>
                      line(name, b + ' board' + (b === 1 ? '' : 's') + ' · ' + c + ' connectors'),
                    ),
                  )}
                  {form(
                    'plan',
                    <>
                      {select(
                        'Product',
                        'type',
                        parts.map((x) => x[0]),
                      )}
                      {num('Order quantity', 'qty', 40, 1, 500)}
                    </>,
                    'Allocate and create',
                  )}
                  {intro('Components are reserved immediately. Orders above available stock are blocked.')}
                </>,
              ),
            )}
          </>
        )
      if (t === 2)
        return (
          <>
            {header}
            {card(
              'Finished goods',
              list(
                orders.map((r, j) =>
                  r.stage >= 4
                    ? line(
                        <>
                          <b>{orderNo(j)}</b>
                          <small>
                            {parts[r.type][0]} · {r.qty} units
                          </small>
                        </>,
                        r.stage === 4 ? mainBtn('Dispatch', 'ship', j) : badge('Dispatched', 'ok'),
                      )
                    : '',
                ),
              ) || empty('Complete inspection to release finished goods.'),
            )}
          </>
        )
      return (
        <>
          {header}
          {split(
            card(
              'Production orders',
              list(
                orders
                  .map((r, j) =>
                    row(
                      j,
                      orderNo(j) + ' · ' + parts[r.type][0],
                      r.qty + ' units',
                      badge(orderStatus[r.stage], r.stage >= 4 ? 'ok' : r.stage === 3 ? 'warn' : ''),
                      i === j,
                      picture(r.type ? 'circuits' : 'factory'),
                    ),
                  )
                  .reverse(),
              ),
              button('+ New order', 'tab', 1),
            ),
            card(
              orderNo(i),
              <>
                {banner('circuits', parts[o.type][0])}
                {steps(['Prep', 'Run', 'QC', 'Pack', 'Ship'], [0, 1, 2, 2, 3, 4][p])}
                {line('Batch size', o.qty + ' units')}
                {p === 1 ? (
                  <>
                    <div className="conveyor">
                      <i></i>
                    </div>
                  </>
                ) : (
                  ''
                )}
                {p >= 3 ? (
                  <>
                    {line('First-pass yield', fmt((1 - o.bad / o.qty) * 100) + '%')}
                    {line('Rework', o.bad + ' units')}
                  </>
                ) : (
                  ''
                )}
                {p === 2
                  ? form('inspect', num('Units requiring rework', 'bad', 0, 0, o.qty), 'Record inspection')
                  : p === 5
                    ? badge('Dispatch complete', 'ok')
                    : mainBtn(
                        [
                          'Start assembly',
                          'Send to quality control',
                          '',
                          'Complete rework and pack',
                          'Dispatch batch',
                        ][p],
                        'next',
                        i,
                      )}
              </>,
              badge(orderStatus[p]),
            ),
          )}
        </>
      )
    },
    act(s, a, n, f, log) {
      if (a === 'receive') {
        if (+f.boards + +f.plugs === 0) return refuse('Add at least one component')
        s.raw[0] += +f.boards
        s.raw[1] += +f.plugs
        log('Received ' + f.boards + ' boards and ' + f.plugs + ' connectors')
        return
      }
      if (a === 'plan') {
        const [, b, c] = parts[+f.type],
          qty = +f.qty
        if (b * qty > s.raw[0] || c * qty > s.raw[1]) return refuse('Receive more components for this order')
        s.raw[0] -= b * qty
        s.raw[1] -= c * qty
        s.i = s.orders.length
        s.orders.push({
          type: +f.type,
          qty,
          stage: 0,
          bad: 0,
        })
        s.tab = 0
        log(orderNo(s.i) + ' · Materials reserved')
        return
      }
      const i = a === 'ship' ? n : s.i,
        o = s.orders[i]
      if (a === 'inspect') {
        o.bad = +f.bad
        o.stage = o.bad ? 3 : 4
      } else o.stage++
      log(orderNo(i) + ' · ' + orderStatus[o.stage] + (a === 'inspect' ? ' · ' + o.bad + ' flagged' : ''))
    },
  }
  demos.stock = {
    tabs: ['Inventory', 'Reorder list', 'Stock ledger'],
    initial: () => ({
      wh: [62, 26, 84, 29],
      shop: [4, 13, 8, 16],
      ledger: [],
    }),
    draw(s, t, i) {
      const { wh, shop } = s,
        low = shop.map((v) => v <= 8)
      const top = stats(
        ['Warehouse', sum(wh)],
        ['Shop', sum(shop)],
        ['Low stock', low.filter(Boolean).length + ' items'],
      )
      if (t === 1)
        return (
          <>
            {top}
            {card(
              'Reorder at 8 units',
              list(
                goods.map(([name], j) =>
                  low[j]
                    ? line(
                        name + ' · ' + shop[j] + ' left',
                        mainBtn(
                          wh[j] ? 'Send ' + Math.min(wh[j], 20 - shop[j]) + ' units' : 'Receive goods',
                          'replenish',
                          j,
                        ),
                      )
                    : '',
                ),
              ) || empty('All products are above the reorder point.'),
            )}
          </>
        )
      if (t === 2)
        return (
          <>
            {top}
            {card(
              'Movement history',
              list(s.ledger.map((r) => line(r.name + ' · ' + r.type, r.units + ' units'))) ||
                empty('Receive, sell or transfer items to begin.'),
              button('Export CSV ↓', 'ledger', '', '', !s.ledger.length),
            )}
          </>
        )
      return (
        <>
          {top}
          {split(
            card(
              'Products',
              <>
                {search('Search stock')}
                {list(
                  goods.map(([name, , img], j) =>
                    row(
                      j,
                      name,
                      'Warehouse ' + wh[j] + ' · Shop ' + shop[j],
                      badge(low[j] ? 'Low stock' : 'In stock', low[j] ? 'warn' : 'ok'),
                      i === j,
                      picture(img),
                    ),
                  ),
                )}
              </>,
            ),
            card(
              goods[i][0],
              <>
                {line('Warehouse', wh[i])}
                {meter(wh[i], wh[i] + shop[i])}
                {line('Shop', shop[i])}
                {meter(shop[i], wh[i] + shop[i])}
                {form(
                  'move',
                  <>
                    {select(
                      'Movement',
                      'type',
                      ['Warehouse to shop', 'Receive at warehouse', 'Sell from shop'],
                      !wh[i] ? 1 : 0,
                    )}
                    {num('Units', 'units', 5)}
                  </>,
                  'Post movement',
                )}
              </>,
            ),
          )}
        </>
      )
    },
    act(s, a, n, f, log) {
      if (a === 'ledger') {
        csv('stock', [['Product', 'Action', 'Quantity'], ...s.ledger.map((r) => [r.name, r.type, r.units])])
        return false
      }
      const fast = a === 'replenish',
        i = fast ? n : s.i,
        type = fast ? 0 : +f.type,
        units = fast ? Math.min(s.wh[i], 20 - s.shop[i]) : +f.units
      if (fast && !s.wh[i]) {
        s.tab = 0
        s.i = i
        return
      }
      if ((type === 0 && units > s.wh[i]) || (type === 2 && units > s.shop[i]))
        return refuse('Quantity exceeds available stock')
      if (type === 0) {
        s.wh[i] -= units
        s.shop[i] += units
      } else if (type === 1) s.wh[i] += units
      else s.shop[i] -= units
      const r = {
        name: goods[i][0],
        type: ['Transferred', 'Received', 'Sold'][type],
        units,
      }
      s.ledger.unshift(r)
      log(r.type + ' ' + units + ' × ' + r.name)
    },
  }
  const models = ['Van 01', 'Car 02', 'Truck 03'],
    jobs = ['Oil and filter', 'Full service', 'Tyre replacement', 'Inspection']
  demos.vehicles = {
    tabs: ['Fleet', 'Workshop', 'Completed jobs'],
    initial: () => ({
      odo: [49100, 67800, 89600],
      due: [50000, 67500, 93000],
      jobs: [
        null,
        {
          task: 1,
          date: today(),
        },
        null,
      ],
      history: [],
    }),
    draw(s, t, i) {
      const top = stats(
        ['Fleet distance', fmt(sum(s.odo)) + ' km'],
        ['Scheduled', s.jobs.filter(Boolean).length],
        ['Maintenance cost', rs(sum(s.history.map((x) => x.cost)))],
      )
      if (t === 2)
        return (
          <>
            {top}
            {card(
              'Service records',
              list(
                s.history.map((r) =>
                  line(
                    <>
                      <b>
                        {models[r.i]} · {jobs[r.task]}
                      </b>
                      <small>
                        {date(r.date)} · {fmt(r.km)} km
                      </small>
                    </>,
                    rs(r.cost),
                  ),
                ),
              ) || empty('Close a service order to see its cost.'),
            )}
          </>
        )
      const job = s.jobs[i],
        remaining = s.due[i] - s.odo[i]
      return (
        <>
          {top}
          {split(
            card(
              t ? 'Workshop schedule' : 'Vehicle register',
              list(
                models.map((m, n) =>
                  row(
                    n,
                    m,
                    s.jobs[n] ? jobs[s.jobs[n].task] + ' · ' + date(s.jobs[n].date) : fmt(s.odo[n]) + ' km',
                    badge(
                      s.jobs[n] ? 'Scheduled' : s.due[n] <= s.odo[n] ? 'Due' : 'On track',
                      s.due[n] <= s.odo[n] ? 'warn' : 'ok',
                    ),
                    i === n,
                    picture(['vehicles', 'fleet', 'vehicles'][n]),
                  ),
                ),
              ),
            ),
            card(
              models[i],
              <>
                {line('Odometer', fmt(s.odo[i]) + ' km')}
                {line('Next service', remaining > 0 ? fmt(remaining) + ' km left' : 'Due now')}
                {t
                  ? ''
                  : form(
                      'drive',
                      num('New odometer (km)', 'km', s.odo[i] + 250, s.odo[i] + 1, 99999999),
                      'Update mileage',
                    )}
                {job ? (
                  <>
                    {line(jobs[job.task], date(job.date))}
                    {form(
                      'close',
                      flex(
                        num('Cost (Rs.)', 'cost', 12500, 0, 9999999),
                        num('Interval (km)', 'interval', 5000, 100, 50000),
                      ),
                      'Complete service',
                    )}
                    {button('Cancel appointment', 'cancel')}
                  </>
                ) : (
                  form(
                    'book',
                    <>
                      {select('Service', 'task', jobs)}
                      {field('Appointment', 'date', today(), 'date', {
                        min: today(),
                      })}
                    </>,
                    'Schedule service',
                  )
                )}
              </>,
            ),
          )}
        </>
      )
    },
    act(s, a, n, f, log) {
      const i = s.i
      if (a === 'drive') s.odo[i] = +f.km
      if (a === 'book') {
        s.jobs[i] = {
          task: +f.task,
          date: f.date,
        }
        s.tab = 1
      }
      if (a === 'close') {
        s.history.unshift({
          i,
          ...s.jobs[i],
          date: today(),
          cost: +f.cost,
          km: s.odo[i],
        })
        s.due[i] = s.odo[i] + +f.interval
        s.jobs[i] = null
        s.tab = 2
      }
      if (a === 'cancel') s.jobs[i] = null
      log(
        models[i] +
          ' · ' +
          {
            drive: fmt(s.odo[i]) + ' km',
            book: 'Service booked',
            close: 'Service completed',
            cancel: 'Appointment cancelled',
          }[a],
      )
    },
  }
  const beds = ['Basil', 'Lettuce', 'Mint']
  demos.farm = {
    tabs: ['Greenhouse', 'Water use'],
    initial: () => ({
      level: [34, 67, 42],
      target: [62, 55, 70],
      usage: [0, 0, 0],
      round: 0,
      flow: [0, 0, 0],
    }),
    draw(s, t, i) {
      const top = stats(
        ['Simulated hours', s.round],
        ['Water used', fmt(sum(s.usage)) + ' L'],
        ['Below target', s.level.filter((v, j) => v < s.target[j]).length + ' beds'],
      )
      if (t)
        return (
          <>
            {top}
            {card(
              'Water use by bed',
              <>
                {list(
                  beds.map((b, j) => (
                    <>
                      {line(b, fmt(s.usage[j]) + ' L')}
                      {meter(s.usage[j], sum(s.usage))}
                    </>
                  )),
                )}
                {intro(
                  'Each simulated hour dries the soil by four percentage points. The pump adds up to 3 L per bed, or 15 points of moisture.',
                )}
              </>,
            )}
          </>
        )
      return (
        <>
          {top}
          {split(
            card(
              'Growing beds',
              <>
                {banner('farm', 'Greenhouse 01')}
                {list(
                  beds.map((b, j) =>
                    row(
                      j,
                      b,
                      'Target ' + s.target[j] + '% · Last cycle ' + fmt(s.flow[j]) + ' L',
                      badge(s.level[j] + '%', s.level[j] < s.target[j] ? 'warn' : 'ok'),
                      i === j,
                    ),
                  ),
                )}
              </>,
            ),
            card(
              beds[i],
              <>
                {line('Soil moisture', s.level[i] + '%', 'total')}
                {meter(s.level[i], 100)}
                {form('set', num('Target moisture (%)', 'target', s.target[i], 20, 90), 'Set target')}
                {mainBtn('Run 1 hour', 'run', 1)}
                {button('Simulate 12 hours', 'run', 12)}
                {intro('All three sensors run together. Each pump stops at its own target.')}
              </>,
              badge(s.flow[i] ? 'Pump ran' : 'Standby'),
            ),
          )}
        </>
      )
    },
    act(s, a, n, f, log) {
      if (a === 'set') {
        s.target[s.i] = +f.target
        log(beds[s.i] + ' target set to ' + f.target + '%')
        return
      }
      const old = sum(s.usage)
      for (let h = 0; h < n; h++) {
        s.round++
        s.level.forEach((v, i) => {
          const dry = Math.max(0, v - 4),
            add = Math.max(0, Math.min(15, s.target[i] - dry))
          s.flow[i] = add / 5
          s.usage[i] += add / 5
          s.level[i] = dry + add
        })
      }
      log(n + ' h · ' + fmt(sum(s.usage) - old) + ' L applied')
    },
  }
  const zones = ['Living room', 'Suite', 'Pool'],
    scene = (name, lights, level, temp) => ({
      name,
      lights,
      level,
      temp,
    })
  demos.villa = {
    tabs: ['Room view', 'Scenes'],
    initial: () => ({
      ...scene('Evening', [1, 1, 1], 85, 24),
      scenes: [
        scene('Evening', [1, 1, 1], 85, 24),
        scene('Night', [0, 1, 0], 40, 26),
        scene('Away', [0, 0, 0], 10, 30),
      ],
    }),
    draw(s, t) {
      const lighting = Math.round((sum(s.lights.map((v, i) => [80, 56, 120][i] * v)) * s.level) / 100),
        ac = (30 - s.temp) * 135,
        watts = lighting + ac
      const top = stats(
        ['Zones on', sum(s.lights) + ' / 3'],
        ['Lighting', lighting + ' W'],
        ['Est. total', fmt(watts) + ' W'],
      )
      const home = (
        <div className="house">
          {picture('villa', 'Villa and pool at dusk')}
          {zones.map((name, i) => (
            <React.Fragment key={name}>
              <i
                className={'px-room px-zone-' + i}
                style={{
                  opacity: s.lights[i] ? 1 - s.level / 100 : 0.96,
                }}
              />
              <button
                className="px-spot"
                data-do="light"
                data-id={i}
                data-zone={i}
                role="switch"
                aria-checked={!!s.lights[i]}
              >
                <i />
                {name}
              </button>
            </React.Fragment>
          ))}
        </div>
      )
      return (
        <>
          {top}
          {split(
            card(
              'Coastal villa',
              <>
                {home}
                {intro('Select a zone on the photo to switch it on or off.')}
                {flex(...s.scenes.slice(0, 3).map((v, i) => button(v.name, 'apply', i)))}
              </>,
            ),
            t
              ? card(
                  'Lighting scenes',
                  <>
                    {list(
                      s.scenes.map((v, i) =>
                        line(
                          <>
                            {v.name}
                            <small>
                              {v.level}% · {v.temp} °C · {sum(v.lights)} zones on
                            </small>
                          </>,
                          button('Apply', 'apply', i),
                        ),
                      ),
                    )}
                    {form('save', field('Scene name', 'name', 'My scene'), 'Save current settings')}
                  </>,
                )
              : card(
                  'Room controls',
                  <>
                    {list(
                      zones.map((v, i) =>
                        line(v, button(s.lights[i] ? 'On' : 'Off', 'light', i, s.lights[i] ? 'picked' : '')),
                      ),
                    )}
                    {form(
                      'adjust',
                      flex(
                        num('Brightness (%)', 'level', s.level, 10, 100),
                        num('Cooling (°C)', 'temp', s.temp, 18, 30),
                      ),
                      'Apply settings',
                    )}
                    {intro('Estimated cooling load ' + ac + ' W. Set 30 °C to switch cooling off.')}
                  </>,
                ),
          )}
        </>
      )
    },
    act(s, a, n, f, log) {
      if (a === 'light') {
        s.lights[n] = 1 - s.lights[n]
        log(zones[n] + (s.lights[n] ? ' lights on' : ' lights off'))
      }
      if (a === 'adjust') {
        s.temp = +f.temp
        s.level = +f.level
        log(s.level + '% brightness · ' + s.temp + ' °C')
      }
      if (a === 'save') {
        s.scenes.push(scene(f.name, [...s.lights], s.level, s.temp))
        log('Saved ' + f.name)
      }
      if (a === 'apply') {
        const p = s.scenes[n]
        Object.assign(s, {
          ...p,
          lights: [...p.lights],
        })
        log(p.name + ' applied')
      }
    },
  }
  function plot(data, splitAt = data.length, axis = ['Start', 'End']) {
    const high = Math.max(1, ...data) * 1.12,
      pos = (v, i) => [16 + (568 * i) / (data.length - 1), 208 - (176 * v) / high]
    const xy = data.map(pos),
      line = xy.join(' ')
    return (
      <>
        <svg
          className="graph"
          role="img"
          aria-label={axis.join(' to ') + '. Values ' + data.map(fmt).join(', ')}
          viewBox="0 0 600 230"
        >
          <defs>
            <linearGradient id="fill" x2="0" y2="1">
              <stop stopColor="#438cff" stopOpacity=".32" />
              <stop offset="1" stopColor="#438cff" stopOpacity="0" />
            </linearGradient>
          </defs>
          {range(5).map((i) => (
            <path key={i} d={'M16 ' + (32 + i * 44) + 'h568'} stroke="#dde5ed" />
          ))}
          <polygon points={'16,210 ' + line + ' 584,210'} fill="url(#fill)" />
          <polyline
            points={xy.slice(0, splitAt).join(' ')}
            stroke="#235dcd"
            fill="none"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <polyline
            points={xy.slice(splitAt - 1).join(' ')}
            stroke="#008675"
            fill="none"
            strokeDasharray="7 5"
            strokeWidth="4"
          />
          {xy.map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i >= splitAt ? 7 : 4}
              fill={i >= splitAt ? '#008675' : '#235dcd'}
            >
              <title>{fmt(data[i])}</title>
            </circle>
          ))}
        </svg>
        {lineAxis(axis)}
      </>
    )
  }
  const lineAxis = (axis) =>
    flex(
      ...axis.map((v) => (
        <>
          <small>{v}</small>
        </>
      )),
    )
  const series = [
    [42, 48, 53, 49, 56, 61, 65, 70],
    [84, 46, 82, 45, 84, 46, 82, 45],
  ]
  const forecast = (s) => {
    const ranked = forecastSales(s.data, true)
    return {
      ranked,
      pred: Math.round(ranked[s.model].value * (1 + s.change / 100)),
    }
  }
  demos.analytics = {
    tabs: ['Forecast', 'Saved reports'],
    initial: () => ({
      data: series[0],
      change: 0,
      model: 0,
      reports: [],
    }),
    draw(s, t) {
      const { ranked, pred } = forecast(s),
        r = ranked[s.model],
        d = s.data
      if (t)
        return card(
          'Saved forecasts',
          list(
            s.reports.map((o, i) =>
              line(
                <>
                  {o.model + ' · ' + o.change}%
                  <small>
                    {o.weeks} weeks · {fmt(o.pred)} units
                  </small>
                </>,
                button('Download CSV ↓', 'csv', i),
              ),
            ),
          ) || empty('Save a forecast to compare scenarios.'),
        )
      return (
        <>
          {stats(
            ['Last week', fmt(d.at(-1))],
            ['Next week', fmt(pred) + ' units'],
            ['Mean absolute error', fmt(r.error)],
          )}
          {split(
            card(
              'Weekly sales',
              <>
                {plot([...d, pred], d.length, ['Week 1', 'Week ' + d.length, 'Forecast'])}
                {list(
                  ranked.map((m, i) =>
                    row(
                      i,
                      m.name,
                      'Mean error ' + fmt(m.error) + ' · Last ' + m.test + ' weeks',
                      badge(i ? 'Alternative' : 'Best fit', i ? '' : 'ok'),
                      s.model === i,
                      '',
                      'model',
                    ),
                  ),
                )}
                {intro(
                  'The models predict each test week using earlier weeks only. The dotted segment includes your demand adjustment.',
                )}
              </>,
              badge('Local ML', 'ok'),
            ),
            card(
              'Model inputs',
              <>
                {flex(button('Growth', 'dataset', 0), button('Seasonal', 'dataset', 1))}
                {form(
                  'fit',
                  <>
                    <label>
                      Weekly units sold
                      <textarea name="data" required maxLength={680} defaultValue={d.join(', ')} />
                    </label>
                    {intro('Use 6–52 whole numbers separated by commas or spaces.')}
                    {num('Demand adjustment (%)', 'change', s.change, -100, 200)}
                  </>,
                  'Run forecast',
                )}
                {button('Save report', 'save')}
              </>,
            ),
          )}
        </>
      )
    },
    act(s, a, n, f, log) {
      if (a === 'fit') {
        const vals = f.data.split(/[\s,]+/)
        if (
          vals.length < 6 ||
          vals.length > 52 ||
          /,\s*,/.test(f.data) ||
          !vals.every((x) => /^\d{1,7}$/.test(x))
        )
          return refuse('Use 6–52 whole numbers, up to 7 digits each')
        s.data = vals.map(Number)
        s.change = +f.change
        s.model = 0
        log('Updated ' + s.data.length + ' sales weeks')
      }
      if (a === 'model') s.model = n
      if (a === 'dataset') {
        s.data = series[n]
        s.model = 0
        s.change = 0
      }
      if (a === 'save') {
        const { ranked, pred } = forecast(s)
        s.reports.unshift({
          model: ranked[s.model].name,
          weeks: s.data.length,
          pred,
          change: s.change,
          data: s.data,
        })
        log('Saved forecast for ' + pred + ' units')
      }
      if (a === 'csv') {
        const o = s.reports[n]
        csv('forecast', [
          ['Model', o.model],
          ['Demand adjustment (%)', o.change],
          ['Week', 'Units'],
          ...o.data.map((v, i) => [i + 1, v]),
          ['Forecast', o.pred],
        ])
        return false
      }
    },
  }
  const power = (o) => ((o.panels * o.watts) / 1000) * o.hours * (1 - o.loss / 100)
  demos.solar = {
    tabs: ['Array design', 'Compare'],
    initial: () => ({
      panels: 12,
      watts: 500,
      hours: 4.5,
      loss: 20,
      usage: 750,
      designs: [],
    }),
    draw(s, t) {
      const day = power(s),
        month = day * 30,
        curve = range(13).map((i) => Math.sin((Math.PI * i) / 12)),
        k = sum(curve)
      if (t)
        return card(
          'Saved designs',
          list(
            s.designs.map((o, i) =>
              line(
                <>
                  <b>
                    {o.panels} × {o.watts} W
                  </b>{' '}
                  · {o.hours} h · {o.loss}% loss<small>{fmt(power(o) * 30)} kWh / month</small>
                </>,
                button('Load design', 'restore', i),
              ),
            ),
          ) || empty('Save a design to start comparing arrays.'),
        )
      return (
        <>
          {stats(
            ['Rated capacity', fmt((s.panels * s.watts) / 1000) + ' kW'],
            ['Daily output', fmt(day) + ' kWh'],
            ['30-day output', fmt(month) + ' kWh'],
          )}
          {split(
            card(
              'Daylight profile',
              <>
                {plot(
                  curve.map((v) => (v * day) / k),
                  13,
                  ['06:00', '12:00', '18:00'],
                )}
                {line('Monthly use covered', fmt(Math.min(100, (month / s.usage) * 100)) + '%')}
                {meter(month, s.usage)}
                {intro(
                  'Illustrative hourly distribution. The estimate uses rated capacity × peak sun hours × system efficiency. Actual output varies with weather and orientation.',
                )}
              </>,
            ),
            card(
              'Rooftop array',
              <>
                {form(
                  'update',
                  <>
                    {flex(
                      num('Panels', 'panels', s.panels, 1, 300),
                      num('Watts per panel', 'watts', s.watts, 100, 800),
                    )}
                    {flex(
                      num('Peak sun hours', 'hours', s.hours, 0.5, 10, 0.1),
                      num('Loss (%)', 'loss', s.loss, 0, 50),
                    )}
                    {num('Monthly use (kWh)', 'usage', s.usage, 1, 100000)}
                  </>,
                  'Calculate output',
                )}
                {button('Save calculated design', 'save')}
              </>,
            ),
          )}
        </>
      )
    },
    act(s, a, n, f, log) {
      if (a === 'update') {
        for (const k in f) s[k] = +f[k]
        log('Updated monthly estimate to ' + fmt(power(s) * 30) + ' kWh')
      }
      if (a === 'save') {
        const { panels, watts, hours, loss, usage } = s
        s.designs.unshift({
          panels,
          watts,
          hours,
          loss,
          usage,
        })
        log('Array saved for comparison')
      }
      if (a === 'restore') {
        Object.assign(s, s.designs[n])
        s.tab = 0
        log('Loaded design')
      }
    },
  }
  const trainTimes = ['08:30', '11:15', '14:40'],
    shows = ['14:00', '17:00', '20:00'],
    films = ['Orbit Breaker', 'Canopy Run', 'Tide Rush'],
    suites = ['Duo', 'Family', 'Lounge'],
    capacity = [2, 6, 10],
    prices = [3200, 5500, 9000],
    roomPrice = (room, slot) => prices[room] + 500 * slot
  const dayOptions = (s) =>
    btns(
      [0, 1, 2].map((n) => date(today(n))),
      [0, 1, 2].findIndex((n) => today(n) === s.day),
      'day',
    )
  const passes = (s) =>
    card(
      'My reservations',
      list(
        s.passes.map((p, j) =>
          line(
            <>
              <b>{p.title}</b>
              <small>
                {p.info} · {p.guest} · {rs(p.price)}
              </small>
            </>,
            p.cancelled
              ? badge('Cancelled')
              : flex(button('Save PNG pass ↓', 'pass', j), button('Cancel', 'cancel', j)),
          ),
        ),
      ) || empty('Confirmed reservations will appear here.'),
      badge('Sample only'),
    )
  const reserved = (s, n) => s.passes.filter((p) => !p.cancelled && p.day === s.day && p.slot === n)
  function bookingAction(s, a, n, f, log) {
    if (a === 'slot' || a === 'day' || a === 'room') {
      s[a] = a === 'day' ? today(n) : n
      s.seats = []
    }
    if (a === 'cancel') {
      s.passes[n].cancelled = true
      log('Cancelled ' + s.passes[n].title)
    }
    if (a === 'pass') {
      const p = s.passes[n]
      sampleImage(p.title, p.id, [p.guest, ...p.info.split(' · '), rs(p.price)])
      return false
    }
    if (a === 'film') s.film = n
    if (a === 'seat') {
      s.seats = s.seats.includes(n) ? s.seats.filter((x) => x !== n) : [...s.seats, n].sort((a, b) => a - b)
    }
    if (a === 'book') {
      if (s.day < today()) return refuse('Select an upcoming date')
      const { day, room, slot, seats } = s,
        train = app === 'rail'
      if (
        (train && !seats.length) ||
        reserved(s, slot).some((p) => (train ? p.seats.some((x) => seats.includes(x)) : p.room === room))
      )
        return refuse('Check availability and select again')
      s.passes.unshift({
        id: 2001 + s.passes.length,
        day,
        slot,
        room,
        seats,
        guest: f.guest,
        price: train ? seats.length * 1500 : roomPrice(room, slot),
        title: train ? 'Kandy → Ella · Car A' : 'Room ' + suites[room] + ' · ' + films[s.film],
        info:
          date(day) +
          ' · ' +
          (train
            ? trainTimes[slot] + ' · Seats ' + seats.map((x) => 'A' + (x + 1)).join(', ')
            : shows[slot] + ' · ' + f.people + ' guests'),
      })
      s.seats = []
      s.tab = 1
      log('Reservation saved · Sample pass ready')
    }
  }
  const reservation = () => ({
    day: today(1),
    slot: 0,
    room: 0,
    film: 0,
    seats: [],
    passes: [],
  })
  demos.rail = {
    tabs: ['Seat selection', 'My passes'],
    initial: reservation,
    act: bookingAction,
    draw(s, t) {
      if (t) return passes(s)
      const full = [
        ...[
          [2, 7, 10, 11, 19],
          [0, 5, 8, 9, 15],
          [1, 4, 6, 14],
        ][s.slot],
        ...reserved(s, s.slot).flatMap((p) => p.seats),
      ]
      return split(
        card(
          'Kandy → Ella',
          <>
            {dayOptions(s)}
            {btns(trainTimes, s.slot, 'slot')}
            <div className="coach">
              {list(
                range(24).map((i) =>
                  button('A' + (i + 1), 'seat', i, s.seats.includes(i) ? 'picked' : '', full.includes(i)),
                ),
              )}
            </div>
            {intro('Dark seats are selected. Grey seats are occupied.')}
          </>,
          badge(24 - full.length + ' available', 'ok'),
        ),
        card(
          'Trip summary',
          <>
            {banner('rail', 'Car A · Observation')}
            {line(date(s.day), trainTimes[s.slot])}
            {line('Seats', s.seats.map((x) => 'A' + (x + 1)).join(', ') || 'None selected')}
            {line('Total', rs(s.seats.length * 1500), 'total')}
            {form('book', field('Passenger alias', 'guest', 'Alex'), 'Reserve seats', !s.seats.length)}
          </>,
        ),
      )
    },
  }
  demos.booking = {
    tabs: ['Screenings', 'My passes'],
    initial: reservation,
    act: bookingAction,
    draw(s, t) {
      if (t) return passes(s)
      const { room, slot, film } = s,
        busy = (n) => reserved(s, n).some((p) => p.room === room)
      return split(
        card(
          'Select a screening',
          <>
            {dayOptions(s)}
            {btns(suites, room, 'room')}
            {line('Room capacity', capacity[room] + ' guests')}
            {list(
              films.map((v, j) =>
                row(
                  j,
                  v,
                  ['Space adventure', 'Jungle adventure', 'Ocean racing'][j],
                  film === j ? badge('Selected', 'ok') : '',
                  film === j,
                  picture(['orbit', 'jump', 'game'][j]),
                  'film',
                ),
              ),
            )}
          </>,
        ),
        card(
          'Private screening',
          <>
            {banner('booking', suites[room] + ' · ' + films[film])}
            {flex(...shows.map((time, j) => button(time, 'slot', j, slot === j ? 'picked' : '', busy(j))))}
            {line(date(s.day), busy(slot) ? 'Booked' : rs(roomPrice(room, slot)), 'total')}
            {form(
              'book',
              <>
                {field('Guest alias', 'guest', 'Alex')}
                {num('Group size', 'people', 2, 1, capacity[room])}
              </>,
              'Reserve room',
              busy(slot),
            )}
          </>,
        ),
      )
    },
  }
  const destinations = ['Negombo', 'Kandy', 'Galle'],
    drivers = ['Jay · Van 01', 'Dina · Car 02', 'Ravi · Truck 03'],
    delivery = ['Assigned', 'Dispatched', 'In transit', 'At destination', 'Delivered']
  const dispatch = (id, dest, driver, stage, ref) => ({
    id,
    dest,
    driver,
    stage,
    ref,
  })
  demos.fleet = {
    tabs: ['Shipments', 'New dispatch', 'Delivered'],
    initial: () => ({
      trips: [dispatch(681, 1, 0, 1, 'Electronics'), dispatch(682, 2, 2, 0, 'Store transfer')],
    }),
    draw(s, t, i) {
      const o = s.trips[i],
        trips = s.trips,
        busy = (j) => trips.some((r) => r.driver === j && r.stage < 4)
      const top = stats(
        ['Active trips', trips.filter((r) => r.stage < 4).length],
        ['Available drivers', drivers.filter((_, j) => !busy(j)).length],
        ['Delivered', trips.filter((r) => r.stage === 4).length],
      )
      if (t === 1)
        return (
          <>
            {top}
            {split(
              card(
                'Shipment details',
                form(
                  'new',
                  <>
                    {field('Cargo reference', 'ref', 'Parcel')}
                    {select('Destination from Colombo', 'dest', destinations)}
                    {select(
                      'Driver and vehicle',
                      'driver',
                      drivers.map((v, j) => v + (busy(j) ? ' · Busy' : '')),
                      drivers.findIndex((_, j) => !busy(j)),
                    )}
                  </>,
                  'Assign driver',
                  drivers.every((_, j) => busy(j)),
                ),
              ),
              card(
                'Driver availability',
                list(
                  drivers.map((v, j) =>
                    line(v, badge(busy(j) ? 'On trip' : 'Available', busy(j) ? '' : 'ok')),
                  ),
                ),
              ),
            )}
          </>
        )
      if (t === 2)
        return (
          <>
            {top}
            {card(
              'Delivery register',
              list(
                trips
                  .filter((x) => x.stage === 4)
                  .map((x) => line('GX-' + x.id + ' · ' + destinations[x.dest], x.proof)),
              ) || empty('Completed deliveries appear here.'),
            )}
          </>
        )
      const path = [
        'M48 159 Q160 145 215 85 T466 32',
        'M48 159 C128 64 160 190 267 91 S366 71 466 49',
        'M48 49 Q162 210 300 154 T466 173',
      ][o.dest]
      const route = (
        <svg
          className="route"
          viewBox="0 0 520 218"
          aria-label={'Schematic route, ' + o.stage * 25 + '% complete'}
        >
          <defs>
            <pattern id="grid" width="26" height="26" patternUnits="userSpaceOnUse">
              <path d="M0 26V0H26" fill="none" stroke="#fff" strokeOpacity=".1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          <path d={path} fill="none" stroke="#617182" strokeWidth="5" strokeLinecap="round" />
          <path
            pathLength="100"
            d={path}
            fill="none"
            stroke="#5af9cf"
            strokeWidth="5"
            strokeDasharray={o.stage * 25 + ' 100'}
          />
          <circle
            fill="white"
            r="9"
            stroke="#17ac95"
            strokeWidth="5"
            style={{
              offsetPath: 'path("' + path + '")',
              offsetDistance: o.stage * 25 + '%',
            }}
          />
        </svg>
      )
      return (
        <>
          {top}
          {split(
            card(
              'Shipment board',
              list(
                trips
                  .map((r, j) =>
                    row(
                      j,
                      'GX-' + r.id + ' · ' + destinations[r.dest],
                      r.ref,
                      badge(delivery[r.stage]),
                      i === j,
                      picture('fleet'),
                    ),
                  )
                  .reverse(),
              ),
              button('+ Dispatch', 'tab', 1),
            ),
            card(
              'Colombo → ' + destinations[o.dest],
              <>
                {route}
                {line('Route estimate', o.stage * 25 + '%')}
                {line('Assigned', drivers[o.driver])}
                {line('Customer status', delivery[o.stage])}
                {o.stage < 3
                  ? mainBtn(['Dispatch vehicle', 'Start transit', 'Mark arrival'][o.stage], 'next')
                  : o.stage === 3
                    ? form('proof', field('Handover note', 'note', 'Received at desk'), 'Confirm delivery')
                    : badge(o.proof, 'ok')}
              </>,
              badge('GX-' + o.id),
            ),
          )}
        </>
      )
    },
    act(s, a, n, f, log) {
      if (a === 'new') {
        if (s.trips.some((o) => o.driver === +f.driver && o.stage < 4))
          return refuse('Select an available driver')
        s.i = s.trips.length
        s.trips.push(dispatch(681 + s.i, +f.dest, +f.driver, 0, f.ref))
        s.tab = 0
      } else {
        s.trips[s.i].stage++
        if (f.note) s.trips[s.i].proof = f.note
      }
      const o = s.trips[s.i]
      log('GX-' + o.id + ' · ' + delivery[o.stage])
    },
  }
  const desks = ['Desk A', 'Desk B'],
    desk = (prefix) => ({
      queue: [prefix + '01', prefix + '02'],
      next: 3,
      active: '',
      missed: [],
      done: [],
    })
  demos.clinic = {
    tabs: ['Reception', 'Waiting display', 'Completed'],
    initial: () => ({
      desks: [desk('A'), desk('B')],
    }),
    draw(s, t, i) {
      const d = s.desks[i],
        top = stats(
          ['Waiting', sum(s.desks.map((x) => x.queue.length))],
          ['Serving', s.desks.filter((x) => x.active).length],
          ['Completed', sum(s.desks.map((x) => x.done.length))],
        )
      if (t === 1)
        return (
          <>
            {top}
            {split(
              ...s.desks.map((o, j) =>
                card(
                  desks[j],
                  <>
                    <div className="call">{o.active || '—'}</div>
                    {line('Up next', o.queue.slice(0, 3).join(' · ') || 'Queue clear')}
                  </>,
                ),
              ),
            )}
          </>
        )
      if (t === 2)
        return (
          <>
            {top}
            {card('Served tokens', list(s.desks.map((o, j) => line(desks[j], o.done.join(' · ') || '—'))))}
          </>
        )
      return (
        <>
          {top}
          {split(
            card(
              'Queue',
              <>
                {btns(desks, i)}
                {mainBtn('Issue token', 'issue')}
                {list(
                  d.queue.map((v, j) =>
                    line(
                      <>
                        <b>{v}</b>
                      </>,
                      j === 0 && !d.active ? 'Next up' : '~' + 5 * (j + Number(!!d.active)) + ' min',
                    ),
                  ),
                ) || empty('No visitors waiting.')}
                {list(d.missed.map((v, j) => line(v + ' · Missed', button('Return to queue', 'return', j))))}
              </>,
              badge('5 min per visit'),
            ),
            card(
              'Now serving',
              <>
                <div className="call">{d.active || '—'}</div>
                {d.active
                  ? flex(mainBtn('Complete visit', 'done'), button('Mark missed', 'skip'))
                  : mainBtn('Call next visitor', 'call', '', !d.queue.length)}
                {intro('Anonymous tokens only. The waiting display follows the selected desk actions.')}
              </>,
              badge(desks[i]),
            ),
          )}
        </>
      )
    },
    act(s, a, n, f, log) {
      const d = s.desks[s.i]
      let v = d.active
      if (a === 'issue') {
        v = 'AB'[s.i] + String(d.next++).padStart(2, '0')
        d.queue.push(v)
      }
      if (a === 'call') v = d.active = d.queue.shift()
      if (a === 'done' || a === 'skip') {
        d[a === 'done' ? 'done' : 'missed'].push(v)
        d.active = ''
      }
      if (a === 'return') {
        v = d.missed.splice(n, 1)[0]
        d.queue.push(v)
      }
      log(
        v +
          ' · ' +
          {
            issue: 'Token issued',
            call: 'Called to ' + desks[s.i],
            done: 'Visit completed',
            skip: 'Marked missed',
            return: 'Requeued',
          }[a],
      )
    },
  }
  return demos
}
