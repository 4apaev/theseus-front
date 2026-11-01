import { test } from 'node:test'
import assert from 'node:assert/strict'
import universe from '../src/content/fixtures/universe.json' with { type: 'json' }
import * as parse from '../src/core/transport/validate.ts'
import { type Session, emptySession } from '../src/core/session.ts'
import { route } from '../src/wiki/index.ts'
import { fleet } from '../src/wiki/fleet.ts'
import { goods } from '../src/wiki/goods.ts'
import { modules } from '../src/wiki/modules.ts'
import { stars } from '../src/wiki/stars.ts'
import { stations } from '../src/wiki/stations.ts'

const s = { ...emptySession(), universe: parse.universe(universe) } as Session

test('an address names the tab and the page; no tab is the rules', () => {
    assert.deepEqual(route('#wiki/goods/water'), { tab: 'goods', id: 'water' })
    assert.deepEqual(route('#wiki'), { tab: 'rules', id: '' })
})

test('a good links to the stations that make and want it', () => {
    const page = goods.page(s, 'water')!
    assert.deepEqual(page.links.map(([ h ]) => h), [ 'made at', 'wanted at' ])
    assert.ok(page.links[ 0 ][ 1 ].some(l => l.href === '#wiki/stations/wolf.reach'))
    assert.equal(goods.page(s, 'reactor.mk1'), void 0)
})

test('a module shows its bonus and its slot on our hull', () => {
    const page = modules.page(s, 'cruise.mk2')!
    assert.ok(page.facts.some(([ k, v ]) => k === 'adds' && v === 'velocity +8%'))
    assert.deepEqual(page.links[ 0 ][ 1 ].map(l => l.name), [ 'starter · cruise1' ])
})

test('our hull lists the modules for each of its 5 slots', () => {
    const page = fleet.page(s, 'ship-cargo')!
    assert.equal(page.links.length, 5)
    assert.equal(fleet.page(s, 'ship-courier')?.links.length, 0)
})

test('a station links to its star; the stars run hot to cool', () => {
    assert.equal(stations.page(s, 'sirius.gate')?.links[ 0 ][ 1 ][ 0 ].href, '#wiki/stars/sirius')
    assert.deepEqual(stars.entries(s).map(e => e.group).filter((g, i, all) => all.indexOf(g) === i), [ 'class A', 'class F', 'class G', 'class K', 'class M' ])
})
