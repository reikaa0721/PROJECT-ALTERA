import { sectors } from './econData'
import { type Economy, pct } from './economy'

export const demands = [
  ['consumption', '居民消费'],
  ['investment', '企业投资'],
  ['government', '政府购买'],
  ['exports', '出口'],
  ['imports', '进口扣除'],
] as const

export type GrowthBasis = 'demand' | 'industry'
export type GrowthLag = 1 | 4

function realComponents(e: Economy, basis: GrowthBasis) {
  const deflate = (amount: number) => (amount * 100) / e.deflator
  return basis === 'demand'
    ? demands.map(([key, label]) => ({ label, value: deflate(e[key]), sign: key === 'imports' ? -1 : 1 }))
    : sectors.map(([label], i) => ({ label, value: deflate(e.industries[i].output), sign: 1 }))
}

/** Both decompositions are complete accounts. Never add the two partitions together. */
export function growthPath(history: Economy[], lag: GrowthLag, basis: GrowthBasis) {
  const series = history.map((e) => realComponents(e, basis))
  return history.slice(lag).map((e, i) => {
    const previous = history[i]
    return {
      q: i + lag,
      growth: pct(e.real, previous.real),
      parts: series[i + lag].map(({ label, value, sign }, k) => {
        const before = series[i][k].value
        return {
          label,
          value,
          before,
          change: sign * (value - before),
          contribution: (100 * sign * (value - before)) / previous.real,
        }
      }),
    }
  })
}
export type GrowthEntry = ReturnType<typeof growthPath>[number]

/** Exact growth accounting for the constant-elasticity production function using logarithmic means. */
export function capacityGrowth(before: Economy, next: Economy, sector: number) {
  const last = before.industries[sector]
  const now = next.industries[sector]
  const alpha = sectors[sector][3]
  const scale = now.capacity / last.capacity
  const factor = scale === 1 ? 100 : (100 * (scale - 1)) / Math.log(scale)
  return {
    growth: pct(now.capacity, last.capacity),
    capital: factor * alpha * Math.log(now.k / last.k),
    labor: factor * (1 - alpha) * Math.log(now.l / last.l),
    productivity: factor * Math.log(now.a / last.a),
  }
}

export function quarterLabel(q: number) {
  return 2026 + Math.floor(q / 4) + ' Q' + (1 + (q % 4))
}

export function growthCsv(entries: GrowthEntry[], lag: GrowthLag) {
  const rows: (string | number)[][] = [
    [
      '季度',
      '比较基期',
      '实际GDP增速（%）',
      '分项',
      '实际值（亿元折年）',
      '基期实际值（亿元折年）',
      '计入GDP的实际增量（亿元折年）',
      '对增长贡献（百分点）',
    ],
  ]
  for (const entry of entries) {
    for (const part of entry.parts) {
      rows.push([
        quarterLabel(entry.q),
        quarterLabel(entry.q - lag),
        entry.growth,
        part.label,
        part.value,
        part.before,
        part.change,
        part.contribution,
      ])
    }
  }
  return '\uFEFF' + rows.map((row) => row.join(',')).join('\r\n')
}

export function industryCsv(history: Economy[], index: number, lag: GrowthLag) {
  const header = [
    '季度',
    '产业',
    '实际增加值（亿元折年）',
    '潜在产能（亿元折年）',
    '产能利用率（%）',
    '比较基期',
    '对GDP增长贡献（百分点）',
    '产能增长（%）',
    '资本贡献（百分点）',
    '劳动贡献（百分点）',
    '技术贡献（百分点）',
  ]
  const growth = growthPath(history, lag, 'industry')
  const rows = history.map((e, i) => {
    const v = e.industries[index]
    const actual = (v.output * 100) / e.deflator
    const c = i >= lag ? capacityGrowth(history[i - lag], e, index) : null
    return [
      quarterLabel(i),
      sectors[index][0],
      actual,
      v.capacity,
      (100 * actual) / v.capacity,
      c ? quarterLabel(i - lag) : '',
      growth[i - lag]?.parts[index].contribution ?? '',
      c?.growth ?? '',
      c?.capital ?? '',
      c?.labor ?? '',
      c?.productivity ?? '',
    ]
  })
  return '\uFEFF' + [header, ...rows].map((r) => r.join(',')).join('\r\n')
}
