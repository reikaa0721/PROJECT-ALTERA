import { crisis, monitor } from './chronicle'
import { economyStep, initEconomy, enactBudget } from './economy'
import { propose, parties, initPolitics, politicsStep, canPropose } from './politics'
import { policies } from './policies'
import type { Game, Bill, Mode } from './types'
import { zhCN } from './locale'
export const date = zhCN.period
export function rand(g: Game) {
  let t = (g.rng = (g.rng + 0x6d2b79f5) >>> 0)
  t = Math.imul(t ^ (t >>> 15), t | 1)
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
export function log(g: Game, title: string, body: string, category: string) {
  const last = g.news.at(-1)
  const month =
    3 * (g.q % 4) + (last?.q === g.q ? Math.min(3, last.month % 3 === 0 ? 3 : (last.month % 3) + 1) : 1)
  g.news.push({
    q: g.q,
    month,
    title,
    body,
    category,
    pm: g.p.governments.at(-1)?.pm,
    approval: g.e.approval,
  })
}
export function enact(g: Game, b: Bill) {
  if (b.kind === '预算') enactBudget(g, b.data)
  else if (b.data?.id !== undefined) {
    g.policies[b.data.id] = g.q
    log(
      g,
      b.name + '正式公布',
      '总统签署法律，执行部门将在 ' + policies[+b.data.id].lag + ' 季度后完成落实。',
      '政策',
    )
  }
}
export function create(seed = 19240618, mode: Mode = '执政', player = 0): Game {
  const e = initEconomy(),
    p = initPolitics(seed)
  const g: Game = {
    seed,
    rng: seed >>> 0,
    q: 0,
    p,
    e,
    mode,
    player,
    version: 1,
    history: [structuredClone(e)],
    policies: {},
    news: [],
    pending: [0, 1],
    answered: [],
  }
  log(
    g,
    '东港航运公布新一轮港口扩建计划',
    '受诺维亚自由贸易协定带动，港务局拟扩建两处集装箱泊位。沿海议员呼吁公开海洋环境评估。',
    '地方',
  )
  log(
    g,
    '统计局公布首季数据，实际经济增长 ' + e.growth.toFixed(1) + '%',
    '全国名义产出折年达 ' +
      e.gdp.toFixed(0) +
      ' 亿元，失业率为 ' +
      e.unemployment.toFixed(1) +
      '%。居民价格同比上涨 ' +
      e.inflation.toFixed(1) +
      '%。',
    '经济',
  )
  log(
    g,
    '国会春季会期开幕，住房改革成焦点',
    p.leaders[p.coalition[0]] +
      '在维兰市发表施政演说。多名议员要求扩大公共住房供应，财政部正评估新增支出对债务的影响。各党可在本会期向委员会提交方案。',
    '政治',
  )
  return g
}
type Shock = Partial<
  Record<
    | 'trust'
    | 'approval'
    | 'consumer'
    | 'business'
    | 'stress'
    | 'world'
    | 'environment'
    | 'energy'
    | 'stability',
    number
  >
>
type Choice = [string, Shock]
export const issues: [string, string, Choice, Choice][] = [
  [
    '住房租金听证会',
    '维兰租户协会要求公开空置房数据。房产业主担心隐私泄露，要求延缓披露。',
    ['公开分区数据', { trust: 3, business: -2 }],
    ['暂缓公开', { business: 2, approval: -2 }],
  ],
  [
    '东港扩建环境评估',
    '港务局希望快速审批新泊位，渔民担心填海损害繁殖区。',
    ['批准先行施工', { business: 4, environment: -4 }],
    ['追加生态审查', { environment: 3, business: -3 }],
  ],
  [
    '能源供应预警',
    '北境检修管线，进口商要求紧急采购。',
    ['优先保障居民', { consumer: 3, business: -3 }],
    ['按市价分配', { energy: 7, business: 2 }],
  ],
  [
    '银行流动性传闻',
    '一份匿名报告质疑小型银行的贷款质量。',
    ['公布压力情景', { stress: 4, trust: 4 }],
    ['召集闭门会谈', { stress: -4, trust: -2 }],
  ],
  [
    '教师工会请愿',
    '偏远乡镇校舍使用率下降，文教署希望合并校区。',
    ['暂留小班教学', { approval: 3, business: -2 }],
    ['推进集中办学', { approval: -2, consumer: 2 }],
  ],
  [
    '工业带空气警报',
    '西林出现逆温天气，地方政府请求协助。',
    ['限制高排放生产', { environment: 5, business: -3 }],
    ['推迟停工', { environment: -3, business: 2 }],
  ],
  [
    '国企采购争议',
    '审计院要求公开国企采购条款，董事会认为涉及商业机密。',
    ['公开合同摘要', { trust: 4, business: -2 }],
    ['保密审计', { trust: -3, business: 2 }],
  ],
  [
    '码头工人停工',
    '南湾工会反对引入无人装卸设备，船公司警告运费上涨。',
    ['调停劳资纠纷', { stability: 3, business: -2 }],
    ['支持自动化', { business: 3, approval: -3 }],
  ],
  [
    '银行抵押品规则',
    '地方银行请求把在建住宅计入合格抵押品。',
    ['放宽审核', { stress: 5, business: 3 }],
    ['维持限制', { stress: -3, business: -1 }],
  ],
  [
    '银行压力测试',
    '金融风险升高，银行请求缓报不良贷款。',
    ['立即披露', { stress: -7, business: -4 }],
    ['分期披露', { consumer: 2, trust: -4 }],
  ],
  [
    '工厂停产与再就业',
    '失业率超过 7%，各地要求开放跨区职业匹配。',
    ['跨区调岗', { consumer: 4, stability: -3 }],
    ['安排留岗协商', { business: -3, approval: 3 }],
  ],
  [
    '必需品调价',
    '通胀冲击必要开支，零售协会建议统一发布成本数据。',
    ['发布价格清单', { consumer: 5, business: -4 }],
    ['保留自主定价', { approval: -4, business: 3 }],
  ],
  [
    '住房负担预警',
    '房价已超过家庭年收入的八倍，监管机构要求评估按揭风险。',
    ['收紧抵押品审查', { stress: -4, business: -3 }],
    ['协调延长还款期', { consumer: 3, stress: 4 }],
  ],
  [
    '公众问责听证',
    '信任指数走低，议会邀请总理公开回应质询。',
    ['出席公开听证', { trust: 6, approval: -2 }],
    ['提交书面报告', { trust: -3, business: 2 }],
  ],
  [
    '能源应急储备',
    '国际能源价格高于预警线，进口商请求调配库存。',
    ['释放储备平抑价格', { energy: -10, stability: -2 }],
    ['维持储备', { consumer: -3, stability: 2 }],
  ],
  [
    '衰退应对会议',
    '实际产出同比萎缩，企业与工会要求内阁表明政策取向。',
    ['承诺稳定岗位', { consumer: 4, business: -2 }],
    ['优先稳定融资', { business: 5, trust: -3 }],
  ],
]
export const impactLabels = {
  trust: '信任',
  approval: '支持率',
  consumer: '消费信心',
  business: '企业信心',
  stress: '系统风险',
  world: '全球增长',
  environment: '环境',
  energy: '油价',
  stability: '稳定',
}
export function respond(g: Game, i: number, b: boolean) {
  if (!g.pending.includes(i)) return
  const [title, , a, c] = issues[i],
    [name, effects] = b ? c : a
  for (const key of Object.keys(effects) as (keyof Shock)[])
    g.e[key] = Math.max(
      1,
      Math.min(['consumer', 'business', 'energy'].includes(key) ? 160 : 99, g.e[key] + effects[key]!),
    )
  g.pending = g.pending.filter((x) => x !== i)
  g.answered.push(i)
  log(
    g,
    title + ' · ' + name,
    issues[i][1] +
      ' 内阁决定' +
      name +
      '。' +
      Object.entries(effects)
        .map(([key, n]) => impactLabels[key as keyof Shock] + (n > 0 ? '+' : '') + n)
        .join('，'),
    '社会',
  )
}
export function billFor(i: number): Bill {
  const { name, id, stance } = policies[i]
  return { name, kind: i === 11 ? '修宪' : '改革', stance, data: { id } }
}
export const available = (g: Game, i: number) =>
  g.policies[i] === undefined && !g.p.bills.some((b) => b.kind !== '预算' && b.data?.id === String(i))
export function step(g: Game) {
  for (const issue of g.pending) {
    // Additional crisis decisions do not consume a draw from the external shock sequence.
    const stance = parties[g.p.coalition[0]].axes[0]
    respond(g, issue, issue >= 9 ? stance > 0 && g.e.stress < 45 : rand(g) > 0.5)
  }
  g.history[g.q] = structuredClone(g.e)
  g.q++
  economyStep(g)
  politicsStep(g)
  if (!['执政', '沙盒'].includes(g.mode) && g.q % 4 === 2 && canPropose(g)) {
    const lead = g.p.coalition[0],
      options = policies.filter((x) => available(g, +x.id))
    const distance = (s: number) => Math.abs(s - parties[lead].axes[0] / 100)
    const policy = options.sort((a, b) => distance(a.stance) - distance(b.stance))[0]
    if (policy) propose(g, billFor(+policy.id), lead)
  }
  monitor(g)
  const pool = issues
    .slice(0, 9)
    .map((_, i) => i)
    .filter((i) => !g.answered.slice(-4).includes(i))
  g.pending = [pool[Math.floor(rand(g) * pool.length)]]
  crisis(g)
  g.history.push(structuredClone(g.e))
}
export function scenario(game: Game, i: number | null, n: number) {
  const g = structuredClone(game)
  if (i !== null) g.policies[i] = g.q
  // Hold institutions and other laws fixed, use identical external innovations.
  for (let j = 0; j < n; j++) {
    g.q++
    economyStep(g, false)
    g.history.push(structuredClone(g.e))
  }
  return g
}

/** An isolated timeline. A role is only restored once all skipped decisions have been resolved. */
export function delegate(source: Game, quarters: number) {
  if (!Number.isInteger(quarters) || quarters <= 0 || quarters > 100)
    throw RangeError('托管区间应为 1 至 100 个季度')
  const branch = structuredClone(source)
  branch.mode = '观察者'
  for (let k = 0; k < quarters; k++) step(branch)
  branch.mode = source.mode
  return branch
}
