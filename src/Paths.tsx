import { useState } from 'react'
import type { Game } from './types'
import type { Economy } from './economy'
import { date } from './game'
import { download } from './transfer'
import { Download } from 'lucide-react'

export const measures: [string, (e: Economy) => number][] = [
  ['实际 GDP（亿元）', (e) => e.real],
  ['实际增长率 %', (e) => e.growth],
  ['通胀率 %', (e) => e.inflation],
  ['失业率 %', (e) => e.unemployment],
  ['政府支持率 %', (e) => e.approval],
  ['债务率 %', (e) => (100 * e.debt) / e.gdp],
  ['财政结余（亿元）', (e) => e.balance],
  ['基尼系数', (e) => e.gini],
  ['社会信任', (e) => e.trust],
  ['环境质量', (e) => e.environment],
  ['人口（万人）', (e) => e.pop * 100],
  ['房价收入比', (e) => e.afford],
  ['政府债务（亿元）', (e) => e.debt],
  ['劳动参与率 %', (e) => e.participation],
  ['居民消费（亿元）', (e) => e.consumption],
  ['企业投资（亿元）', (e) => e.investment],
  ['教育普及率 %', (e) => e.education],
  ['公共服务', (e) => e.services],
  ['生产率', (e) => e.productivity],
  ['实际购买力', (e) => e.purchasing],
  ['系统风险', (e) => e.stress],
]
export function dataCSV(start: number, a: Game, b: Game, base: string, reform: string) {
  const rows = ['季度,情景,' + measures.map(([name]) => name).join(',')]
  for (let i = start; i <= a.q; i++) {
    for (const [name, state] of [
      [base, a],
      [reform, b],
    ] as const) {
      rows.push([date(i), name, ...measures.map(([, metric]) => metric(state.history[i]))].join(','))
    }
  }
  return '\uFEFF' + rows.join('\r\n')
}
type Props = {
  historical?: boolean
  start: number
  a: Game
  b: Game
  base: string
  reform: string
  lag: number
  initial: number
}
export function Paths({ start, a, b, base, reform, lag, initial, historical }: Props) {
  const [metric, choose] = useState(initial)
  const [cursor, point] = useState<number>()
  const n = a.q - start,
    index = Math.min(n, cursor ?? n)
  const fn = measures[metric][1],
    paths = [a, b].map((g) => g.history.slice(start).map(fn)),
    series = paths.flat()
  const min = Math.min(...series),
    max = Math.max(...series),
    span = max - min || 1
  const round = (x: number) => x.toLocaleString('zh-CN', { maximumFractionDigits: metric === 7 ? 4 : 2 })
  const x = (i: number) => (i * 600) / n,
    y = (v: number) => 155 - (143 * (v - min)) / span
  const colors = ['#8596b4', 'var(--blue,#3266df)']
  return (
    <div className="projection stack">
      <div className="between">
        <select aria-label="趋势指标" value={metric} onChange={(e) => choose(+e.target.value)}>
          {measures.map(([label], i) => (
            <option key={i} value={i}>
              {label}
            </option>
          ))}
        </select>
        <button
          className="btn"
          onClick={() =>
            download(
              dataCSV(start, a, b, base, reform),
              reform + (historical ? '-历史对照.csv' : '-逐季推演.csv'),
            )
          }
        >
          <Download size={15} />
          导出 CSV
        </button>
      </div>
      <div className="between plotLegend">
        <small>{date(start + index)}</small>
        {paths.map((p, i) => (
          <span key={i}>
            <i className="dot" style={{ background: colors[i] }} />
            {i ? reform : base} <b>{round(p[index])}</b>
          </span>
        ))}
      </div>
      <div className="plot">
        <div className="scale">
          <span>{round(max)}</span>
          <span>{round((max + min) / 2)}</span>
          <span>{round(min)}</span>
        </div>
        <svg
          viewBox="0 0 600 168"
          preserveAspectRatio="none"
          onPointerLeave={() => point(undefined)}
          onPointerMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            point(Math.max(0, Math.min(n, Math.round(((e.clientX - rect.left) * n) / rect.width))))
          }}
        >
          {lag > 0 && (
            <rect x="0" y="0" width={x(Math.min(lag, n))} height="168" fill="var(--tint,#edf3ff)" />
          )}
          {[12, 83.5, 155].map((v) => (
            <path d={'M0 ' + v + 'H600'} stroke="var(--line,#d8e1f0)" key={v} strokeDasharray="4 5" />
          ))}
          <path d={'M' + x(index) + ' 0v168'} stroke="#98aac5" />
          {paths.map((p, j) => (
            <g key={j}>
              <polyline
                points={p.map((v, i) => x(i) + ',' + y(v)).join(' ')}
                stroke={colors[j]}
                strokeWidth="2.5"
                fill="none"
                strokeDasharray={j ? '' : '6 3'}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
              <circle r={5} cx={x(index)} cy={y(p[index])} stroke="white" strokeWidth="2" fill={colors[j]} />
            </g>
          ))}
        </svg>
      </div>
      <input
        aria-label={historical ? '历史季度' : '推演季度'}
        type="range"
        value={index}
        min={0}
        max={n}
        onChange={(e) => point(+e.target.value)}
      />
      <div className="between">
        <small>{historical ? '2026 Q1' : '当前'}</small>
        <small>{lag ? (lag > n ? '本期内尚未生效' : '浅蓝区为实施时滞') : ''}</small>
        <small>+{n} 季度</small>
      </div>
    </div>
  )
}
