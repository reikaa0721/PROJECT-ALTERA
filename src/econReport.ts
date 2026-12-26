import {
  economyStep,
  enactBudget,
  sum,
  budgetPreview,
  fiscalRules,
  type Budget,
  type Economy,
} from './economy'
import type { Game } from './types'

/** Fiscal flows are stored at annual rates. Issuance, redemption and write-offs are already quarterly. */
export function fiscalPeriod(history: Economy[], start: number, end: number) {
  if (start < 0 || end < start || end >= history.length) throw new RangeError('财政报告区间超出存档记录')
  const quarters = history.slice(start, end + 1)
  const final = history[end]
  const flow = (get: (e: Economy) => number) => sum(quarters.map(get)) / 4
  const revenue = flow((e) => e.revenue),
    outlays = flow((e) => e.outlays),
    interest = flow((e) => e.interest)
  const issuance = sum(quarters.map((e) => e.issuance)),
    redemption = sum(quarters.map((e) => e.redemption))
  const writeoff = sum(quarters.map((e) => e.writeoff))
  return {
    start,
    end,
    revenue,
    outlays,
    interest,
    balance: revenue - outlays,
    primary: revenue - outlays + interest,
    debt: final.debt,
    cash: final.cash,
    issuance,
    redemption,
    writeoff,
    revenueItems: final.taxes.map((_, i) => flow((e) => e.taxes[i])),
    allocations: final.spending.map((_, i) => flow((e) => e.spending[i])),
  }
}

/** A partial year is compared with the same completed quarters of a selected historical year. */
export function fiscalComparison(history: Economy[], q: number, year: number) {
  const thisYear = q - (q % 4)
  const other = (year - 2026) * 4
  if (other >= thisYear || other < 0) throw new RangeError('请选择早于本年的财政年度')
  return {
    quarter: fiscalPeriod(history, q, q),
    comparable: fiscalPeriod(history, other + (q % 4), other + (q % 4)),
    ytd: fiscalPeriod(history, thisYear, q),
    priorYtd: fiscalPeriod(history, other, other + (q % 4)),
    priorFull: fiscalPeriod(history, other, other + 3),
  }
}

/** Static comparison uses identical tax bases, interest costs and statutory adjustments. */
export function staticPlan(g: Game, draft: Budget) {
  const rules = fiscalRules({ ...g, e: { ...g.e, ...draft } })
  const plan = budgetPreview(g.e, { ...draft, spend: rules.alloc })
  const levy = rules.levy * g.e.gdp
  plan.taxes[9] += levy
  plan.revenue += levy
  plan.balance = plan.revenue - plan.outlays
  return { ...plan, levy, freeze: rules.freeze }
}

/**
 * Projection uses the live simulation transition with a private stream and private economy.
 * Previously recorded snapshots remain read-only. No elections or pending legislation resolve.
 */
export function fiscalPath(g: Game, draft: Budget | null, years: 1 | 5 | 10, delay: 0 | 3 = 0) {
  const work: Game = { ...g, e: structuredClone(g.e), history: g.history.slice(0, g.q + 1), news: [] }
  work.history[g.q] = structuredClone(g.e)
  for (let t = 0; t < years * 4; t++) {
    if (draft && t === delay) enactBudget(work, draft)
    work.q++
    economyStep(work, false)
    work.history.push(structuredClone(work.e))
  }
  return work.history.slice(g.q)
}

export const debtRatio = (e: Economy) => (100 * e.debt) / e.gdp
export const primaryRatio = (e: Economy) => (100 * (e.balance + e.interest)) / e.gdp

/** Required primary balance to keep debt/GDP at the ratio four quarters ago, before any write-off. */
export function sustainability(path: Economy[]) {
  if (path.length < 5) throw new RangeError('至少需要四季预测和一个基期')
  const end = path.length - 1
  const last = fiscalPeriod(path, end - 3, end)
  const base = path[end - 4],
    e = path[end]
  const required = last.interest + e.cash - base.cash - base.debt * (e.gdp / base.gdp - 1)
  const projected = path.slice(1)
  const peak = projected.reduce((i, next, j) => (debtRatio(next) > debtRatio(projected[i]) ? j : i), 0) + 1
  const through = fiscalPeriod(path, 1, end)
  return {
    required,
    actual: last.primary,
    margin: last.primary - required,
    burden: last.revenue > 0 ? (last.interest / last.revenue) * 100 : null,
    peak,
    peakRatio: debtRatio(path[peak]),
    balance: through.balance,
    writeoff: through.writeoff,
    warning: projected.findIndex((x) => debtRatio(x) > 0.95 * 100) + 1,
    defaultAt: projected.findIndex((x) => x.writeoff > 0) + 1,
  }
}
