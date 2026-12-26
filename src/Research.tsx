import { commentary, papers } from './chronicle'
import { useMemo, useState } from 'react'
import { ScrollText, FlaskConical, BookOpen, ChevronRight } from 'lucide-react'
import { available, billFor, date, scenario } from './game'
import type { UI } from './Dashboard'
import { stamp } from './Dashboard'
import { policies } from './policies'
import { propose, hasControl, canPropose } from './politics'
import type { Game } from './types'
import { Paths, measures } from './Paths'
const stats = (g: Game) => measures.map(([, fn]) => fn(g.e))
const labels = measures.map(([label]) => label)
const num = (v: number, i: number) => v.toLocaleString('zh-CN', { maximumFractionDigits: i === 7 ? 4 : 2 })
export function Compare({ a, b, first, second }: { a: Game; b: Game; first: string; second: string }) {
  const x = stats(a),
    y = stats(b)
  return (
    <div className="overflow comparison">
      <table>
        <thead>
          <tr>
            <th>指标</th>
            <th>{first}</th>
            <th>{second}</th>
            <th>差额</th>
          </tr>
        </thead>
        <tbody>
          {labels.map((l, j) => (
            <tr key={l}>
              <td>{l}</td>
              <td>{num(x[j], j)}</td>
              <td>{num(y[j], j)}</td>
              <td>
                {y[j] - x[j] > 0.005 ? '+' : ''}
                {num(y[j] - x[j], j)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
export function Lab({ g, act, go }: UI) {
  const [i, choose] = useState(() =>
    Math.max(
      0,
      policies.findIndex((p) => available(g, +p.id)),
    ),
  )
  const [years, set] = useState(5)
  const [alternate, against] = useState(-1)
  const other = alternate !== i && g.policies[alternate] === undefined ? alternate : -1
  const baseline = other < 0 ? '现行政策' : policies[other].name
  const p = policies[i],
    b = billFor(i),
    done = g.policies[i] !== undefined
  const [a, c] = useMemo(
    () => [scenario(g, other < 0 ? null : other, years * 4), scenario(g, done ? null : i, years * 4)],
    [g, i, years, done, other],
  )
  const state = (k: number) =>
    g.policies[k] !== undefined
      ? g.q >= g.policies[k] + policies[k].lag
        ? '已生效'
        : '实施中'
      : available(g, k)
        ? ''
        : '审议中'
  const reason =
    state(i) ||
    (!hasControl(g)
      ? '当前身份仅可推演'
      : !canPropose(g)
        ? '等待组阁或审议空位'
        : i === 11 && g.p.emergency > g.q
          ? '紧急状态下暂停修宪'
          : '')
  return (
    <div className="columns">
      <section className="card">
        <h2>
          <ScrollText />
          改革目录
        </h2>
        <div className="policyList">
          {policies.map((q, k) => (
            <button
              aria-pressed={i === k}
              data-coach={`reform-${k}`}
              className={i === k ? 'chosen' : ''}
              key={q.id}
              onClick={() => choose(k)}
            >
              {q.name} <small>{state(k)}</small>
              <ChevronRight size={15} />
            </button>
          ))}
        </div>
        <button className="link" onClick={() => go('选举中心')}>
          查看选举制度 <ChevronRight size={14} />
        </button>
      </section>
      <section className="card stack">
        <div className="between">
          <h2>
            <FlaskConical />
            {p.name}
          </h2>
          <span className="tag">
            {b.kind} · {i === 11 ? '三分之二' : '绝对多数'}
          </span>
        </div>
        <div className="note">
          {p.target}　·　{p.effect}
          <br />
          实施时滞 {p.lag} 季度　·　年财政{p.cost > 0 ? '成本' : '节余'}约{' '}
          {((g.e.gdp * Math.abs(p.cost)) / 100).toFixed(1)} 亿元（GDP 的 {Math.abs(p.cost)}%）
        </div>
        <div className="between">
          <h3>{date(c.q)} 预测</h3>
          <div className="tabs">
            {[1, 5, 10].map((n) => (
              <button className={years === n ? 'active' : ''} key={n} onClick={() => set(n)}>
                {n} 年
              </button>
            ))}
          </div>
        </div>
        <label className="between">
          对照路线
          <select value={other} onChange={(e) => against(+e.target.value)}>
            <option value={-1}>现行政策</option>
            {policies.map(
              (q, k) =>
                k !== i &&
                g.policies[k] === undefined && (
                  <option key={k} value={k}>
                    {q.name}
                  </option>
                ),
            )}
          </select>
        </label>
        <Paths
          key={i}
          a={a}
          b={c}
          start={g.q}
          base={baseline}
          reform={p.name}
          lag={done ? Math.max(0, g.policies[i] + p.lag - g.q) : p.lag}
          initial={[14, 13, 16, 17, 3, 9, 15, 0, 11, 7, 8, 5][i]}
        />
        <div className="between">
          <button className="btn" onClick={() => go('国会政治')}>
            查看国会
          </button>
          <button
            data-coach="submit"
            data-lesson-state={`policy-${i}`}
            disabled={!!reason}
            className="btn primary"
            onClick={() => act((w) => propose(w, b))}
          >
            {reason || '提交国会审议'}
          </button>
        </div>
        <Compare a={a} b={c} first="对照" second={done ? '已纳入' : '改革'} />
        <small className="muted">
          假设本季通过，按法定时滞落实。两条路线共用外部冲击，冻结其他新立法、选举及临时决策。结果为模型情景，差额按原单位计。
        </small>
      </section>
    </div>
  )
}
const timeline = [
  ['1896', '维兰关税同盟成立，河谷粮食和北境煤炭首次进入统一的岛内市场。'],
  ['1924', '三港罢工迫使总督交权。十二地区代表在白庭签署《六月公约》，6 月 18 日成为共和国日。'],
  ['1947', '第二部宪法确立地方直选、宪法审查与总理责任制，保留总统作为仲裁者。'],
  ['1962', '镜海铁路贯通，西林机械厂与东港船坞带动出口工业化。'],
  ['1983', '沿岸漏油引发大规模清污运动，环境议题首次进入国会。'],
  ['1998', '外债危机后，议会授权央行独立设定利率，外汇从固定平价转向管理浮动。'],
  ['2012', '选区重划引发诉讼。国会在直选之外增加全国名单席，委托中央选举委员会独立计票。'],
]
export function Country({ g }: { g: Game }) {
  return (
    <div className="stack">
      <div className="nation">
        <img src="/flag.svg" width="66" alt="共和国国旗" />
        <div>
          <h2>阿尔特拉共和国</h2>
          <small>REPUBLIC OF ALTERA</small>
        </div>
      </div>
      <div className="note">
        首都 维兰市　·　人口 {(g.e.pop * 100).toFixed(0)} 万　·　204,294 km²
        <br />
        法定货币 阿元（ATR）　·　国庆日 6 月 18 日
      </div>
      <h3>镜海与朔海之间</h3>
      <p>
        北境的雨雪经湖原流向维兰河口。西部林区和河谷供养东岸的科技走廊，南湾与星屿则控制深水航道。全国十二个行政区各设八个选区。
      </p>
      <h3>语言与社会</h3>
      <p>
        2025 年普查中，维兰人占 62%，岭民占 21%，海屿人占 12%，其他族群占
        5%。通用维兰语，星屿与北境实行双语教育。海灯教、归正会与世俗社群在冬至共享灯船节。
      </p>
      <div className="nation">
        <img src="/seal.svg" width="68" alt="星与麦穗国徽" />
        <p>
          金星象征共同主权，麦穗与海浪纪念农业和航海传统。国旗上的蓝、白、红三色分别代表海洋、法治与自治运动。
        </p>
      </div>
    </div>
  )
}
export function Archive({ g, go }: UI) {
  const [tab, set] = useState(0)
  return (
    <section className="card stack">
      <div className="tabs">
        {['国家志', '历届政府', '立法记录', '历季统计'].map((s, i) => (
          <button key={i} className={tab === i ? 'active' : ''} onClick={() => set(i)}>
            {s}
          </button>
        ))}
      </div>
      {tab === 0 && (
        <div className="overview">
          <Country g={g} />
          <div className="stack">
            <h2>
              <BookOpen />
              共和国编年史
            </h2>
            {timeline.map(([year, text]) => (
              <div key={year} className="entry">
                <b>{year}</b>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {tab === 1 && (
        <>
          <button className="link" onClick={() => go('选举中心')}>
            查看选举档案 <ChevronRight size={16} />
          </button>
          {g.p.governments
            .slice()
            .reverse()
            .map((v, i) => (
              <div className="note" key={i}>
                <b>
                  {date(v.q)}　{v.pm} 内阁
                </b>
                <br />
                {v.parties.join(' · ')}　{v.seats} 席　{v.pledge}
              </div>
            ))}
        </>
      )}
      {tab === 2 && (
        <>
          {g.p.records.length === 0 && <p>本局尚无结案记录。审议进度可在国会政治中查看。</p>}
          {g.p.records
            .slice()
            .reverse()
            .map((v) => (
              <div key={v.id} className="between">
                {date(v.proposed)} 提案　{v.name}
                <b>{v.status}</b>
              </div>
            ))}
        </>
      )}
      {tab === 3 && (
        <div className="overflow archiveStats">
          <table>
            <thead>
              <tr>
                <th>季度</th>
                {labels.map((n) => (
                  <th key={n}>{n}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {g.history
                .map((e, q) => (
                  <tr key={q}>
                    <td>{date(q)}</td>
                    {stats({ ...g, e }).map((v, i) => (
                      <td key={i}>{num(v, i)}</td>
                    ))}
                  </tr>
                ))
                .reverse()}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
export function Article({ g, index }: { g: Game; index: number }) {
  const [paper, set] = useState(0)
  const n = g.news[index]
  return (
    <div className="stack">
      <div className="tabs">
        {papers.map((x, j) => (
          <button key={x} className={paper === j ? 'active' : ''} onClick={() => set(j)}>
            {x}
          </button>
        ))}
      </div>
      <span className="muted">
        {stamp(n)}　·　{n.category}　·　{papers[paper]}
      </span>
      <p>{n.body}</p>
      <div className="note">{commentary(g, n, paper)}</div>
      <small className="muted">
        {n.pm && '当时的总理 · ' + n.pm}　
        {n.approval !== undefined && '政府支持率 ' + n.approval.toFixed(1) + '%'}
      </small>
    </div>
  )
}
