import { test } from 'node:test'
import assert from 'node:assert/strict'
import { create, scenario, step } from '../src/game'
import { budgetBill, budgetPreview, enactBudget, setMoney, visit, sum, type Economy } from '../src/economy'
import { propose } from '../src/politics'

function close(a: number, b: number) {
  assert.ok(Math.abs(a - b) < 1e-8 * Math.max(1, Math.abs(a), Math.abs(b)), a + ' != ' + b)
}
function accounts(e: Economy, x?: Economy) {
  close(e.consumption + e.investment + e.government + e.exports - e.imports, e.gdp)
  close((e.real * e.deflator) / 100, e.gdp)
  close(e.revenue, sum(e.taxes))
  close(e.outlays, sum(e.spending) + e.interest)
  close(e.balance, e.revenue - e.outlays)
  close(e.gdp, sum(e.industries.map((s) => s.output)))
  close(e.capacity, sum(e.industries.map((s) => s.capacity)))
  close(e.gdp, sum(e.regional.map((r) => r.gdp)))
  close(e.pop, sum(e.regional.map((r) => r.pop)))
  close(e.exports + e.imports, sum(e.partners.map((p) => p.trade)))
  if (x) {
    close(e.debt, x.debt + e.issuance - e.redemption - e.writeoff)
    close(e.debt, x.debt + e.cash - x.cash - e.balance / 4 - e.writeoff)
    close(e.interest, (x.debt * x.avgCost) / 100)
    close(e.pop, x.pop * (1 + (e.birth - e.death + e.migration) / 4000))
  }
  for (const v of Object.values(e)) if (typeof v === 'number') assert.ok(Number.isFinite(v))
  assert.ok(e.gdp > 0 && e.debt >= 0 && e.debt / e.gdp <= 1.801 && e.cash >= -1e-6 && e.reserves >= 0)
  assert.ok(
    e.pop > 0 &&
      e.approval > 0 &&
      e.approval <= 100 &&
      e.unemployment >= 0 &&
      e.unemployment < 40 &&
      e.gini > 0 &&
      e.gini < 1,
  )
  assert.ok(e.industries.every((s) => s.output > 0 && s.k > 0 && s.l > 0 && s.a > 0))
  assert.ok(e.regional.every((r) => r.income > 0 && r.pop > 0 && r.urban < 100 && r.education > 0))
}
test('quarterly accounts, public debt and demographic stocks reconcile across 64 observer quarters', () => {
  const g = create(23, '观察者')
  accounts(g.e)
  for (let i = 0; i < 64; i++) {
    step(g)
    accounts(g.e, g.history[g.q - 1])
    if (g.q >= 4) close(g.e.growth, 100 * (g.e.real / g.history[g.q - 4].real - 1))
  }
  assert.ok(g.p.records.some((b) => b.kind === '预算'))
})
test('policy rate reaches credit before output, government cannot direct monetary policy', () => {
  const gov = create(4)
  setMoney(gov, { ...gov.e, rate: 10 })
  assert.equal(gov.e.rate, 3.25)
  const easy = create(4, '央行'),
    tight = structuredClone(easy)
  setMoney(tight, { ...tight.e, rate: 10 })
  const first = scenario(tight, null, 1).e
  const control = scenario(easy, null, 1).e
  assert.ok(first.loan > control.loan)
  close(first.investment / first.deflator, control.investment / control.deflator)
  const a = scenario(easy, null, 5).e,
    b = scenario(tight, null, 5).e
  assert.ok(a.investment > b.investment && a.real > b.real && a.unemployment < b.unemployment)
})
test('reform delays, education and housing channels', () => {
  const g = create(120)
  assert.deepEqual(scenario(g, null, 3).e, scenario(g, 8, 3).e)
  assert.ok(scenario(g, 8, 12).e.afford < scenario(g, null, 12).e.afford)
  assert.ok(scenario(g, 2, 20).e.education > scenario(g, null, 20).e.education)
  assert.ok(scenario(g, 3, 8).e.death < scenario(g, null, 8).e.death)
  assert.ok(scenario(g, 10, 8).e.trust > scenario(g, null, 8).e.trust)
})
test('budget preview, borrowing, parliamentary appropriation and transmission', () => {
  const g = create(97),
    b = { tax: g.e.tax.slice(), spend: g.e.spend.slice(), issue: 180 }
  b.tax[4] += 2
  b.spend[2] += 0.2
  assert.ok(budgetPreview(g.e, b).balance > g.e.balance)
  propose(g, budgetBill(g, b))
  assert.notEqual(g.e.tax[4], b.tax[4])
  for (let i = 0; i < 3; i++) step(g)
  assert.equal(g.p.records[0].status, '通过')
  assert.deepEqual(g.e.tax, b.tax)
  const cash = g.e.cash
  step(g)
  close(g.e.cash, cash + 180)
  accounts(g.e, g.history[3])
  assert.equal(g.e.issue, 0)
})
test('trade agreements and diplomatic actions are authority-limited and change market access', () => {
  const g = create(12, '执政')
  visit(g, 2, true)
  assert.equal(g.e.partners[2].fta, true)
  visit(g, 2, true)
  assert.equal(g.e.partners[2].fta, true)
  assert.equal(g.e.diplomacy, 1)
  const fta = scenario(g, null, 2).e,
    no = scenario(create(12), null, 2).e
  assert.ok(fta.partners[2].trade > no.partners[2].trade)
  assert.ok(fta.taxes[8] < no.taxes[8])
  const observer = create(12, '观察者')
  visit(observer, 2, true)
  assert.equal(observer.e.partners[2].fta, false)
})
test('extreme contraction and zero-tax expansion remain finite for 400 quarters with emergency restructuring', () => {
  for (const rate of [0, 15]) {
    const g = create(42, '沙盒')
    if (rate === 0)
      enactBudget(g, { issue: 0, tax: g.e.tax.map(() => 0), spend: g.e.spend.map((n) => n * 1.4) })
    setMoney(g, { ...g.e, rate })
    const h = scenario(g, null, 400).history
    assert.ok(h.some((e) => e.writeoff > 0))
    h.forEach((e, i) => accounts(e, h[i - 1]))
  }
})

import { fiscalPath, fiscalComparison, fiscalPeriod, sustainability, staticPlan } from '../src/econReport'

test('fiscal history uses quarterly flows, YTD, comparable year and closing balance sheet', () => {
  const g = create(17)
  for (let i = 0; i < 9; i++) step(g)
  const c = fiscalComparison(g.history, g.q, 2026)
  close(c.quarter.revenue, g.e.revenue / 4)
  close(c.comparable.outlays, g.history[1].outlays / 4)
  close(c.priorYtd.debt, g.history[1].debt)
  close(c.priorFull.revenue, sum(g.history.slice(0, 4).map((e) => e.revenue)) / 4)
  close(c.ytd.interest, (g.history[8].interest + g.history[9].interest) / 4)
  close(c.ytd.revenue, sum(c.ytd.revenueItems))
  close(c.ytd.outlays, sum(c.ytd.allocations) + c.ytd.interest)
  close(c.ytd.primary, c.ytd.revenue - sum(c.ytd.allocations))
  close(c.ytd.debt, g.history[7].debt + c.ytd.issuance - c.ytd.redemption - c.ytd.writeoff)
})
test('budget projection preserves original state, applies pre-funding once and honors statutory lag', () => {
  const g = create(19)
  for (let i = 0; i < 5; i++) step(g)
  const snapshot = structuredClone(g)
  const draft = { tax: g.e.tax.slice(), spend: g.e.spend.slice(), issue: 90 }
  draft.tax[3] += 2
  const base = fiscalPath(g, null, 10),
    law = fiscalPath(g, draft, 10, 3)
  assert.deepEqual(g, snapshot)
  assert.deepEqual(base.slice(0, 4), law.slice(0, 4))
  assert.equal(law[4].tax[3], draft.tax[3])
  close(law[4].cash - base[4].cash, 90)
  assert.equal(law[4].issue, 0)
  assert.ok(law[4].taxes[3] > base[4].taxes[3])
  law.forEach((e, i) => accounts(e, law[i - 1]))
  assert.deepEqual(fiscalPath(g, draft, 1, 3), law.slice(0, 5))
  assert.deepEqual(fiscalPath(g, draft, 5, 3), law.slice(0, 21))
  const report = sustainability(law)
  const last = fiscalPeriod(law, 37, 40)
  close(report.margin, (law[36].debt * law[40].gdp) / law[36].gdp - law[40].debt - last.writeoff)
  close(report.balance, sum(law.slice(1).map((e) => e.balance)) / 4)
})
test('static plan includes statutory additions and both effective and new borrowing', () => {
  const g = create(42)
  g.e.debt = g.e.gdp * 1.2
  g.e.issue = 10
  g.policies['0'] = -3
  const b = { tax: g.e.tax.slice(), spend: g.e.spend.slice(), issue: 30 }
  const preview = staticPlan(g, b)
  close(preview.revenue, sum(preview.taxes))
  assert.ok(preview.levy > 0 && preview.freeze > 0)
  close(preview.spending[3], ((b.spend[3] + 0.6) * g.e.gdp * (1 - preview.freeze)) / 100)
  const a = fiscalPath(g, null, 1),
    p = fiscalPath(g, b, 1)
  close(p[1].cash - a[1].cash, 30)
})

import { capacityGrowth, growthPath, growthCsv, industryCsv } from '../src/econGrowth'

test('real GDP growth reconciles expenditure and industry contributions across quarterly and annual histories', () => {
  const g = create(24, '观察者')
  for (let i = 0; i < 40; i++) step(g)
  const initial = JSON.stringify(g)
  for (const lag of [1, 4] as const) {
    const spending = growthPath(g.history, lag, 'demand')
    const sectors = growthPath(g.history, lag, 'industry')
    assert.equal(spending.length, 41 - lag)
    assert.equal(sectors.length, spending.length)
    spending.forEach((entry, i) => {
      const e = g.history[entry.q],
        before = g.history[entry.q - lag]
      if (lag === 4) close(entry.growth, e.growth)
      close(sum(entry.parts.map((p) => p.contribution)), entry.growth)
      close(sum(entry.parts.map((p) => p.change)), e.real - before.real)
      close(sum(sectors[i].parts.map((p) => p.contribution)), entry.growth)
      close(
        entry.parts[4].contribution,
        ((before.imports / before.deflator - e.imports / e.deflator) * 10000) / before.real,
      )
      close(sum(sectors[i].parts.map((p) => p.value)), e.real)
      sectors[i].parts.forEach((_, j) => {
        const parts = capacityGrowth(before, e, j)
        close(parts.growth, parts.capital + parts.labor + parts.productivity)
      })
    })
    assert.equal(growthCsv(sectors, lag).trim().split('\r\n').length, 1 + sectors.length * 9)
    assert.equal(growthCsv(spending, lag).trim().split('\r\n').length, 1 + spending.length * 5)
  }
  const csv = industryCsv(g.history, 2, 4).trim().split('\r\n')
  assert.equal(csv.length, 42)
  assert.equal(csv[1].split(',')[5], '')
  assert.equal(csv[5].split(',')[5], '2026 Q1')
  assert.equal(initial, JSON.stringify(g))
})

test('growth reports omit imputed history, price-only changes have zero real contribution', () => {
  const g = create()
  const h = structuredClone(g.e)
  for (const key of [
    'imports',
    'exports',
    'consumption',
    'government',
    'investment',
    'gdp',
    'deflator',
  ] as const)
    h[key] *= 1.11
  h.industries.forEach((s) => (s.output *= 1.11))
  for (const basis of ['industry', 'demand'] as const) {
    assert.deepEqual(growthPath([g.e, h], 4, basis), [])
    growthPath([g.e, h], 1, basis)[0].parts.forEach((p) => close(p.contribution, 0))
  }
  const c = capacityGrowth(g.e, h, 2)
  close(c.capital + c.labor + c.productivity, c.growth)
})
