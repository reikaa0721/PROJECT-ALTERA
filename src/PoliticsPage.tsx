import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Landmark,
  Leaf,
  Mountain,
  Radio,
  Shield,
  Sun,
  Wheat,
  Flame,
  CirclePlay,
  Pause,
  RefreshCw,
  Check,
  ChevronRight,
  Scale,
  Users,
  Building2,
} from 'lucide-react'
import { Atlas } from './Atlas'
import { Seats } from './Seats'
import { regions } from './world'
import { date, log, billFor, available } from './game'
import { policies } from './policies'
import type { PageProps } from './types'
import {
  type Election,
  type DistrictQuery,
  districtRows,
  districtReport,
  initialQuery,
  localLeader,
  ministerCandidates,
  appoint,
  parties,
  poll,
  coalitionSeats,
  majority,
  governs,
  hasControl,
  form,
  pledges,
  autoCoalition,
  negotiate,
  allocateCabinet,
  priorities,
  confidence,
  earlyElection,
  portfolios,
  controlled,
  systems,
  propose,
  canPropose,
  thresholdFor,
  vote,
  charter,
  agenda,
  debate,
  projection,
  candidate,
  districtName,
  constituency,
  fame,
  countBallots,
} from './politics'
import './politics.css'

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
const pct = (v: number) => v.toFixed(1) + '%'
const signed = (v: number) => (v > 0 ? '+' + v : v)
function Meter({ value, color = '#386be8' }: { value: number; color?: string }) {
  return (
    <div className="pol-meter">
      <i style={{ width: Math.min(value, 100) + '%', background: color }} />
    </div>
  )
}
const emblems = [Sun, Wheat, Leaf, Flame, Mountain, Shield]
function Badge({ id, names }: { id: number; names: string[] }) {
  const Icon = emblems[id]
  return (
    <span className="pol-badge">
      <i style={{ background: parties[id].color }}>
        <Icon size={14} strokeWidth={2.4} />
      </i>
      {names[id]}
    </span>
  )
}
function Portrait({ id, leader }: { id: number; leader: string }) {
  return parties[id].leader === leader ? (
    <span className={'portrait face' + id} />
  ) : (
    <span className="pol-avatar" style={{ background: parties[id].color }}>
      {leader[0]}
    </span>
  )
}

function Coalition({ g, act }: PageProps) {
  const { p } = g
  const personal = g.mode === '政党'
  const recommended = useMemo(
    () => autoCoalition(p, personal ? g.player : undefined),
    [p, personal, g.player],
  )
  const [ids, setIds] = useState(() =>
    p.forming
      ? [personal && p.seats[g.player] ? g.player : p.seats.indexOf(Math.max(...p.seats))]
      : p.coalition,
  )
  const [pledge, setPledge] = useState(() => (p.forming ? 1 : pledges.indexOf(p.governments.at(-1)!.pledge)))
  const [cabinet, setCabinet] = useState(() => (p.forming ? portfolios.map(() => ids[0]) : p.cabinet))
  const [recommendedActive, mark] = useState(false)
  const count = coalitionSeats(p, ids),
    needed = majority(p)
  const deal = negotiate(p, ids, pledge, cabinet)
  const valid = deal.accepted && (!personal || ids.includes(g.player))
  function toggle(i: number) {
    const next = ids.includes(i) ? ids.filter((id) => id !== i) : [...ids, i]
    setIds(next)
    setCabinet(next.length ? portfolios.map((_, k) => next[k % next.length]) : [])
    mark(false)
  }
  const issue =
    count < needed
      ? '还需 ' + (needed - count) + ' 席才能获得多数。'
      : personal && !ids.includes(g.player)
        ? '签署协议须本党参与。'
        : !deal.accepted
          ? '有党团拒绝签署，请调整阁位或纲领。'
          : '各党团均同意本方案。'
  return (
    <div
      data-coach="cabinet"
      data-lesson-state={valid ? 'accepted' : recommended.ids.length ? 'offer' : 'manual'}
      className={'card pol-stack' + (p.forming ? ' pol-forming' : '')}
    >
      <div className="pol-row">
        <h2>
          <Users size={18} /> 联合组阁
        </h2>
        <span className="pol-tag">{p.forming ? '总统授权协商' : '席位试算'}</span>
      </div>
      <div className="pol-row">
        <strong className="pol-num">
          {count} <small>席</small>
        </strong>
        <span className="muted">绝对多数 {needed} 席</span>
      </div>
      <Meter value={(count / sum(p.seats)) * 100} color={count >= needed ? '#16a388' : '#386be8'} />
      <div className="pol-stack pol-tight">
        {parties.map((a, i) => (
          <button
            className={'pol-choice ' + (ids.includes(i) ? 'chosen' : '')}
            key={i}
            disabled={p.seats[i] === 0}
            aria-pressed={ids.includes(i)}
            onClick={() => toggle(i)}
          >
            <Badge id={i} names={p.names} />
            <span>
              {ids[0] === i ? '首席党 · ' : ''}
              {p.seats[i]} 席
            </span>
            {ids.includes(i) ? <Check size={15} /> : <i />}
          </button>
        ))}
      </div>
      {recommended.ids.length > 0 ? (
        <button
          className="btn"
          data-coach="offer"
          disabled={recommendedActive}
          onClick={() => {
            setIds(recommended.ids)
            setPledge(recommended.pledge)
            setCabinet(recommended.cabinet)
            mark(true)
          }}
        >
          {recommendedActive ? (
            <>
              <Check size={15} /> 已采用推荐方案
            </>
          ) : (
            '采用推荐方案 · ' + coalitionSeats(p, recommended.ids) + ' 席'
          )}
        </button>
      ) : (
        <p className="pol-tip">本党没有议席。推进一季将由议会多数自行组阁。</p>
      )}
      <label className="pol-row">
        联合纲领
        <select
          value={pledge}
          onChange={(e) => {
            setPledge(+e.target.value)
            mark(false)
          }}
        >
          {pledges.map((x, i) => (
            <option value={i} key={i}>
              {x}
            </option>
          ))}
        </select>
      </label>
      {ids.length > 1 && (
        <details className="pol-terms" open={p.forming || !deal.accepted}>
          <summary>
            阁位谈判 · {deal.response.filter((r) => r.ok).length} / {ids.length} 党同意
          </summary>
          <div className="pol-stack pol-tight">
            <p className="muted">
              每部 1 点，优先部门计 2
              点。各党要求取决于席位、政纲与理念分歧。按席位比例分配并照顾优先部门可提高稳定性。
            </p>
            {deal.response.map((r) => (
              <div key={r.id} className="pol-request">
                <div className="pol-row">
                  <Badge id={r.id} names={p.names} />
                  <b className={r.ok ? 'consent' : 'reject'}>
                    {r.ok ? '同意' : '拒绝'} · {r.weight} 点，需 {r.required} 点
                  </b>
                </div>
                <span className="muted">
                  {r.reason} · 优先争取{portfolios[r.priority]}
                </span>
              </div>
            ))}
            <div className="pol-offers">
              {portfolios.map((office, k) => (
                <label key={k}>
                  {office}
                  <select
                    value={cabinet[k]}
                    aria-label={office + '提名权'}
                    onChange={(e) => {
                      const offer = [...cabinet]
                      offer[k] = +e.target.value
                      setCabinet(offer)
                      mark(false)
                    }}
                  >
                    {ids.map((id) => (
                      <option key={id} value={id}>
                        {p.names[id]}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <button
              className="btn"
              disabled={allocateCabinet(p, ids, pledge).every((id, i) => id === cabinet[i])}
              onClick={() => {
                setCabinet(allocateCabinet(p, ids, pledge))
                mark(false)
              }}
            >
              按优先部门重新分配
            </button>
          </div>
        </details>
      )}
      <div className="pol-row">
        预计稳定性 <b>{deal.stability}%</b>
      </div>
      <p className="muted" aria-live="polite">
        {issue}
        {ids.length ? '首席党提名 ' + p.leaders[ids[0]] + ' 任总理。' : '先选择提名总理的政党。'}
        {p.forming ? '跳过本季将由各党自行协商。' : '看守期可正式签署。'}
      </p>
      {p.forming && hasControl(g) && (
        <button
          className="btn primary"
          data-coach="sign"
          disabled={!valid}
          onClick={() => act((x) => form(x, ids, pledge, cabinet))}
        >
          签署协议并组阁
        </button>
      )}
    </div>
  )
}

function Cabinet(props: PageProps) {
  const { g, act } = props
  const { p } = g,
    government = p.governments.at(-1)!
  const hasVote = p.lastMotion !== g.q && !p.forming
  return (
    <div className="pol-columns">
      <div className="pol-stack">
        <div className="card pol-stack">
          <div className="pol-row">
            <h2>
              <Landmark size={19} /> 国民议会
            </h2>
            <span className="pol-tag">{p.forming ? '看守内阁' : government.pledge}</span>
          </div>
          <div className="pol-hall">
            <Seats seats={p.seats} names={p.names} />
            <div className="pol-stack">
              <div className="pol-flex">
                <Portrait id={p.coalition[0]} leader={government.pm} />
                <div>
                  <h3>{government.pm}</h3>
                  <span className="muted">总理 · {date(government.q)} 就职</span>
                </div>
              </div>
              <div className="pol-row">
                执政席位{' '}
                <b>
                  {coalitionSeats(p)} / {sum(p.seats)}
                </b>
              </div>
              <div className="pol-flex">
                {p.coalition.map((i) => (
                  <Badge id={i} names={p.names} key={i} />
                ))}
              </div>
              <div className="pol-row">
                联盟稳定性 <b>{pct(p.stability)}</b>
              </div>
              <Meter value={p.stability} />
            </div>
          </div>
          <div className="pol-flex">
            {governs(g) && (
              <button className="btn" disabled={!hasVote} onClick={() => act((x) => confidence(x))}>
                发起信任投票
              </button>
            )}
            {hasControl(g) && (
              <button className="btn" disabled={!hasVote} onClick={() => act((x) => confidence(x, true))}>
                表决不信任案
              </button>
            )}
            {(p.forming || g.mode === '沙盒') && hasControl(g) && (
              <button
                className="btn"
                disabled={p.nextElection === g.q + 1}
                onClick={() => act((x) => earlyElection(x))}
              >
                解散议会并提前选举
              </button>
            )}
          </div>
          {p.lastMotion === g.q && (
            <p className="pol-tip">{g.news.findLast((n) => n.title.includes('信任案'))?.body}</p>
          )}
          <p className="muted">
            国家元首　{p.president} 总统　·　
            {p.forming ? '政府看守期' : '距全国大选 ' + (p.nextElection - g.q) + ' 季度'}
          </p>
        </div>
        <div className="card pol-stack">
          <h2>内阁人事</h2>
          <p className="muted">重新任命消耗 2 点稳定性。撤销协议约定的党团提名权会额外降低 6 点。</p>
          <div className="pol-twocol">
            {portfolios.map((name, i) => {
              const id = p.cabinet[i]
              const incumbent = p.ministers[i]
              const options = p.coalition
                .flatMap((k) => ministerCandidates(p, k, i).map((name) => ({ name, party: k })))
                .filter((m) => m.name !== incumbent)
              return (
                <div key={name} className="pol-portfolio">
                  <div className="pol-row">
                    <b>{name}</b>
                    <Badge names={p.names} id={id} />
                  </div>
                  {government.portfolios && government.portfolios[i] !== id && (
                    <span className="muted">签约时由{p.names[government.portfolios[i]]}提名</span>
                  )}
                  {governs(g) ? (
                    <select
                      aria-label={name + '任命'}
                      disabled={p.stability < 2}
                      value=""
                      onChange={(e) => {
                        const { party, name } = options[+e.target.value]
                        act((x) => appoint(x, i, party, name))
                      }}
                    >
                      <option value="">{incumbent} · 在任</option>
                      {options.map(({ name, party }, k) => (
                        <option key={k} value={k}>
                          {name} · {p.names[party]}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <div className="muted">{incumbent}</div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </div>
      <Coalition key={String(p.forming) + p.term} {...props} />
    </div>
  )
}

function Bills({ g, act }: PageProps) {
  const { p } = g,
    can = hasControl(g) && canPropose(g)
  const options = policies.filter((x) => available(g, +x.id))
  const [policy, setPolicy] = useState(8)
  const current = options.find((x) => +x.id === policy) ?? options[0]
  return (
    <div className="pol-stack">
      <div className="card pol-stack">
        <div className="pol-row">
          <h2 data-coach="bills" data-lesson-state="bills">
            立法议程
          </h2>
          <span className="pol-tag">在审 {p.bills.length} / 4</span>
        </div>
        <p className="muted">
          每季进行一轮表决。委员会与二读须过半，三读普通法案需 {majority(p)} 票，修宪需{' '}
          {Math.ceil((sum(p.seats) * 2) / 3)} 票。换届时在审议案失效。
        </p>
        {hasControl(g) && current && (
          <div className="pol-flex">
            <select aria-label="法案" value={current.id} onChange={(e) => setPolicy(+e.target.value)}>
              {options.map((x) => (
                <option value={x.id} key={x.id}>
                  {x.name}
                </option>
              ))}
            </select>
            <button
              className="btn primary"
              disabled={!can || (+current.id === 11 && p.emergency > g.q)}
              onClick={() => act((x) => propose(x, billFor(+current.id)))}
            >
              提交法案
            </button>
            {governs(g) && (
              <button
                className="btn"
                disabled={!can || p.emergency > g.q || p.bills.some((b) => b.data?.emergency)}
                onClick={() =>
                  act((x) =>
                    propose(x, {
                      kind: '改革',
                      stance: 0.4,
                      name: '紧急状态授权案',
                      data: { emergency: true },
                    }),
                  )
                }
              >
                请求紧急授权
              </button>
            )}
          </div>
        )}
        {current && hasControl(g) && (
          <p className="muted">
            {current.effect}，生效时滞 {current.lag} 季度。
          </p>
        )}
        {governs(g) && <p className="muted">紧急授权提高 8 点社会稳定性，降低 5 点信任，并暂停修宪一季。</p>}
        {p.emergency > g.q && <p className="pol-tip">紧急状态生效中，暂停修宪至下季度。</p>}
        {!p.bills.length && (
          <p className="pol-tip">
            目前没有待审议案。
            {p.forming ? '完成组阁后即可提交新议案。' : '年度预算与选举制度变更也会在此审议。'}
          </p>
        )}
      </div>
      {p.bills.map((b) => {
        const v = vote(g, b),
          needed = b.stage === 2 ? thresholdFor(p, b) : Math.floor(sum(v.counts) / 2) + 1
        const actor = controlled(g)
        const eligible = hasControl(g) && (g.mode === '沙盒' || b.sponsor === actor)
        return (
          <div className="card pol-stack" data-coach={`bill-${b.id}`} key={b.id}>
            <div className="pol-row">
              <h2>
                #{b.id}　{b.name}
              </h2>
              <span className="pol-tag">
                {v.name} · 需 {needed} 票
              </span>
            </div>
            <div className="muted">
              {p.names[b.sponsor]} 提案　·　{b.committee}委员会　
              {b.votes.map((v) => v.name + ' ' + sum(v.yes) + ' 票通过').join('　')}
            </div>
            <div className="pol-row">
              <b>
                预计赞成 {sum(v.yes)} / {sum(v.counts)}
              </b>
              <span>反对 {sum(v.counts) - sum(v.yes)}</span>
            </div>
            <div className="pol-flex">
              {parties.map((party, i) => (
                <button
                  className="btn"
                  key={i}
                  disabled={!eligible || b.sponsor === i || b.whips.includes(i) || p.cash[actor] < 8}
                  onClick={() =>
                    act((x) => {
                      const draft = x.p.bills.find((item) => item.id === b.id)!
                      draft.whips.push(i)
                      x.p.cash[actor] -= 8
                      log(
                        x,
                        '党团达成政策交换',
                        p.names[actor] + '与' + party.name + '就' + b.name + '达成支持协议。',
                        '政治',
                      )
                    })
                  }
                >
                  <Badge id={i} names={p.names} /> {v.yes[i]}/{v.counts[i]}
                  {b.whips.includes(i) && <Check size={14} />}
                </button>
              ))}
            </div>
            {eligible && (
              <div className="pol-flex">
                <button
                  className="btn"
                  disabled={b.stage === 2 || b.compromise >= 2 || p.stability < 4}
                  onClick={() =>
                    act((x) => {
                      const draft = x.p.bills.find((item) => item.id === b.id)!
                      draft.compromise++
                      x.p.stability -= 4
                    })
                  }
                >
                  增补监督条款 {b.compromise}/2
                </button>
                <p className="muted">
                  增补条款消耗 4 点稳定性。点击党团可花费 8 点经费换取支持，余额 {p.cash[actor]}。
                </p>
              </div>
            )}
          </div>
        )
      })}
      {!!p.records.length && (
        <div className="card pol-stack">
          <h2>议事记录</h2>
          {[...p.records].reverse().map((b) => (
            <details key={b.id}>
              <summary>
                #{b.id}　{b.name}　·　{b.status}
              </summary>
              <p className="muted">{date(b.resolved!)}</p>
              {b.votes.map((v) => (
                <p key={v.name}>
                  {v.name}　赞成 {sum(v.yes)} / {sum(v.counts)}　
                  {p.names.map((n, i) => n + ' ' + v.yes[i]).join('，')}
                </p>
              ))}
            </details>
          ))}
        </div>
      )}
    </div>
  )
}

const axes = [
  ['经济干预', '自由市场'],
  ['传统保守', '社会自由'],
  ['地方自治', '中央集权'],
  ['贸易保护', '对外开放'],
  ['发展优先', '环保优先'],
]
function Parties({ g }: PageProps) {
  const p = g.p
  const [id, set] = useState(controlled(g))
  const a = parties[id]
  const current = poll(g)
  const electorates = useMemo(() => regions.map((_, i) => poll(g, i)), [g])
  return (
    <div className="pol-columns">
      <div className="card pol-stack">
        <div className="pol-flex">
          {parties.map((_, i) => (
            <button key={i} className={'btn ' + (i === id ? 'pol-current' : '')} onClick={() => set(i)}>
              <Badge id={i} names={p.names} />
            </button>
          ))}
        </div>
        <div className="pol-flex">
          <Portrait id={id} leader={p.leaders[id]} />
          <div>
            <h2>{p.names[id]}</h2>
            <p className="muted">
              主席 {p.leaders[id]}　·　创立于 {a.year} 年
            </p>
          </div>
        </div>
        <p>
          {a.story}
          {p.names[id] !== a.name ? '由原' + a.name + '党团重组。' : ''}本局已主导 {p.mandates[id]} 届内阁。
        </p>
        <div className="pol-twocol">
          <div>党内派系　{a.wings}</div>
          <div>核心选民　{a.base}</div>
          <div>组织能力　{a.org} / 100</div>
          <div>竞选经费　{p.cash[id]} 点</div>
          <div>政治声望　{pct(p.ratings[id])}</div>
          <div>全国支持　{pct(current[id])}</div>
        </div>
        <p className="pol-tip">
          {a.platform}。本届主打「{agenda[p.platforms[id]]}」。
        </p>
        <div className="pol-row">
          <h3>历届选举</h3>
          <span className="muted">优先阁位 · {portfolios[priorities[id]]}</span>
        </div>
        <div className="pol-table pol-history">
          <table>
            <thead>
              <tr>
                <th>投票季度</th>
                <th>参选名单</th>
                <th>主席</th>
                <th>得票率</th>
                <th>议席</th>
              </tr>
            </thead>
            <tbody>
              {[...p.elections].reverse().map((r) => (
                <tr key={r.q}>
                  <td>{date(r.q)}</td>
                  <td>{r.names[id]}</td>
                  <td>{r.leaders[id]}</td>
                  <td>{pct((r.votes[id] * 100) / sum(r.votes))}</td>
                  <td>{r.seats[id]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3>意识形态坐标</h3>
        {axes.map(([left, right], i) => (
          <div className="pol-axis" key={left}>
            <span>{left}</span>
            <div>
              <i style={{ left: (a.axes[i] + 100) / 2 + '%', background: a.color }} />
            </div>
            <span>{right}</span>
          </div>
        ))}
      </div>
      <div className="card pol-stack">
        <h2>地区支持率</h2>
        {regions.map((r, i) => (
          <div className="pol-support" key={r.name}>
            {r.name}
            <Meter value={electorates[i][id] * 2} color={a.color} />
            <b>{pct(electorates[i][id])}</b>
          </div>
        ))}
      </div>
    </div>
  )
}
function Members({ g }: PageProps) {
  const [id, set] = useState(-1),
    [r, setRegion] = useState(-1),
    [search, update] = useState('')
  const matched = g.p.members.filter(
    (m) => (id < 0 || m.party === id) && (r < 0 || m.region === r) && m.name.includes(search),
  )
  return (
    <div className="card pol-stack">
      <div className="pol-row">
        <h2>议员名册 · {matched.length} 人</h2>
        <div className="pol-flex">
          <select aria-label="筛选党团" value={id} onChange={(e) => set(+e.target.value)}>
            <option value={-1}>全部党团</option>
            {g.p.names.map((a, i) => (
              <option key={i} value={i}>
                {a}
              </option>
            ))}
          </select>
          <select aria-label="筛选地区" value={r} onChange={(e) => setRegion(+e.target.value)}>
            <option value={-1}>全部地区</option>
            {regions.map((a, i) => (
              <option key={i} value={i}>
                {a.name}
              </option>
            ))}
          </select>
          <input value={search} placeholder="查找议员姓名" onChange={(e) => update(e.target.value)} />
        </div>
      </div>
      <div className="pol-table">
        <table>
          <thead>
            <tr>
              <th>姓名</th>
              <th>党团</th>
              <th>选区 / 名单</th>
              <th>经济立场</th>
              <th>党纪</th>
            </tr>
          </thead>
          <tbody>
            {matched.map((m) => (
              <tr key={m.name}>
                <td>{m.name}</td>
                <td>
                  <Badge id={m.party} names={g.p.names} />
                </td>
                <td>{m.district < 0 ? regions[m.region].name + ' · 名单' : districtName(m.district)}</td>
                <td>
                  {m.stance > 20 ? '市场派' : m.stance < -20 ? '干预派' : '中间派'}{' '}
                  {signed(Math.round(m.stance))}
                </td>
                <td>{m.discipline}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!matched.length && <p className="muted">未找到匹配的议员。</p>}
    </div>
  )
}
function Constitution() {
  return (
    <div className="card pol-stack">
      <div className="pol-row">
        <h2>
          <Scale size={19} /> 阿尔特拉共和国宪法
        </h2>
        <span className="pol-tag">维兰公报 · 现行文本</span>
      </div>
      {charter.map(([name, text]) => (
        <div className="pol-chapter" key={name}>
          <h3>{name}</h3>
          <p>{text}</p>
        </div>
      ))}
    </div>
  )
}

function Surveys(props: PageProps) {
  const { g } = props,
    p = g.p
  const forecast = useMemo(() => projection(g), [g])
  const [r, set] = useState(-1)
  const support = poll(g, r >= 0 ? r : undefined)
  const last = p.elections.at(-1)!
  const past = last.votes.map((x) => (100 * x) / sum(last.votes))
  return (
    <div className="pol-columns">
      <div className="pol-stack">
        <div className="card pol-stack">
          <div className="pol-row">
            <h2>
              <Radio size={19} /> 选情追踪
            </h2>
            <select aria-label="民调范围" value={r} onChange={(e) => set(+e.target.value)}>
              <option value={-1}>全国民调</option>
              {regions.map((a, i) => (
                <option key={i} value={i}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
          <div className="pol-flex">
            <span className="pol-tag">距投票 {p.nextElection - g.q} 季度</span>
            {date(p.nextElection)}　·　{systems[p.system]}
            {p.system < 2 ? '　门槛 ' + p.threshold + '%' : ''}
          </div>
          {parties.map((a, i) => (
            <div key={i} className="pol-poll">
              <Badge id={i} names={p.names} />
              <Meter value={support[i] * 1.8} color={a.color} />
              <b>{pct(support[i])}</b>
              {r < 0 && (
                <span className="muted">
                  {support[i] >= past[i] ? '+' : ''}
                  {(support[i] - past[i]).toFixed(1)}
                </span>
              )}
            </div>
          ))}
          <p className="muted">
            {r < 0 ? '右列为较上届全国得票率的变动，单位为百分点。' : '当地选民意向按预计投票人数加权。'}
          </p>
        </div>
        <div className="card pol-stack">
          <div className="pol-row">
            <h2>全国议席预测</h2>
            <span className="pol-tag">80% 模拟区间</span>
          </div>
          <div className="pol-table">
            <table>
              <thead>
                <tr>
                  <th>党团</th>
                  <th>现有</th>
                  <th>中位数</th>
                  <th>区间</th>
                </tr>
              </thead>
              <tbody>
                {forecast.map(([low, mid, high], i) => (
                  <tr key={i}>
                    <td>
                      <Badge id={i} names={p.names} />
                    </td>
                    <td>{p.seats[i]}</td>
                    <td>
                      <b>{mid}</b>
                    </td>
                    <td>
                      {low} – {high}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="muted">
            按当前经济、选制与候选名单推演 48 次，改变各党声望以模拟民意误差。各党中位数独立计算。
          </p>
        </div>
      </div>
      <Coalition {...props} key={String(p.forming) + p.term} />
    </div>
  )
}

function Campaign({ g, act }: PageProps) {
  const { p } = g
  const actor = controlled(g),
    can = hasControl(g)
  const [id, setId] = useState(0),
    [topic, setTopic] = useState(p.platforms[actor])
  const r = Math.floor(id / 8)
  const region = regions[r]
  const voters = constituency(g.seed, id, g.e.regional)
  const support = poll(g, r)
  const power = p.cash[actor]
  const nominee = p.nominees[actor][id]
  const v = regions.map((_, i) => p.campaign[actor][i])
  return (
    <div className="pol-columns">
      <div className="pol-stack">
        <div className="card pol-stack">
          <div className="pol-row">
            <h2>竞选资源投放</h2>
            <Badge id={actor} names={p.names} />
          </div>
          <div className="pol-map">
            <Atlas
              districts
              values={Array.from({ length: 96 }, (_, i) => v[Math.floor(i / 8)])}
              selected={id}
              onSelect={setId}
              legendTitle="已投入经费"
              formatValue={(x) => x + ' 点'}
            />
          </div>
          <div className="pol-row">
            <select value={id} aria-label="选区" onChange={(e) => setId(+e.target.value)}>
              {Array.from({ length: 96 }, (_, i) => (
                <option key={i} value={i}>
                  {districtName(i)}
                </option>
              ))}
            </select>
            <span>
              {region.name}支持率 <b>{pct(support[actor])}</b>
            </span>
          </div>
          <div className="pol-twocol">
            <span>登记选民　{voters.eligible.toLocaleString()}</span>
            <span>年收入　{Math.round(voters.income).toLocaleString()} 元</span>
            <span>城镇化　{pct(voters.urban)}</span>
            <span>老龄化　{pct(voters.old)}</span>
            <span>高等教育　{pct(voters.education)}</span>
            <span>产业工人　{pct(voters.workers)}</span>
          </div>
          {can && (
            <div className="pol-row">
              <button
                className="btn primary"
                data-coach="campaign"
                data-lesson-state="campaign"
                disabled={power < 10}
                onClick={() =>
                  act((x) => {
                    x.p.campaign[actor][r] += 10
                    x.p.cash[actor] -= 10
                    log(
                      x,
                      region.name + '竞选站扩张',
                      p.names[actor] + '追加 10 点经费，覆盖本地八个选区。',
                      '选举',
                    )
                  })
                }
              >
                向{region.name}投入 10 点
              </button>
              <span className="muted">当地累计 {v[r]} 点 · 影响 8 个选区</span>
            </div>
          )}
        </div>
        <div className="card pol-stack">
          <h2>{districtName(id)} · 党内提名</h2>
          <div className="pol-twocol">
            {[0, 1].map((n) => (
              <button
                className={'btn ' + (n === nominee ? 'pol-current' : '')}
                key={n}
                disabled={!can || n === nominee || power < 3}
                onClick={() =>
                  act((x) => {
                    x.p.nominees[actor][id] = n
                    x.p.cash[actor] -= 3
                  })
                }
              >
                {n === nominee && <Check size={15} />}
                {candidate(id, actor, n)} · 声望 {fame(g.seed, id, actor, n)}
              </button>
            ))}
          </div>
          <p className="muted">更换提名消耗 3 点经费。候选人声望影响当地党票与选区票。</p>
        </div>
      </div>
      <div className="card pol-stack">
        <h2>竞选总部</h2>
        <div className="pol-flex">
          <Portrait id={actor} leader={p.leaders[actor]} />
          <div>
            <h3>{p.leaders[actor]}</h3>
            <span className="muted">{p.names[actor]}主席</span>
          </div>
        </div>
        <div className="pol-row">
          <span>竞选经费</span>
          <strong className="pol-num">
            {power} <small>点</small>
          </strong>
        </div>
        <Meter value={power / 2.5} />
        <p className="muted">每季度按组织能力与议席数补充经费。选举后保留余额，清空各地投入。</p>
        <label className="pol-row">
          竞选纲领
          <select
            disabled={!can}
            value={p.platforms[actor]}
            onChange={(e) => {
              const k = +e.target.value
              act((x) => {
                x.p.platforms[actor] = k
              })
            }}
          >
            {agenda.map((x, i) => (
              <option key={i} value={i}>
                {x}
              </option>
            ))}
          </select>
        </label>
        <p className="pol-tip">
          纲领同时影响选民偏好与国会表决倾向。{parties[p.platforms[actor]].platform}。
        </p>
        <h3 data-coach="debate">电视辩论</h3>
        <label className="pol-row">
          主攻议题
          <select
            disabled={!can || p.lastDebate[actor] === p.term}
            value={topic}
            onChange={(e) => setTopic(+e.target.value)}
          >
            {agenda.map((x, i) => (
              <option key={i} value={i}>
                {x}
              </option>
            ))}
          </select>
        </label>
        {p.lastDebate[actor] === p.term ? (
          <p className="pol-tip">本届已参辩，声势变化 {signed(p.debate[actor])} 点。</p>
        ) : (
          can && (
            <button className="btn" disabled={power < 8} onClick={() => act((x) => debate(x, actor, topic))}>
              参加辩论 · 8 点
            </button>
          )
        )}
        <p className="muted">每届限一次。议题与政纲、经济形势越契合，胜算越高。表现不佳会拖累全国选情。</p>
        {!can && <p className="pol-tip">此模式下竞选活动由各党自主安排。</p>}
      </div>
    </div>
  )
}

function Local({ g }: PageProps) {
  const { p } = g
  const next = g.q + 16 - ((g.q + 4) % 16)
  return (
    <div className="card pol-stack">
      <div className="pol-row">
        <h2>
          <Building2 size={18} /> 地方议会
        </h2>
        <span className="muted">下次改选　{date(next)}</span>
      </div>
      <p className="muted">
        每地 25 席，由当地选民直选。名单门槛 3%，按顿特法分配。地方党团的实力会影响本区国会议员的投票意愿。
      </p>
      <div className="pol-table">
        <table>
          <thead>
            <tr>
              <th>地区</th>
              <th>行政长官 / 执政联盟</th>
              {parties.map((a, i) => (
                <th key={i}>
                  <Badge id={i} names={p.names} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {p.local.map((row, r) => (
              <tr key={r}>
                <td>{regions[r].name}</td>
                <td>
                  {localLeader(p, r).governor}
                  <br />
                  <span className="muted">
                    {localLeader(p, r)
                      .ids.map((id) => p.names[id])
                      .join(' · ')}
                  </span>
                </td>
                {row.map((v, i) => (
                  <td key={i}>
                    {v === Math.max(...row) ? (
                      <b style={{ color: 'var(--blue,#3266df)' }}>{v} 席</b>
                    ) : (
                      v + ' 席'
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const rules = [
  '96 个单一选区各选出一人，另有 84 席按全国党票独立分配。',
  '全国 180 席均按党票分配。选区只负责计票，不产生直选议员。',
  '96 个选区各选出得票最多的一名候选人，不设名单席。',
  '96 个选区各选出一人。首轮无人过半时，前两名进入第二轮，选民按理念距离转投。',
]
function ElectionLaw({ g, act }: PageProps) {
  const { p } = g
  const [law, set] = useState(p.system),
    [threshold, setThreshold] = useState(p.threshold)
  const last = p.elections.at(-1)!
  const test = countBallots(
    law,
    threshold,
    last.districts.map((d) => {
      const a = { ...d, winner: d.votes.indexOf(Math.max(...d.votes)) }
      if (law === 3 && d.runoff) return d
      return a
    }),
  )
  const queued = p.bills.some((b) => b.data?.law)
  return (
    <div className="card pol-stack">
      <div className="pol-row">
        <h2>选举法修订</h2>
        <span className="pol-tag">现行 · {systems[p.system]}</span>
      </div>
      <div className="pol-flex">
        {systems.map((s, i) => (
          <button className={'btn ' + (law === i ? 'pol-current' : '')} onClick={() => set(i)} key={s}>
            {s}
          </button>
        ))}
      </div>
      <p>{rules[law]}</p>
      {law < 2 && (
        <div className="pol-stack">
          <label className="pol-row">
            全国名单门槛　{threshold}%{' '}
            <input
              type="range"
              min={0}
              max={10}
              value={threshold}
              onChange={(e) => setThreshold(+e.target.value)}
            />
          </label>
          <p className="muted">
            采用顿特法，以各党票数除以已有席数加一，最高商得下一席。
            {threshold > 8 ? '门槛超出宪法上限，将触发司法审查。' : ''}
          </p>
        </div>
      )}
      {(law !== 3 || last.system === 3) && (
        <div className="pol-hall">
          <Seats seats={test.seats} names={last.names} />
          <div className="pol-stack">
            <h3>上届选票按新制重算</h3>
            {parties.map((_, i) => (
              <div key={i} className="pol-row">
                <Badge id={i} names={last.names} />
                <b>
                  {test.seats[i]} 席　{signed(test.seats[i] - last.seats[i])}
                </b>
              </div>
            ))}
          </div>
        </div>
      )}
      {law === 3 && last.system !== 3 && <p className="muted">上届未举行次轮投票，无法直接重算。</p>}
      {hasControl(g) && (
        <div className="pol-flex">
          <button
            className="btn primary"
            disabled={
              !canPropose(g) || queued || (law === p.system && (law >= 2 || threshold === p.threshold))
            }
            onClick={() =>
              act((x) =>
                propose(x, {
                  name: '选举法修订案',
                  kind: '改革',
                  stance: law >= 2 ? 0.48 : -0.16,
                  data: { law: { system: law, threshold: law < 2 ? threshold : p.threshold } },
                }),
              )
            }
          >
            {queued ? '修订案审议中' : '提交国会审议'}
          </button>
          <p className="muted">通过后适用于下一次全国选举。提前选举可在国会看守期间或沙盒模式下发起。</p>
        </div>
      )}
    </div>
  )
}

const delta = (v: number) => (v > 0 ? '+' : '') + v.toFixed(1)
const pageSize = 12
function DistrictDetails({
  result,
  prior,
  id,
  g,
}: {
  result: Election
  prior?: Election
  id: number
  g: PageProps['g']
}) {
  const {
    d,
    runner,
    turnout,
    turnoutDelta,
    ballots,
    nominees,
    firstShare,
    shareDelta,
    marginVotes,
    changed,
  } = districtReport(result, id, prior)
  const [first, setFirst] = useState(false)
  const votes = first ? d.votes : (d.runoff ?? d.votes)
  const previous = prior?.districts[id]
  const local = constituency(g.seed, id, g.history[result.q]?.regional)
  const candidateIndex = Number(d.member === candidate(id, d.winner, 1))
  return (
    <>
      <div className="pol-local-kpi">
        <strong>{result.system === 1 ? result.names[d.winner] + ' 票数第一' : d.member + ' 当选'}</strong>
        <p>
          领先{result.names[runner]} {marginVotes.toLocaleString()} 票 · {d.margin.toFixed(2)} 个百分点
        </p>
        <p>
          投票率 {pct(turnout)}
          {turnoutDelta === undefined ? '' : '（' + delta(turnoutDelta) + ' 点）'} · 登记{' '}
          {d.eligible.toLocaleString()} 人
        </p>
      </div>
      {d.runoff && (
        <div className="tabs">
          <button className={first ? '' : 'active'} onClick={() => setFirst(false)}>
            决选
          </button>
          <button className={first ? 'active' : ''} onClick={() => setFirst(true)}>
            首轮
          </button>
        </div>
      )}
      <div className="pol-stack pol-tight">
        {votes.map((v, i) => (
          <div className="pol-district-vote" key={i}>
            <Badge names={result.names} id={i} />
            <Meter value={(v * 100) / ballots} color={parties[i].color} />
            <span>{v.toLocaleString()}</span>
            <b>{pct((v * 100) / ballots)}</b>
          </div>
        ))}
      </div>
      {previous && prior && shareDelta && (
        <p className="pol-swing">
          {changed ? '领先党变化' : '领先党延续'} · {prior.names[previous.winner]} → {result.names[d.winner]}
          。{result.names[d.winner]}首轮得票率 {pct(firstShare[d.winner])}，较对照届{' '}
          {delta(shareDelta[d.winner])} 个百分点。
        </p>
      )}
      <details className="pol-voters">
        <summary>选民构成与候选人</summary>
        <p>
          城镇人口 {pct(local.urban)}，产业工人 {pct(local.workers)}，高等教育 {pct(local.education)}，老年人{' '}
          {pct(local.old)}。这些特征影响各党的议题吸引力，教育与年龄也影响投票率。
        </p>
        {result.system === 1 ? (
          <p>该届按全国党票分配名单席，本区得票第一不产生直选议席。</p>
        ) : (
          <p>
            {d.member}声望为 {fame(g.seed, id, d.winner, candidateIndex)}，超过 60
            会提高该党在本区的得票倾向。
          </p>
        )}
        {d.runoff && <p>首轮无人过半。被淘汰政党的选票按五维理念距离转向两位决选候选人。</p>}
        {nominees.map(
          (name, i) =>
            name && (
              <div key={i} className="pol-row">
                <Badge id={i} names={result.names} />
                <span>{name}</span>
              </div>
            ),
        )}
      </details>
    </>
  )
}
function ElectionNight({ g }: PageProps) {
  const p = g.p
  const [idx, choose] = useState(p.elections.length - 1)
  const result = p.elections[idx] ?? p.elections.at(-1)!
  const [baseline, compare] = useState(idx - 1)
  const previous = p.elections[baseline]
  const [query, change] = useState<DistrictQuery>(initialQuery)
  const [page, setPage] = useState(0)
  const [atlasVersion, resetAtlas] = useState(0)
  const mapRef = useRef<HTMLDivElement>(null),
    resultsRef = useRef<HTMLDivElement>(null)
  function filter(fields: Partial<DistrictQuery>) {
    change({ ...query, ...fields })
    setPage(0)
  }
  function focus(node: HTMLDivElement | null) {
    node?.focus({ preventScroll: true })
    node?.scrollIntoView({ block: 'start' })
  }
  const [count, setCount] = useState(result.q === g.q ? 0 : 96)
  const [playing, setPlaying] = useState(result.q === g.q)
  const [id, select] = useState(0)
  useEffect(() => {
    if (!playing) return
    const timer = setInterval(() => setCount((n) => Math.min(n + 1, 96)), 85)
    return () => clearInterval(timer)
  }, [playing])
  useEffect(() => {
    if (count === 96) setPlaying(false)
  }, [count])
  const reported = result.districts.slice(0, count)
  const { seats, votes, list, direct, turnout } = countBallots(result.system, result.threshold, reported)
  const d = reported[id]
  const rows = useMemo(() => districtRows(result, previous, count, query), [result, previous, count, query])
  const currentPage = Math.max(0, Math.min(page, Math.ceil(rows.length / pageSize) - 1))
  function locate(next: number, fromMap: boolean) {
    select(next)
    const index = rows.findIndex((row) => row.d.id === next)
    if (fromMap && index === -1 && next < count) {
      filter({ ...initialQuery, sort: 'id' })
      setPage(Math.floor(next / pageSize))
    } else if (index >= 0) setPage(Math.floor(index / pageSize))
    if (!fromMap) {
      setPlaying(false)
      resetAtlas((v) => v + 1)
      focus(mapRef.current)
    }
  }
  const total = sum(votes)
  return (
    <div className="pol-stack">
      <div className="card pol-stack">
        <div className="pol-row">
          <div className="pol-flex">
            <h2>
              <Radio size={18} /> 选举之夜
            </h2>
            <span className="pol-tag">{systems[result.system]}</span>
          </div>
          <select
            value={idx}
            aria-label="选举届次"
            onChange={(e) => {
              choose(+e.target.value)
              compare(+e.target.value - 1)
              filter(initialQuery)
              setCount(96)
              setPlaying(false)
            }}
          >
            {p.elections.map((x, i) => (
              <option value={i} key={i}>
                {date(x.q)} 全国大选
              </option>
            ))}
          </select>
          {idx > 0 && (
            <label className="pol-flex">
              对照届
              <select
                value={baseline}
                aria-label="对照届次"
                onChange={(e) => {
                  compare(+e.target.value)
                  setPage(0)
                }}
              >
                {p.elections.slice(0, idx).map((r, i) => (
                  <option key={i} value={i}>
                    {date(r.q)}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <div className="pol-flex">
          <button
            className="btn primary"
            onClick={() => {
              if (count === 96) setCount(0)
              setPlaying(!playing)
            }}
          >
            {count === 96 ? (
              <RefreshCw size={15} />
            ) : playing ? (
              <Pause size={15} />
            ) : (
              <CirclePlay size={15} />
            )}
            {count === 96 ? '重播开票' : playing ? '暂停开票' : '继续开票'}
          </button>
          <span>已报 {count} / 96 区</span>
          <input
            className="pol-slider"
            aria-label="开票进度"
            data-lesson-state={count === 96 ? 'counted-' + idx : 'counting'}
            min={0}
            max={96}
            value={count}
            type="range"
            onChange={(e) => {
              setPlaying(false)
              setCount(+e.target.value)
            }}
          />
          <span>
            投票率 <b>{pct(turnout)}</b>
          </span>
          <span>
            有效票 <b>{total.toLocaleString()}</b>
          </span>
        </div>
        <div className="pol-hall pol-night pol-anchor" tabIndex={-1} ref={mapRef}>
          <div className="pol-map">
            <Atlas
              districts
              values={result.districts.map((x, i) => (i < count ? x.margin : 0))}
              colors={result.districts.map((x, i) => (i < count ? parties[x.winner].color : '#c9d5e5'))}
              formatValue={(v, i) =>
                i < count ? result.names[result.districts[i].winner] + ' +' + v.toFixed(1) : '等待开票'
              }
              key={atlasVersion}
              onSelect={(next) => locate(next, true)}
              selected={id}
            />
          </div>
          <div className="pol-stack">
            <div className="pol-row">
              <h3>{districtName(id)}</h3>
              <span className="pol-tag">
                {d ? (result.system === 1 ? '名单区' : d.runoff ? '第二轮' : '首轮') : '等待开票'}
              </span>
            </div>
            {d ? (
              <DistrictDetails key={result.q + '-' + id} result={result} prior={previous} id={id} g={g} />
            ) : (
              <p className="muted">选择地图上的已开票选区可查看结果。</p>
            )}
            <button className="link" onClick={() => focus(resultsRef.current)}>
              查找选区与候选人 <ChevronRight size={15} />
            </button>
          </div>
        </div>
        <div className="pol-table">
          <table>
            <thead>
              <tr>
                <th>党团</th>
                <th>全国得票</th>
                <th>占比</th>
                <th>直选</th>
                <th>名单</th>
                <th>席位</th>
                <th>较对照届</th>
              </tr>
            </thead>
            <tbody>
              {votes.map((v, i) => (
                <tr key={i}>
                  <td>
                    <Badge id={i} names={result.names} />
                  </td>
                  <td>{v.toLocaleString()}</td>
                  <td>{pct((v * 100) / (total || 1))}</td>
                  <td>{direct[i]}</td>
                  <td>{list[i]}</td>
                  <td>
                    <b>{seats[i]}</b>
                  </td>
                  <td>{previous && count === 96 ? signed(seats[i] - previous.seats[i]) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted">
          开票期间名单席按已报选票暂估，全国席位变化在全部开票后显示。双轮制全国得票采用首轮数据。
        </p>
      </div>
      <div className="card pol-stack pol-anchor" ref={resultsRef} tabIndex={-1}>
        <div className="pol-row">
          <h2>
            选区检索{' '}
            <span className="pol-tag">
              {rows.length} / {count} 区
            </span>
          </h2>
          <button
            className="link"
            disabled={Object.keys(initialQuery).every(
              (key) => query[key as keyof DistrictQuery] === initialQuery[key as keyof DistrictQuery],
            )}
            onClick={() => filter(initialQuery)}
          >
            重置筛选
          </button>
        </div>
        <div className="pol-filters">
          <input
            type="search"
            aria-label="查找选区或候选人"
            placeholder="搜索选区或候选人"
            value={query.query}
            onChange={(e) => filter({ query: e.target.value })}
          />
          <select
            aria-label="选区所属地区"
            value={query.region}
            onChange={(e) => filter({ region: +e.target.value })}
          >
            <option value={-1}>全部地区</option>
            {regions.map((r, i) => (
              <option key={i} value={i}>
                {r.name}
              </option>
            ))}
          </select>
          <select
            aria-label="领先党团"
            value={query.winner}
            onChange={(e) => filter({ winner: +e.target.value })}
          >
            <option value={-1}>全部领先党</option>
            {result.names.map((n, i) => (
              <option key={i} value={i}>
                {n}
              </option>
            ))}
          </select>
          <select
            aria-label="选区排序"
            value={query.sort}
            onChange={(e) => filter({ sort: e.target.value as DistrictQuery['sort'] })}
          >
            <option value="margin">领先幅度最小</option>
            <option value="votes">票差最小</option>
            <option value="turnout">投票率最高</option>
            <option value="id">按选区编号</option>
          </select>
        </div>
        <div className="tabs">
          {(['all', 'close', 'change', 'runoff'] as const).map(
            (v, i) =>
              (v !== 'runoff' || result.system === 3) && (
                <button
                  key={v}
                  className={query.filter === v ? 'active' : ''}
                  aria-pressed={query.filter === v}
                  disabled={v === 'change' && !previous}
                  onClick={() => filter({ filter: v })}
                >
                  {['全部选区', '领先 ≤ 5 点', '领先党变化', '进入决选'][i]}
                </button>
              ),
          )}
        </div>
        <p className="muted">
          点选记录可定位地图。领先幅度按最终轮计算。
          {previous ? '对照 ' + date(previous.q) + ' 的同一选区。' : '首届档案尚无可比届次。'}
          {!result.nominationCodes ? '旧存档仅保留领先候选人姓名。' : ''}
        </p>
        {rows.length ? (
          <div className="pol-races">
            <div className="pol-race-columns pol-col-names">
              <span>选区</span>
              <span>领先党 · 候选人</span>
              <span>投票率</span>
              <span>票差</span>
              <span>领先幅度</span>
              <span />
            </div>
            {rows.slice(currentPage * pageSize, (currentPage + 1) * pageSize).map((row) => {
              const x = row.d
              const match =
                query.query &&
                row.nominees.find(
                  (n) => n && n.replace(/[·・.\s]/g, '').includes(query.query.replace(/[·・.\s]/g, '')),
                )
              return (
                <button
                  className="pol-race-columns"
                  key={x.id}
                  aria-pressed={x.id === id}
                  onClick={() => locate(x.id, false)}
                >
                  <span>
                    <b>{districtName(x.id)}</b>
                    {row.changed && <small>领先党变化</small>}
                  </span>
                  <span>
                    <Badge names={result.names} id={x.winner} />
                    <small>
                      {x.member}
                      {match && match !== x.member ? ' · 另有 ' + match : ''}
                    </small>
                  </span>
                  <span>
                    <em>投票率 </em>
                    {pct(row.turnout)}
                  </span>
                  <span>
                    <em>票差 </em>
                    {row.marginVotes.toLocaleString()}
                  </span>
                  <span>
                    <b>{x.margin.toFixed(2)} 点</b>
                  </span>
                  <ChevronRight size={15} />
                </button>
              )
            })}
          </div>
        ) : (
          <p className="pol-tip">{count ? '没有符合条件的已开票选区。' : '正在等待第一批结果。'}</p>
        )}
        {rows.length > pageSize && (
          <div className="pol-row">
            <button
              className="btn"
              disabled={!currentPage}
              onClick={() => {
                setPage(currentPage - 1)
                focus(resultsRef.current)
              }}
            >
              上一页
            </button>
            <span>
              {currentPage + 1} / {Math.ceil(rows.length / pageSize)}
            </span>
            <button
              className="btn"
              disabled={(currentPage + 1) * pageSize >= rows.length}
              onClick={() => {
                setPage(currentPage + 1)
                focus(resultsRef.current)
              }}
            >
              下一页
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

const parliament = ['国会与内阁', '立法议程', '政党档案', '议员名册', '共和国宪法']
const elections = ['民意与预测', '竞选总部', '选举之夜', '选举法', '地方选举']
export function PoliticsPage(props: PageProps) {
  const isElection = props.page === '选举中心'
  const { p } = props.g
  const [index, setIndex] = useState(isElection && p.forming ? 2 : 0)
  const latest = p.elections.at(-1)!
  useEffect(() => {
    setIndex(isElection && latest.q === props.g.q ? 2 : 0)
  }, [isElection, latest.q])
  const tabs = isElection ? elections : parliament
  const Page = (
    isElection
      ? [Surveys, Campaign, ElectionNight, ElectionLaw, Local]
      : [Cabinet, Bills, Parties, Members, Constitution]
  )[index]
  return (
    <div className="pol-root pol-stack">
      <div className="tabs">
        {tabs.map((name, i) => (
          <button
            key={i}
            data-coach={`tab-${i}`}
            aria-pressed={index === i}
            className={index === i ? 'active' : ''}
            onClick={() => setIndex(i)}
          >
            {name}
            {i === 1 && !isElection && p.bills.length ? ' (' + p.bills.length + ')' : ''}
          </button>
        ))}
      </div>
      {p.forming && index !== 0 && (
        <div className="pol-row pol-tip">
          <span>政府进入看守期。请在本季协商新内阁。</span>
          <button className="btn" data-coach="negotiate" onClick={() => setIndex(0)}>
            组阁协商 <ChevronRight size={14} />
          </button>
        </div>
      )}
      <Page {...props} key={latest.q} />
    </div>
  )
}
