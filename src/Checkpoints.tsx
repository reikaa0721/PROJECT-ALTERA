import { useState, useEffect } from 'react'
import type { Game } from './types'
import { Pin, PinOff, FileDown, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { Compare } from './Research'
import { date } from './game'
import { remove, updateSlot, type Slot } from './storage'
import { serialize, download } from './transfer'
import { Paths } from './Paths'
type Props = {
  g: Game
  list: Slot[]
  load: (s: Game) => void
  refresh: () => Promise<void>
  fail: (error: string) => void
}
export function Checkpoints({ g, list, load, refresh, fail }: Props) {
  const [tab, view] = useState(0),
    [term, search] = useState(''),
    [rename, edit] = useState(''),
    [newName, label] = useState(''),
    [selected, compare] = useState(''),
    [pending, ask] = useState('')
  const filtered = list.filter(
    (s) =>
      (!tab || (tab === 1 ? s.pinned : tab === 2 ? !s.backup : s.backup)) &&
      (s.name + ' ' + date(s.g.q) + ' ' + s.g.mode + ' ' + s.g.seed).includes(term.trim()),
  )
  useEffect(() => {
    if (selected) document.getElementById('comparison')?.scrollIntoView({ block: 'nearest' })
  }, [selected])
  const write = async (s: Slot, changes: { name?: string; pinned?: boolean }) => {
    try {
      await updateSlot(s, changes)
      edit('')
      await refresh()
    } catch {
      fail('无法更新存档，请检查存储空间。')
    }
  }
  return (
    <>
      {list.length > 0 && (
        <div className="stack">
          <div className="tabs">
            {['全部', '置顶', '手动', '备份'].map((l, i) => (
              <button
                key={i}
                className={i === tab ? 'active' : ''}
                onClick={() => {
                  view(i)
                  ask('')
                }}
              >
                {l}
              </button>
            ))}
          </div>
          {list.length > 2 && (
            <input
              aria-label="查找存档"
              type="search"
              placeholder="名称、日期、身份或种子"
              value={term}
              onChange={(e) => search(e.target.value)}
            />
          )}
        </div>
      )}
      {filtered.length === 0 && list.length > 0 && <p>该筛选条件下没有存档。</p>}
      {filtered.map((s) => {
        const Icon = s.pinned ? PinOff : Pin
        const expanded = selected === s.id
        const n = Math.min(g.q, s.g.q)
        return (
          <div key={s.id} className="checkpoint stack">
            <div className="slot">
              <span>
                <b>{s.name}</b>
                <small>
                  {date(s.g.q)} · {s.g.mode} · 种子 {s.g.seed}
                </small>
              </span>
              <button
                className="icon"
                aria-label={s.pinned ? '取消置顶' : '置顶存档'}
                title={s.pinned ? '取消置顶' : '置顶存档'}
                onClick={() => write(s, { pinned: !s.pinned })}
              >
                <Icon size={16} />
              </button>
              <button
                className="link"
                aria-expanded={expanded}
                onClick={() => {
                  compare(expanded ? '' : s.id)
                  ask('')
                }}
              >
                {expanded ? (
                  <>
                    收起
                    <ChevronUp size={13} />
                  </>
                ) : (
                  <>
                    比较
                    <ChevronDown size={13} />
                  </>
                )}
              </button>
              <button className="btn" onClick={() => load(structuredClone(s.g))}>
                读取
              </button>
            </div>
            {rename === s.id ? (
              <form
                className="flex"
                onSubmit={(e) => {
                  e.preventDefault()
                  if (newName.trim()) void write(s, { name: newName.trim() })
                }}
              >
                <input
                  autoFocus
                  aria-label="新名称"
                  value={newName}
                  maxLength={30}
                  onChange={(e) => label(e.target.value)}
                />
                <button className="btn" disabled={!newName.trim()}>
                  保存名称
                </button>
                <button type="button" onClick={() => edit('')}>
                  取消
                </button>
              </form>
            ) : pending === s.id ? (
              <div className="between">
                <b>删除此存档？</b>
                <button className="link" onClick={() => ask('')}>
                  保留
                </button>
                <button
                  className="btn error"
                  onClick={async () => {
                    try {
                      await remove(s)
                      ask('')
                      await refresh()
                    } catch {
                      fail('删除失败')
                    }
                  }}
                >
                  确认删除
                </button>
              </div>
            ) : (
              <div className="fileTools">
                <small>{new Date(s.at).toLocaleString('zh-CN', { hour12: false })}</small>
                <button
                  onClick={() => {
                    edit(s.id)
                    label(s.name)
                  }}
                >
                  重命名
                </button>
                <button onClick={() => download(serialize(s.g), s.name + '.json')}>
                  <FileDown size={14} />
                  导出
                </button>
                <button aria-label="删除存档" title="删除存档" onClick={() => ask(s.id)}>
                  <Trash2 size={15} />
                </button>
              </div>
            )}
            {expanded && (
              <div className="stack">
                <h3 id="comparison">当前进度与「{s.name}」</h3>
                {n > 0 && (
                  <details>
                    <summary>对齐前 {n} 季的历史曲线</summary>
                    <Paths
                      start={0}
                      a={{ ...g, q: n, history: g.history.slice(0, n + 1) }}
                      b={{ ...s.g, q: n, history: s.g.history.slice(0, n + 1) }}
                      base="当前路线"
                      reform="存档路线"
                      lag={0}
                      initial={0}
                      historical
                    />
                  </details>
                )}
                <small>以下按各自存档时点比较，差额为存档减去当前进度。</small>
                <Compare
                  a={g}
                  b={s.g}
                  first={2026 + Math.floor(g.q / 4) + ' Q' + ((g.q % 4) + 1)}
                  second={2026 + Math.floor(s.g.q / 4) + ' Q' + ((s.g.q % 4) + 1)}
                />
              </div>
            )}
          </div>
        )
      })}
    </>
  )
}
