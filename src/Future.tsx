import { useState } from 'react'
import { CalendarRange, ArrowRight } from 'lucide-react'
import { delegate, date } from './game'
import { Compare } from './Research'
import type { Game } from './types'

export function Future({ g, load }: { g: Game; load: (branch: Game) => Promise<void> }) {
  const [span, set] = useState(40),
    [result, finish] = useState<Game>(),
    [busy, wait] = useState(false)
  const results = result?.p.governments.slice(g.p.governments.length)
  const elections = result?.p.elections.slice(g.p.elections.length) || []
  return (
    <div className="stack">
      <div className="note">
        将各项决策临时交给内阁、政党和央行。先查看另一条时间线，再决定是否接手。关闭窗口可保留原进度。
      </div>
      <div className="tabs">
        {[4, 16, 40, 100].map((n) => (
          <button
            disabled={busy}
            key={n}
            className={n === span ? 'active' : ''}
            onClick={() => {
              set(n)
              finish(undefined)
            }}
          >
            {n / 4} 年
          </button>
        ))}
      </div>
      <div className="between">
        <b>{date(g.q)}</b>
        <ArrowRight size={16} />
        <b>{date(g.q + span)}</b>
      </div>
      {!result ? (
        <button
          className="btn primary"
          disabled={busy}
          onClick={async () => {
            wait(true)
            await new Promise((r) => setTimeout(r, 40))
            finish(delegate(g, span))
            wait(false)
          }}
        >
          <CalendarRange size={16} />
          {busy ? '各机构决策中…' : '模拟 ' + span + ' 个季度'}
        </button>
      ) : (
        <>
          <div className="note">
            全国选举 {elections.length} 次　·　新内阁 {results!.length} 届　·　新增法律{' '}
            {result.p.records.slice(g.p.records.length).filter((x) => x.status === '通过').length} 部<br />
            实际 GDP 累计变化 {((result.e.real / g.e.real - 1) * 100).toFixed(1)}%　·　最高债务率{' '}
            {Math.max(...result.history.slice(g.q + 1).map((e) => (e.debt / e.gdp) * 100)).toFixed(1)}%
          </div>
          <button
            className="btn primary"
            disabled={busy}
            onClick={async () => {
              wait(true)
              await load(result)
              wait(false)
            }}
          >
            备份当前世界并接手
          </button>
          {results!.length > 0 && (
            <>
              <h3>组阁记录</h3>
              {results!.map((r, k) => (
                <div className="between" key={k}>
                  <span>
                    <b>{r.pm}</b>　{r.seats} 席<br />
                    <small>{r.parties.join(' · ')}</small>
                  </span>
                  <small>{date(r.q)}</small>
                </div>
              ))}
            </>
          )}
          <Compare a={g} b={result} first="当前" second="托管结束" />
        </>
      )}
    </div>
  )
}
