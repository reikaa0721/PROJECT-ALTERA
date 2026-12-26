import test from 'node:test'
import assert from 'node:assert/strict'
import { create, step, billFor } from '../src/game'
import type { Game } from '../src/types'
import {
  autoCoalition,
  negotiate,
  allocateCabinet,
  dhondt,
  districtReport,
  districtRows,
  candidate,
  initialQuery,
  election,
  poll,
  majority,
  coalitionSeats,
  form,
  propose,
  appoint,
  ministerCandidates,
  confidence,
  earlyElection,
  debate,
  projection,
  countBallots,
} from '../src/politics'

const total = (a: number[]) => a.reduce((x, y) => x + y, 0)
function run(g: Game, n: number) {
  for (let i = 0; i < n; i++) step(g)
}
test('顿特法、同商、门槛和全员低于门槛', () => {
  assert.deepEqual(dhondt([100000, 80000, 30000, 20000], 8), [4, 3, 1, 0])
  assert.deepEqual(dhondt([60, 30, 10], 2), [2, 0, 0])
  assert.deepEqual(dhondt([50, 46, 4], 100, 4), [50, 46, 4])
  assert.deepEqual(dhondt([50, 46, 4], 100, 5), [52, 48, 0])
  assert.deepEqual(dhondt([3, 3], 2, 80), [1, 1])
})
test('四种选制、96 区票数、名单与全国总席守恒', () => {
  for (let i = 0; i < 4; i++) {
    const g = create()
    g.p.system = i
    const r = election(g)
    assert.equal(r.districts.length, 96)
    assert.equal(total(r.seats), i < 2 ? 180 : 96)
    assert.equal(total(r.direct), i === 1 ? 0 : 96)
    assert.equal(total(r.list), [84, 180, 0, 0][i])
    assert.equal(total(r.votes), total(r.districts.map((d) => total(d.votes))))
    assert.ok(r.turnout > 0 && r.turnout < 100)
    for (const d of r.districts) {
      const final = d.runoff ?? d.votes
      assert.equal(final[d.winner], Math.max(...final))
      assert.ok(total(final) <= d.eligible)
      assert.equal(total(final), total(d.votes))
      if (i === 3) assert.ok(final[d.winner] * 2 >= total(final))
    }
    assert.equal(total(countBallots(i, 4, []).seats), 0)
  }
})
test('竞选资金与民调相关，辩论仅一次，投票推演不改变世界', () => {
  const g = create()
  const before = poll(g, 0)[0]
  g.p.campaign[0][0] += 20
  assert.ok(poll(g, 0)[0] > before)
  debate(g, 0, 0)
  const balance = g.p.cash[0]
  debate(g, 0, 4)
  assert.equal(g.p.cash[0], balance)
  const clone = structuredClone(g)
  assert.deepEqual(projection(g, 16), projection(clone, 16))
  assert.deepEqual(g, clone)
})
test('政府任命、信任失败、看守期、提前大选及合法多数', () => {
  const g = create()
  const next = ministerCandidates(g.p, g.p.coalition[0], 0)[1]
  appoint(g, 0, g.p.coalition[0], next)
  assert.equal(g.p.ministers[0], next)
  g.p.coalition = [5]
  g.p.stability = 0
  confidence(g, true)
  assert.ok(g.p.forming)
  earlyElection(g)
  run(g, 1)
  assert.equal(g.p.elections.length, 2)
  form(g, [5, 5, 5], 1)
  assert.ok(g.p.forming)
  form(g, [g.p.seats.indexOf(Math.min(...g.p.seats))], 1)
  assert.ok(g.p.forming)
  form(
    g,
    [0, 1, 2, 3, 4, 5].filter((i) => g.p.seats[i]),
    2,
  )
  assert.equal(g.p.forming, false)
  assert.ok(coalitionSeats(g.p) >= majority(g.p))
  assert.equal(g.p.governments.at(-1)?.q, g.q)
})
test('委员会、二读、三读与司法审查', () => {
  const g = create()
  propose(g, billFor(8))
  run(g, 2)
  assert.equal(g.p.bills[0].stage, 2)
  assert.equal(g.policies[8], undefined)
  run(g, 1)
  assert.equal(g.policies[8], 3)
  assert.equal(g.p.records[0].votes.length, 3)
  const a = create()
  propose(a, {
    kind: '改革',
    name: '选举法修订案',
    stance: -0.16,
    data: { law: { system: 1, threshold: 10 } },
  })
  run(a, 3)
  assert.match(a.p.records[0].status, /宪法法院/)
  assert.equal(a.p.system, 0)
  assert.equal(a.p.threshold, 4)
})
test('修宪特别多数与跨党协商', () => {
  const g = create()
  propose(g, billFor(11))
  const amended = structuredClone(g)
  amended.p.bills[0].compromise = 2
  amended.p.bills[0].whips = [1]
  run(g, 3)
  run(amended, 3)
  assert.equal(g.policies[11], undefined)
  assert.equal(amended.policies[11], 3)
})
test('观察者模拟 40 季度、三次大选与存档复现', () => {
  const g = create(24, '观察者')
  run(g, 16)
  const saved = JSON.parse(JSON.stringify(g))
  run(g, 24)
  run(saved, 24)
  assert.deepEqual(g, saved)
  assert.equal(g.p.elections.length, 4)
  assert.ok(g.p.governments.length >= 4)
  assert.ok(new Set(g.p.governments.map((x) => x.pm)).size >= 3)
  assert.equal(g.p.members.length, 180)
  assert.equal(new Set(g.p.members.map((m) => m.name)).size, 180)
  assert.deepEqual(
    g.p.seats,
    g.p.names.map((_, i) => g.p.members.filter((m) => m.party === i).length),
  )
  assert.ok(g.p.local.every((row) => total(row) === 25))
  assert.ok(g.p.records.length > 0)
  assert.ok(g.news.some((x) => x.title.includes('地方议会')))
})
test('组阁不能只靠多数，纲领和优先部门决定伙伴是否让步', () => {
  const g = create()
  const ids = [0, 2]
  g.p.forming = true
  const foreign = [0, 2, 0, 0, 0, 0]
  const industry = [0, 0, 0, 0, 0, 2]
  assert.equal(negotiate(g.p, ids, 1, foreign).accepted, true)
  assert.equal(negotiate(g.p, ids, 2, foreign).accepted, false)
  form(g, ids, 2, foreign)
  assert.equal(g.p.forming, true)
  const result = negotiate(g.p, ids, 2, industry)
  assert.equal(result.accepted, true)
  assert.notEqual(result.stability, negotiate(g.p, ids, 2, [0, 2, 0, 2, 0, 2]).stability)
  form(g, ids, 2, industry)
  assert.equal(g.p.forming, false)
  assert.deepEqual(g.p.cabinet, industry)
  assert.deepEqual(g.p.governments.at(-1)?.portfolios, industry)
  assert.equal(g.p.stability, result.stability)
  assert.equal(g.p.governments.at(-1)?.pledge, '企业振兴')
  appoint(g, 5, 0, ministerCandidates(g.p, 0, 5)[0])
  assert.equal(g.p.stability, result.stability - 8)
  assert.notDeepEqual(g.p.governments.at(-1)?.portfolios, g.p.cabinet)
})
test('四种制度下，有议席的政党均可取得合规的组阁推荐', () => {
  for (let system = 0; system < 4; system++) {
    const g = create(24)
    g.p.system = system
    run(g, 8)
    assert.equal(g.p.forming, true)
    for (let i = 0; i < 6; i++) {
      if (!g.p.seats[i]) continue
      const { ids, pledge, cabinet } = autoCoalition(g.p, i)
      assert.ok(ids.includes(i))
      assert.ok(negotiate(g.p, ids, pledge, cabinet).accepted)
      assert.ok(negotiate(g.p, ids, pledge, allocateCabinet(g.p, ids, pledge)).accepted)
    }
  }
})
test('选区检索匹配完整提名快照，旧档仅报告领先人，开票进度不泄露未报选区', () => {
  const g = create()
  const r = g.p.elections[0]
  assert.equal(districtRows(r, undefined, 96, initialQuery).length, 96)
  assert.equal(districtRows(r, undefined, 18, { ...initialQuery, query: '北境 3' })[0].d.id, 10)
  assert.equal(districtRows(r, undefined, 8, { ...initialQuery, query: '北境 3' }).length, 0)
  const d = districtReport(r, 10)
  assert.equal(d.nominees[d.d.winner], d.d.member)
  assert.equal(d.nominees[d.runner], candidate(10, d.runner, 0))
  g.p.nominees[d.runner][10] = 1
  assert.equal(
    districtRows(r, undefined, 96, { ...initialQuery, query: d.nominees[d.runner].replace('·', '') })[0].d.id,
    10,
  )
  const legacy = districtReport({ ...r, nominationCodes: undefined }, 10)
  assert.equal(legacy.nominees.filter(Boolean).length, 1)
  assert.equal(legacy.nominees[d.d.winner], d.d.member)
})
test('跨届比较按相同选区匹配首轮，决选差额按最终轮，排序与组合筛选正确', () => {
  const g = create(24)
  const previous = g.p.elections[0]
  g.p.system = 3
  run(g, 8)
  const r = g.p.elections[1]
  const swing = districtRows(r, previous, 96, { ...initialQuery, filter: 'change', sort: 'turnout' })
  assert.ok(swing.length > 0 && swing.every((x) => x.d.winner !== previous.districts[x.d.id].winner))
  assert.ok(swing.every((x, i) => !i || x.turnout <= swing[i - 1].turnout))
  const x = swing.find((x) => x.d.runoff)!
  assert.ok(x.d.runoff)
  assert.equal(x.marginVotes, x.d.runoff[x.d.winner] - x.d.runoff[x.runner])
  assert.ok(Math.abs(total(x.shareDelta!)) < 1e-9)
  const close = districtRows(r, previous, 96, { ...initialQuery, filter: 'close' })
  assert.ok(close.length > 0 && close.every((x) => x.d.margin <= 5))
  const first = close[0].d
  const subset = districtRows(r, previous, 96, {
    ...initialQuery,
    filter: 'close',
    winner: first.winner,
    region: Math.floor(first.id / 8),
  })
  assert.equal(first.id, subset[0].d.id)
})
