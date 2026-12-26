import { useState } from 'react'
import { BookOpen, ChevronLeft, ChevronRight, CalendarDays, Download } from 'lucide-react'
import { date } from './game'
import { briefing } from './briefing'
import { download } from './transfer'
import type { UI } from './Dashboard'
import { Feed, stamp } from './Dashboard'
export function Press(props: UI) {
  const { g, go } = props
  const [q, change] = useState<number>(),
    period = q ?? g.q
  const [all, filter] = useState(false)
  const b = briefing(g, period)
  const items = [
    ['内阁与议会', b.government, '国会政治'],
    ['经济与民意', b.economy, '经济分析'],
    ['地区动态', b.region, '国家地图'],
  ]
  function exportReport() {
    const text = [
      date(period) + ' · 阿尔特拉共和国',
      b.title,
      ...items.map(([k, v]) => k + '\n' + v),
      '本季新闻',
      ...b.headlines.map(({ n }) => stamp(n) + '　' + n.title + '\n' + n.body),
    ].join('\n\n')
    download(text, 'ALTERA-' + (2026 + Math.floor(period / 4)) + '-Q' + ((period % 4) + 1) + '.txt')
  }
  return (
    <div className="stack">
      <section className="card digest">
        <div className="between digestHead">
          <h2>
            <BookOpen />
            季度报告
          </h2>
          <div className="flex">
            <button
              className="icon"
              title="上季度"
              disabled={period === 0}
              onClick={() => change(period - 1)}
            >
              <ChevronLeft size={16} />
            </button>
            <select
              aria-label="报告季度"
              value={period}
              onChange={(e) => change(+e.target.value === g.q ? undefined : +e.target.value)}
            >
              {g.history
                .map((_, k) => (
                  <option value={k} key={k}>
                    {date(k)}
                    {k === g.q ? ' · 本季' : ''}
                  </option>
                ))
                .reverse()}
            </select>
            <button
              className="icon"
              title="下一季度报告"
              disabled={period === g.q}
              onClick={() => change(period + 1 === g.q ? undefined : period + 1)}
            >
              <ChevronRight size={16} />
            </button>
          </div>
          <button className="btn" onClick={exportReport}>
            <Download size={15} />
            导出报告
          </button>
        </div>
        <div className="digestBody">
          {items.map(([k, v, page]) => (
            <button className="briefCell" key={k} onClick={() => go(page)}>
              <b>
                {k}
                <ChevronRight size={15} />
              </b>
              <p>{v}</p>
            </button>
          ))}
        </div>
        {b.implementation.length > 0 && (
          <div className="lawDates">
            <CalendarDays size={15} />
            {b.implementation.map(({ policy, due }) => (
              <span key={policy.id}>
                {policy.name} · {due === period ? '本季落实' : date(due) + ' 落实'}
              </span>
            ))}
          </div>
        )}
      </section>
      <div className="between">
        <div className="tabs">
          <button className={!all ? 'active' : ''} onClick={() => filter(false)}>
            本期新闻 ({b.headlines.length})
          </button>
          <button className={all ? 'active' : ''} onClick={() => filter(true)}>
            全部新闻 ({g.news.length})
          </button>
        </div>
        {period !== g.q && !all && (
          <button className="link" onClick={() => change(undefined)}>
            回到本季
          </button>
        )}
      </div>
      <Feed {...props} quarter={all ? undefined : period} />
    </div>
  )
}
