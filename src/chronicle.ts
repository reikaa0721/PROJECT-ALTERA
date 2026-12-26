import type { Game, News } from './types'
import { policies } from './policies'
import { log } from './game'
import type { Economy } from './economy'

const thresholdRules: [keyof Economy, number, 1 | -1, string, string][] = [
  ['stress', 42, 1, '银行压力测试', '系统风险'],
  ['unemployment', 7, 1, '工厂停产与再就业', '失业率'],
  ['inflation', 4, 1, '必需品调价', '通胀率'],
  ['afford', 8, 1, '住房负担预警', '房价收入比'],
  ['trust', 52, -1, '公众问责听证', '信任指数'],
  ['energy', 110, 1, '能源应急储备', '能源价格'],
  ['growth', 0, -1, '衰退应对会议', '实际增长率'],
]
export function crisis(g: Game) {
  const recent = g.answered.slice(-6)
  const match = thresholdRules.findIndex(
    ([key, target, direction], k) => !recent.includes(9 + k) && direction * (Number(g.e[key]) - target) > 0,
  )
  if (match !== -1) {
    const [key, target, dir, title, label] = thresholdRules[match]
    log(
      g,
      '内阁召集专题会议 · ' + title,
      label +
        '为 ' +
        Number(g.e[key]).toFixed(2) +
        '，' +
        (dir === 1 ? '高于' : '低于') +
        '应急线 ' +
        target +
        '。内阁将在本季度决定应对方案。',
      '社会',
    )
    g.pending.unshift(9 + match)
  }
}
const watchMetrics: [string, (e: Economy) => number][] = [
  ['消费（亿元）', (e) => e.consumption],
  ['劳动参与率（%）', (e) => e.participation],
  ['高教比例（%）', (e) => e.education],
  ['死亡率（‰）', (e) => e.death],
  ['失业率（%）', (e) => e.unemployment],
  ['环境指数', (e) => e.environment],
  ['企业投资（亿元）', (e) => e.investment],
  ['出口（亿元）', (e) => e.exports],
  ['房价收入比', (e) => e.afford],
  ['最高地区财政压力', (e) => Math.max(...e.regional.map((r) => r.pressure))],
  ['社会信任', (e) => e.trust],
  ['债务率（%）', (e) => (100 * e.debt) / e.gdp],
]
export function monitor(g: Game) {
  for (const [key, q] of Object.entries(g.policies)) {
    const i = +key,
      p = policies[i],
      t = g.q - q - p.lag
    if (t === 0)
      log(
        g,
        p.name + '进入执行期',
        '政策覆盖' +
          p.target +
          '。按当前产出折算，预计年度' +
          (p.cost > 0 ? '支出' : '节约') +
          Math.abs((g.e.gdp * p.cost) / 100).toFixed(1) +
          ' 亿元。国家审计院将在一年后公布追踪结果。',
        '政策',
      )
    if (t === 4) {
      const [label, metric] = watchMetrics[i]
      const before = metric(g.history[g.q - 5]),
        now = metric(g.e)
      log(
        g,
        p.name + '实施满一年',
        label +
          '从实施前的 ' +
          before.toFixed(2) +
          ' 变为 ' +
          now.toFixed(2) +
          '。审计院提醒，同期的其他政策和国际环境也会影响这一指标。',
        '政策',
      )
    }
  }
}
export const papers = ['维兰通讯社', '市场观察', '公民之声']
export function commentary(g: Game, n: News, paper: number) {
  const e = g.history[n.q],
    prev = g.history[n.q - 1],
    pm = n.pm ?? g.p.governments.filter((x) => x.q <= n.q).at(-1)?.pm
  const status = '总理 ' + pm + ' 任内'
  const fiscal = ['财政', '政策'].includes(n.category),
    political = ['政治', '选举'].includes(n.category),
    external = ['外交', '地方'].includes(n.category)
  const num = (v: number) => v.toFixed(1)
  if (paper === 1) {
    const credit = '企业贷款利率为 ' + e.loan.toFixed(2) + '%，商业信心指数为 ' + num(e.business) + '。'
    if (fiscal)
      return (
        '财政空间　' +
        credit +
        '政府债务相当于年产出的 ' +
        num((e.debt / e.gdp) * 100) +
        '%。' +
        (e.debt / e.gdp > 0.95 ? '临时支出冻结可能影响项目执行。' : '应持续关注新项目的融资成本。')
      )
    if (political) return '政局与投资　' + credit + '在' + status + '，企业将关注下轮预算能否获得稳定多数。'
    if (external)
      return (
        '贸易敞口　进出口总额占产出的 ' +
        num(((e.imports + e.exports) / e.gdp) * 100) +
        '%。外汇市场每国际元兑换 ' +
        e.fx.toFixed(3) +
        ' 阿元，' +
        (e.exports > e.imports ? '净出口为正。' : '进口需求超过出口。')
      )
    return (
      '融资观察　' +
      credit +
      (!prev
        ? '开局基准尚无完整季报可比。'
        : '与上一季相比，股指变动 ' + num((e.stock / prev.stock - 1) * 100) + '%。')
    )
  }
  if (paper === 2) {
    const livelihoods =
      '失业率 ' + num(e.unemployment) + '%，房价相当于家庭年收入的 ' + num(e.afford) + ' 倍。'
    if (political)
      return (
        '代表性　' +
        status +
        '，内阁支持率为 ' +
        num(n.approval ?? e.approval) +
        '%。产业工人与专业人士的支持率相差 ' +
        num(Math.abs(e.groups[0] - e.groups[1])) +
        ' 个百分点，议会如何平衡两者诉求？'
      )
    if (fiscal)
      return (
        '公共服务　' +
        livelihoods +
        '公共服务得分 ' +
        num(e.services) +
        '。公共资金分配能否缩小地区差距，仍需跟踪。'
      )
    if (external)
      return (
        '地方社区　' +
        livelihoods +
        '环境指数 ' +
        num(e.environment) +
        '，贸易带来的就业机会应与环境代价一起衡量。'
      )
    return (
      '家庭账本　' +
      livelihoods +
      '实际购买力指数 ' +
      num(e.purchasing) +
      '，' +
      (e.inflation > e.target ? '物价涨幅仍超出央行目标。' : '物价涨幅未超过央行目标。')
    )
  }
  return (
    '同期统计　名义 GDP 折年 ' +
    e.gdp.toFixed(0) +
    ' 亿元，消费价格同比变化 ' +
    num(e.inflation) +
    '%。' +
    status +
    '的本季财政' +
    (e.balance < 0 ? '赤字' : '盈余') +
    '折年为 ' +
    num(Math.abs(e.balance)) +
    ' 亿元。'
  )
}
