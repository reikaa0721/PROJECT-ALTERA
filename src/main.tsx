import { Guidebook } from './Guidebook'
import { Checkpoints } from './Checkpoints'
import { paths, zhCN } from './locale'
import { Press } from './Press'
import { Future } from './Future'
import { serialize, parseArchive, download } from './transfer'
import { useEffect, useState, useRef } from 'react'
import Tutorial from './Tutorial'
import {
  Archive as Box,
  Bell,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronRight,
  ChevronsRight,
  CircleHelp,
  Database,
  FastForward,
  FlaskConical,
  Globe2,
  Landmark,
  LayoutDashboard,
  Map,
  Menu,
  Newspaper,
  Palette,
  Pause,
  Play,
  Save,
  Settings,
  UsersRound,
  Vote,
  Wallet,
  X,
  Building2,
  PanelLeftClose,
  PanelLeftOpen,
  UserRound,
} from 'lucide-react'
import { create, date, issues, step, log } from './game'
import { modes, type Game } from './types'
import { Dashboard, Geography, Issue } from './Dashboard'
import { Archive, Country, Article, Lab } from './Research'
import { PoliticsPage } from './PoliticsPage'
import { EconPage } from './EconPage'
import { controlled, parties, hasControl } from './politics'
import { autosave, save, slots, type Slot } from './storage'

import { Appearance, Wordmark } from './Appearance'
import { choices, themes, ThemeContext, useTheme, type Theme } from './themes'

const navigation = [
  ['国家事务', ['国家总览', LayoutDashboard], ['国家地图', Map], ['国会政治', Landmark], ['选举中心', Vote]],
  [
    '治理部门',
    ['经济分析', ChartNoAxesCombined],
    ['财政预算', Wallet],
    ['中央银行', Building2],
    ['社会人口', UsersRound],
    ['对外关系', Globe2],
  ],
  ['信息与研究', ['新闻中心', Newspaper], ['政策实验室', FlaskConical], ['历史档案', Box]],
] as const
const pages: string[] = paths.map((key) => zhCN.pages[key])
const routePaths: readonly string[] = paths
const current = () => pages[routePaths.indexOf(location.hash.slice(1))] ?? pages[0]
const descriptions = [
  '担任当届政府首脑，管理内阁、财政、外交，推动立法。选举后接任新政府。',
  '领导指定政党，安排竞选、参与组阁、提出法案。',
  '独立决定利率、信贷与汇率政策，由内阁负责财政。',
  '兼任政府与央行，并可直接调整经济环境和政党声望。',
  '由各机构自行决策。可随时暂停、查看档案和推演政策。',
]
function Setup({
  g,
  update,
  restart,
  appearance,
}: {
  appearance: ReturnType<typeof useTheme>
  g: Game
  update: (g: Game) => void
  restart: (g: Game) => void
}) {
  const [textSize, sizeChange] = useState(Number(document.documentElement.classList.contains('readable')))
  const [mode, set] = useState(g.mode),
    [player, pick] = useState(g.player),
    [seed, change] = useState(String(g.seed))
  const [world, setWorld] = useState(g.e.world),
    [energy, setEnergy] = useState(g.e.energy),
    [rating, setRating] = useState(g.p.ratings)
  return (
    <div className="stack">
      <div className="between">
        <h3>文字大小</h3>
        <div className="tabs">
          {['标准', '大号'].map((size, i) => (
            <button
              key={size}
              onClick={() => {
                document.documentElement.classList.toggle('readable', !!i)
                sizeChange(i)
                try {
                  localStorage.setItem('altera-text', String(i))
                } catch {
                  /* session only */
                }
              }}
              aria-pressed={i === textSize}
              className={i === textSize ? 'active' : ''}
            >
              {size}
            </button>
          ))}
        </div>
      </div>
      <label className="themeSelect">
        界面主题
        <select
          aria-label="切换界面主题"
          value={appearance.theme}
          onChange={(e) => appearance.choose(e.target.value as Theme)}
        >
          {choices.map((id) => (
            <option value={id} key={id}>
              {themes[id].name}
            </option>
          ))}
        </select>
      </label>
      <h3>选择身份</h3>
      <div className="tabs">
        {modes.map((m) => (
          <button key={m} className={mode === m ? 'active' : ''} onClick={() => set(m)}>
            {m}
          </button>
        ))}
      </div>
      <div className="note">{descriptions[modes.indexOf(mode)]}</div>
      {mode === '政党' && (
        <select value={player} onChange={(e) => pick(+e.target.value)}>
          {g.p.names.map((n, i) => (
            <option key={n} value={i}>
              {n}
            </option>
          ))}
        </select>
      )}
      {mode === '沙盒' && (
        <>
          <label className="between">
            全球增长 {world.toFixed(1)}%{' '}
            <input
              type="range"
              min="-8"
              max="10"
              step=".1"
              value={world}
              onChange={(e) => setWorld(+e.target.value)}
            />
          </label>
          <label className="between">
            能源价格 {energy.toFixed(0)}
            <input
              type="range"
              min="30"
              max="180"
              value={energy}
              onChange={(e) => setEnergy(+e.target.value)}
            />
          </label>
          {rating.map((r, i) => (
            <label className="between" key={i}>
              {g.p.names[i]} · 声望 {Math.round(r)}
              <input
                type="range"
                min="10"
                max="95"
                value={r}
                onChange={(e) => setRating(rating.map((v, j) => (i === j ? +e.target.value : v)))}
              />
            </label>
          ))}
        </>
      )}
      <button
        className="btn primary"
        onClick={() => {
          const w = structuredClone(g)
          w.mode = mode
          w.player = player
          if (mode === '沙盒') {
            w.e.world = world
            w.e.energy = energy
            w.p.ratings = rating
            log(
              w,
              '沙盒调整',
              '全球增长 ' + world.toFixed(1) + '%，能源价格 ' + energy.toFixed(1) + '，政党声望已更新。',
              '系统',
            )
          }
          update(w)
        }}
      >
        应用到当前游戏
      </button>
      <hr />
      <h3>从 2026 年开始新局</h3>
      <label className="between">
        随机种子
        <input type="number" min="0" max="4294967295" value={seed} onChange={(e) => change(e.target.value)} />
      </label>
      <small className="muted">将备份当前进度并使用上方身份新建世界。沙盒参数可在开局后调整。</small>
      <button
        disabled={!seed || !Number.isInteger(+seed) || +seed < 0 || +seed > 4294967295}
        className="btn"
        onClick={() => restart(create(+seed, mode, player))}
      >
        备份并新建游戏
      </button>
    </div>
  )
}
function Saves({
  g,
  load,
  close,
  toast,
}: {
  g: Game
  load: (g: Game) => void
  close: () => void
  toast: (msg: string) => void
}) {
  const [list, set] = useState<Slot[]>([]),
    [name, change] = useState('')
  const [error, fail] = useState('')
  const file = useRef<HTMLInputElement>(null)
  const refresh = () =>
    slots()
      .then(set)
      .catch(() => toast('存档读取失败'))
  useEffect(() => {
    void refresh()
  }, [])
  return (
    <div className="stack">
      <p>游戏在此浏览器自动保存。创建独立存档后可从同一季度尝试不同方案。</p>
      <div className="flex">
        <input
          aria-label="新存档名称"
          placeholder={date(g.q) + ' · ' + g.mode}
          maxLength={30}
          value={name}
          onChange={(e) => change(e.target.value)}
        />
        <button
          className="btn primary"
          onClick={() =>
            save(name.trim() || date(g.q) + ' · ' + g.mode, g)
              .then(() => {
                toast('独立存档已保存')
                close()
              })
              .catch(() => toast('保存失败，请检查浏览器空间'))
          }
        >
          <Save size={16} />
          创建存档
        </button>
      </div>
      <div className="flex">
        <button
          className="btn"
          onClick={() => download(serialize(g), 'Altera-' + g.seed + '-Q' + g.q + '.json')}
        >
          导出当前世界
        </button>
        <button className="btn" onClick={() => file.current?.click()}>
          导入存档文件
        </button>
        <input
          ref={file}
          hidden
          type="file"
          accept=".json"
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (!f) return
            fail('')
            try {
              if (f.size > 32 * 1024 * 1024) throw Error()
              const data = parseArchive(await f.text())
              await save('导入 · ' + date(data.q), data)
              await refresh()
            } catch {
              fail('无法导入。请使用 32 MB 以内、版本 1 的完整世界文件。')
            }
          }}
        />
      </div>
      {error && (
        <p role="alert" className="error">
          {error}
        </p>
      )}
      <Checkpoints list={list} g={g} load={load} refresh={refresh} fail={fail} />
      <small className="muted">
        读取前自动备份当前进度。世界种子 {g.seed} · 模型 v{g.version}
      </small>
    </div>
  )
}
export default function App({
  initial,
  local,
  onWorld,
  guided,
}: {
  initial: Game
  local: boolean
  onWorld: (g: Game) => void
  guided: boolean
}) {
  const [coach, setCoach] = useState(() => {
    try {
      return guided || localStorage.getItem('altera-coach-enabled') === '1'
    } catch {
      return guided
    }
  })
  function coachToggle(enabled: boolean) {
    open('')
    setCoach(enabled)
  }
  useEffect(() => {
    if (guided) coachToggle(true)
  }, [guided])
  useEffect(() => {
    try {
      localStorage.setItem('altera-coach-enabled', coach ? '1' : '0')
    } catch {}
  }, [coach])
  useEffect(() => {
    if (coach) run(0)
  }, [coach])
  const [g, replace] = useState(initial),
    [page, setPage] = useState<string>(current),
    [panel, show] = useState(''),
    [speed, run] = useState(0),
    [drawer, menu] = useState(false),
    [slim, collapse] = useState(false),
    [status, toast] = useState(''),
    [saved, ok] = useState(local),
    [seen, read] = useState(0),
    [session, reset] = useState(0)
  const appearance = useTheme()
  const dialog = useRef<HTMLDialogElement>(null)
  const nav = useRef<HTMLElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (!drawer) return
    const wide = window.matchMedia('(min-width:1025px)')
    const close = () => {
      menu(false)
      trigger.current?.focus()
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close()
    }
    nav.current?.querySelector<HTMLButtonElement>('[aria-current]')?.focus()
    document.addEventListener('keydown', escape)
    wide.addEventListener('change', close)
    return () => {
      document.removeEventListener('keydown', escape)
      wide.removeEventListener('change', close)
    }
  }, [drawer])
  function open(s: string) {
    run(0)
    menu(false)
    show(s)
    if (s) toast('')
  }
  function go(s: string) {
    const hash = '#' + paths[pages.indexOf(s)]
    if (location.hash !== hash) history.pushState(null, '', hash)
    setPage(s)
    if (drawer) requestAnimationFrame(() => document.querySelector('main')?.focus({ preventScroll: true }))
    show('')
    menu(false)
    window.scrollTo(0, 0)
    if (s === '新闻中心') read(g.news.length)
  }
  useEffect(() => {
    const pop = () => {
      setPage(current())
      open('')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', pop)
    return () => window.removeEventListener('hashchange', pop)
  }, [])
  useEffect(() => {
    document.title = page + ' · ALTERA: The Republic'
  }, [page])
  function apply(w: Game) {
    w.history[w.q] = structuredClone(w.e)
    replace(w)
  }
  function act(fn: (w: Game) => void) {
    const w = structuredClone(g)
    fn(w)
    apply(w)
    if (w.news.length > g.news.length && w.q === g.q) toast(w.news.at(-1)!.title)
  }
  function next() {
    const w = structuredClone(g)
    step(w)
    apply(w)
    if (w.p.forming && hasControl(w)) {
      open('组阁期')
    }
  }
  useEffect(() => {
    if (speed) {
      const t = setTimeout(next, speed === 1 ? 3000 : 600)
      return () => clearTimeout(t)
    }
  }, [g, speed])
  useEffect(() => {
    if (panel) {
      dialog.current?.showModal()
      dialog.current?.scrollTo(0, 0)
    } else dialog.current?.close()
  }, [panel])
  useEffect(() => {
    if (status) {
      const t = setTimeout(() => toast(''), 2600)
      return () => clearTimeout(t)
    }
  }, [status])
  useEffect(() => {
    let stale = false
    onWorld(g)
    autosave(g)
      .then(() => {
        if (!stale) ok(true)
      })
      .catch(() => {
        if (!stale) ok(false)
      })
    return () => {
      stale = true
    }
  }, [g])
  async function load(w: Game) {
    try {
      await save('自动备份 · ' + date(g.q), g, true)
      apply(w)
      reset((n) => n + 1)
      go('国家总览')
      read(0)
      toast('已切换世界进度')
    } catch {
      toast('备份失败，未覆盖当前进度')
    }
  }
  const props = { g, page, go, act, open }
  const event = panel.startsWith('事件'),
    article = panel.startsWith('新闻'),
    index = Number(panel.slice(2))
  const leader = controlled(g),
    pm = g.p.governments.at(-1)?.pm || g.p.leaders[leader]
  const who =
    g.mode === '政党'
      ? g.p.leaders[leader]
      : g.mode === '央行'
        ? '中央银行'
        : g.mode === '观察者'
          ? '国家观察员'
          : pm
  const role =
    g.mode === '政党'
      ? g.p.names[leader]
      : g.mode === '央行'
        ? '行长'
        : g.mode === '观察者'
          ? '观察者模式'
          : g.p.forming
            ? '看守总理'
            : '共和国总理'
  return (
    <ThemeContext.Provider value={appearance.theme}>
      <div className={'app' + (slim ? ' slim' : '') + (drawer ? ' expanded' : '')}>
        {drawer && <button className="shade" onClick={() => menu(false)} aria-label="收起菜单" />}
        <aside id="navigation" ref={nav} aria-label="部门导航">
          <button className="brand" aria-label="ALTERA 国家总览" onClick={() => go('国家总览')}>
            <Wordmark theme={appearance.theme} />
          </button>
          <nav>
            {navigation.map(([group, ...items]) => (
              <div key={group}>
                <small>{group}</small>
                {items.map(([s, Icon]) => (
                  <button
                    key={s}
                    title={s}
                    aria-current={s === page ? 'page' : undefined}
                    className={s === page ? 'active' : ''}
                    onClick={() => go(s)}
                  >
                    <Icon />
                    <span>{s}</span>
                  </button>
                ))}
              </div>
            ))}
          </nav>
          <div className="bottomNav">
            <button title="存档管理" onClick={() => open('存档管理')}>
              <Database />
              <span>存档管理</span>
            </button>
            <button title="游戏设置" onClick={() => open('游戏设置')}>
              <Settings />
              <span>游戏设置</span>
            </button>
          </div>
          <button className="profile" onClick={() => open('游戏设置')}>
            {who === parties[leader].leader ? <i className={'portrait face' + leader} /> : <UserRound />}
            <span>
              {who}
              <small>{role}</small>
            </span>
            <ChevronRight size={16} />
          </button>
        </aside>
        <div className="workspace" inert={drawer}>
          <header>
            <button
              className="icon hamburger"
              ref={trigger}
              aria-controls="navigation"
              aria-expanded={drawer}
              onClick={() => {
                menu(true)
                run(0)
              }}
              data-coach="sidebar"
              aria-label="打开菜单"
            >
              <Menu />
            </button>
            <button className="icon sidebarToggle" onClick={() => collapse(!slim)} aria-label="切换侧栏">
              {slim ? <PanelLeftOpen size={19} /> : <PanelLeftClose size={19} />}
            </button>
            <button className="country" onClick={() => open('国家档案')}>
              <img src="/flag.svg" width="32" alt="国旗" />
              <span>阿尔特拉共和国</span>
              <ChevronDown size={15} />
            </button>
            <button className="mode" onClick={() => open('游戏设置')}>
              {g.mode}模式
            </button>
            <div className="controls">
              <button title="长期托管" className="date" onClick={() => open('长期托管')}>
                <CalendarDays size={17} />
                <span className="dateFull">{date(g.q)}</span>
                <span className="dateShort">
                  {2026 + Math.floor(g.q / 4)} Q{(g.q % 4) + 1}
                </span>
                <ChevronDown size={13} />
              </button>
              <div className="player">
                {[Pause, Play, FastForward].map((Icon, i) => (
                  <button
                    key={i}
                    title={['暂停', '自动推进', '快速推进'][i]}
                    aria-pressed={speed === i}
                    onClick={() => run(i)}
                  >
                    <Icon size={15} fill="currentColor" />
                  </button>
                ))}
              </div>
              <button
                data-coach="advance"
                className="btn primary step"
                onClick={() => {
                  run(0)
                  next()
                }}
              >
                推进季度 <ChevronsRight size={17} />
              </button>
            </div>
            <div className="extras">
              <button
                className="icon help"
                data-coach="guides"
                aria-label="游戏指南"
                onClick={() => open('游戏指南')}
              >
                <CircleHelp size={20} />
              </button>
              <button className="icon bell" aria-label="消息中心" onClick={() => go('新闻中心')}>
                <Bell size={20} />
                {seen < g.news.length && <i />}
              </button>
            </div>
          </header>
          <main id="main" tabIndex={-1}>
            <div className="title">
              <h1>{page}</h1>
              <div className="flex">
                <span className={'saving' + (saved ? '' : ' error')}>
                  {saved ? '已自动保存' : '本地存储不可用'}
                </span>
                <button
                  aria-label="界面主题"
                  title="界面主题"
                  className="btn themeToggle"
                  onClick={() => open('界面主题')}
                >
                  <Palette size={16} />
                  <span>界面主题</span>
                </button>
                <button className="btn" onClick={() => open('存档管理')}>
                  <Save size={15} />
                  保存进度
                </button>
              </div>
            </div>
            <div className="screen" key={page + session}>
              {page === '国家总览' ? (
                <Dashboard {...props} />
              ) : page === '国家地图' ? (
                <Geography {...props} />
              ) : page === '新闻中心' ? (
                <Press {...props} />
              ) : page === '历史档案' ? (
                <Archive {...props} />
              ) : page === '政策实验室' ? (
                <Lab {...props} />
              ) : page === '国会政治' || page === '选举中心' ? (
                <PoliticsPage {...props} />
              ) : (
                <EconPage {...props} />
              )}
            </div>
          </main>
        </div>
        {coach && (
          <Tutorial
            key={session}
            g={g}
            page={page}
            go={go}
            panel={panel}
            open={open}
            close={() => coachToggle(false)}
          />
        )}
        <dialog
          ref={dialog}
          aria-label={panel}
          onCancel={() => open('')}
          onClick={(e) => {
            if (e.target === dialog.current) open('')
          }}
        >
          {panel && (
            <div className="modal">
              <div className="between">
                <h2>{event ? issues[index][0] : article ? g.news[index].title : panel}</h2>
                <button aria-label="关闭" className="icon" onClick={() => open('')}>
                  <X size={20} />
                </button>
              </div>
              {panel === '界面主题' ? (
                <Appearance {...appearance} close={() => open('')} />
              ) : panel === '长期托管' ? (
                <Future g={g} load={load} />
              ) : event ? (
                <Issue {...props} index={index} />
              ) : article ? (
                <Article g={g} index={index} />
              ) : panel === '存档管理' ? (
                <Saves g={g} toast={toast} load={load} close={() => open('')} />
              ) : panel === '游戏设置' ? (
                <Setup
                  appearance={appearance}
                  g={g}
                  update={(w) => {
                    apply(w)
                    reset((n) => n + 1)
                    open('')
                    toast('设置已更新')
                  }}
                  restart={load}
                />
              ) : panel === '国家档案' ? (
                <Country g={g} />
              ) : panel === '组阁期' ? (
                <div className="stack">
                  <p>本届政府转为看守状态。可在下一季度前协商多数联盟，或继续推进，由各党自行组阁。</p>
                  <button className="btn primary" onClick={() => go('选举中心')}>
                    前往选举中心
                  </button>
                  <button className="btn" onClick={() => go('国会政治')}>
                    进入国会
                  </button>
                </div>
              ) : (
                <Guidebook go={go} page={page} coach={coach} toggle={() => coachToggle(!coach)} />
              )}
              {status && (
                <div role="status" className="inlineMessage">
                  {status}
                </div>
              )}
            </div>
          )}
        </dialog>
        {status && !panel && (
          <div className="toast" role="status">
            {status}
          </div>
        )}
      </div>
    </ThemeContext.Provider>
  )
}
