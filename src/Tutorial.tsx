import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  List,
  LocateFixed,
  GraduationCap,
  Minus,
  X,
  Check,
  BookOpen,
  Save,
} from 'lucide-react'
import { date, issues, available } from './game'
import { policies } from './policies'
import { regions } from './world'
import {
  coalitionSeats,
  controlled,
  majority,
  governs,
  hasControl,
  canPropose,
  vote,
  thresholdFor,
} from './politics'
import type { Game } from './types'
import './tutorial.css'

type Props = {
  g: Game
  page: string
  panel: string
  go: (name: string) => void
  open: (name: string) => void
  close: () => void
}
type Lesson = {
  title: string
  page: string
  text: string
  target: string
  tab?: [number, string]
  action?: string
  dialog?: string
}
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
const tag = (key: string) => `[data-coach="${key}"]`
const intro = { 执政: '总理阁下', 政党: '主席阁下', 央行: '行长阁下', 沙盒: '执政官', 观察者: '观察员' }

// A page exposes only the local choice needed by the guide. The observer never clicks a world action.
function watchPanel(update: () => void) {
  const root = document.getElementById('main')
  if (!root) return () => {}
  const observer = new MutationObserver(update)
  observer.observe(root, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['data-lesson-state'],
  })
  return () => observer.disconnect()
}
const getPanel = () =>
  document.querySelector<HTMLElement>('#main [data-lesson-state]')?.dataset.lessonState ?? ''

function legislation(g: Game): Lesson {
  const { p } = g
  const bill = p.bills.find((b) => b.data?.id === '8') ?? p.bills[0]
  const record = p.records.at(-1)
  const section: Lesson = {
    title: '国会闯关',
    page: '国会政治',
    tab: [1, '立法议程'],
    target: tag('bills'),
    text: '先过委员会，再过二读和三读。每季一轮，换届时未通过的议案失效。想亲自提案，回上一步挑选改革。',
  }
  if (bill) {
    const v = vote(g, bill)
    const required = bill.stage === 2 ? thresholdFor(p, bill) : Math.floor(sum(v.counts) / 2) + 1
    const last = bill.votes.at(-1)
    const pressure =
      sum(v.yes) < required && hasControl(g) && (g.mode === '沙盒' || bill.sponsor === controlled(g))
    return {
      ...section,
      action: '定位表决',
      target: tag('bill-' + bill.id),
      text: `${last ? last.name + '获 ' + sum(last.yes) + ' 票。' : ''}「${bill.name}」${v.name}预计 ${sum(v.yes)} 票，需 ${required} 票。${pressure ? '点党团用 8 点经费换取支持，再表决。' : '确认政务后，点顶部「推进季度」表决。'}`,
    }
  }
  if (record)
    section.text = `「${record.name}」${record.status}。展开议事记录看各轮票数。${record.status === '通过' ? '现在查查国库能否负担。' : '不妨回实验室重拟方案，表决前点其他党团争取支持。'}`
  return section
}

function campaign(g: Game): Lesson {
  const { p } = g,
    actor = controlled(g)
  const funds = p.cash[actor],
    spent = sum(p.campaign[actor]),
    spoken = p.lastDebate[actor] === p.term
  if (!hasControl(g) || p.forming)
    return {
      title: '选前民调',
      page: '选举中心',
      tab: [0, '民意与预测'],
      target: '[aria-label="民调范围"]',
      text: '切换地区，看看各地民意。预测区间越宽，席位越难判断。各党会自行安排提名和竞选经费。',
    }
  const base: Lesson = {
    title: '竞选总部',
    page: '选举中心',
    tab: [1, '竞选总部'],
    target: tag('campaign'),
    text: `${p.names[actor]}有 ${funds} 点经费。点地图挑选选区，再点「投入 10 点」，同一行政区的八个选区都能受益。也可以先保留经费。`,
  }
  if (!spoken && (spent || funds < 10))
    return {
      ...base,
      target: tag('debate'),
      action: '定位辩论',
      text:
        funds >= 8
          ? `已投放 ${spent} 点，余额 ${funds} 点。电视辩论每届只有一次。挑一项契合党纲和民生的议题，点「参加辩论」花费 8 点。结果也可能失分。`
          : `余额 ${funds} 点，辩论需 8 点。下季会补充经费。可以先调整竞选纲领，或直接等候开票。`,
    }
  if (spoken)
    return {
      ...base,
      target: tag('debate'),
      text: `辩论让全国竞选声势${p.debate[actor] === 0 ? '持平' : (p.debate[actor] > 0 ? '上升' : '下降') + ' ' + Math.abs(p.debate[actor]) + ' 点'}。本届已投放 ${spent} 点。仍可调整提名与地区投入，准备好再前往下一步。`,
    }
  return base
}

function election(g: Game, view: string): Lesson {
  const { p, q } = g
  const counted = view.startsWith('counted-') ? p.elections[Number(view.slice(8))] : undefined
  if (!p.term && !p.forming)
    return {
      title: '走向大选',
      page: '国家总览',
      target: tag('advance'),
      action: '定位推进键',
      text: `${date(p.nextElection)}投票，还剩 ${p.nextElection - q} 季。先处理日程，再逐次点「推进季度」。未处理的事务由内阁代办。${q + 1 === p.nextElection ? '开票时选「前往选举中心」。' : '想保留选前进度，可点「保存进度」。'}`,
    }
  return {
    title: '选举之夜',
    page: '选举中心',
    tab: [2, '选举之夜'],
    target: '[aria-label="开票进度"]',
    action: '定位开票',
    text: counted
      ? `${date(counted.q)} 投票率 ${counted.turnout.toFixed(1)}%。${counted.names[counted.seats.indexOf(Math.max(...counted.seats))]}以 ${Math.max(...counted.seats)} 席居首。${p.forming ? '先别推进，下一步协商组阁。' : '点地图看选区胜负，再回顾组阁。'}`
      : '全国有 96 个选区。拖动开票进度可暂停或直接看终局，点已开票的选区能看到候选人票数。先别推进季度，留出组阁时间。',
  }
}

function cabinet(g: Game, view: string): Lesson {
  const { p } = g,
    need = majority(p)
  const base: Lesson = {
    title: '联合组阁',
    page: '选举中心',
    tab: [0, '民意与预测'],
    target: tag('cabinet'),
    text: '点选几个政党试算多数。看守期间才能签署协议。回上一步逐季推进到首次大选。',
  }
  if (!p.forming) {
    if (p.term)
      base.text = `${p.governments.at(-1)!.pm}内阁已就职。这里仍可以试算其他联盟的可行性，不影响现任内阁。下一步查看本届报告。`
    return base
  }
  if (view === 'accepted')
    return {
      ...base,
      target: tag('sign'),
      action: '定位签署',
      text: '席位已过半，各党同意。检查首席党提名的总理、阁位和稳定性。满意就点「签署协议并组阁」，我们再回顾执政成绩。',
    }
  if (view === 'manual')
    return {
      ...base,
      text: `本党暂时没有合适的方案。试着凑齐 ${need} 席，按优先部门重分阁位。也可以推进一季，让其他党团协商。`,
    }
  return {
    ...base,
    target: tag('offer'),
    action: '定位推荐方案',
    text: `先点「采用推荐方案」凑齐至少 ${need} 席，或自己选党。${g.mode === '政党' ? '本党须参与。' : ''}有党团拒绝时，按优先部门重新分配阁位。推进下一季将交由各党处理。`,
  }
}

// No tutorial flag, simulated sample or scripted decision is written into Game.
export function lessons(g: Game, view: string): Lesson[] {
  const { p, e, q } = g,
    need = majority(p),
    margin = coalitionSeats(p) - need
  const issue = g.pending[0]
  const policy = available(g, 8) ? 8 : policies.findIndex((_, i) => available(g, i))
  const ready = hasControl(g) && canPropose(g)
  const group = p.coalition.map((i) => p.names[i]).join('、')
  const selected = view === 'policy-' + policy
  const region = Number(view.split('-')[1])
  const fiscal = p.records.at(-1)
  const issueLesson: Lesson =
    g.mode === '央行'
      ? {
          title: '货币政策',
          page: '中央银行',
          text: `政策利率为 ${e.rate.toFixed(2)}%，通胀率为 ${e.inflation.toFixed(1)}%。调整草案后再决定是否发布，贷款成本的变化会逐季传导。`,
          target: 'fieldset',
        }
      : {
          title: '处理政务',
          page: '国家总览',
          text:
            issue === undefined
              ? '本季待办已处理完毕。决定会写进新闻中心，下一季度还会有新的议题。'
              : !governs(g)
                ? `「${issues[issue][0]}」由获授权的内阁决定。你可以查看双方诉求，并在新闻中心跟踪结果。`
                : `打开「${issues[issue][0]}」。${issue === 0 ? '租户要知情，业主看重隐私。' : '两种主张各有取舍。'}看清每个方案旁的影响再点选。未处理的事务由内阁代办。`,
          action: issue === undefined ? undefined : '查看议题',
          dialog: issue === undefined ? undefined : '事件' + issue,
          target: issue === undefined ? '.feed' : tag('agenda'),
        }
  const hearing = g.news.at(-1)
  const reply =
    hearing?.q === q && hearing.title.startsWith(issues[0][0])
      ? hearing.title.endsWith('暂缓公开')
        ? '暂缓公开后，业主松了口气，租户还在等。'
        : '分区数据已经公开，租户还得有房可租。'
      : ''
  const labText =
    policy < 0
      ? '所有改革都已立案或实施。切换时间跨度，检查长期成本与收益。'
      : selected
        ? `用「5 年」预测对照现行政策，切换趋势指标看${policy === 8 ? '房价收入比' : '改革成效'}和债务率。${ready ? '满意后点「提交国会审议」立案。' : hasControl(g) ? '待组阁完成或审议席位腾出后才能立案。' : '当前身份可以推演，提案由政党负责。'}`
        : `${reply}在改革目录选「${policies[policy].name}」。先算一遍，不动国库。${q + 3 >= p.nextElection ? '距大选不足四季，未完成的议案换届失效。' : ''}`
  return [
    {
      title: '就职日',
      page: '国家总览',
      text: `${intro[g.mode]}，我是内阁秘书长林澜。桌上这份简报，请您先过目。本季政府支持率 ${e.approval.toFixed(1)}%。这里是正式存档，所有决定都会保留。`,
      target: tag('kpis'),
      action: '读简报',
      dialog: '新闻' + (g.news.length - 1),
    },
    {
      title: '共和国版图',
      page: '国家地图',
      text: `点地图看首都维兰、沿海东港和内陆河谷。切换右上角指标看支持率。${view.startsWith('map-') && regions[region] ? regions[region].name + '以' + regions[region].industry + '为主，支持率 ' + e.regional[region].approval.toFixed(1) + '%。' : ''}`,
      target: tag('map'),
    },
    {
      title: '多数门槛',
      page: '国家总览',
      text: p.forming
        ? `国会共 ${sum(p.seats)} 席。当前政府处于看守期，新内阁至少要有 ${need} 席支持。可从章节菜单进入组阁。`
        : `国会 ${sum(p.seats)} 席，多数线 ${need} 席。${group}共 ${coalitionSeats(p)} 席，${margin === 0 ? '刚好达标' : margin > 0 ? '多出 ' + margin + ' 席' : '还差 ' + -margin + ' 席'}。点执政联盟查看部长和稳定性。`,
      target: tag('coalition'),
    },
    issueLesson,
    {
      title: '政策推演',
      page: '政策实验室',
      text: labText,
      target: policy < 0 ? '.projection' : selected ? tag('submit') : tag('reform-' + policy),
      action: selected ? '定位提案' : '定位改革',
    },
    legislation(g),
    {
      title: '财政代价',
      page: '财政预算',
      text: `${fiscal ? '「' + fiscal.name + '」' + fiscal.status + '。' : ''}国债占 GDP 的 ${((e.debt * 100) / e.gdp).toFixed(1)}%。比较收入、支出与利息。${g.policies[8] !== undefined ? `住房改革${q < g.policies[8] + policies[8].lag ? '将在 ' + date(g.policies[8] + policies[8].lag) + ' 落实' : '已落实'}。` : '留意预算预测中的债务率。'}`,
      target: '.ec-stats',
    },
    campaign(g),
    election(g, view),
    cabinet(g, view),
  ]
}

function readStep(key: string, count: number, g: Game) {
  try {
    const saved = JSON.parse(localStorage.getItem(key) ?? 'null')
    // A player may rewind a slot or start over with the same seed.
    if (!saved || saved.q > g.q || saved.term > g.p.term || saved.answers > g.answered.length) return 0
    const i = saved.step
    if (Number.isInteger(i) && i >= 0 && i < count) return i
  } catch {
    /* Local storage is optional. */
  }
  return 0
}

function Report({ g }: { g: Game }) {
  const start = g.history[0]
  const { p, e } = g
  const gov = p.governments.at(-1)!
  const elected = p.elections.at(-1)!
  const change = e.approval - start.approval
  const seats = elected.seats.indexOf(Math.max(...elected.seats))
  return (
    <div className="coach-report">
      <p>
        {p.term
          ? `${date(elected.q)}大选 · ${elected.names[seats]}领跑 · 投票率 ${elected.turnout.toFixed(1)}%。`
          : ''}
        {gov.pm}内阁获 {gov.seats} 席支持，纲领为「{gov.pledge}」。
      </p>
      <div>
        {[
          ['任内历时', g.q + ' 季'],
          ['通过议案', p.records.filter((r) => r.status === '通过').length + ' 项'],
          ['支持率变化', (change > 0 ? '+' : '') + change.toFixed(1) + ' 个百分点'],
          ['当前债务率', ((100 * e.debt) / e.gdp).toFixed(1) + '%'],
        ].map(([label, value]) => (
          <div key={label}>
            <small>{label}</small>
            <b>{value}</b>
          </div>
        ))}
      </div>
      <p>以上从开局算起。我的建议是先点「保存进度」，给这条路线起个名字。想复盘时，去历史档案查逐季记录。</p>
    </div>
  )
}

export default function Tutorial({ g, page, panel, go, open, close }: Props) {
  const view = useSyncExternalStore(watchPanel, getPanel)
  const steps = lessons(g, view)
  const key = 'altera-guide-step-v1-' + g.seed + '-' + g.mode + '-' + g.player
  const [index, setIndex] = useState(() =>
    g.p.forming ? (g.p.elections.at(-1)?.q === g.q ? 8 : 9) : readStep(key, steps.length + 1, g),
  )
  const [tiny, minimize] = useState(false)
  const [menu, list] = useState(false)
  const [locate, request] = useState(0)
  const previous = useRef(g)
  const bar = useRef<HTMLElement>(null)
  const current = steps[index]
  const report = !current
  const here = page === current?.page
  const tab = current?.tab
  const active = !panel && !tiny && !menu && here
  const tabSelector = tab ? tag('tab-' + tab[0]) : ''
  const [pendingTab, selectTab] = useState(false)

  useEffect(() => {
    const old = previous.current
    previous.current = g
    if (old === g || index === steps.length) return
    if (g.p.forming && !old.p.forming) setIndex(g.p.term !== old.p.term ? 8 : 9)
    else if (old.p.forming && !g.p.forming && g.p.governments.length > old.p.governments.length)
      setIndex(steps.length)
    else if (index === 3 && g.q === old.q && g.answered.length > old.answered.length) setIndex(4)
    else if (index === 4 && g.p.bills.length > old.p.bills.length) setIndex(5)
    else if (index === 5 && g.p.records.length > old.p.records.length && !g.p.bills.length) setIndex(6)
    else if (index === 7 && g.p.term !== old.p.term) setIndex(8)
  }, [g, index, steps.length])

  useEffect(() => {
    try {
      localStorage.setItem(
        key,
        JSON.stringify({ step: index, q: g.q, term: g.p.term, answers: g.answered.length }),
      )
    } catch {
      /* Session only */
    }
  }, [index, key, g.q, g.p.term, g.answered.length])

  useLayoutEffect(() => {
    if (!active) return
    const button = tabSelector ? document.querySelector<HTMLButtonElement>(tabSelector) : null
    const missing = button?.getAttribute('aria-pressed') === 'false'
    selectTab(missing)
    const el = missing ? button : document.querySelector<HTMLElement>(current.target)
    if (!el) return
    el.setAttribute('data-guide-target', 'true')
    return () => el.removeAttribute('data-guide-target')
  }, [active, current?.target, tabSelector, view, g])

  // Space below the last row lets players scroll every control clear of the non-modal guide.
  useLayoutEffect(() => {
    if (panel || !bar.current) return
    const node = bar.current
    const html = document.documentElement
    const update = () => html.style.setProperty('--guide-space', node.offsetHeight + 42 + 'px')
    const observer = new ResizeObserver(update)
    observer.observe(node)
    update()
    return () => {
      observer.disconnect()
      html.style.removeProperty('--guide-space')
    }
  }, [panel, tiny, menu])

  // Only user-requested navigation may select a view tab. Never simulate form submission or time progression.
  useEffect(() => {
    if (!locate) return
    const button = tabSelector ? document.querySelector<HTMLButtonElement>(tabSelector) : null
    if (button?.getAttribute('aria-pressed') === 'false') button.click()
    const id = requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>('[data-guide-target]')
      if (!el) return
      el.scrollIntoView({ block: 'center', inline: 'nearest' })
      if (el.matches('button,select,input')) el.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(id)
  }, [locate])

  function jump(n: number) {
    setIndex(n)
    list(false)
    const pageName = steps[n]?.page
    if (pageName && pageName !== page) go(pageName)
    request((v) => v + 1)
  }
  function finish() {
    try {
      localStorage.removeItem(key)
    } catch {
      /* Session only */
    }
    close()
  }
  if (panel) return null
  const progress = report ? '报告' : `${index + 1} / ${steps.length}`
  const waiting = !report && here && !pendingTab && !current.dialog
  const unresolved =
    (index === 3 && governs(g) && g.pending.length > 0) ||
    (index === 4 && hasControl(g) && canPropose(g) && policies.some((_, i) => available(g, i))) ||
    (index === 5 && g.p.bills.length > 0)
  const nextLabel = index === steps.length - 1 ? '查看报告' : unresolved ? '跳过' : '下一步'
  const needsElection = index === 8 && !g.p.term && !g.p.forming
  const negotiation = index === 9 && g.p.forming
  const focusAction = unresolved || negotiation || needsElection || !waiting
  return (
    <section
      className={'coach' + (tiny ? ' coach-small' : '')}
      ref={bar}
      aria-label="分步引导"
      data-lesson={index + 1}
    >
      {tiny ? (
        <button className="coach-resume" onClick={() => minimize(false)}>
          <GraduationCap size={18} />
          展开引导 · {progress}
        </button>
      ) : (
        <>
          <div className="coach-head">
            <button
              className="coach-menu"
              aria-expanded={menu}
              onClick={() => list(!menu)}
              aria-label="引导章节"
            >
              <List size={16} />
              引导 <span>{progress}</span>
            </button>
            <h3>{current?.title ?? '履职报告'}</h3>
            <small className="coach-voice">
              <span>内阁秘书长 · </span>林澜
            </small>
            <button
              className="icon"
              aria-label="收起引导"
              onClick={() => {
                list(false)
                minimize(true)
              }}
            >
              <Minus size={17} />
            </button>
            <button className="icon" aria-label="关闭引导" onClick={close}>
              <X size={17} />
            </button>
          </div>
          {menu ? (
            <div className="coach-list">
              {steps.map((item, j) => (
                <button key={j} aria-current={j === index ? 'step' : undefined} onClick={() => jump(j)}>
                  <span>{String(j + 1).padStart(2, '0')}</span>
                  {item.title}
                </button>
              ))}
              <button
                onClick={() => {
                  list(false)
                  open('游戏指南')
                }}
              >
                <BookOpen size={16} />
                游戏指南
              </button>
              <button
                onClick={() => {
                  list(false)
                  open('存档管理')
                }}
              >
                <Save size={16} />
                存档管理
              </button>
            </div>
          ) : report ? (
            <>
              <Report g={g} />
              <div className="coach-controls">
                <button className="link" onClick={() => open('存档管理')}>
                  保存进度
                </button>
                <button className="icon" aria-label="上一步" onClick={() => jump(index - 1)}>
                  <ChevronLeft size={18} />
                </button>
                <button className="btn primary" onClick={finish}>
                  完成引导
                  <Check size={16} />
                </button>
              </div>
            </>
          ) : (
            <div className="coach-body">
              <p aria-live="polite">{current.text}</p>
              <div className="coach-controls">
                <button
                  className="icon"
                  aria-label="上一步"
                  disabled={!index}
                  onClick={() => jump(index - 1)}
                >
                  <ChevronLeft size={18} />
                </button>
                <button
                  className={focusAction ? 'btn primary' : 'link'}
                  onClick={() => (here && current.dialog ? open(current.dialog) : jump(index))}
                >
                  {waiting && <LocateFixed size={15} />}
                  {!here || pendingTab ? '前往' + (tab?.[1] ?? current.page) : (current.action ?? '定位')}
                </button>
                {!negotiation && !needsElection && (
                  <button className={focusAction ? 'link' : 'btn primary'} onClick={() => jump(index + 1)}>
                    {index === 8 && g.p.forming ? '组阁协商' : nextLabel}
                    <ChevronRight size={16} />
                  </button>
                )}
              </div>
            </div>
          )}
          <div className="coach-progress" aria-hidden="true">
            <i style={{ width: Math.min(1, (index + 1) / steps.length) * 100 + '%' }} />
          </div>
        </>
      )}
    </section>
  )
}
