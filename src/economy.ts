import { canPropose, propose, parties, governs } from './politics'
import { active, policies } from './policies'
import { regions } from './world'
import { log, rand } from './game'
import type { Game } from './types'
import { sectors, countries, baseTax, baseSpend } from './econData'

export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
const clamp = (x: number, l: number, h: number) => Math.max(l, Math.min(h, x))
export const pct = (a: number, b: number) => (a / b - 1) * 100
const move = (a: number, b: number, f: number) => a + (b - a) * f
const weighted = (x: number[], w: number[]) => sum(x.map((v, i) => v * w[i])) / sum(w)
const scaled = (x: number[], target: number) => x.map((v) => (v / sum(x)) * target)
export type Budget = { tax: number[]; spend: number[]; issue: number }
export type Money = {
  rate: number
  target: number
  reserve: number
  qe: number
  fxRegime: string
  ltv: number
  omo: number
  intervene: number
}
export type Economy = Budget &
  Money & {
    gdp: number
    real: number
    capacity: number
    growth: number
    deflator: number
    perCapita: number
    investment: number
    consumption: number
    government: number
    imports: number
    exports: number
    approval: number
    inflation: number
    cpi: number
    core: number
    trend: number
    unemployment: number
    participation: number
    wage: number
    purchasing: number
    gini: number
    productivity: number
    revenue: number
    outlays: number
    balance: number
    interest: number
    debt: number
    yield10: number
    avgCost: number
    taxes: number[]
    spending: number[]
    redemption: number
    issuance: number
    cash: number
    writeoff: number
    stock: number
    fx: number
    m2: number
    loan: number
    mortgage: number
    npl: number
    housing: number
    afford: number
    profit: number
    consumer: number
    business: number
    reserves: number
    holdings: number
    stress: number
    world: number
    energy: number
    material: number
    capitalFlow: number
    diplomacy: number
    guidance: number
    pop: number
    birth: number
    death: number
    migration: number
    old: number
    urban: number
    education: number
    trust: number
    stability: number
    services: number
    environment: number
    groups: number[]
    regional: {
      pop: number
      income: number
      urban: number
      old: number
      education: number
      unemployment: number
      approval: number
      gdp: number
      pressure: number
    }[]
    industries: { output: number; capacity: number; k: number; l: number; a: number }[]
    partners: { growth: number; relations: number; trade: number; fta: boolean; visit: number }[]
  }
const direct = (spend: number[]) => sum(spend) - spend[3] - spend[10] - spend[11]
export function taxBase(e: Economy) {
  const wages = e.gdp * clamp(0.52 - (e.gini - 0.34) * 0.4, 0.38, 0.65)
  const exempt = sum(e.partners.map((p) => (p.fta ? p.trade : 0))) / sum(e.partners.map((p) => p.trade))
  return [
    0.3 * wages,
    0.45 * wages,
    0.25 * wages,
    e.profit,
    e.consumption,
    e.gdp * 0.058 * clamp(e.stock / 3000 / (e.gdp / baseGDP), 0.5, 1.8),
    1.65 * e.gdp * clamp(e.afford / 7, 0.6, 2),
    wages,
    e.imports * (1 - exempt),
    0.2 * e.gdp,
  ]
}
export function budgetPreview(e: Economy, b: Budget) {
  const taxes = taxBase(e).map((v, i) => (v * b.tax[i]) / 100)
  const spending = b.spend.map((v) => (v * e.gdp) / 100)
  const interest = (e.debt * e.avgCost) / 100
  const revenue = sum(taxes),
    outlays = sum(spending) + interest
  return { taxes, spending, interest, revenue, outlays, balance: revenue - outlays }
}

const basePop = sum(regions.map((r) => r.pop))
const baseIncome = weighted(
  regions.map((r) => r.income),
  regions.map((r) => r.pop),
)
const baseGDP = (basePop * baseIncome) / 0.58 / 100
export function initEconomy(): Economy {
  const gdp = baseGDP,
    pop = basePop
  const popMean = (key: 'education' | 'old' | 'urban') =>
    weighted(
      regions.map((r) => r[key]),
      regions.map((r) => r.pop),
    )
  const e: Economy = {
    tax: [...baseTax],
    spend: [...baseSpend],
    issue: 0,
    rate: 3.25,
    target: 2,
    reserve: 8,
    qe: 0,
    fxRegime: '管理浮动',
    ltv: 75,
    omo: 0,
    intervene: 0,
    gdp,
    real: gdp,
    capacity: gdp * 1.004,
    growth: 2.8,
    deflator: 100,
    perCapita: (gdp / pop) * 100,
    investment: gdp * 0.215,
    consumption: gdp * 0.568,
    government: gdp * 0.197,
    imports: gdp * 0.315,
    exports: gdp * 0.335,
    approval: 58.6,
    inflation: 2.4,
    cpi: 100,
    core: 2.1,
    trend: 2.4,
    unemployment: 5.2,
    participation: 64.8,
    wage: baseIncome * 1.12,
    purchasing: 100,
    gini: 0.34,
    productivity: 100,
    revenue: 0,
    outlays: 0,
    balance: 0,
    interest: 0,
    debt: gdp * 0.585,
    yield10: 3.85,
    avgCost: 3.35,
    taxes: [],
    spending: [],
    redemption: 0,
    issuance: 0,
    writeoff: 0,
    cash: 0.02 * gdp,
    stock: 3000,
    fx: 1.137,
    m2: 1.35 * gdp,
    loan: 5.35,
    mortgage: 0.53 * gdp,
    npl: 1.65,
    housing: 100,
    afford: 7,
    profit: gdp * 0.155,
    consumer: 103.4,
    business: 104.3,
    reserves: 0.215 * gdp,
    holdings: gdp * 0.09,
    stress: 12,
    world: 2.8,
    energy: 81,
    material: 100,
    capitalFlow: 0,
    diplomacy: 2,
    guidance: 0,
    pop,
    birth: 11.5,
    death: 8.6,
    migration: 2.2,
    old: popMean('old'),
    urban: popMean('urban'),
    education: popMean('education'),
    trust: 67.3,
    stability: 74.2,
    services: 68.5,
    environment: 72.7,
    groups: [59, 61, 56, 67, 50],
    regional: regions.map((r, i) => ({
      pop: r.pop,
      income: r.income,
      urban: r.urban,
      old: r.old,
      education: r.education,
      unemployment: 5.2 + (1 - r.income / baseIncome) * 3,
      approval: 58.6 + Math.sin(i * 2.3) * 7,
      gdp: (gdp * r.pop * r.income) / (pop * baseIncome),
      pressure: (40 * baseIncome) / r.income,
    })),
    industries: sectors.map((s) => ({
      output: (gdp * s[2]) / 100,
      capacity: (1.004 * gdp * s[2]) / 100,
      k: 1,
      l: 1,
      a: 1,
    })),
    partners: countries.map((s, i) => ({
      growth: s[6],
      relations: s[5],
      trade: s[4] * 0.0065 * gdp,
      fta: i === 0,
      visit: -8,
    })),
  }
  return Object.assign(e, budgetPreview(e, e))
}

export function enactBudget(g: Game, data: Budget) {
  const e = g.e
  e.spend = data.spend.slice()
  e.tax = data.tax.slice()
  e.issue += data.issue
  log(
    g,
    '财政部公布新财年执行标准',
    '税率与拨款新规于下季结算。预筹发债 ' + data.issue.toFixed(1) + ' 亿元，计入国库现金。',
    '财政',
  )
}

export function setMoney(g: Game, data: Money) {
  if (!['沙盒', '央行'].includes(g.mode)) return
  const { rate, target, reserve, qe, fxRegime, ltv, omo, intervene } = data
  Object.assign(g.e, { rate, target, reserve, qe, fxRegime, ltv, omo, intervene })
  log(
    g,
    '货币委员会通过新决议',
    '政策利率 ' +
      rate.toFixed(2) +
      '%，通胀目标 ' +
      target.toFixed(1) +
      '%，准备金率 ' +
      reserve +
      '%。银行将逐季重定价。',
    '金融',
  )
}

export function visit(g: Game, i: number, agreement = false) {
  const e = g.e,
    p = e.partners[i]
  if (!governs(g) || e.diplomacy < 1 || p.visit === g.q) return
  if (agreement && !p.fta && p.relations < 65) return
  e.diplomacy--
  p.visit = g.q
  if (agreement) p.fta = !p.fta
  p.relations = clamp(p.relations + (agreement ? (p.fta ? 3 : -15) : 8), 0, 100)
  log(
    g,
    countries[i][0] + (agreement ? (p.fta ? '与我国缔结自贸协定' : '与我国中止自贸协定') : '迎来总理代表团'),
    '双边友好度 ' + p.relations.toFixed(1) + '，年化贸易额 ' + p.trade.toFixed(0) + ' 亿元。',
    '外交',
  )
}

function globalMarkets(g: Game, x: Economy) {
  const e = g.e
  e.diplomacy = 2
  const shock = rand(g)
  const crisis = shock < 0.026,
    boom = shock > 0.956
  const cycle = 1.2 * Math.sin(g.q * 0.27) + 0.6 * Math.sin(g.q * 0.093)
  e.world = clamp(
    move(x.world, 2.8 + cycle, 0.32) + (rand(g) - 0.5) * 1.35 - (crisis ? 5 : 0) + (boom ? 2 : 0),
    -6,
    8,
  )
  if (crisis || boom)
    log(
      g,
      crisis ? '海外信贷急冻，全球需求骤降' : '全球贸易加速，外商订单回升',
      '国际经贸署将全球增长估值调整至 ' + e.world.toFixed(1) + '%。',
      '外交',
    )
  e.energy = clamp(
    move(x.energy, 81 + 6 * cycle, 0.15) + (rand(g) - 0.5) * 8 + (rand(g) < 0.044 ? 32 : 0),
    42,
    185,
  )
  if (e.energy > x.energy * 1.23)
    log(
      g,
      '海峡运力受阻，进口燃料涨价',
      '能源期货升至每桶 ' + e.energy.toFixed(1) + ' 国际元，炼油业面临成本冲击。',
      '经济',
    )
  e.material = clamp(move(x.material, 100 + 3 * e.world - 7, 0.19) + (rand(g) - 0.5) * 12, 60, 155)
  e.partners.forEach((p, i) => {
    const c = countries[i]
    p.growth = clamp(
      move(p.growth, c[6] + e.world - 2.8 + (c[7] * (e.energy - 81)) / 15, 0.56) + rand(g) - 0.5,
      -8,
      11,
    )
    p.relations = clamp(
      move(p.relations, c[5] + (p.fta ? 12 : 0) - 0.8 * (e.tax[8] - 4), 0.06) + (rand(g) - 0.5) * 3,
      0,
      100,
    )
    if (p.relations < 34 && p.fta) {
      p.fta = false
      log(g, c[0] + '单方面退出自贸协定', '双边关系恶化，关税将恢复。', '外交')
    }
  })
  if (!governs(g) && g.q % 4 === 2) {
    const i = Math.floor(rand(g) * countries.length),
      p = e.partners[i]
    if (p.relations > 65 && !p.fta) {
      p.fta = true
      log(g, '政府与' + countries[i][0] + '签署自贸协定', '双边进口关税豁免即刻生效。', '外交')
    } else p.relations = Math.min(100, p.relations + 5)
  }
}

function moneyMarket(g: Game, x: Economy) {
  const e = g.e
  if (!['央行', '沙盒'].includes(g.mode)) {
    const desired = clamp(
      1 +
        x.target +
        1.38 * (x.core - x.target) +
        0.41 * pct(x.real, x.capacity) -
        0.02 * x.stress +
        0.12 * x.guidance,
      0,
      13,
    )
    e.rate = Math.round(4 * move(x.rate, desired, 0.33)) / 4
    if (e.rate !== x.rate)
      log(
        g,
        '央行' + (e.rate > x.rate ? '上调' : '下调') + '基准利率至 ' + e.rate.toFixed(2) + '%',
        '核心通胀 ' +
          x.core.toFixed(2) +
          '%，产出缺口 ' +
          pct(x.real, x.capacity).toFixed(2) +
          '%。' +
          (x.guidance && Math.sign(e.rate - x.rate) !== x.guidance ? '总理的公开呼吁未获采纳。' : ''),
        '金融',
      )
    e.qe = x.stress > 47 ? 0.4 : 0
    e.ltv = x.afford > 9 ? 65 : 75
  }
  e.guidance = 0
  e.holdings = clamp(x.holdings + ((e.qe + e.omo) * x.gdp) / 100, 0, x.debt * 0.7)
  const liquidity = ((e.holdings - x.holdings) / x.gdp) * 100
  e.omo = 0
  e.yield10 = clamp(
    move(
      x.yield10,
      1.9 + e.rate * 0.6 + Math.max(0, x.debt / x.gdp - 0.7) * 5 + x.stress * 0.02 - liquidity * 0.21,
      0.5,
    ),
    0.3,
    16,
  )
  e.loan = clamp(
    move(x.loan, e.rate + 1.82 + (e.reserve - 8) * 0.08 + 0.16 * x.npl - liquidity * 0.28, 0.55),
    0.7,
    22,
  )
  e.capitalFlow =
    x.gdp * clamp((e.rate - 3) * 0.002 + 0.001 * (x.growth - e.world) - 0.00019 * x.stress, -0.03, 0.02)
  const market =
    (1.137 - x.fx) * 0.085 + (e.energy - 81) * 0.0006 + (x.inflation - 2) * 0.003 - e.capitalFlow / x.gdp
  const hedge = e.fxRegime === '汇率锚定' ? 0.98 : e.fxRegime === '管理浮动' ? 0.32 : 0
  const sale = clamp(market * hedge + e.intervene * 0.01, -0.035, Math.min(0.035, x.reserves / x.gdp))
  e.reserves = Math.max(0, x.reserves - sale * x.gdp)
  e.intervene = 0
  e.fx = clamp(x.fx + market - sale, 0.52, 2.85)
}

/** 季度生产函数。K、L、A 均为相对基年的指数。 */
function supply(e: Economy, x: Economy, a: number[]) {
  const investment = x.investment / x.gdp
  e.participation = clamp(
    move(
      x.participation,
      64.8 +
        0.19 * (e.education - 37) -
        0.41 * (e.old - 17) +
        1.9 * a[1] -
        0.7 * a[2] -
        0.11 * (x.unemployment - 5),
      0.18,
    ),
    48,
    81,
  )
  const effectiveLabor = (e.participation * e.pop) / (64.8 * basePop)
  e.industries.forEach((s, i) => {
    const [, , share, alpha, sensitivity, exposure] = sectors[i]
    const energy = (e.energy - 81) / 81
    const special = [
      (0.15 * (e.material - 100)) / 100,
      0.35 * energy,
      0.08 * a[7],
      0.05 * (e.spend[9] - 1.2) + 0.09 * a[8],
      -0.01 * (x.npl - 1.65),
      0.13 * (e.spend[7] - 1.5),
      0.07 * (e.spend[5] - 1.5),
      0.06 * (e.world - 2.8),
      0,
    ][i]
    const labor = effectiveLabor * clamp(1 + special * 0.08, 0.9, 1.1)
    s.l = move(s.l, labor, 0.4)
    const equipment =
      investment *
      clamp(
        1 +
          special +
          0.015 * exposure * (e.world - 2.8) -
          sensitivity * 0.012 * (x.loan - 5.35) +
          0.023 * (e.spend[10] - 1.1),
        0.6,
        1.6,
      )
    s.k = s.k * 0.9875 + ((equipment / 12.5) * x.real) / baseGDP
    const learning =
      0.013 +
      0.0025 * (e.spend[7] - 1.5) +
      0.0015 * (e.spend[0] - 3.2) +
      0.002 * a[2] +
      0.0015 * a[6] +
      0.001 * (e.spend[6] - 2.3)
    s.a *= 1 + clamp(learning, -0.01, 0.038) / 4
    s.capacity = ((baseGDP * 1.004 * share) / 100) * s.a * s.k ** alpha * s.l ** (1 - alpha)
  })
  e.capacity = sum(e.industries.map((s) => s.capacity))
  e.productivity = (e.capacity / (effectiveLabor * baseGDP)) * 100
}

/** 预算拨款以 GDP 占比输入。改革按科目形成追加预算或节支。 */
export function fiscalRules(g: Game) {
  const spend = g.e.spend.slice()
  const mapping = [3, 3, 1, 2, 0, 8, 10, 5, 9, 11, 6, 6]
  policies.forEach((p, i) => {
    if (active(g, i)) spend[mapping[i]] += p.cost
  })
  const ratio = g.e.debt / g.e.gdp
  // 累积至预警线后冻结部分非利息拨款，并启动临时团结附加税。
  const freeze = clamp((ratio - 0.95) * 0.66, 0, 0.55)
  const levy = clamp((ratio - 1.05) * 0.19, 0, 0.09)
  return { alloc: spend.map((v) => Math.max(0, v) * (1 - freeze)), freeze, levy }
}

function demand(g: Game, e: Economy, x: Economy, a: number[], allocation: ReturnType<typeof fiscalRules>) {
  const { alloc, levy } = allocation
  const tradeWeights = countries.map((c, i) => {
    const p = e.partners[i]
    return (
      c[4] *
      (1 +
        0.002 * (p.relations - c[5]) +
        0.017 * (p.growth - c[6]) +
        0.082 * (Number(p.fta) - Number(i === 0)) -
        0.008 * (e.tax[8] - 4) * Number(!p.fta))
    )
  })
  const access = sum(tradeWeights) / 100
  const cost = x.loan - x.core - 3.25
  const taxChange = sum(e.tax.map((v, i) => (v - baseTax[i]) * taxBase(x)[i])) / x.gdp
  const disposable = (alloc[3] - 8.8) * 0.68 + (alloc[11] - 2.1) * 0.31 - taxChange * 0.55 - levy * 63
  const sentiment = (x.consumer - 100) * 0.0012 - (x.unemployment - 5.2) * 0.0034
  const consumption = 0.568 + clamp(0.01 * disposable + sentiment - 0.0039 * cost, -0.145, 0.12)
  const investment =
    0.215 +
    clamp(
      -0.0068 * cost +
        0.0012 * (x.business - 100) +
        0.005 * (alloc[10] - 1.1) -
        0.0019 * (e.tax[3] - 21) +
        0.007 * a[6] -
        0.0011 * (x.stress - 12),
      -0.14,
      0.12,
    )
  const exports = clamp(
    0.335 * access + 0.004 * (e.world - 2.8) + 0.045 * (e.fx - 1.137) + a[7] * 0.015,
    0.15,
    0.5,
  )
  const imports = clamp(
    0.315 * access + 0.16 * (consumption + investment - 0.783) - 0.049 * (e.fx - 1.137) + a[7] * 0.012,
    0.14,
    0.49,
  )
  // 实际需求向目标部分收敛。政府采购按当期名义产出的固定比例结算。
  const gov = direct(alloc) / 100
  const blend = (old: number, target: number) => move((old * 100) / x.deflator, e.capacity * target, 0.38)
  const C = blend(x.consumption, consumption),
    I = blend(x.investment, investment),
    X = blend(x.exports, exports),
    M = blend(x.imports, imports)
  const raw = (C + I + X - M) / (1 - gov)
  e.real = clamp(
    raw,
    Math.max(0.76 * e.capacity, x.real * 0.938),
    Math.min(1.082 * e.capacity, x.real * 1.059),
  )
  const lastYear = g.history[g.q - 4]
  e.growth = lastYear ? pct(e.real, lastYear.real) : pct(e.real, baseGDP / 1.028 ** ((4 - g.q) / 4))
  const gap = pct(e.real, e.capacity)
  e.unemployment = clamp(
    move(
      x.unemployment,
      5.05 - 0.43 * gap - 0.17 * (e.growth - 2.3) - 0.68 * a[4] + 0.037 * (x.stress - 12),
      0.32,
    ),
    1.1,
    27,
  )
  const imported =
    (pct(e.energy, x.energy) * 0.079 + pct(e.material, x.material) * 0.033) * (1 - 0.42 * a[5]) +
    pct(e.fx, x.fx) * 0.125
  e.core = clamp(
    move(x.core, 0.54 * e.target + 0.46 * x.trend + 0.23 * gap - 0.11 * (x.unemployment - 5), 0.28),
    -3,
    13,
  )
  e.trend = clamp(e.core + imported, -5, 18)
  e.cpi = x.cpi * (1 + e.trend / 100) ** 0.25
  e.inflation = pct(e.cpi, lastYear?.cpi ?? 100 / 1.024 ** ((4 - g.q) / 4))
  e.deflator = x.deflator * (1 + (e.core + 0.33 * imported) / 100) ** 0.25
  e.gdp = (e.real * e.deflator) / 100
  // 按同一比率配给非政府需求，使名义 C+I+G+X−M 恒等于 GDP。
  const factor = e.gdp / raw
  e.government = gov * e.gdp
  e.consumption = C * factor
  e.investment = I * factor
  e.exports = X * factor
  e.imports = M * factor
  const flows = scaled(tradeWeights, e.imports + e.exports)
  e.partners.forEach((p, i) => (p.trade = flows[i]))
  const values = scaled(
    e.industries.map(
      (s, i) =>
        s.capacity *
        clamp(
          1 +
            sectors[i][5] * (e.exports / e.gdp - 0.335) +
            sectors[i][4] * (e.investment / e.gdp - 0.215) +
            (i === 1 ? 0.002 * (e.energy - 81) : 0),
          0.7,
          1.4,
        ),
    ),
    e.gdp,
  )
  e.industries.forEach((s, i) => (s.output = values[i]))
  e.profit =
    e.gdp * clamp(0.155 + 0.003 * gap - 0.0011 * (e.loan - 5.35) - 0.00023 * (e.energy - 81), 0.045, 0.23)
}

function banking(e: Economy, x: Economy, a: number[]) {
  const gap = pct(e.real, e.capacity)
  e.wage =
    x.wage *
    (1 + clamp(0.75 * e.core + 0.25 * e.trend + 1.55 - 0.37 * (e.unemployment - 5), -6, 20) / 100) ** 0.25
  e.purchasing = ((e.wage / (baseIncome * 1.12)) * 10000) / e.cpi
  const credit = (e.ltv - 75) * 0.0035 - (e.loan - 5.35) * 0.013
  const priceGrowth = clamp(
    3.7 +
      credit * 100 -
      (x.afford - 7) * 1.6 -
      0.65 * (e.unemployment - 5) -
      2.9 * a[8] -
      1.2 * (e.spend[9] - 1.2),
    -24,
    23,
  )
  e.housing = clamp(
    x.housing * (1 + priceGrowth / 100) ** 0.25,
    (100 * (e.wage / (baseIncome * 1.12)) * 1.5) / 7,
    (100 * (e.wage / (baseIncome * 1.12)) * 29) / 7,
  )
  e.afford = (7 * (e.housing / 100)) / (e.wage / (baseIncome * 1.12))
  e.mortgage = move(x.mortgage, e.gdp * clamp(0.53 + credit + 0.035 * (e.afford - 7), 0.18, 0.94), 0.17)
  e.npl = clamp(
    move(
      x.npl,
      1.65 +
        0.45 * (e.unemployment - 5.2) +
        0.27 * (e.loan - 5.35) +
        Math.max(0, -priceGrowth) * 0.33 +
        0.11 * Math.max(0, x.afford - 9) ** 2,
      0.27,
    ),
    0.48,
    22,
  )
  e.stress = clamp(
    10 +
      (e.npl - 1.5) * 5 +
      Math.max(0, e.afford - 8) * 4 +
      Math.max(0, x.debt / x.gdp - 0.82) * 34 +
      Math.max(0, -e.growth) * 2,
    0,
    100,
  )
  e.m2 = move(
    x.m2,
    clamp(
      1.35 - 0.017 * (e.loan - 5.35) - 0.01 * (e.reserve - 8) + 0.63 * (e.holdings / e.gdp - 0.09),
      0.64,
      2.02,
    ) * e.gdp,
    0.23,
  )
  const pe = clamp(
    1 - 0.046 * (e.yield10 - 3.85) + 0.005 * (x.business - 100) - 0.005 * (e.stress - 12),
    0.24,
    2,
  )
  e.stock = move(x.stock, ((3000 * e.profit) / (0.155 * baseGDP)) * pe, 0.42)
  e.consumer = clamp(
    move(
      x.consumer,
      102 -
        2.1 * (e.unemployment - 5) -
        1.95 * Math.abs(e.inflation - 2) +
        0.15 * (x.approval - 55) +
        0.88 * gap,
      0.28,
    ),
    22,
    138,
  )
  e.business = clamp(
    move(
      x.business,
      103 + gap * 1.75 - 2 * (e.loan - 5.35) + 1.2 * (e.world - 2.8) - 0.38 * (e.stress - 12),
      0.28,
    ),
    18,
    142,
  )
}

function treasury(e: Economy, x: Economy, allocation: ReturnType<typeof fiscalRules>) {
  const plan = budgetPreview(e, { tax: e.tax, spend: allocation.alloc, issue: 0 })
  Object.assign(e, plan)
  e.taxes[9] += allocation.levy * e.gdp
  e.revenue = sum(e.taxes)
  e.balance = e.revenue - e.outlays
  const draw = Math.min(Math.max(0, -e.balance / 4), Math.max(x.cash - 0.02 * x.gdp, 0))
  e.redemption = Math.min(x.debt, Math.max(x.debt / 28, e.balance / 4))
  e.issuance = Math.max(0, e.redemption - e.balance / 4 - draw + e.issue)
  e.issue = 0
  const due = x.debt + e.issuance - e.redemption
  // Under the emergency resolution law, unsecured bondholders absorb a principal haircut.
  e.writeoff = due > 1.8 * e.gdp ? due - 1.15 * e.gdp : 0
  e.debt = due - e.writeoff
  if (e.writeoff) {
    e.stress = Math.min(100, e.stress + 32)
    e.consumer = Math.max(22, e.consumer - 18)
    e.stock *= 0.73
    e.npl = Math.min(22, e.npl + 4)
  }
  e.holdings = Math.min(e.debt * 0.7, e.holdings)
  e.cash = x.cash + e.balance / 4 + e.issuance - e.redemption
  e.avgCost = move(x.avgCost, e.yield10, clamp(e.issuance / Math.max(0.01, e.debt), 0, 1))
}
function population(g: Game, e: Economy, x: Economy, a: number[], alloc: number[]) {
  e.birth = clamp(
    11.5 - 0.25 * (x.old - 17) - 0.54 * (x.afford - 7) + 0.3 * (alloc[9] - 1.2) + 0.5 * a[8],
    4,
    19,
  )
  e.death = clamp(8.6 + 0.31 * (x.old - 17) - 0.17 * (alloc[2] - 5.4) - 0.8 * a[3], 4, 17)
  e.migration = clamp(
    2.2 + 0.45 * (e.growth - 2.8) - 0.28 * (e.unemployment - 5.2) - 0.13 * (x.afford - 7) + 0.28 * a[7],
    -5,
    6,
  )
  e.pop = x.pop * (1 + (e.birth - e.death + e.migration) / 4000)
  e.perCapita = (e.gdp / e.pop) * 100
  e.environment = clamp(
    move(x.environment, 72 + 6 * a[5] + 5 * (alloc[8] - 0.9) - 1.1 * pct(e.real, e.capacity), 0.07),
    8,
    99,
  )
  e.services = clamp(
    move(
      x.services,
      69 +
        3 * (alloc[2] - 5.4) +
        2 * (alloc[0] - 3.2) +
        1.4 * (alloc[5] - 1.5) +
        1.8 * (alloc[11] - 2.1) +
        a[3] * 5,
      0.16,
    ),
    8,
    98,
  )
  e.gini = clamp(
    move(
      x.gini,
      0.34 +
        0.0014 * (e.tax[0] - 6) -
        0.0018 * (e.tax[2] - 28) +
        0.013 * a[4] +
        0.009 * a[6] -
        0.008 * a[0] -
        0.005 * (alloc[3] - 8.8) +
        0.002 * (e.unemployment - 5.2),
      0.1,
    ),
    0.21,
    0.69,
  )
  e.trust = clamp(
    move(
      x.trust,
      67 -
        0.9 * (e.unemployment - 5.2) +
        0.47 * (e.services - 68) +
        4 * a[10] +
        3 * a[11] -
        Math.max(0, e.inflation - 3) -
        0.14 * (e.stress - 12),
      0.15,
    ),
    5,
    97,
  )
  const sentiment =
    58 +
    0.86 * (e.growth - 2.8) -
    2.5 * (e.unemployment - 5.2) -
    3 * Math.abs(e.inflation - 2) +
    0.28 * (e.trust - 67) -
    0.7 * (e.afford - 7) -
    0.13 * (e.stress - 12)
  const retirementProtest = a[1] && g.q - g.policies[1] < 8 ? 6 : 0
  const attitudes = [
    1 + 5 * a[0] - 0.65 * (e.tax[0] - 6) - 4 * a[4] - 45 * (e.gini - 0.34) - retirementProtest,
    3 - 0.52 * (e.tax[1] - 15) - 0.4 * (e.tax[2] - 28) + 0.22 * (e.services - 68) + a[10] * 2,
    -2 - 0.85 * (e.tax[3] - 21) - 0.37 * (e.tax[5] - 16) - 0.95 * (e.loan - 5.35) + 4 * a[6] + 2 * a[4],
    7 + 2.5 * (alloc[3] - 8.8) + 3 * a[3] - 0.85 * (e.inflation - 2) - retirementProtest,
    -6 + 2.8 * (alloc[1] - 1.7) + 0.58 * (e.environment - 72) - 1.5 * (e.afford - 7) + 5 * a[2] + 3 * a[8],
  ]
  e.groups = attitudes.map((v, i) => clamp(move(x.groups[i], sentiment + v, 0.35), 3, 96))
  const target = weighted(e.groups, [34, 22, 12, e.old, 13])
  e.approval = clamp(move(x.approval, target, 0.27), 4, 96)
  e.stability = clamp(
    move(
      x.stability,
      74 +
        0.32 * (e.approval - 58) +
        0.41 * (e.trust - 67) -
        100 * (e.gini - 0.34) -
        retirementProtest -
        0.18 * (e.stress - 12),
      0.21,
    ),
    4,
    98,
  )
  const pulls = e.regional.map(
    (r, i) =>
      r.pop *
      (1 +
        clamp(
          (r.income / (x.wage / 1.12) - 1) * 0.003 -
            (r.unemployment - 5) * 0.00045 -
            (regions[i].old - 17) * 0.00006,
          -0.004,
          0.004,
        )),
  )
  const people = scaled(pulls, e.pop)
  e.regional.forEach((r, i) => {
    const origin = regions[i]
    const s = Math.max(
      0,
      sectors.findIndex((sec) => sec[0] === origin.industry),
    )
    const local = 100 * (e.industries[s].output / e.gdp / (sectors[s][2] / 100) - 1)
    const transfer = clamp(
      (baseIncome / origin.income - 1) * ((alloc[11] - 2.1) * 0.04 + 0.09 * a[9]),
      -0.08,
      0.24,
    )
    r.pop = people[i]
    r.old = clamp(move(r.old, origin.old + 8 - 0.25 * e.migration, 0.008), 8, 37)
    r.urban = clamp(move(r.urban, origin.urban + 5 + (alloc[5] - 1.5) * 1.3, 0.013), 34, 99)
    r.education = clamp(
      move(r.education, origin.education + 4 + (alloc[1] - 1.7) * 2 + 4 * a[2], 0.016),
      10,
      81,
    )
    r.income = move(
      (r.income * e.wage) / x.wage,
      ((origin.income * e.wage) / (1.12 * baseIncome)) * clamp(1 + transfer + 0.003 * local, 0.78, 1.4),
      0.16,
    )
    r.unemployment = clamp(
      move(
        r.unemployment,
        e.unemployment + (1 - origin.income / baseIncome) * 3 - 0.05 * local - 5 * transfer,
        0.37,
      ),
      1,
      28,
    )
    r.pressure = clamp(
      (40 * baseIncome) / origin.income +
        2.8 * (r.unemployment - 5.2) -
        5 * (alloc[11] - 2.1) -
        4 * a[9] +
        0.5 * (r.old - origin.old),
      3,
      98,
    )
    r.approval = clamp(
      move(
        r.approval,
        e.approval -
          1.8 * (r.unemployment - e.unemployment) +
          0.09 * (42 - r.pressure) +
          Math.sin(i * 2.3) * 4,
        0.41,
      ),
      3,
      98,
    )
  })
  const regionalGDP = scaled(
    e.regional.map((r) => r.income * r.pop),
    e.gdp,
  )
  e.regional.forEach((r, i) => (r.gdp = regionalGDP[i]))
  const mean = (key: 'education' | 'urban' | 'old') =>
    weighted(
      e.regional.map((r) => r[key]),
      people,
    )
  e.education = mean('education')
  e.urban = mean('urban')
  e.old = mean('old')
  if (g.q % 4 === 0) {
    const i = Math.floor(rand(g) * e.regional.length),
      r = e.regional[i]
    log(
      g,
      regions[i].name + '发布年度地区公报',
      '人口 ' +
        (r.pop * 100).toFixed(1) +
        ' 万，人均可支配收入 ' +
        r.income.toFixed(0) +
        ' 阿元，失业率 ' +
        r.unemployment.toFixed(1) +
        '%。',
      '地方',
    )
  }
  if (g.q % 4 === 2)
    log(
      g,
      '民生调查公布公共服务满意度',
      '公共服务得分 ' +
        e.services.toFixed(1) +
        '，房价收入比 ' +
        e.afford.toFixed(1) +
        ' 倍，社会信任指数 ' +
        e.trust.toFixed(1) +
        '。',
      '社会',
    )
}

export function economyStep(g: Game, allowNewBills = true) {
  const x = structuredClone(g.e),
    e = g.e
  const a = policies.map((p, i) => Number(active(g, i)))
  const rules = fiscalRules(g)
  globalMarkets(g, x)
  moneyMarket(g, x)
  supply(e, x, a)
  demand(g, e, x, a, rules)
  banking(e, x, a)
  treasury(e, x, rules)
  population(g, e, x, a, rules.alloc)
  if (allowNewBills) npcBudget(g)
  log(
    g,
    '统计局发布季度数据，实际产出同比' +
      (e.growth >= 0 ? '增长 ' : '下降 ') +
      Math.abs(e.growth).toFixed(1) +
      '%',
    '名义 GDP 折年 ' +
      e.gdp.toFixed(0) +
      ' 亿元，失业率 ' +
      e.unemployment.toFixed(1) +
      '%，消费物价同比变动 ' +
      e.inflation.toFixed(1) +
      '%。',
    '经济',
  )
  if (e.writeoff)
    log(
      g,
      '国债触发紧急重组',
      '债务超过 GDP 的 180%，减记本金 ' + e.writeoff.toFixed(1) + ' 亿元，银行资产承压。',
      '财政',
    )
  if (e.stress >= 52 && x.stress < 52)
    log(
      g,
      '金融稳定委员会发布系统性风险警报',
      '不良贷款率 ' + e.npl.toFixed(2) + '%，银行信贷供给承压。',
      '金融',
    )
  if (e.debt / e.gdp > 0.95 && x.debt / x.gdp <= 0.95)
    log(g, '国债越过财政预警线', '债务率突破 95%，财政部将依法冻结部分非利息拨款。', '财政')
}

export function budgetBill(g: Game, b: Budget) {
  const swing = (budgetPreview(g.e, b).balance - budgetPreview(g.e, g.e).balance) / g.e.gdp
  return {
    name: 2026 + Math.floor(g.q / 4) + ' 年度财政调整案',
    stance: clamp(swing * 9 + (sum(g.e.spend) - sum(b.spend)) * 0.12, -1, 1),
    kind: '预算' as const,
    data: structuredClone(b),
  }
}

function npcBudget(g: Game) {
  if (g.q % 4 || governs(g) || !canPropose(g) || g.p.forming || g.p.bills.some((b) => b.kind === '预算'))
    return
  const e = g.e,
    tax = e.tax.slice(),
    spend = e.spend.slice()
  const pm = g.p.coalition[0]
  const stance = parties[pm].axes[0] / 100
  const squeeze = e.debt / e.gdp > 0.78 || e.balance / e.gdp < -0.058
  if (squeeze) {
    tax[4] = Math.min(21, tax[4] + 1)
    spend[10] = Math.max(0.35, spend[10] - 0.25)
    spend[4] = Math.max(1, spend[4] - 0.2)
  } else {
    const area = e.unemployment > 6 ? 6 : e.afford > 8 ? 9 : stance < 0 ? 2 : 7
    spend[area] = Math.min(baseSpend[area] + 1.5, spend[area] + 0.25)
    if (stance < 0) tax[2] = Math.min(42, tax[2] + 1)
    else tax[3] = Math.max(15, tax[3] - 0.5)
  }
  propose(g, budgetBill(g, { tax, spend, issue: 0 }), pm)
}
