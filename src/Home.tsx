import { premiere } from './soundtrack'
import { useState, useEffect, useMemo, type ReactNode } from 'react'
import {
  ArrowRight,
  ArrowUp,
  UsersRound,
  GraduationCap,
  Landmark,
  Map as MapIcon,
  Vote,
  ChevronDown,
  Play,
  X,
  Menu,
  RotateCcw,
  Pause,
  Globe2,
  Eye,
  Flag,
  Building2,
  ChevronRight,
} from 'lucide-react'
import { StarSeal } from './Appearance'
import { provinces, districts } from './atlasData'
import { regions } from './world'
import { create, date, step, respond, scenario, billFor } from './game'
import { countBallots, parties, propose, debate, controlled } from './politics'
import { Seats } from './Seats'
import { modes, type Game, type Mode } from './types'
import '@fontsource/cinzel/latin-500.css'
import './home.css'

const locations = [
  [462, 281],
  [463, 112],
  [243, 152],
  [182, 264],
  [400, 209],
  [304, 350],
  [427, 379],
  [535, 197],
  [689, 125],
  [731, 214],
  [610, 302],
  [791, 368],
]
const routes = [
  [0, 1],
  [0, 3],
  [0, 6],
  [0, 7],
  [0, 8],
  [0, 9],
  [0, 11],
  [2, 1],
  [5, 6],
  [9, 11],
  [3, 2],
  [8, 9],
]
function Chart() {
  const [active, select] = useState<number>()
  const r = active !== undefined ? regions[active] : null
  return (
    <div className="cartography">
      <svg viewBox="0 0 1000 520" role="group" aria-label="阿尔特拉共和国互动地图">
        <g fill="none" stroke="#e3c282" strokeWidth=".75" opacity=".4" transform="translate(492,269)">
          {[304, 315, 320, 415, 421].map((n) => (
            <circle key={n} r={n} strokeDasharray={n === 315 ? '1 4' : ''} />
          ))}
          {Array.from({ length: 120 }, (_, i) => (
            <path
              key={i}
              d={i % 5 ? 'M0 315v5' : 'M0 305v23'}
              strokeWidth={i % 5 ? 0.8 : 1.6}
              transform={'rotate(' + i * 3 + ')'}
            />
          ))}
        </g>
        <image href="/relief.webp" width={1000} height={520} />
        <g transform="scale(.25)">
          {provinces.map((d, i) => (
            <path
              key={i}
              className="plate"
              d={d}
              fill={active === i ? '#f2ce8155' : 'transparent'}
              stroke="#f4d38ecc"
              strokeWidth={active === i ? 6 : 3.4}
              tabIndex={0}
              role="button"
              aria-label={regions[i].name + '地区'}
              onClick={() => select(i)}
              onKeyDown={(e) => {
                if (['Enter', ' '].includes(e.key)) {
                  e.preventDefault()
                  select(i)
                }
              }}
            />
          ))}
        </g>
        <g pointerEvents="none">
          {routes.map(([i, j]) => {
            const [x, y] = locations[i],
              [a, b] = locations[j]
            const d =
              'M' +
              x +
              ' ' +
              y +
              'Q' +
              (x + a) / 2 +
              ' ' +
              ((y + b) / 2 - Math.abs(a - x) * 0.28 - 20) +
              ' ' +
              a +
              ' ' +
              b
            return (
              <g key={d}>
                <path
                  d={d}
                  stroke="#f7cf87"
                  strokeOpacity=".64"
                  fill="none"
                  strokeDasharray="4 4"
                  strokeWidth=".95"
                />
                <path
                  className="routeTrail"
                  d={d}
                  stroke="#fff3bd"
                  strokeWidth="1.7"
                  fill="none"
                  strokeDasharray="9 500"
                  style={{ animationDelay: -i - j * 0.4 + 's' }}
                />
              </g>
            )
          })}
          {locations.map(([x, y], i) => (
            <g key={i} transform={'translate(' + x + ',' + y + ')'}>
              <circle r={i ? 6 : 14} fill="#103336" stroke="#ffdd96" strokeWidth={i ? 1.5 : 2} />
              {i === 0 ? (
                <>
                  <path fill="#ffe7a3" d="M0-11 2.6-3.4 10-3 4 1.7 6 9 0 4.8-6 9-4 1.7-10-3-2.6-3.4Z" />
                  <circle className="capitalRing" r="18" fill="none" stroke="#ffd77f" strokeWidth="2" />
                </>
              ) : (
                <circle r={2.8} fill="#fff4ca" />
              )}
              <text y={i ? -14 : -26} className={i ? '' : 'plateCapital'} textAnchor="middle">
                {regions[i].name}
              </text>
            </g>
          ))}
          <g className="chartRose" transform="translate(905,62)" fill="#f8d491">
            <circle r="27" fill="none" stroke="currentColor" strokeWidth=".85" />
            <path d="M0-38 8-5 30 0 8 5 0 38-8 5-30 0-8-5Z" />
            <path fill="#15363a" d="M0-35V0H25L7-4ZM0 35V0H-25L-7 4Z" />
            <text y="-45" textAnchor="middle">
              N
            </text>
          </g>
        </g>
      </svg>
      {r && (
        <div className="atlasInfo" aria-live="polite">
          <b>
            {r.name} · {r.capital}
          </b>
          <span>
            {Math.round(r.pop * 100)} 万人　{r.industry} · 支柱产业
          </span>
          <span>人均年收入　{r.income.toLocaleString('zh-CN')} 元</span>
          <button aria-label="关闭地区资料" onClick={() => select(undefined)}>
            <X size={17} />
          </button>
        </div>
      )}
    </div>
  )
}
function Parliament() {
  const p = useMemo(() => create().p, [])
  const [chosen, choose] = useState(p.coalition)
  const seats = chosen.reduce((s, i) => s + p.seats[i], 0)
  return (
    <div className="desk">
      <Seats seats={p.seats} />
      <div className="partyPicks">
        {parties.map((party, i) => (
          <button
            key={i}
            aria-pressed={chosen.includes(i)}
            onClick={() => choose(chosen.includes(i) ? chosen.filter((k) => k !== i) : [...chosen, i])}
          >
            <i style={{ background: party.color }} />
            {party.name}
            <b>{p.seats[i]}</b>
          </button>
        ))}
      </div>
      <div className="tally" aria-live="polite">
        <span>已选 {seats} 席</span>
        {seats >= 91 ? '达到多数线 · 还需各党接受协议' : '距离多数还差 ' + (91 - seats) + ' 席'}
      </div>
    </div>
  )
}
function Forecast() {
  const [years, set] = useState(5)
  const [a, b] = useMemo(() => {
    const g = create()
    respond(g, 0, false)
    return [scenario(g, null, years * 4), scenario(g, 8, years * 4)]
  }, [years])
  const lines = [a, b].map((g) => g.history.map((e) => e.afford))
  const lo = Math.min(...lines.flat()) - 0.12,
    hi = Math.max(...lines.flat()) + 0.12
  return (
    <div className="desk">
      <div className="tally">
        房价收入比 · 倍
        <div>
          {[1, 5, 10].map((n) => (
            <button key={n} aria-pressed={years === n} onClick={() => set(n)}>
              {n} 年
            </button>
          ))}
        </div>
      </div>
      <svg viewBox="0 0 500 155" width="100%" aria-label="住房改革前后房价收入比预测">
        {[0, 1, 2, 3].map((i) => (
          <path key={i} stroke="#496862" d={'M10 ' + (16 + i * 41) + 'h480'} strokeDasharray="3 5" />
        ))}
        {lines.map((line, i) => (
          <polyline
            key={i}
            fill="none"
            strokeWidth={3}
            stroke={i ? '#eec489' : '#64cabb'}
            strokeDasharray={i ? '' : '6 6'}
            points={line
              .map((v, j) =>
                [12 + (476 * j) / (line.length - 1), 148 - (141 * (v - lo)) / (hi - lo)].join(','),
              )
              .join(' ')}
          />
        ))}
      </svg>
      <div className="prediction">
        {[a, b].map(({ e }, i) => (
          <div key={i}>
            <span>{i ? '公共住房计划' : '现行政策'}</span>
            <b>{e.afford.toFixed(2)} 倍</b>债务率 {((e.debt * 100) / e.gdp).toFixed(2)}%
          </div>
        ))}
      </div>
    </div>
  )
}
function Election() {
  const result = useMemo(() => {
    const g = create()
    respond(g, 0, false)
    propose(g, billFor(8))
    while (g.q < 8) {
      if (g.q === 7) debate(g, controlled(g), 0)
      step(g)
    }
    return g.p.elections.at(-1)!
  }, [])
  const [count, set] = useState(32),
    [running, run] = useState(false)
  useEffect(() => {
    if (!running) return
    if (count === 96) {
      run(false)
      return
    }
    const t = setTimeout(() => set(count + 1), 92)
    return () => clearTimeout(t)
  }, [running, count])
  const tally = countBallots(result.system, result.threshold, result.districts.slice(0, count))
  return (
    <div className="desk">
      <div className="tally">
        <span>已报 {count} / 96 区</span>
        <button
          onClick={() => {
            if (count === 96) set(0)
            run(!running)
          }}
        >
          {running ? <Pause size={14} /> : count === 96 ? <RotateCcw size={14} /> : <Play size={14} />}
          {running ? '暂停' : count === 96 ? '重播' : '模拟开票'}
        </button>
      </div>
      <svg viewBox="0 0 4000 2080" width="100%" aria-label="分区计票地图">
        {districts.map((d, i) => (
          <path
            d={d}
            key={i}
            stroke="#0c2d32"
            strokeWidth="4"
            fill={i < count ? parties[result.districts[i].winner].color : '#48605f'}
          />
        ))}
      </svg>
      <input
        aria-label="演示开票进度"
        type="range"
        min="0"
        max="96"
        value={count}
        onChange={(e) => {
          run(false)
          set(+e.target.value)
        }}
      />
      <div className="partyPicks">
        {parties.map((p, i) => (
          <span key={i}>
            <i style={{ background: p.color }} />
            {p.name}
            <b>{tally.seats[i]}</b>
          </span>
        ))}
      </div>
    </div>
  )
}
const sections = [
  [
    'parliament',
    '国会政治',
    'PARLIAMENT',
    '你的多数，只有三席余量。',
    '公民联盟与绿洲党共有 94 席。要是一个盟友转身离开，你会向谁伸出橄榄枝？',
    '点击党名，试组一个拥有 91 席的联盟。',
    Parliament,
  ],
  [
    'lab',
    '政策推演',
    'POLICY LAB',
    '一把钥匙，谁来买单？',
    '扩建公共住房能减轻年轻家庭的负担，却也可能推高国家债务。把时间往前拨，看看两条路线如何分岔。',
    '切换预测年限，比较相同外部环境下的两种选择。',
    Forecast,
  ],
  [
    'night',
    '选举之夜',
    'ELECTION NIGHT',
    '九十六个选区，一夜揭晓。',
    '从维兰的商业街到星屿的渔港，每张选票都在重新划定权力的边界。谁能在计票结束后，争取到组阁的机会？',
    '回放一场 2028 年模拟大选。名单席随计票进度估算。',
    Election,
  ],
] as const
const roles = [
  [Landmark, '共和国总理', '在内阁与议会间争取支持。你签署的每项改革，都会写进下一季的财政报表。'],
  [Flag, '政党主席', '提名候选人，走进电视辩论。无论在朝在野，都带着你的政党走进下一届国会。'],
  [Building2, '中央银行行长', '在物价、就业和金融风险之间权衡，独立决定下个季度的利率。'],
  [Globe2, '沙盒推演者', '调整全球需求、能源价格和政党声望，观察一次冲击如何穿过整个国家。'],
  [Eye, '历史观察员', '让政府、政党和央行自主决策。翻阅历年简报，追踪共和国的兴衰。'],
] as const
const stats = [
  [UsersRound, '4,532', '万', '全国人口'],
  [MapIcon, '12', '', '行政区'],
  [Vote, '96', '', '选区'],
  [Landmark, '180', '', '国会议席'],
] as const
function Chapter({
  n,
  en,
  title,
  copy,
  helper,
  children,
}: {
  n: string
  en: string
  title: string
  copy: string
  helper: string
  children: ReactNode
}) {
  return (
    <>
      <div className="chapterCopy">
        <div className="republicKicker">
          {n}　/　{en}
        </div>
        <h2>{title}</h2>
        <p>{copy}</p>
        <div className="chapterNote">{helper}</div>
      </div>
      {children}
    </>
  )
}
export default function Home({ saved, start }: { saved?: Game; start: (m: Mode) => void }) {
  const [menu, show] = useState(false),
    [role, choose] = useState(0)
  const [Icon, who, what] = roles[role]
  const jump = (s: string) => {
    show(false)
    document
      .getElementById('intro-' + s)
      ?.scrollIntoView({
        behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
      })
  }
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.key === 'Escape') show(false)
    }
    document.addEventListener('keydown', f)
    return () => document.removeEventListener('keydown', f)
  }, [])
  return (
    <div className="portal">
      <div className="front" id="intro-home">
        <div className="masthead">
          <div className="portalBrand">
            <StarSeal />
            <span>ALTERA</span>
          </div>
          <div className={'siteNav' + (menu ? ' visible' : '')}>
            <button onClick={() => jump('home')} className="here">
              共和国
            </button>
            {sections.map(([id, title]) => (
              <button key={id} onClick={() => jump(id)}>
                {title}
              </button>
            ))}
            <button onClick={() => jump('roles')}>游戏模式</button>
          </div>
          <a className="guideLink" href="#tutorial">
            <GraduationCap size={19} />
            新手引导
          </a>
          <button
            className="portalMenu"
            aria-label="导航菜单"
            aria-expanded={menu}
            onClick={() => show(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
        <div className="scene">
          <div className="pitch">
            <div className="republicKicker">
              <i />
              现代国家治理模拟
            </div>
            <h1>ALTERA</h1>
            <div className="submark">
              <i />
              THE REPUBLIC
              <i />
            </div>
            <p>
              一个国家，四千五百万人。
              <br />
              每一个决定，都将成为历史。
            </p>
            <div className="launchRow">
              <a className="launch" href="#overview">
                {saved ? '继续游戏' : '开始执政'}
                <ArrowRight size={19} />
              </a>
              <a className="viewFilm" onClick={premiere} href="#pv">
                <Play size={16} fill="currentColor" />
                观看宣传片
              </a>
            </div>
            {saved && (
              <div className="resumeLabel">
                {date(saved.q)}　·　{saved.mode}模式
              </div>
            )}
          </div>
          <Chart />
        </div>
        <div className="factLine">
          {stats.map(([Symbol, n, unit, label]) => (
            <div key={label}>
              <Symbol />
              <div>
                <strong>{n}</strong>
                {unit}
                <span>{label}</span>
              </div>
            </div>
          ))}
        </div>
        <button className="dive" onClick={() => jump('parliament')}>
          探索共和国
          <ChevronDown size={16} />
        </button>
      </div>
      {sections.map(([id, , en, title, copy, helper, Visual], i) => (
        <section className="storySection" id={'intro-' + id} key={id}>
          <Chapter n={'0' + (i + 1)} {...{ en, title, copy, helper }}>
            <Visual />
          </Chapter>
        </section>
      ))}
      <section className="rolesSection" id="intro-roles">
        <div className="republicKicker">04　/　GAME MODES</div>
        <h2>你将以何种身份，走进共和国？</h2>
        <div className="chooseRole">
          {roles.map(([I], i) => (
            <button key={i} aria-pressed={role === i} onClick={() => choose(i)}>
              <I size={20} />
              {modes[i]}模式
            </button>
          ))}
        </div>
        <div className="bio">
          <Icon size={31} />
          <h3>{who}</h3>
          <p>{what}</p>
        </div>
        {saved ? (
          <>
            <a className="launch" href="#overview">
              回到当前进度 <ArrowRight size={17} />
            </a>
            <p>可在游戏设置中更换身份。</p>
          </>
        ) : (
          <button className="launch" onClick={() => start(modes[role])}>
            以{modes[role]}模式开始 <ChevronRight size={17} />
          </button>
        )}
      </section>
      <footer>
        <div className="portalBrand">
          <StarSeal />
          ALTERA
        </div>
        <span>阿尔特拉共和国为虚构国家，模拟数据仅供游戏体验。</span>
        <button onClick={() => jump('home')}>
          返回顶部 <ArrowUp size={16} />
        </button>
      </footer>
    </div>
  )
}
