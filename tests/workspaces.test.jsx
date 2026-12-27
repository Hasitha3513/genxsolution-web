import { test } from 'node:test'
import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { createDemos } from '../src/projects/operations.jsx'
const keys = Object.keys(createDemos('hr'))
assert.equal(keys.length, 15)
for (const key of keys)
  test('Workspace and actions: ' + key, () => {
    const d = createDemos(key)[key]
    const s = { i: 0, tab: 0, ...d.initial() },
      logs = []
    function check() {
      d.tabs.forEach((_, t) => {
        const html = renderToStaticMarkup(d.draw(s, t, s.i))
        assert(html.length > 75 && !/NaN|undefined|<script|\\[object Object\\]/.test(html), key + ' tab ' + t)
      })
    }
    function run(action, n = 0, f = {}) {
      d.act(s, action, n, f, (msg) => logs.push(msg))
      check()
    }
    check()
    switch (key) {
      case 'restaurant':
        for (let i = 0; i < 4; i++) run('stage')
        assert.equal(s.paid[0].total, 4000)
        assert(!s.tables[0].q[0])
        break
      case 'retail':
        run('plus')
        run('discount', 2)
        run('pay', 0, { cash: 1500 })
        assert.equal(s.limit[0], 17)
        assert.equal(s.receipts[0].bill, 1125)
        break
      case 'hotel':
        run('reserve', 0, { nights: '3', guest: '<script>' })
        run('checkin')
        run('extra', 0, { charge: '500' })
        run('checkout')
        assert.equal(s.paid[0].bill, 38000)
        run('clean')
        assert.equal(s.list[0].phase, 0)
        break
      case 'hr':
        run('new', 0, { name: '<script>', days: 12, dept: 1 })
        run('clock', s.i)
        run('clock', s.i)
        run('leave', 0, { days: 2, from: '2027-02-22' })
        run('approve')
        assert.equal(s.people[s.i].days, 10)
        run('leave', 0, { days: 1, from: '2027-02-23' })
        assert.equal(s.requests.length, 2)
        run('decline', 1)
        assert.equal(s.people[1].days, 8)
        break
      case 'factory':
        run('plan', 0, { type: 1, qty: 500 })
        assert.equal(s.orders.length, 3)
        run('plan', 0, { type: 1, qty: 25 })
        assert.deepEqual([...s.raw], [210, 600])
        run('next')
        run('next')
        run('inspect', 0, { bad: 2 })
        assert.equal(s.orders[s.i].stage, 3)
        run('next')
        run('ship', s.i)
        assert.equal(s.orders[s.i].stage, 5)
        break
      case 'stock':
        run('move', 0, { type: 0, units: 100 })
        assert.equal(s.wh[0], 62)
        run('replenish')
        run('move', 0, { type: 2, units: 2 })
        assert.equal(s.shop[0], 18)
        break
      case 'vehicles':
        run('drive', 0, { km: 50100 })
        run('book', 0, { task: 2, date: '2027-01-15' })
        run('close', 0, { cost: 24000, interval: '5000' })
        assert.equal(s.due[0], 55100)
        break
      case 'farm':
        run('set', 0, { target: 72 })
        run('run', 12)
        assert.equal(s.level[0], 72)
        break
      case 'villa':
        run('light')
        run('save', 0, { name: 'Custom' })
        run('apply')
        run('apply', 3)
        assert.equal(s.lights[0], 0)
        break
      case 'analytics':
        run('fit', 0, { data: '10, 20, 30, 40, 50, 60', change: 10 })
        run('save')
        assert.equal(s.reports[0].pred, 77)
        break
      case 'solar':
        run('update', 0, { panels: 15, loss: 22 })
        run('save')
        run('restore')
        assert.equal(s.panels, 15)
        break
      case 'booking':
      case 'rail':
        for (let j = 0; j < 2; j++) {
          run('seat', 0)
          run('book', 0, { guest: 'Demo', people: 2 })
        }
        assert.equal(s.passes.length, 1)
        run('cancel')
        run('book', 0, { guest: 'Demo', people: 2 })
        assert.equal(s.passes.length, 2)
        break
      case 'fleet':
        run('new', 0, { driver: 0, dest: 1, ref: 'Test' })
        assert.equal(s.trips.length, 2)
        run('new', 0, { driver: 1, dest: 1, ref: 'Test' })
        for (let i = 0; i < 3; i++) run('next')
        run('proof', 0, { note: 'Signed' })
        assert.equal(s.trips[2].stage, 4)
        break
      case 'clinic':
        run('issue')
        run('call')
        run('skip')
        run('return')
        run('call')
        run('done')
        assert.equal(s.desks[0].done[0], 'A02')
        break
    }
    assert(logs.length, key)
  })
