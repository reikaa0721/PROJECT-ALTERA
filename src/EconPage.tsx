import { useColors } from './themes'
import { useMemo, useState, useId, type ReactNode } from 'react'
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Building2,
  ChartNoAxesCombined,
  ChevronRight,
  CircleDollarSign,
  GraduationCap,
  HandCoins,
  HeartPulse,
  Landmark,
  Leaf,
  LineChart,
  MessagesSquare,
  Plane,
  RefreshCw,
  Scale,
  Send,
  TrendingUp,
  UsersRound,
  Wallet,
  Globe2,
  Factory,
  ChartPie,
  Ship,
  FileText,
  Percent,
  type LucideIcon,
} from 'lucide-react'
import type { PageProps } from './types'
import { Atlas } from './Atlas'
import { regions } from './world'
import { log } from './game'
import { canPropose, propose, governs } from './politics'
import { taxLabels, spendLabels, baseSpend, taxBases, banks, countries, sectors, classes } from './econData'
import { setMoney, budgetBill, visit, sum, pct, type Economy, type Budget, type Money } from './economy'
import { FiscalHistory, FiscalProjection } from './econFiscal'
import { fiscalPath, staticPlan, debtRatio as ratio } from './econReport'
import { GrowthAnalysis, IndustryAnalysis } from './econAnalytics'
import type { GrowthLag } from './econGrowth'
import './economy.css'

const num = (x: number, n = 1) =>
  x.toLocaleString('zh-CN', { maximumFractionDigits: n, minimumFractionDigits: n })
const rate = (x: number, n = 1) => num(x, n) + '%'
const signed = (x: number, n = 1) => (x > 0 ? '+' : '') + num(x, n)
const shortDate = (q: number) => 2026 + Math.floor(q / 4) + ' Q' + ((q % 4) + 1)
const colors = ['#3266df', '#10a78b', '#9866db', '#de9422', '#e26155', '#7792b9']
type Metric = [string, string, string, LucideIcon]

function Stats({ items }: { items: Metric[] }) {
  const { charts } = useColors()
  return (
    <div className="ec-stats">
      {items.map(([name, value, note, Icon], i) => (
        <div className="card" key={name}>
          <div>
            <span style={{ color: charts[i], background: charts[i] + '18' }}>
              <Icon size={17} />
            </span>
            {name}
          </div>
          <strong>{value}</strong>
          <small>{note}</small>
        </div>
      ))}
    </div>
  )
}
function Head({ title, icon: Icon, children }: { title: string; icon: LucideIcon; children?: ReactNode }) {
  return (
    <div className="ec-head">
      <h2>
        <Icon size={19} />
        {title}
      </h2>
      {children}
    </div>
  )
}
function Pair({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="ec-pair">
      <span>{label}</span>
      <b>{children}</b>
    </div>
  )
}
function Bar({ value, color = colors[0] }: { value: number; color?: string }) {
  return (
    <div className="ec-bar">
      <div style={{ width: Math.min(100, Math.max(0, value)) + '%', background: color }} />
    </div>
  )
}
function Tabs({ items, tab, set }: { items: string[]; tab: number; set: (x: number) => void }) {
  return (
    <div className="tabs">
      {items.map((item, i) => (
        <button key={i} className={tab === i ? 'active' : ''} onClick={() => set(i)}>
          {item}
        </button>
      ))}
    </div>
  )
}
function Slider({
  name,
  value,
  on,
  min,
  max,
  step = 0.25,
  unit = '%',
  info,
}: {
  name: string
  value: number
  on: (v: number) => void
  min: number
  max: number
  step?: number
  unit?: string
  info?: ReactNode
}) {
  return (
    <label className="ec-slider">
      <span>
        {name}
        <small>{info}</small>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(ev) => on(Number(ev.target.value))}
      />
      <b>
        {num(value, step < 0.1 ? 2 : step >= 1 ? 0 : 2)}
        {unit}
      </b>
    </label>
  )
}
function Series({
  values,
  labels,
  unit = '%',
  dec = 2,
}: {
  values: number[]
  labels: string[]
  unit?: string
  dec?: number
}) {
  const [hover, setHover] = useState<number>()
  const id = useId()
  const top = Math.max(...values),
    bottom = Math.min(...values)
  const delta = top - bottom || 1
  const x = (i: number) => 15 + (i * 570) / (values.length - 1 || 1)
  const y = (v: number) => 153 - ((v - bottom) / delta) * 131
  const active = hover === undefined || hover > values.length - 1 ? values.length - 1 : hover
  const path = values.map((v, i) => (i ? 'L' : 'M') + x(i) + ' ' + y(v)).join(' ')
  return (
    <div className="ec-series">
      <div className="ec-flex">
        <b>
          {num(values[active], dec)}
          {unit}
        </b>
        <small>{labels[active]}</small>
      </div>
      <svg
        viewBox="0 0 600 170"
        preserveAspectRatio="none"
        onPointerLeave={() => setHover(undefined)}
        onPointerMove={(ev) => {
          const r = ev.currentTarget.getBoundingClientRect()
          setHover(
            Math.max(
              0,
              Math.min(
                values.length - 1,
                Math.round(((((ev.clientX - r.x) / r.width) * 600 - 15) / 570) * (values.length - 1)),
              ),
            ),
          )
        }}
      >
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="var(--blue)" stopOpacity=".21" />
            <stop offset="100%" stopColor="var(--blue)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.0, 0.33, 0.66, 1].map((v) => (
          <path
            key={v}
            d={'M15 ' + (153 - v * 131) + ' h570'}
            stroke="var(--line,#dae3f2)"
            strokeDasharray="4,4"
          />
        ))}
        <path d={path + ' V166 H15 Z'} fill={'url(#' + id + ')'} />
        <path
          d={path}
          stroke="var(--blue)"
          fill="none"
          strokeWidth="2.7"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
        />
        <path d={'M' + x(active) + ' 8 V161'} stroke="#98b2e9" strokeDasharray="4,4" />
        {values.map(
          (v, i) =>
            (values.length < 11 || active === i) && (
              <circle
                key={i}
                cx={x(i)}
                cy={y(v)}
                r={active === i ? 5 : 3}
                fill="var(--blue)"
                stroke="white"
                strokeWidth="2"
              />
            ),
        )}
      </svg>
      <div className="ec-flex">
        {labels.map(
          (t, i) =>
            (i === 0 ||
              i === labels.length - 1 ||
              (i % Math.ceil(values.length / 5) === 0 && i < values.length - 2)) && (
              <small key={i}>{t}</small>
            ),
        )}
      </div>
    </div>
  )
}
const indicators = [
  ['growth', '实际增长率', '%'],
  ['gdp', '名义 GDP', ' 亿元'],
  ['real', '实际 GDP', ' 亿元'],
  ['perCapita', '人均 GDP', ' 阿元'],
  ['inflation', 'CPI 同比', '%'],
  ['core', '核心通胀', '%'],
  ['cpi', '消费价格指数', ''],
  ['deflator', 'GDP 平减指数', ''],
  ['unemployment', '失业率', '%'],
  ['participation', '劳动参与率', '%'],
  ['wage', '年均工资', ' 阿元'],
  ['productivity', '生产率指数', ''],
  ['purchasing', '实际购买力', ''],
  ['consumer', '消费信心', ''],
  ['business', '商业信心', ''],
  ['profit', '企业利润', ' 亿元'],
  ['stock', '股票综合指数', ''],
  ['fx', '汇率', ' 阿元'],
  ['housing', '住宅价格指数', ''],
  ['m2', '广义货币', ' 亿元'],
  ['debt', '国债余额', ' 亿元'],
  ['balance', '财政结余', ' 亿元'],
  ['consumption', '居民消费', ' 亿元'],
  ['investment', '企业投资', ' 亿元'],
  ['government', '政府购买', ' 亿元'],
  ['exports', '出口', ' 亿元'],
  ['imports', '进口', ' 亿元'],
] as const
const accounts = indicators.slice(-5)
function Macro({ g }: PageProps) {
  const { e, q } = g
  const [idx, setIdx] = useState(0)
  const [range, setRange] = useState(20)
  const [tab, setTab] = useState(0)
  const [k, label, u] = indicators[idx]
  const [view, show] = useState<'overview' | 'growth' | 'sector'>('overview')
  const [index, choose] = useState(2)
  const [period, setPeriod] = useState<number>()
  const [comparison, setComparison] = useState<GrowthLag>()
  const lag = comparison ?? (q >= 4 ? 4 : 1)
  const quarter = period ?? q
  const focus = (n: number) => setPeriod(n === q ? undefined : n)
  const changeLag = (next: GrowthLag) => {
    setComparison(next)
    if (quarter < next) focus(next)
  }
  const shared = { history: g.history, lag, changeLag, quarter, focus }
  const openSector = (i: number) => {
    if (view === 'growth' && quarter < lag) focus(lag)
    choose(i)
    show('sector')
    document.querySelector('.ec-switch')?.scrollIntoView({ block: 'nearest' })
  }
  const hist = g.history.slice(-range)
  const compare = g.history[Math.max(0, q - 4)]
  const composition = accounts.map(([key], i) => e[key] * (i === 4 ? -1 : 1))
  return (
    <>
      <Stats
        items={[
          ['名义 GDP', num(e.gdp, 0) + ' 亿', '人均 ' + num(e.perCapita, 0) + ' 阿元', CircleDollarSign],
          [
            '实际经济增长',
            rate(e.growth, 2),
            '产出缺口 ' + signed(pct(e.real, e.capacity)) + '%',
            TrendingUp,
          ],
          ['消费物价同比', rate(e.inflation, 2), '核心通胀 ' + rate(e.core, 2), ChartNoAxesCombined],
          ['失业率', rate(e.unemployment, 2), '劳动参与率 ' + rate(e.participation), BriefcaseBusiness],
        ]}
      />
      <div className="ec-flex ec-switch">
        <div className="tabs">
          <button
            aria-pressed={view === 'overview'}
            className={view === 'overview' ? 'active' : ''}
            onClick={() => show('overview')}
          >
            经济概览
          </button>
          {q > 0 && (
            <button
              aria-pressed={view === 'growth'}
              className={view === 'growth' ? 'active' : ''}
              onClick={() => show('growth')}
            >
              增长分解
            </button>
          )}
          <button
            aria-pressed={view === 'sector'}
            className={view === 'sector' ? 'active' : ''}
            onClick={() => show('sector')}
          >
            产业分析
          </button>
        </div>
        <small>{!q ? '推进一季后可查看实际 GDP 增长分解' : '国家统计局 · ' + shortDate(q)}</small>
      </div>
      {view === 'growth' && q > 0 ? (
        <GrowthAnalysis {...shared} openSector={openSector} />
      ) : view === 'sector' ? (
        <IndustryAnalysis {...shared} index={index} choose={choose} />
      ) : (
        <>
          <div className="ec-two">
            <section className="card">
              {!q ? (
                <>
                  <Head title="行业增加值占比" icon={ChartPie}>
                    <small>基期 · 2026 Q1</small>
                  </Head>
                  <div className="ec-industries">
                    {sectors.map(([name], i) => (
                      <button key={name} aria-label={name + '产业分析'} onClick={() => openSector(i)}>
                        <span>{name}</span>
                        <Bar value={(e.industries[i].output * 320) / e.gdp} color={colors[i % 6]} />
                        <b>{rate((e.industries[i].output * 100) / e.gdp)}</b>
                      </button>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <Head title="季度走势" icon={LineChart}>
                    <select aria-label="趋势区间" value={range} onChange={(ev) => setRange(+ev.target.value)}>
                      <option value="8">近两年</option>
                      <option value="20">近五年</option>
                      <option value="40">近十年</option>
                      <option value="99999">全部历史</option>
                    </select>
                  </Head>
                  <select aria-label="趋势指标" value={idx} onChange={(ev) => setIdx(+ev.target.value)}>
                    {indicators.map(([, name], i) => (
                      <option key={i} value={i}>
                        {name}
                      </option>
                    ))}
                  </select>
                  <Series
                    values={hist.map((m) => m[k])}
                    labels={hist.map((_, i) => shortDate(q - hist.length + 1 + i))}
                    unit={u}
                  />
                  <small>{label} · 季度末值，金额按年率折算</small>
                </>
              )}
            </section>
            <section className="card">
              <Head title="国民收入核算" icon={Scale}>
                <small>亿元 · 折年</small>
              </Head>
              {accounts.map(([key, name], i) => (
                <div className="ec-frow" key={key}>
                  <Pair label={['C', 'I', 'G', 'X', '−M'][i] + '　' + name}>{signed(composition[i])}</Pair>
                  <Bar value={(e[key] * 100) / e.gdp} color={colors[i]} />
                </div>
              ))}
              <Pair label="名义 GDP">{num(sum(composition))}</Pair>
              <small>
                实际 GDP {num(e.real)} 亿 · 平减指数 {num(e.deflator, 2)}
              </small>
            </section>
          </div>
          <section className="card">
            <Head title="统计局数据集" icon={Factory}>
              <Tabs tab={tab} set={setTab} items={['产业部门', '宏观指标']} />
            </Head>
            <div className="ec-scroll">
              {!tab ? (
                <table>
                  <thead>
                    <tr>
                      {[
                        '产业',
                        '代表企业',
                        '增加值 / 亿',
                        '份额',
                        '资本指数',
                        '劳动指数',
                        '全要素生产率',
                      ].map((x) => (
                        <th key={x}>{x}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {e.industries.map((v, i) => (
                      <tr key={i}>
                        <td>
                          <button className="link" onClick={() => openSector(i)}>
                            {sectors[i][0]}
                            <ChevronRight size={14} />
                          </button>
                        </td>
                        <td>{sectors[i][1]}</td>
                        <td>{num(v.output)}</td>
                        <td>{rate((v.output / e.gdp) * 100)}</td>
                        <td>{num(v.k * 100)}</td>
                        <td>{num(v.l * 100)}</td>
                        <td>{num(v.a * 100, 2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>指标</th>
                      <th>{shortDate(q)}</th>
                      <th>{q ? shortDate(Math.max(0, q - 4)) : '单位'}</th>
                      {q > 0 && <th>变动值</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {indicators.map(([key, name, unit], i) => (
                      <tr key={key}>
                        <td>
                          <b>{name}</b>
                        </td>
                        <td>
                          {num(e[key], 2)}
                          {unit}
                        </td>
                        <td>{q ? num(compare[key], 2) : unit || '指数'}</td>
                        {q > 0 && <td>{signed(e[key] - compare[key], 2)}</td>}
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </section>
        </>
      )}
    </>
  )
}

function Treasury({ g, act }: PageProps) {
  const { e, q } = g
  const [draft, edit] = useState<Budget>({ tax: e.tax.slice(), spend: e.spend.slice(), issue: 0 })
  const [tab, setTab] = useState(0)
  const [sent, setSent] = useState(false)
  const [years, setYears] = useState<1 | 5 | 10>(5)
  const [delay, setDelay] = useState<0 | 3>(0)
  const plan = staticPlan(g, draft)
  const baseline = staticPlan(g, e)
  const balance = plan.balance
  const basePath = useMemo(() => fiscalPath(g, null, years), [g, years])
  const draftPath = useMemo(() => fiscalPath(g, draft, years, delay), [g, draft, years, delay])
  const borrowing = e.gdp * 0.03
  const room = canPropose(g) && governs(g) && !g.p.bills.some((b) => b.kind === '预算')
  const debtRatio = (e.debt / e.gdp) * 100
  const projected = ratio(draftPath[4])
  const update = (i: number, n: number) => {
    const key = tab === 0 ? 'tax' : 'spend'
    const values = draft[key].slice()
    values[i] = n
    edit({ ...draft, [key]: values })
    setSent(false)
  }
  const invalid =
    sum(draft.spend) > 47 ||
    sum(draft.spend) < 18 ||
    draft.tax[0] > draft.tax[1] ||
    draft.tax[1] > draft.tax[2]
  const disabled = sent || !room || invalid
  const pending = g.p.bills.find((b) => b.kind === '预算')
  return (
    <>
      <Stats
        items={[
          [
            '财政收入',
            num(e.revenue, 0) + ' 亿',
            '税收及其他收入 ' + rate((e.revenue / e.gdp) * 100) + ' GDP',
            Wallet,
          ],
          ['政府支出', num(e.outlays, 0) + ' 亿', '利息支出 ' + num(e.interest) + ' 亿', HandCoins],
          [
            e.balance >= 0 ? '预算盈余' : '预算赤字',
            num(Math.abs(e.balance), 0) + ' 亿',
            '收支差额占比 ' + rate((e.balance / e.gdp) * 100),
            Scale,
          ],
          ['国债负担', rate(debtRatio), '未偿国债 ' + num(e.debt, 0) + ' 亿', Landmark],
        ]}
      />
      <div className="ec-two ec-budget">
        <section className="card">
          <Head title="预算编制" icon={FileText}>
            <button
              className="btn"
              onClick={() => {
                edit({ tax: [...e.tax], spend: [...e.spend], issue: 0 })
                setSent(false)
              }}
            >
              <RefreshCw size={14} />
              还原草案
            </button>
          </Head>
          <Tabs items={['收入', '拨款', '国债', '年度对照']} tab={tab} set={setTab} />
          {pending && (
            <div className="ec-alert ec-flex">
              {pending.name} · 在审{' '}
              <button
                className="btn"
                onClick={() => {
                  edit(structuredClone(pending.data))
                  setSent(false)
                }}
              >
                载入在审方案
              </button>
            </div>
          )}
          {tab < 2 ? (
            <>
              <p className="ec-note">
                {tab === 0
                  ? '设定各税种税率。个税三档为累进税基分段。'
                  : '设定非利息拨款占 GDP 比重。实际金额包含改革追加和紧缩调整。'}
              </p>
              <fieldset disabled={!governs(g)}>
                {(tab === 0 ? taxLabels : spendLabels).map((label, i) => (
                  <Slider
                    key={i}
                    name={label}
                    on={(v) => update(i, v)}
                    value={tab === 0 ? draft.tax[i] : draft.spend[i]}
                    min={tab === 0 ? 0 : 0.1}
                    max={tab === 0 ? [25, 40, 58, 45, 30, 38, 5, 28, 32, 25][i] : baseSpend[i] * 2 + 0.5}
                    step={tab === 0 ? (i === 6 ? 0.1 : 0.5) : 0.05}
                    info={
                      (tab === 0 ? taxBases[i] + ' · ' : '') +
                      num(tab === 0 ? plan.taxes[i] : plan.spending[i], 0) +
                      ' 亿'
                    }
                  />
                ))}
              </fieldset>
            </>
          ) : tab === 2 ? (
            <>
              <Pair label="本季新发国债">{num(e.issuance)} 亿</Pair>
              <Pair label="本季到期偿还">{num(e.redemption)} 亿</Pair>
              <Pair label="紧急本金减记">{num(e.writeoff)} 亿</Pair>
              <Pair label="国库现金">{num(e.cash)} 亿</Pair>
              <Pair label="存量平均成本">{rate(e.avgCost, 2)}</Pair>
              <Pair label="十年期收益率">{rate(e.yield10, 2)}</Pair>
              <Pair label="已授权预筹">{num(e.issue)} 亿</Pair>
              <fieldset disabled={!governs(g)}>
                <Slider
                  name="新增预筹"
                  min={0}
                  max={Math.floor(borrowing)}
                  value={draft.issue}
                  step={1}
                  unit=" 亿"
                  on={(v) => edit({ ...draft, issue: v })}
                />
              </fieldset>
              <p className="ec-note">
                常规发行自动填补赤字并滚续到期本金。额外预筹须经国会表决，结算后先存入国库，优先抵扣未来借款。
              </p>
            </>
          ) : (
            <FiscalHistory g={g} />
          )}
        </section>
        <section className="card ec-preview">
          <Head title="财政部测算" icon={ChartNoAxesCombined}>
            <small>草案 · 折年</small>
          </Head>
          <div className="ec-call">
            <small>预计{balance < 0 ? '赤字' : '盈余'}占 GDP</small>
            <strong>{rate((Math.abs(balance) / e.gdp) * 100, 2)}</strong>
            <span>较现行方案 {signed(balance - baseline.balance)} 亿元</span>
          </div>
          <Pair label="预计总收入">{num(plan.revenue)} 亿</Pair>
          <Pair label="预计总支出">{num(plan.outlays)} 亿</Pair>
          <Pair label="预算拨款总额">{rate(sum(draft.spend), 2)} GDP</Pair>
          <Pair label="一年后债务率">{rate(Math.max(0, projected))}</Pair>
          <Pair label="收入用于付息">
            {plan.revenue > 0 ? rate((plan.interest / plan.revenue) * 100) : '无收入'}
          </Pair>
          <p className="ec-note">
            收支按当前税基静态测算，债务率取下方动态预测。债务率超过 95% 逐步冻结拨款，超过 105%
            加征附加税，超过 180% 强制重组。预计冻结 {rate(plan.freeze * 100)}。
          </p>
          {invalid && <p className="ec-note">此草案超出预算规则，预测仅供压力测试。</p>}
          <button
            className="btn ec-jump"
            onClick={() => {
              document.getElementById('ec-forecast')?.scrollIntoView({ block: 'start', behavior: 'smooth' })
            }}
          >
            <LineChart size={15} />
            查看偿债预测
          </button>
          <button
            className="btn primary"
            disabled={disabled}
            onClick={() => {
              act((s) => propose(s, budgetBill(s, draft)))
              setSent(true)
            }}
          >
            <Send size={15} />
            {sent ? '已提交国会' : '提交预算案'}
          </button>
          <p className="ec-note">
            {!governs(g)
              ? '预算权归现任内阁，当前为只读模式。'
              : sent
                ? '前往国会跟进审议进程。'
                : !room
                  ? '国会议程已满或另有预算案，待表决后再提交。'
                  : disabled
                    ? '个税须累进，拨款总额须占 GDP 的 18% 至 47%。'
                    : '内阁提案需经委员会及全院表决，年内可追补。'}
          </p>
        </section>
      </div>
      <FiscalProjection
        g={g}
        base={basePath}
        plan={draftPath}
        years={years}
        setYears={setYears}
        delay={delay}
        setDelay={setDelay}
      />
    </>
  )
}

function Monetary({ g, act }: PageProps) {
  const e = g.e
  const [draft, edit] = useState<Money>({
    rate: e.rate,
    reserve: e.reserve,
    target: e.target,
    qe: e.qe,
    ltv: e.ltv,
    omo: e.omo,
    fxRegime: e.fxRegime,
    intervene: e.intervene,
  })
  const [sent, setSent] = useState(false)
  const [tab, setTab] = useState(0)
  const direct = ['央行', '沙盒'].includes(g.mode)
  const communicate = (direction: number) =>
    act((s) => {
      if (s.e.guidance || !governs(s)) return
      s.e.guidance = direction
      log(
        s,
        '内阁呼吁央行' + (direction > 0 ? '收紧信贷' : '降低利率'),
        '总理向货币委员会传达政策建议，央行将在下次会议独立决定。',
        '金融',
      )
    })
  const instruments = [
    ['rate', '政策利率', 0, 15, 0.25, '调节贷款重新定价'],
    ['target', '通胀目标', 0.5, 6, 0.25, '影响价格预期'],
    ['reserve', '准备金率', 2, 22, 0.5, '改变银行可贷资金'],
    ['ltv', '住房贷款成数', 40, 95, 1, '限制抵押杠杆'],
    ['omo', '公开市场操作', -2, 2, 0.1, 'GDP 占比 · 一次性净买入'],
    ['qe', '量化宽松 / 紧缩', -1.5, 1.5, 0.1, 'GDP 占比 · 每季净买入'],
    ['intervene', '外汇干预', -2, 2, 0.1, 'GDP 占比 · 一次性净卖出'],
  ] as const
  const yields = [
    e.rate,
    0.72 * e.rate + 0.28 * e.yield10,
    0.52 * e.rate + 0.48 * e.yield10,
    0.31 * e.rate + 0.69 * e.yield10,
    e.yield10,
    e.yield10 + 0.27 + e.stress * 0.005,
  ]
  const balanceSheets = banks.map((name, i) => {
    const weight = [0.45, 0.33, 0.22][i]
    const assets = e.gdp * 1.78 * weight
    const mortgage = e.mortgage * [0.5, 0.29, 0.21][i]
    const loans = (assets - mortgage) * (0.73 - e.reserve / 100)
    const npl = e.npl * [0.92, 1.08, 1.04][i]
    const equity = assets * Math.max(0.02, 0.115 - 0.0045 * npl)
    return { name, assets, mortgage, loans, npl, equity }
  })
  return (
    <>
      <Stats
        items={[
          ['政策利率', rate(e.rate, 2), '市场贷款 ' + rate(e.loan, 2), Percent],
          ['广义货币 M2', num(e.m2, 0) + ' 亿', '央行持债 ' + num(e.holdings, 0) + ' 亿', Landmark],
          ['综合股价指数', num(e.stock, 2), '企业利润 ' + num(e.profit, 0) + ' 亿', LineChart],
          ['系统性风险', num(e.stress) + ' / 100', '不良贷款率 ' + rate(e.npl, 2), HeartPulse],
        ]}
      />
      <div className="ec-two">
        <section className="card">
          <Head title="货币政策委员会" icon={Landmark}>
            <small>{direct ? '委员长 · 决议权' : '独立决策'}</small>
          </Head>
          <fieldset disabled={!direct}>
            {instruments.map(([key, label, min, max, step, hint]) => (
              <Slider
                key={key}
                name={label}
                min={min}
                max={max}
                step={step}
                info={hint}
                value={direct ? draft[key] : e[key]}
                on={(v) => {
                  edit({ ...draft, [key]: v })
                  setSent(false)
                }}
              />
            ))}
            <div className="ec-flex">
              <span>汇率制度</span>
              <select
                aria-label="汇率制度"
                value={direct ? draft.fxRegime : e.fxRegime}
                onChange={(ev) => {
                  edit({ ...draft, fxRegime: ev.target.value })
                  setSent(false)
                }}
              >
                {['自由浮动', '管理浮动', '汇率锚定'].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
          </fieldset>
          {direct ? (
            <>
              <button
                disabled={sent}
                className="btn primary"
                onClick={() => {
                  act((s) => setMoney(s, draft))
                  setSent(true)
                }}
              >
                <Send size={15} />
                {sent ? '本季决议已公布' : '公布货币决议'}
              </button>
              <p className="ec-note">利率立即公布，下一季度开始影响贷款。市场操作以现有资产与外储为限。</p>
            </>
          ) : (
            <>
              <p className="ec-note">
                委员会根据核心通胀、产出缺口和金融压力独立定息。
                {governs(g) ? '内阁每季可公开表达一次政策意向。' : '央行或沙盒模式可直接调控。'}
              </p>
              {governs(g) &&
                (e.guidance ? (
                  <p className="ec-alert">已公开呼吁{e.guidance > 0 ? '紧缩' : '宽松'}，等待央行独立决议。</p>
                ) : (
                  <div className="ec-flex">
                    <button className="btn" onClick={() => communicate(-1)}>
                      呼吁降息
                    </button>
                    <button className="btn" onClick={() => communicate(1)}>
                      呼吁紧缩
                    </button>
                  </div>
                ))}
            </>
          )}
        </section>
        <section className="card">
          <Head title="国债收益率曲线" icon={LineChart} />
          <Series labels={['隔夜', '1年', '3年', '5年', '10年', '30年']} values={yields} />
          <Pair label="房价指数">{num(e.housing, 2)}</Pair>
          <Pair label="住房抵押贷款">{num(e.mortgage)} 亿</Pair>
          <Pair label="外汇储备">{num(e.reserves)} 亿</Pair>
          <Pair label="即期汇率">{num(e.fx, 4)} 阿元 / 国际元</Pair>
          <Pair label="核心通胀偏离目标">{signed(e.core - e.target, 2)} 个百分点</Pair>
          <p className="ec-note">长债综合利率预期、负债率、金融压力与央行购债规模。中间期限用插值估算。</p>
        </section>
      </div>
      <section className="card">
        <Head title="商业银行监管报表" icon={Building2}>
          <Tabs tab={tab} set={setTab} items={['资产', '负债与权益']} />
        </Head>
        <div className="ec-scroll">
          <table>
            <thead>
              <tr>
                <th>亿元</th>
                {(tab === 0
                  ? ['总资产', '住房按揭', '其他贷款', '现金与债券', '不良率']
                  : ['负债总额', '存款', '同业及其他', '净资产', '权益比率']
                ).map((t) => (
                  <th key={t}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {balanceSheets.map(({ name, assets, loans, mortgage, equity, npl }, i) => {
                const liabilities = assets - equity,
                  deposits = liabilities * (0.81 - i * 0.08)
                return (
                  <tr key={name}>
                    <td>{name}</td>
                    {(!tab
                      ? [assets, mortgage, loans, assets - mortgage - loans]
                      : [liabilities, deposits, liabilities - deposits, equity]
                    ).map((v, j) => (
                      <td key={j}>{num(v)}</td>
                    ))}
                    <td>{rate(tab === 0 ? npl : (equity / assets) * 100, 2)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        <small>监管估算 · 按银行市场份额与风险偏好分摊系统资产负债。</small>
      </section>
    </>
  )
}

const regionMetrics = [
  ['income', '人均收入', ' 阿元'],
  ['approval', '政府支持率', '%'],
  ['pop', '常住人口', ' 万人'],
  ['urban', '城市化率', '%'],
  ['education', '高教普及率', '%'],
  ['old', '老龄化率', '%'],
  ['unemployment', '失业率', '%'],
  ['pressure', '地方财政压力', ' / 100'],
  ['gdp', '地区生产总值', ' 亿'],
] as const
function Society({ g }: PageProps) {
  const e = g.e
  const [idx, setIdx] = useState(0)
  const [r, setRegion] = useState(0)
  const [key, title, unit] = regionMetrics[idx]
  const focus = e.regional[r]
  const mult = (k: string) => (k === 'pop' ? 100 : 1)
  const wellbeing = [
    ['公共服务', e.services],
    ['社会稳定', e.stability],
    ['社会信任', e.trust],
    ['环境质量', e.environment],
  ] as const
  return (
    <>
      <Stats
        items={[
          ['常住人口', num(e.pop * 100) + ' 万', '城市化率 ' + rate(e.urban), UsersRound],
          ['65 岁以上人口', rate(e.old), '约 ' + num(e.pop * e.old) + ' 万人', HeartPulse],
          ['高教普及率', rate(e.education), '劳动参与率 ' + rate(e.participation), GraduationCap],
          ['收入基尼系数', num(e.gini, 3), '房价收入比 ' + num(e.afford) + ' 倍', Scale],
        ]}
      />
      <div className="ec-two">
        <section className="card">
          <Head title="地区差异" icon={Globe2}>
            <select aria-label="地区分布指标" value={idx} onChange={(ev) => setIdx(+ev.target.value)}>
              {regionMetrics.map(([, name], i) => (
                <option value={i} key={name}>
                  {name}
                </option>
              ))}
            </select>
          </Head>
          <Atlas
            values={e.regional.map((z) => z[key] * mult(key))}
            selected={r}
            onSelect={setRegion}
            formatValue={(v) => num(v) + unit}
            legendTitle={title}
          />
          <div className="ec-flex ec-soc">
            <small>年度人口变动率</small>
            <b>出生 {num(e.birth)}‰</b>
            <b>死亡 {num(e.death)}‰</b>
            <b>净迁入 {signed(e.migration)}‰</b>
          </div>
        </section>
        <section className="card">
          <Head title={regions[r].name + ' · ' + regions[r].industry} icon={Building2}>
            <select aria-label="当前地区" value={r} onChange={(ev) => setRegion(+ev.target.value)}>
              {regions.map((x, i) => (
                <option value={i} key={i}>
                  {x.name}
                </option>
              ))}
            </select>
          </Head>
          <small>{regions[r].cities.join('　·　')}</small>
          {regionMetrics.map(([k, n, u]) => (
            <Pair label={n} key={k}>
              {num(focus[k] * mult(k), k === 'income' ? 0 : 1)}
              {u}
            </Pair>
          ))}
        </section>
      </div>
      <div className="ec-two">
        <section className="card">
          <Head title="群体施政支持率" icon={MessagesSquare} />
          {classes.map((v, i) => (
            <div className="ec-frow" key={i}>
              <Pair label={v}>{rate(e.groups[i])}</Pair>
              <Bar value={e.groups[i]} color={colors[i]} />
            </div>
          ))}
        </section>
        <section className="card">
          <Head title="生活质量" icon={Leaf}>
            <small>满分 100</small>
          </Head>
          {wellbeing.map(([n, v], i) => (
            <div key={n} className="ec-frow">
              <Pair label={n}>{num(v)}</Pair>
              <Bar value={v} color={colors[i]} />
            </div>
          ))}
          <p className="ec-note">地方收入随产业表现和转移支付调整。工作机会与工资差异会影响跨区迁移。</p>
        </section>
      </div>
    </>
  )
}
const flagColors = [
  ['#174283', '#f1f5f8', '#9c2942'],
  ['#066f54', '#e9c845', '#fcfcf1'],
  ['#fffaed', '#3986c3', '#2f5f96'],
  ['#8a233e', '#e1c969', '#305b84'],
  ['#ee564b', '#fffef8', '#1a5b44'],
  ['#306fd1', '#eee', '#c34640'],
]
function Diplomacy({ g, act }: PageProps) {
  const e = g.e
  const [region, setRegion] = useState(0)
  const [i, set] = useState(0)
  const p = e.partners[i],
    c = countries[i]
  const eligible = governs(g) && e.diplomacy > 0 && p.visit !== g.q
  const orgs = ['全部', '北海共同体', '海峡能源论坛', '环洋经济联盟']
  const [confirm, request] = useState(false)
  return (
    <>
      <Stats
        items={[
          ['全球经济增速', rate(e.world, 2), '原材料指数 ' + num(e.material), Globe2],
          ['国际能源价格', num(e.energy, 2), '国际元 / 桶', Factory],
          [
            '货物与服务差额',
            signed(e.exports - e.imports, 0) + ' 亿',
            '进出口合计 ' + num(e.exports + e.imports, 0) + ' 亿',
            Ship,
          ],
          ['资本净流入', signed(e.capitalFlow, 0) + ' 亿', '汇率 ' + num(e.fx, 4) + ' 阿元', ArrowUpRight],
        ]}
      />
      <div className="ec-two">
        <section className="card">
          <Head title="贸易伙伴" icon={Globe2}>
            <select
              aria-label="国际组织筛选"
              value={region}
              onChange={(ev) => {
                const n = +ev.target.value
                setRegion(n)
                set(n ? countries.findIndex((country) => country[2] === orgs[n]) : 0)
                request(false)
              }}
            >
              {orgs.map((x, j) => (
                <option key={x} value={j}>
                  {x}
                </option>
              ))}
            </select>
          </Head>
          <small>双边贸易额 · 亿元折年</small>
          {countries.map(
            ([name, id, org], j) =>
              (!region || orgs[region] === org) && (
                <button
                  className={'ec-country' + (j === i ? ' on' : '')}
                  key={id}
                  onClick={() => {
                    set(j)
                    request(false)
                  }}
                >
                  <span
                    className="ec-flag"
                    style={{
                      background:
                        'linear-gradient(' +
                        (j % 2 ? 90 : 0) +
                        'deg,' +
                        flagColors[j][0] +
                        ' 33%, ' +
                        flagColors[j][1] +
                        ' 33% 66%, ' +
                        flagColors[j][2] +
                        ' 66%)',
                    }}
                  />
                  <div>
                    <b>{name}</b>
                    <small>{org}</small>
                  </div>
                  <div>
                    <b>{num(e.partners[j].trade)}</b>
                    <Bar value={(e.partners[j].trade / (e.imports + e.exports)) * 300} />
                  </div>
                  <ChevronRight size={16} />
                </button>
              ),
          )}
        </section>
        <section className="card">
          <Head title={c[0] + ' · ' + c[1]} icon={Landmark}>
            <small>外交行动 {e.diplomacy} / 2</small>
          </Head>
          <small>
            {c[3]}　·　{c[2]}
          </small>
          <Pair label="双边关系">{num(p.relations)} / 100</Pair>
          <Bar
            value={p.relations}
            color={p.relations >= 65 ? colors[1] : p.relations < 40 ? colors[4] : colors[0]}
          />
          <Pair label="实际经济增长">{rate(p.growth, 2)}</Pair>
          <Pair label="贸易份额">{rate((p.trade / (e.imports + e.exports)) * 100)}</Pair>
          <Pair label="进口关税">{p.fta ? '自贸协定 · 免税' : rate(e.tax[8])}</Pair>
          <Pair label="最近外交活动">{p.visit < 0 ? '暂无记录' : shortDate(p.visit)}</Pair>
          <p className="ec-note">
            正式访问可提升 8 点关系。关系达到 65 可签署自贸协定，扩大双边贸易并免除关税。若关系跌破
            34，对方将退出。
          </p>
          <div className="ec-flex">
            <button
              className="btn primary"
              disabled={!eligible}
              onClick={() => {
                request(false)
                act((s) => visit(s, i))
              }}
            >
              <Plane size={16} />
              正式访问
            </button>
            <button
              className="btn"
              disabled={!eligible || (!p.fta && p.relations < 65)}
              onClick={() => {
                if (p.fta && !confirm) {
                  request(true)
                  return
                }
                act((s) => visit(s, i, true))
                request(false)
              }}
            >
              {p.fta ? (confirm ? '确认中止 · 关系 −15' : '中止协定') : '签署自贸协定'}
            </button>
          </div>
          <p className="ec-note">
            {!governs(g)
              ? '外交代表权由内阁行使。'
              : p.visit === g.q
                ? '本季已与该国进行外交活动。'
                : e.diplomacy
                  ? '每季可对两个国家各采取一项行动。'
                  : '本季外交行动已用尽。'}
          </p>
        </section>
      </div>
    </>
  )
}
const pages: Record<string, typeof Macro> = {
  经济分析: Macro,
  财政预算: Treasury,
  中央银行: Monetary,
  社会人口: Society,
  对外关系: Diplomacy,
}
export function EconPage(props: PageProps) {
  const Component = pages[props.page] ?? Macro
  return (
    <div className="ec-wrap">
      <Component
        {...props}
        key={props.page + '-' + (Component === Macro ? '' : props.g.q) + '-' + props.g.mode}
      />
    </div>
  )
}
