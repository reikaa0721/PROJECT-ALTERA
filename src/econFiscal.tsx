import { useId, useState } from 'react'
import { Activity, ChartNoAxesCombined, CircleAlert, Download, ShieldCheck } from 'lucide-react'
import { fiscalPeriod, fiscalComparison, sustainability, debtRatio, primaryRatio } from './econReport'
import { spendLabels, taxLabels } from './econData'
import type { Economy } from './economy'
import type { Game } from './types'

const fmt = (n: number, d = 2) =>
  n.toLocaleString('zh-CN', { minimumFractionDigits: d, maximumFractionDigits: d })
const signed = (n: number) => (n > 0 ? '+' : '') + fmt(n)
const date = (q: number) => 2026 + Math.floor(q / 4) + ' Q' + (1 + (q % 4))
const labels = [
  '总收入',
  '总支出',
  '利息支出',
  '基本结余',
  '收支差额',
  '国债余额',
  '国库现金',
  '发行额',
  '还本额',
  '减记本金',
  ...taxLabels,
  ...spendLabels,
]
const values = (s: ReturnType<typeof fiscalPeriod>) => [
  s.revenue,
  s.outlays,
  s.interest,
  s.primary,
  s.balance,
  s.debt,
  s.cash,
  s.issuance,
  s.redemption,
  s.writeoff,
  ...s.revenueItems,
  ...s.allocations,
]
function csv(name: string, rows: (string | number)[][]) {
  const a = document.createElement('a')
  const text = rows
    .map((row) => row.map((s) => '"' + String(s).replaceAll('"', '""') + '"').join(','))
    .join('\r\n')
  a.href = URL.createObjectURL(new Blob(['\uFEFF', text], { type: 'text/csv;charset=utf-8' }))
  a.download = name + '.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

export function FiscalHistory({ g }: { g: Game }) {
  const year = 2026 + Math.floor(g.q / 4),
    season = (g.q % 4) + 1
  const [prior, setPrior] = useState(year - 1)
  const [mode, setMode] = useState(0)
  const [section, setSection] = useState(0)
  const [exported, setExported] = useState(false)
  const comparison = year > 2026 ? fiscalComparison(g.history, g.q, prior) : null
  const now = values(
    mode === 0 ? fiscalPeriod(g.history, g.q, g.q) : fiscalPeriod(g.history, g.q - (g.q % 4), g.q),
  )
  const before = comparison ? values(mode === 0 ? comparison.comparable : comparison.priorYtd) : null
  const full = comparison ? values(comparison.priorFull) : null
  const heading = mode === 0 ? 'Q' + season : '前 ' + season + ' 季'
  const fields = [
    '科目（亿元）',
    year + ' ' + heading,
    ...(before ? [prior + ' ' + heading, '差额', prior + ' 全年'] : []),
  ]
  const rows = labels.map((l, i) => [
    l,
    now[i],
    ...(before && full ? [before[i], now[i] - before[i], full[i]] : []),
  ])
  const range = [
    [0, 10],
    [10, 20],
    [20, 32],
  ][section]
  return (
    <div className="ec-report">
      <div className="ec-flex">
        <select
          aria-label="财政报表口径"
          value={mode}
          onChange={(ev) => {
            setMode(+ev.target.value)
            setExported(false)
          }}
        >
          <option value={0}>当季实际</option>
          <option value={1}>年内累计</option>
        </select>
        {comparison && (
          <select
            aria-label="对照财政年度"
            value={prior}
            onChange={(ev) => {
              setPrior(+ev.target.value)
              setExported(false)
            }}
          >
            {Array.from({ length: year - 2026 }, (_, i) => (
              <option key={i} value={year - 1 - i}>
                {year - 1 - i} 年对照
              </option>
            ))}
          </select>
        )}
        <select aria-label="财政报告明细" value={section} onChange={(ev) => setSection(+ev.target.value)}>
          {['财政概况', '收入明细', '支出明细'].map((s, i) => (
            <option key={s} value={i}>
              {s}
            </option>
          ))}
        </select>
      </div>
      <p className="ec-note">
        {before ? '比较同期，另列对照年度全年值。' : '尚无完整历史年度可比较，先列本年数据。'}
        收支按实际发生额汇总，国债和现金取期末余额。基本结余不计利息。开局首季无发债或偿还记录。
      </p>
      <div className="ec-scroll">
        <table>
          <thead>
            <tr>
              {fields.map((k) => (
                <th key={k}>{k}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.slice(...range).map((row, i) => (
              <tr key={i}>
                {row.map((v, j) => (
                  <td key={j}>{typeof v === 'number' ? (j === 3 ? signed(v) : fmt(v)) : v}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <button
        className="btn"
        onClick={() => {
          csv('ALTERA-' + year + '-' + heading + '-财政决算', [fields, ...rows])
          setExported(true)
        }}
      >
        <Download size={14} />
        {exported ? '再次导出全部科目' : '导出全部科目 CSV'}
      </button>
    </div>
  )
}

const metrics = [
  ['债务率', '%', debtRatio],
  ['基本结余率', '%', primaryRatio],
  ['财政收支差额', ' 亿元', (e: Economy) => e.balance],
  ['实际 GDP', ' 亿元', (e: Economy) => e.real],
  ['利息支出', ' 亿元', (e: Economy) => e.interest],
  ['失业率', '%', (e: Economy) => e.unemployment],
  ['十年期国债收益率', '%', (e: Economy) => e.yield10],
  ['政府支持率', '%', (e: Economy) => e.approval],
] as const
type FiscalProps = {
  g: Game
  base: Economy[]
  plan: Economy[]
  delay: 0 | 3
  setDelay: (n: 0 | 3) => void
  years: 1 | 5 | 10
  setYears: (n: 1 | 5 | 10) => void
}

export function FiscalProjection({ g, base, plan, delay, setDelay, years, setYears }: FiscalProps) {
  const id = useId()
  const [metric, setMetric] = useState(0)
  const [focus, setFocus] = useState<number>()
  const [exported, setExported] = useState(false)
  const [name, unit, get] = metrics[metric]
  const current = base.map(get),
    draft = plan.map(get)
  const lo = Math.min(...current, ...draft),
    hi = Math.max(...current, ...draft)
  const span = hi - lo || 1
  const n = base.length - 1
  const active = focus === undefined ? n : Math.min(n, focus)
  const x = (t: number) => (t * 576) / n + 12
  const y = (v: number) => (hi === lo ? 104 : 182 - (158 * (v - lo)) / span)
  const path = (series: number[]) => series.map((v, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v)).join(' ')
  const a = path(current),
    b = path(draft)
  const summary = sustainability(plan),
    control = sustainability(base)
  const time = (t: number) => date(g.q + t)
  const delta = draft[active] - current[active]
  const note = summary.defaultAt
    ? time(summary.defaultAt) + ' 触发本金减记，累计减记 ' + fmt(summary.writeoff) + ' 亿。'
    : summary.warning
      ? time(summary.warning) + ' 超过财政预警线，次季开始冻结部分拨款。'
      : '预测期内未超过 95% 的财政预警线。'
  const same = plan.every(
    (e, i) => Math.abs(e.debt - base[i].debt) < 0.000001 && Math.abs(e.balance - base[i].balance) < 0.000001,
  )
  const showColor = summary.warning || summary.defaultAt || summary.margin < 0
  return (
    <section id="ec-forecast" className="card ec-projection" tabIndex={-1}>
      <div className="ec-head">
        <h2>
          <ChartNoAxesCombined />
          预算路径与偿债能力
        </h2>
        <div className="tabs">
          {([1, 5, 10] as const).map((t) => (
            <button
              className={years === t ? 'active' : ''}
              key={t}
              onClick={() => {
                setYears(t)
                setFocus(undefined)
                setExported(false)
              }}
            >
              {t} 年
            </button>
          ))}
        </div>
      </div>
      <div className="ec-two">
        <div>
          <div className="ec-flex">
            <select aria-label="预算预测指标" value={metric} onChange={(ev) => setMetric(+ev.target.value)}>
              {metrics.map(([s], i) => (
                <option key={i} value={i}>
                  {s}
                </option>
              ))}
            </select>
            <select
              aria-label="预算生效时间"
              value={delay}
              onChange={(ev) => {
                setDelay(+ev.target.value as 0 | 3)
                setExported(false)
              }}
            >
              <option value={0}>假设本季通过</option>
              <option value={3}>模拟三季审议</option>
            </select>
          </div>
          <div className="ec-legend">
            <div>
              <small>现行预算</small>
              <b>
                {fmt(current[active])}
                {unit}
              </b>
            </div>
            <div>
              <small>当前草案</small>
              <b>
                {fmt(draft[active])}
                {unit}
              </b>
            </div>
            <div>
              <small>{time(active)} 差额</small>
              <b>
                {signed(delta)}
                {unit === '%' ? ' 个百分点' : unit}
              </b>
            </div>
          </div>
          <div className="ec-plot">
            <div className="ec-axis" aria-hidden="true">
              {(hi === lo ? [hi] : [hi, lo + span / 2, lo]).map((v, i) => (
                <small key={i}>
                  {Math.abs(v) >= 10000 ? fmt(v / 10000, 2) + '万' : fmt(v, Math.abs(v) >= 1000 ? 0 : 2)}
                  {unit === '%' ? '%' : ''}
                </small>
              ))}
            </div>
            <svg
              viewBox="0 0 600 206"
              preserveAspectRatio="none"
              aria-label={name + '季度比较'}
              onPointerMove={(ev) => {
                const r = ev.currentTarget.getBoundingClientRect()
                setFocus(
                  Math.min(
                    n,
                    Math.max(0, Math.round(((((ev.clientX - r.left) / r.width) * 600 - 12) * n) / 576)),
                  ),
                )
              }}
            >
              <defs>
                <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
                  <stop stopColor="var(--blue,#3266df)" stopOpacity=".16" />
                  <stop offset="100%" stopColor="var(--blue,#3266df)" stopOpacity=".01" />
                </linearGradient>
              </defs>
              {[24, 63.5, 103, 142.5, 182].map((j) => (
                <path key={j} d={'M12 ' + j + ' H588'} stroke="var(--line,#d5deeb)" strokeDasharray="4 4" />
              ))}
              <path d={b + ' V199 H12 Z'} fill={'url(#' + id + ')'} />
              {metric === 0 && hi >= 95 && lo < 95 && (
                <path stroke="#e25253" d={'M12 ' + y(95) + ' H588'} strokeDasharray="5 5" />
              )}
              <path
                d={b}
                stroke="var(--blue,#3266df)"
                strokeWidth={3}
                fill="none"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              <path
                d={a}
                stroke="#139c85"
                strokeWidth={2.6}
                fill="none"
                strokeDasharray="6 5"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              <path d={'M' + x(active) + ' 6 V198'} stroke="#7291c1" strokeDasharray="3 4" />
              {[current, draft].map((v, i) => (
                <circle
                  key={i}
                  cx={x(active)}
                  cy={y(v[active])}
                  r={5.5}
                  fill={i ? 'var(--blue,#3266df)' : '#139c85'}
                  stroke="#fff"
                  strokeWidth={2}
                />
              ))}
            </svg>
            <input
              aria-label="预算预测季度"
              type="range"
              min="0"
              max={n}
              value={active}
              onChange={(ev) => setFocus(+ev.target.value)}
            />
            <div className="ec-flex">
              <small>{time(0)}</small>
              <small>{time(Math.floor(n / 2))}</small>
              <small>{time(n)}</small>
            </div>
          </div>
          <p className="ec-note">
            {same
              ? '两条路径重合，可调整税率、拨款或预筹金额观察差异。'
              : '移动指针或拖动时间轴对照每季结果。'}
            金额按年率折算。
          </p>
          <button
            className="btn"
            onClick={() => {
              const header = [
                '季度',
                '情景',
                ...metrics.map(([n, u]) => n + ' (' + u.trim() + ')'),
                '国债本金减记（当季亿元）',
              ]
              const lines = base.flatMap((e, i) =>
                [e, plan[i]].map((val, j) => [
                  time(i),
                  j ? '草案' : '现行',
                  ...metrics.map(([, , get]) => get(val)),
                  val.writeoff,
                ]),
              )
              csv('ALTERA-' + date(g.q) + '-预算预测-' + years + '年', [header, ...lines])
              setExported(true)
            }}
          >
            <Download size={15} />
            {exported ? '再次导出预测 CSV' : '导出季度预测 CSV'}
          </button>
        </div>
        <div>
          <div className={'ec-risk' + (showColor ? ' caution' : '')}>
            {showColor ? <CircleAlert size={18} /> : <ShieldCheck size={18} />}
            <div>
              <b>
                {summary.defaultAt
                  ? '存在重组风险'
                  : summary.warning
                    ? '触发财政预警'
                    : summary.margin < 0
                      ? '末年债务率同比上升'
                      : '末年债务率稳定或回落'}
              </b>
              <p>{note}</p>
            </div>
          </div>
          <div className="ec-scroll">
            <table>
              <thead>
                <tr>
                  <th>预测期 · 亿元</th>
                  <th>现行</th>
                  <th>草案</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>期末债务率</td>
                  <td>{fmt(debtRatio(base[n]))}%</td>
                  <td>{fmt(debtRatio(plan[n]))}%</td>
                </tr>
                <tr>
                  <td>峰值债务率</td>
                  <td>{fmt(control.peakRatio)}%</td>
                  <td>{fmt(summary.peakRatio)}%</td>
                </tr>
                <tr>
                  <td>累计结余</td>
                  <td>{signed(control.balance)}</td>
                  <td>{signed(summary.balance)}</td>
                </tr>
                <tr>
                  <td>末年付息率</td>
                  {[control, summary].map((s, i) => (
                    <td key={i}>{s.burden === null ? '无收入' : fmt(s.burden) + '%'}</td>
                  ))}
                </tr>
                <tr>
                  <td>末年基本结余</td>
                  <td>{signed(control.actual)}</td>
                  <td>{signed(summary.actual)}</td>
                </tr>
                <tr>
                  <td>稳债所需结余</td>
                  <td>{signed(control.required)}</td>
                  <td>{signed(summary.required)}</td>
                </tr>
                <tr>
                  <td>稳债余量</td>
                  <td>{signed(control.margin)}</td>
                  <td>{signed(summary.margin)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <small>
            末年付息率为利息占收入比重。稳债余量为基本结余扣除维持上年末债务率所需的基本结余。负数表示不减记本金时仍有缺口。
          </small>
        </div>
      </div>
      <div className="ec-assumptions">
        <Activity size={16} />{' '}
        <span>
          草案于 {time(delay + 1)}{' '}
          首次结算。两组共用同一外部冲击序列，沿用已通过的改革和现有货币机制，冻结其他新立法、选举与突发事件决策。模拟不保证法案通过，实际执行仍需国会批准。
        </span>
      </div>
    </section>
  )
}
