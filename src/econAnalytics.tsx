import { useMemo, useState } from 'react'
import { ArrowDownToLine, ChartColumn, ChevronRight, Factory, Layers3, SlidersHorizontal } from 'lucide-react'
import { sectors } from './econData'
import { regions } from './world'
import { download } from './transfer'
import { type Economy, pct, sum } from './economy'
import {
  capacityGrowth,
  growthCsv,
  industryCsv,
  growthPath,
  quarterLabel as date,
  type GrowthLag,
  type GrowthBasis,
} from './econGrowth'

const colors = [
  'var(--blue,#3266df)',
  '#159b89',
  '#9667d0',
  '#de9438',
  '#dd686b',
  '#4b96bb',
  '#687a9a',
  '#95a546',
  '#69b4d6',
]
const num = (n: number, d = 2) =>
  n.toLocaleString('zh-CN', { minimumFractionDigits: d, maximumFractionDigits: d })
const signed = (n: number) => (n >= 0.005 ? '+' : '') + num(Math.abs(n) < 0.005 ? 0 : n)
const point = (n: number) => signed(n) + ' 个百分点'
const levels = ['资本投入', '劳动投入', '技术进步']
function LagSelect({ q, lag, onChange }: { q: number; lag: GrowthLag; onChange: (n: GrowthLag) => void }) {
  return (
    <select aria-label="增速口径" value={lag} onChange={(e) => onChange(+e.target.value as GrowthLag)}>
      <option value={1}>环比</option>
      <option value={4} disabled={q < 4}>
        {q < 4 ? '同比 · 需满四季' : '同比'}
      </option>
    </select>
  )
}
type PeriodProps = {
  history: Economy[]
  lag: GrowthLag
  changeLag: (lag: GrowthLag) => void
  quarter: number
  focus: (q: number) => void
}

function Timeline({
  start,
  end,
  quarter,
  focus,
  onLatest,
}: {
  start: number
  end: number
  quarter: number
  focus: (q: number) => void
  onLatest: () => void
}) {
  if (start === end) return <small>当前仅有 {date(start)} 的对照数据。推进季度后可回看历史。</small>
  return (
    <div className="ec-timeline">
      <input
        type="range"
        aria-label="分析季度"
        min={start}
        max={end}
        value={quarter}
        aria-valuetext={date(quarter)}
        onChange={(ev) => focus(+ev.currentTarget.value)}
      />
      <div className="ec-flex">
        <small>{date(start)}</small>
        <button className="link" disabled={quarter === end} onClick={onLatest}>
          最新 · {date(end)}
        </button>
      </div>
    </div>
  )
}
export function GrowthAnalysis({
  history,
  lag,
  changeLag,
  quarter,
  focus,
  openSector,
}: PeriodProps & { openSector: (i: number) => void }) {
  const [basis, setBasis] = useState<GrowthBasis>('demand')
  const [window, setWindow] = useState(12)
  const entries = useMemo(() => growthPath(history, lag, basis), [history, lag, basis])
  const q = history.length - 1
  const selected = Math.max(lag, quarter)
  const entry = entries[selected - lag]
  const end = Math.min(q, Math.max(window + lag - 1, selected + Math.floor(window / 2)))
  const start = Math.max(lag, end - window + 1)
  const items = entries.slice(start - lag, end - lag + 1)
  const positive = items.map((v) => sum(v.parts.map((x) => Math.max(0, x.contribution))))
  const negative = items.map((v) => sum(v.parts.map((x) => Math.min(0, x.contribution))))
  const hi = Math.max(0.01, ...positive),
    lo = Math.min(0, ...negative)
  const y = (n: number) => 12 + (176 * (hi - n)) / (hi - lo)
  const x = (i: number) => (600 * (i + 0.5)) / items.length
  const width = Math.min(86, 410 / items.length)
  const heading = basis === 'demand' ? '支出法' : '生产法'
  const label = lag === 1 ? '环比' : '同比'
  const strongest = entry.parts.reduce((best, p) =>
    Math.abs(best.contribution) > Math.abs(p.contribution) ? best : p,
  )
  const total = sum(entry.parts.map((p) => p.contribution))
  return (
    <section className="card ec-analysis">
      <div className="ec-head">
        <h2>
          <ChartColumn />
          实际 GDP 增长分解
        </h2>
        <div className="ec-flex">
          <div className="tabs">
            {(['demand', 'industry'] as const).map((v, i) => (
              <button
                key={v}
                aria-pressed={basis === v}
                className={basis === v ? 'active' : ''}
                onClick={() => setBasis(v)}
              >
                {i ? '生产法' : '支出法'}
              </button>
            ))}
          </div>
          <LagSelect q={q} lag={lag} onChange={changeLag} />
        </div>
      </div>
      <div className="ec-two">
        <div>
          <div className="ec-flex">
            <div className="ec-total">
              <small>
                {date(selected)} · 实际{label}增速
              </small>
              <strong>{signed(entry.growth)}%</strong>
            </div>
            {entries.length > 12 && (
              <select aria-label="显示季度数" value={window} onChange={(ev) => setWindow(+ev.target.value)}>
                <option value={12}>12 季</option>
                <option value={20}>20 季</option>
                <option value={40}>40 季</option>
              </select>
            )}
          </div>
          <div className="ec-contribution">
            <div className="ec-ticks">
              {[hi, (hi + lo) / 2, lo].map((n, i) => (
                <small key={i}>{num(n, 2)}</small>
              ))}
            </div>
            <svg
              viewBox="0 0 600 200"
              preserveAspectRatio="none"
              role="img"
              aria-label={heading + label + '增长贡献，各项单位为百分点'}
              onPointerDown={(ev) => {
                const r = ev.currentTarget.getBoundingClientRect()
                focus(
                  start +
                    Math.min(
                      items.length - 1,
                      Math.max(0, Math.floor(((ev.clientX - r.left) / r.width) * items.length)),
                    ),
                )
              }}
            >
              {[hi, (hi + lo) / 2, lo].map((n, i) => (
                <path key={i} d={'M0 ' + y(n) + ' H600'} stroke="var(--line)" strokeDasharray="4 4" />
              ))}
              <path d={'M0 ' + y(0) + ' H600'} stroke="#93a2ba" />
              {items.map((v, i) => {
                let pos = 0,
                  neg = 0
                return (
                  <g key={v.q}>
                    {v.q === selected && (
                      <rect
                        x={x(i) - width * 0.67}
                        width={width * 1.34}
                        height={200}
                        rx={4}
                        fill="var(--blue)"
                        opacity=".07"
                      />
                    )}
                    {v.parts.map(({ contribution: c }, j) => {
                      const a = c > 0 ? pos : neg
                      if (c > 0) pos += c
                      else neg += c
                      return (
                        <rect
                          key={j}
                          x={x(i) - width / 2}
                          y={Math.min(y(a), y(a + c))}
                          width={width}
                          height={Math.abs(y(a) - y(a + c))}
                          fill={colors[j]}
                          opacity={v.q === selected ? 1 : 0.74}
                        />
                      )
                    })}
                  </g>
                )
              })}
              <path
                d={items.map((v, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v.growth)).join(' ')}
                fill="none"
                stroke="var(--ink)"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
              />
              {items.map((v, i) => (
                <circle
                  key={i}
                  cx={x(i)}
                  cy={y(v.growth)}
                  r={v.q === selected ? 5 : 2.6}
                  fill="var(--ink)"
                  stroke="white"
                  strokeWidth={1.5}
                />
              ))}
            </svg>
            <div className="ec-flex">
              <small>{date(start)}</small>
              <small>{start === end ? '圆点' : '折线'} · 增速（%）</small>
              {end > start && <small>{date(end)}</small>}
            </div>
          </div>
          <Timeline start={lag} end={q} quarter={selected} focus={focus} onLatest={() => focus(q)} />
          <div className="ec-summary">
            {strongest.label}对本季增长影响最大，{strongest.contribution >= 0 ? '拉动' : '拖累'}实际 GDP{' '}
            {num(Math.abs(strongest.contribution))} 个百分点。
            {basis === 'demand' ? '进口扣除一项按进口增量的相反数列示。' : '选择产业查看产能与增长来源。'}
          </div>
        </div>
        <div className="ec-split">
          <div className="ec-part">
            <small>基期 {date(selected - lag)}</small>
            <small>实际增量 / 亿</small>
            <small>贡献 / 百分点</small>
          </div>
          {entry.parts.map((part, i) => {
            const inner = (
              <>
                <span>
                  <i style={{ background: colors[i] }} />
                  {part.label}
                  {basis === 'industry' && <ChevronRight size={13} />}
                </span>
                <span>{signed(part.change)}</span>
                <b>{signed(part.contribution)}</b>
              </>
            )
            return basis === 'industry' ? (
              <button key={i} className="ec-part" onClick={() => openSector(i)}>
                {inner}
              </button>
            ) : (
              <div key={i} className="ec-part">
                {inner}
              </div>
            )
          })}
          <div className="ec-part">
            <b>合计</b>
            <span>{signed(history[selected].real - history[selected - lag].real)}</span>
            <b>{signed(total)}</b>
          </div>
          <small>统一按 GDP 平减指数折算，各项贡献按未舍入数值求和。</small>
        </div>
      </div>
      <div className="ec-analysis-footer">
        <small>金额按 2026 Q1 不变价折年。{lag === 1 ? '环比增速未年化。' : '同比使用四季前的实绩。'}</small>
        <button
          className="btn"
          onClick={() => download(growthCsv(entries, lag), 'ALTERA-' + heading + label + '增长贡献.csv')}
        >
          <ArrowDownToLine size={15} />
          导出全部季度 CSV
        </button>
      </div>
    </section>
  )
}

export function IndustryAnalysis({
  history,
  quarter,
  focus,
  lag,
  changeLag,
  index,
  choose,
}: PeriodProps & { index: number; choose: (i: number) => void }) {
  const q = history.length - 1
  const e = history[quarter]
  const [name, firm, , alpha, rateSensitivity, worldSensitivity] = sectors[index]
  const provinces = regions.filter((r) => r.industry === name).map((r) => r.name)
  const sector = e.industries[index]
  const real = (sector.output * 100) / e.deflator
  const previous = history[quarter - lag]
  const base = previous ? (previous.industries[index].output * 100) / previous.deflator : 0
  const growth = previous ? capacityGrowth(previous, e, index) : null
  const series = history.slice(Math.max(0, quarter - 12), quarter + 1)
  const data = series.map((snapshot) => (snapshot.industries[index].output * 100) / snapshot.deflator)
  const capacity = series.map((snapshot) => snapshot.industries[index].capacity)
  const lo = Math.min(...data, ...capacity),
    hi = Math.max(...data, ...capacity)
  const path = (vs: number[]) =>
    vs
      .map(
        (v, i) =>
          (i ? 'L' : 'M') +
          (8 + (i * 584) / (vs.length - 1 || 1)) +
          ' ' +
          (149 - (136 * (v - lo)) / (hi - lo || 1)),
      )
      .join(' ')
  const metrics = [
    ['实际增加值', num(real, 1) + ' 亿'],
    ['占全国 GDP', num((real / e.real) * 100) + '%'],
    ['产能利用率', num((real / sector.capacity) * 100) + '%'],
    ...(previous
      ? [
          [lag === 1 ? '实际环比增长' : '实际同比增长', signed(pct(real, base)) + '%'],
          ['对 GDP 增长贡献', point(((real - base) / previous.real) * 100)],
        ]
      : []),
  ]
  return (
    <section className="card ec-analysis">
      <div className="ec-head">
        <h2>
          <Factory />
          产业分析
        </h2>
        <div className="ec-flex">
          <select aria-label="选择产业" value={index} onChange={(ev) => choose(+ev.target.value)}>
            {sectors.map(([s], i) => (
              <option key={s} value={i}>
                {s}
              </option>
            ))}
          </select>
          {q > 0 && <LagSelect q={q} lag={lag} onChange={changeLag} />}
        </div>
      </div>
      <div className="ec-two">
        <div>
          <div className="ec-flex">
            <h3>
              {name} · {firm}
            </h3>
            <small>{date(quarter)}</small>
          </div>
          {provinces.length > 0 && <small>主要产业区　{provinces.join('、')}</small>}
          {metrics.map(([n, v]) => (
            <div key={n} className="ec-pair">
              <span>{n}</span>
              <b>{v}</b>
            </div>
          ))}
          {series.length > 1 && (
            <div className="ec-production">
              <div className="ec-flex">
                <small>
                  {date(quarter - series.length + 1)} — {date(quarter)}
                </small>
                <small>实际增加值与潜在产能 · 亿元</small>
              </div>
              <svg
                role="img"
                aria-label="产业实际增加值与潜在产能"
                viewBox="0 0 600 164"
                preserveAspectRatio="none"
              >
                {[13, 81, 149].map((y) => (
                  <path key={y} d={'M8 ' + y + ' H592'} stroke="var(--line)" strokeDasharray="4 4" />
                ))}
                <path
                  d={path(capacity)}
                  fill="none"
                  stroke="#159b89"
                  strokeDasharray="6 4"
                  strokeWidth={2.4}
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={path(data)}
                  fill="none"
                  stroke="var(--blue)"
                  strokeWidth={2.6}
                  vectorEffect="non-scaling-stroke"
                />
              </svg>
              <div className="ec-flex">
                <small style={{ color: 'var(--blue)' }}>实线 · 实际 {num(real, 1)}</small>
                <small style={{ color: 'var(--gain,#087865)' }}>虚线 · 潜在 {num(sector.capacity, 1)}</small>
              </div>
            </div>
          )}
          {q > 0 && <Timeline start={0} end={q} quarter={quarter} focus={focus} onLatest={() => focus(q)} />}
        </div>
        <div className="ec-split">
          <h3>
            <Layers3 size={16} />
            潜在产能的增长来源
          </h3>
          <div className="ec-part">
            <small>生产要素</small>
            <small>指数</small>
            <small>贡献 / 百分点</small>
          </div>
          {[sector.k, sector.l, sector.a].map((v, j) => (
            <div className="ec-part" key={j}>
              <span>{levels[j]}</span>
              <span>{num(v * 100)}</span>
              <b>{growth ? signed([growth.capital, growth.labor, growth.productivity][j]) : '—'}</b>
            </div>
          ))}
          {growth && (
            <div className="ec-pair">
              <span>产能{lag === 1 ? '环比' : '同比'}增速</span>
              <b>{signed(growth.growth)}%</b>
            </div>
          )}
          <small>
            以 2026 Q1 为 100。
            {growth
              ? '产能由资本、劳动和技术决定，实际产出还受需求影响。'
              : '缺少比较基期，推进后可查看各要素贡献。'}
          </small>
          <h3>
            <SlidersHorizontal size={16} />
            设备投资敏感度
          </h3>
          <div className="ec-pair">
            <span>贷款利率提高 1 个百分点</span>
            <b>{signed(-1.2 * rateSensitivity)}</b>
          </div>
          <div className="ec-pair">
            <span>全球增速提高 1 个百分点</span>
            <b>+{num(1.5 * worldSensitivity + (index === 7 ? 6 : 0))}</b>
          </div>
          <small>
            其他条件不变时，行业设备投资系数的变化，以百分点计。贷款利率滞后一季传导，全球增速含旅游需求效应。实际投入受上下限约束。
          </small>
        </div>
      </div>
      <div className="ec-analysis-footer">
        <small>
          资本产出弹性 {num(alpha)} · 劳动产出弹性 {num(1 - alpha)}。金额按 2026 Q1 不变价折年。
        </small>
        <button
          className="btn"
          onClick={() =>
            download(
              industryCsv(history, index, lag),
              'ALTERA-' + name + (lag === 1 ? '环比' : '同比') + '产业数据.csv',
            )
          }
        >
          <ArrowDownToLine size={15} />
          导出产业数据 CSV
        </button>
      </div>
    </section>
  )
}
