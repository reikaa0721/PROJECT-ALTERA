import { useColors } from './themes'
import { useState } from 'react'
import {
  TrendingUp,
  Users,
  ChartPie,
  HeartHandshake,
  ArrowUpRight,
  ArrowDownRight,
  Map as MapIcon,
  Expand,
  Landmark,
  ChevronRight,
  Newspaper,
  ClipboardList,
  Building2,
  Ship,
  ScrollText,
  Vote,
  Clock,
  BookOpen,
  ShieldCheck,
} from 'lucide-react'
import type { News, PageProps } from './types'
import { parties, majority, coalitionSeats, governs, poll } from './politics'
import { issues, impactLabels, respond } from './game'
import { regions } from './world'
import { Atlas } from './Atlas'
import { Seats } from './Seats'
export type UI = PageProps & { go: (page: string) => void; open: (s: string) => void }
const metrics = [
  [
    'gdp',
    '国内生产总值',
    TrendingUp,
    '经济分析',
    [
      3.45, 3.49, 3.54, 3.51, 3.56, 3.62, 3.61, 3.59, 3.68, 3.73, 3.77, 3.75, 3.78, 3.86, 3.9, 3.87, 3.88,
      3.96,
    ],
  ],
  [
    'unemployment',
    '失业率',
    Users,
    '社会人口',
    [6.3, 6.2, 6.23, 5.89, 6, 6.04, 5.78, 5.7, 5.8, 5.68, 5.43, 5.39, 5.63, 5.68, 5.55, 5.35, 5.51, 5.4],
  ],
  [
    'inflation',
    '通货膨胀率',
    ChartPie,
    '中央银行',
    [
      1.8, 1.95, 2.14, 1.97, 1.84, 1.95, 2.12, 2.34, 2.07, 1.98, 2.26, 2.45, 2.72, 2.61, 2.43, 2.12, 2.16,
      2.2,
    ],
  ],
  [
    'approval',
    '政府支持率',
    HeartHandshake,
    '国会政治',
    [49, 51, 52, 50, 49, 51, 54, 54, 53.2, 52, 53, 56, 58, 56, 55, 54, 55, 56.8],
  ],
] as const
function Spark({ color, values, index }: { color: string; values: number[]; index: number }) {
  const min = Math.min(...values),
    span = Math.max(0.001, Math.max(...values) - min)
  const coords = values.map((v, i) => [(i * 120) / (values.length - 1), 44 - ((v - min) * 38) / span])
  let d = 'M' + coords[0].join(' ')
  for (let i = 1; i < coords.length; i++) {
    const [x, y] = coords[i],
      [u, v] = coords[i - 1]
    d += ' C' + (u + 3) + ' ' + v + ',' + (x - 3) + ' ' + y + ',' + x + ' ' + y
  }
  return (
    <svg viewBox="0 0 124 54" className="spark" aria-label="最近十九季度趋势">
      <defs>
        <linearGradient id={'grad' + index} x2="0" y2="1">
          <stop stopColor={color} stopOpacity=".23" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={d + ' L120 54 H0Z'} fill={'url(#grad' + index + ')'} />
      <path d={d} stroke={color} strokeWidth="2.35" fill="none" strokeLinecap="round" />
    </svg>
  )
}
function KPIs({ g, go }: UI) {
  const { charts } = useColors()
  return (
    <div className="kpis" data-coach="kpis">
      {metrics.map(([key, label, Icon, link, base], i) => {
        const color = charts[i]
        const v = g.e[key] / (i ? 1 : 10000)
        const values = [
          ...base,
          ...g.history
            .slice(0, -1)
            .slice(-18)
            .map((s) => s[key] / (i ? 1 : 10000)),
          v,
        ].slice(-19)
        const diff = +(i ? v - values.at(-2)! : 100 * (v / values.at(-2)! - 1)).toFixed(1)
        const Arrow = diff >= 0 ? ArrowUpRight : ArrowDownRight
        return (
          <button
            key={key}
            className="card kpi"
            onClick={() => go(link)}
            title={label + ' · 近十九季度（含开局前历史）'}
          >
            <span className="k-title">
              <span style={{ background: color + '18', color }} className="iconTile">
                <Icon size={18} />
              </span>
              {label}
            </span>
            <strong>
              {v.toFixed(i ? 1 : 2)}
              {i ? '%' : <small> 万亿</small>}
            </strong>
            <span className="delta">
              <b
                style={{
                  color: !diff
                    ? '#788397'
                    : (i === 1 || i === 2 ? diff < 0 : diff > 0)
                      ? 'var(--gain,#039c78)'
                      : 'var(--loss,#e45654)',
                }}
              >
                {diff !== 0 && <Arrow size={15} strokeWidth={2.5} />}
                {Math.abs(diff).toFixed(1)}
                {i ? ' pp' : '%'}
              </b>{' '}
              较上季
            </span>
            <Spark color={color} values={values} index={i} />
          </button>
        )
      })}
    </div>
  )
}
let lastProvince = 0
const layers = {
  income: ['人均收入', ' 阿元'],
  pop: ['常住人口', ' 万人'],
  gdp: ['地区生产总值', ' 亿元'],
  approval: ['政府支持率', '%'],
  unemployment: ['失业率', '%'],
  education: ['高教比例', '%'],
  pressure: ['财政压力', ''],
}
export function Geography({ g, go, page }: UI) {
  const [layer, set] = useState<keyof typeof layers>('income')
  const [selected, select] = useState<number | undefined>(() =>
    page === '国家地图' ? lastProvince : undefined,
  )
  const values = g.e.regional.map((r) => r[layer] * (layer === 'pop' ? 100 : 1))
  const fmt = (v: number) => v.toLocaleString('zh-CN', { maximumFractionDigits: 1 }) + layers[layer][1]
  const big = page === '国家地图',
    i = selected ?? 0,
    r = regions[i],
    local = g.e.regional[i]
  const shares = poll(g, i)
  return (
    <div className={big ? 'geography' : ''}>
      <section className="card atlasBox">
        <div className="sectionHead">
          <h2>
            <MapIcon />
            区域地图
          </h2>
          <div className="flex">
            <select
              aria-label="地图指标"
              value={layer}
              onChange={(e) => set(e.target.value as keyof typeof layers)}
            >
              {Object.entries(layers).map(([k, [n]]) => (
                <option key={k} value={k}>
                  {n}
                </option>
              ))}
            </select>
            {!big && (
              <button aria-label="展开国家地图" className="icon" onClick={() => go('国家地图')}>
                <Expand size={17} />
              </button>
            )}
          </div>
        </div>
        <div className="mapSlot" data-coach="map" data-lesson-state={big ? `map-${i}` : undefined}>
          <Atlas
            values={values}
            selected={selected}
            onSelect={(j) => {
              select(j)
              lastProvince = j
            }}
            formatValue={fmt}
          />
          {!big && selected !== undefined && (
            <div className="place">
              <button onClick={() => go('国家地图')}>
                {r.name} · {fmt(values[i])}
                <ChevronRight size={14} />
              </button>
              <button aria-label="关闭地区信息" onClick={() => select(undefined)}>
                ×
              </button>
            </div>
          )}
        </div>
      </section>
      {big && (
        <>
          <section className="card stack">
            <div className="between">
              <h2>
                {r.name} · {r.capital}
              </h2>
              <span className="tag">{r.industry}</span>
            </div>
            <span className="muted">城市网络　{r.cities.join('、')}</span>
            {Object.entries(layers).map(([k, [n, u]]) => (
              <div className="between" key={k}>
                {n}
                <b>
                  {(local[k as keyof typeof layers] * (k === 'pop' ? 100 : 1)).toLocaleString('zh-CN', {
                    maximumFractionDigits: 1,
                  })}
                  {u}
                </b>
              </div>
            ))}
            <h3>地方议会及选民倾向</h3>
            {shares.map((v, j) => (
              <div key={j} className="between">
                <span>
                  <i className="dot" style={{ background: parties[j].color }} />
                  {g.p.names[j]}
                </span>
                {g.p.local[i][j]} 席 · {v.toFixed(1)}%
              </div>
            ))}
          </section>
          <div className="card wide overflow">
            <table>
              <thead>
                <tr>
                  <th>行政区</th>
                  <th>行政中心</th>
                  <th>主导产业</th>
                  <th>{layers[layer][0]} ↓</th>
                </tr>
              </thead>
              <tbody>
                {regions
                  .map((_, k) => k)
                  .sort((a, b) => values[b] - values[a])
                  .map((j) => (
                    <tr key={j}>
                      <td>
                        <button
                          className="link"
                          onClick={() => {
                            select(j)
                            window.scrollTo(0, 0)
                          }}
                        >
                          {regions[j].name}
                        </button>
                      </td>
                      <td>{regions[j].capital}</td>
                      <td>{regions[j].industry}</td>
                      <td>{fmt(values[j])}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  )
}
function Parliament({ g, go }: UI) {
  const { p } = g
  return (
    <section className="card parliament">
      <div className="sectionHead">
        <h2>
          <Landmark />
          国会议席
        </h2>
        <button className="more" onClick={() => go('国会政治')}>
          详情
          <ChevronRight />
        </button>
      </div>
      <div className="seatWrap">
        <Seats seats={p.seats} names={p.names} />
      </div>
      <div className="legend">
        {p.names.map((n, i) => (
          <button key={i} onClick={() => go('国会政治')}>
            <i className="dot" style={{ background: parties[i].color }} />
            {n}
            <b>{p.seats[i]}</b>
          </button>
        ))}
      </div>
      <button data-coach="coalition" className="coalition" onClick={() => go('国会政治')}>
        <ShieldCheck size={16} />
        {p.forming ? '看守政府' : '执政联盟'} <b>{coalitionSeats(p)} 席</b>
        <span>多数门槛 {majority(p)} 席</span>
      </button>
    </section>
  )
}
export const stamp = (n: News) => 2026 + Math.floor(n.q / 4) + '.' + String(n.month).padStart(2, '0')
export const photo = (n: News) =>
  ['经济', '金融', '财政'].includes(n.category) ? 1 : ['外交', '地方'].includes(n.category) ? 2 : 0
export function Feed({ g, open, go, page, quarter }: UI & { quarter?: number }) {
  const [search, set] = useState(''),
    [cat, filter] = useState('全部'),
    [limit, more] = useState(25)
  const big = page === '新闻中心'
  const items = g.news
    .map((n, i) => ({ n, i }))
    .reverse()
    .filter(({ n }) => quarter === undefined || n.q === quarter)
    .filter(
      ({ n }) =>
        (cat === '全部' || cat === n.category) && (n.title + n.body + (n.pm || '')).includes(search.trim()),
    )
  return (
    <section className="card feed">
      {!big ? (
        <div className="sectionHead">
          <h2>
            <Newspaper />
            国家简报
          </h2>
          <button className="more" onClick={() => go('新闻中心')}>
            季度报告
            <ChevronRight />
          </button>
        </div>
      ) : (
        <div className="between">
          <input
            aria-label="搜索新闻"
            placeholder="搜索新闻、人物或政策"
            value={search}
            onChange={(e) => set(e.target.value)}
          />
          <select aria-label="新闻分类" value={cat} onChange={(e) => filter(e.target.value)}>
            {['全部', ...new Set(g.news.map((n) => n.category))].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
      )}
      {items.slice(0, big ? limit : 3).map(({ n, i }) => (
        <button className="story" key={i} onClick={() => open('新闻' + i)}>
          <span className={'photo pic' + photo(n)} />
          <span>
            <strong>{n.title}</strong>
            <small>
              <span className={'tag t' + photo(n)}>{n.category}</span>
              {stamp(n)}　维兰通讯社
            </small>
          </span>
          <ChevronRight size={17} />
        </button>
      ))}
      {!items.length && <p className="muted">没有符合条件的简报。</p>}
      {big && limit < items.length && (
        <button className="btn" onClick={() => more(limit + 25)}>
          显示更多
        </button>
      )}
    </section>
  )
}
export function Task({ g, open, go }: UI) {
  const tasks = g.pending.map((i) => ({
    name: issues[i][0],
    icon: [Building2, Ship][i] || ScrollText,
    action: () => open('事件' + i),
    status: governs(g) ? (i >= 9 ? '紧急决策' : '待决策') : '内阁处理',
  }))
  if (g.p.forming)
    tasks.unshift({ name: '协商组建新政府', icon: Vote, action: () => go('国会政治'), status: '本季度' })
  if (g.p.bills.length)
    tasks.push({ name: g.p.bills[0].name, icon: BookOpen, action: () => go('国会政治'), status: '审议中' })
  else if (g.mode === '央行')
    tasks.push({ name: '制定货币政策', icon: Landmark, action: () => go('中央银行'), status: '利率决议' })
  else
    tasks.push({
      name: '本届政府改革议程',
      icon: ScrollText,
      action: () => go('政策实验室'),
      status: '政策实验室',
    })
  tasks.push({
    name: '下次全国大选',
    icon: Clock,
    action: () => go('选举中心'),
    status: '剩余 ' + (g.p.nextElection - g.q) + ' 季度',
  })
  return (
    <section className="card tasks">
      <div className="sectionHead">
        <h2>
          <ClipboardList />
          政务日程
        </h2>
        <span className="tag">{tasks.length} 项</span>
      </div>
      {tasks.map(({ name, icon: Icon, action, status }, i) => (
        <button key={i} data-coach="agenda" className="agenda" onClick={action}>
          <span className={'iconTile t' + (i % 3)}>
            <Icon size={18} />
          </span>
          <b>{name}</b>
          <span>{status}</span>
          <ChevronRight size={15} />
        </button>
      ))}
    </section>
  )
}
export function Issue({ g, act, open, index }: UI & { index: number }) {
  const [, desc, a, b] = issues[index]
  return (
    <div className="stack">
      <p>{desc}</p>
      {[a, b].map(([label, impact], k) => (
        <button
          className="choice"
          disabled={!governs(g)}
          key={k}
          onClick={() => {
            act((w) => respond(w, index, !!k))
            open('')
          }}
        >
          <b>{label}</b>
          <span>
            {Object.entries(impact)
              .map(
                ([key, v]) => impactLabels[key as keyof typeof impactLabels] + ' ' + (v > 0 ? '+' : '') + v,
              )
              .join('　')}
          </span>
        </button>
      ))}
      <small className="muted">
        {governs(g) ? '如未作决定，内阁将在本季结束时自行处理。' : '由有完整授权的内阁处理此事。'}
      </small>
    </div>
  )
}
export function Dashboard(props: UI) {
  return (
    <>
      <KPIs {...props} />
      <div className="overview">
        <Geography {...props} />
        <Parliament {...props} />
        <Feed {...props} />
        <Task {...props} />
      </div>
    </>
  )
}
