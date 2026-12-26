import { test } from 'node:test'
import assert from 'node:assert/strict'
import { create, step, respond, scenario } from '../src/game'
import { serialize, parseArchive } from '../src/transfer'
test('portable files restore identical dynamic state and reject corrupted worlds', () => {
  const g = create(24, '观察者')
  for (let i = 0; i < 40; i++) step(g)
  const raw = serialize(g),
    again = parseArchive(raw)
  assert.deepEqual(again, g)
  step(again)
  step(g)
  assert.deepEqual(again, g)
  const bad = JSON.parse(raw)
  bad.world.p.seats[0]++
  assert.throws(() => parseArchive(JSON.stringify(bad)))
  assert.throws(() => parseArchive('{"world":{}}'))
})
test('one decision per issue, scenario branches never mutate the source', () => {
  const g = create()
  respond(g, 0, false)
  const snapshot = structuredClone(g)
  respond(g, 0, true)
  const baseline = scenario(g, null, 40)
  const reform = scenario(g, 8, 40)
  assert.equal(baseline.rng, reform.rng)
  assert.notEqual(baseline.e.afford, reform.e.afford)
  assert.deepEqual(g, snapshot)
})
import { dataCSV, measures } from '../src/Paths'
test('quarterly path CSV exports both strategies, including measured housing lag', () => {
  const g = create()
  const a = scenario(g, null, 20),
    b = scenario(g, 8, 20)
  const rows = dataCSV(0, a, b, 'A', 'B').split('\r\n')
  assert.equal(rows.length, 43)
  assert.equal(rows[1].split(',').length, measures.length + 2)
  assert.deepEqual(a.history[3], b.history[3])
  assert.notEqual(a.history[4].afford, b.history[4].afford)
  assert.ok(rows.every((row) => !row.includes('NaN')))
})
import { crisis, commentary } from '../src/chronicle'
test('crisis alerts use economic thresholds, preserve historical opinions and track implementation', () => {
  const g = create()
  g.e.stress = 52
  crisis(g)
  assert.ok(g.pending.includes(9))
  const n = g.news.at(-1)!
  const views = [0, 1, 2].map((i) => commentary(g, n, i))
  assert.equal(new Set(views).size, 3)
  respond(g, 9, false)
  assert.equal(g.e.stress, 45)
  g.policies[8] = 0
  for (let i = 0; i < 8; i++) step(g)
  assert.ok(g.news.some((n) => n.title === '公共住房计划实施满一年'))
  assert.ok(g.news.every((n) => n.month >= 1 && n.month <= 12 && !!n.pm))
})
import { delegate } from '../src/game'
test('40-quarter delegation matches uninterrupted observation without replacing the source', () => {
  const before = create(24, '政党', 3)
  const snap = structuredClone(before)
  const branch = delegate(before, 40),
    reference = create(24, '观察者', 3)
  for (let k = 0; k < 40; k++) step(reference)
  reference.mode = '政党'
  assert.deepEqual(branch, reference)
  assert.deepEqual(before, snap)
  assert.equal(branch.p.elections.length - before.p.elections.length, 3)
  assert.ok(new Set(branch.p.governments.map((row) => row.pm)).size >= 3)
  assert.throws(() => delegate(before, 101))
})
import { briefing } from '../src/briefing'
test('quarterly report preserves past figures and excludes future laws', () => {
  const g = create(24, '观察者')
  const original = briefing(g, 0)
  const future = delegate(g, 40)
  assert.deepEqual(briefing(future, 0).economy, original.economy)
  assert.deepEqual(briefing(future, 0).implementation, [])
  assert.match(briefing(future, 8).government, /投票率/)
  for (let i = 1; i <= 40; i++) assert.ok(briefing(future, i).headlines.every(({ n }) => n.q === i))
})
