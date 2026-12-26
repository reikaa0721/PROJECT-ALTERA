import { modes, type Game } from './types'
import { issues, step } from './game'
import { policies } from './policies'
import { parties } from './politics'
import { regions } from './world'
export function serialize(g: Game) {
  return JSON.stringify({ format: 'ALTERA', version: 1, world: g })
}
// Imported worlds never replace a running world until independently checked.
export function parseArchive(text: string): Game {
  const envelope = JSON.parse(text, (key, value) => {
    if (
      ['__proto__', 'prototype', 'constructor'].includes(key) ||
      (typeof value === 'number' && !Number.isFinite(value))
    )
      throw Error('invalid JSON value')
    return value
  })
  const g: Game = envelope.world
  const check = (condition: boolean) => {
    if (!condition) throw Error('invalid archive')
  }
  check(envelope.format === 'ALTERA' && envelope.version === 1 && g.version === 1)
  const party = (x: number) => Number.isInteger(x) && !!parties[x]
  const p = g.p
  check(
    Number.isInteger(g.q) &&
      g.q >= 0 &&
      g.q + 1 === g.history.length &&
      modes.includes(g.mode) &&
      party(g.player),
  )
  check([g.seed, g.rng].every((n) => Number.isInteger(n) && n >= 0 && n <= 4294967295))
  check(
    [p.names, p.seats, p.ratings, p.leaders, p.campaign, p.platforms, p.nominees, p.cash].every(
      (a) => a.length === parties.length,
    ),
  )
  check(
    p.coalition.length > 0 && p.coalition.every(party) && p.cabinet.every(party) && p.governments.length > 0,
  )
  check(
    p.elections.length > 0 &&
      p.elections.every((r) => r.districts.length === 96 && r.districts.every((d) => party(d.winner))),
  )
  check(
    p.seats.reduce((a, b) => a + b, 0) === p.members.length &&
      p.members.every((m) => party(m.party) && !!regions[m.region]),
  )
  check(p.seats.every((v, i) => p.members.filter((m) => m.party === i).length === v))
  check(g.pending.every((i) => Number.isInteger(i) && !!issues[i]))
  check(Object.keys(g.policies).every((i) => !!policies[+i]))
  check(g.news.every((n) => typeof n.title === 'string' && typeof n.body === 'string' && !!g.history[n.q]))
  check(
    [...g.history, g.e].every(
      (e) =>
        e.regional.length === regions.length &&
        e.industries.length === 9 &&
        e.gdp > 0 &&
        e.real > 0 &&
        e.pop > 0,
    ),
  )
  const next = structuredClone(g)
  step(next)
  check(Number.isFinite(next.e.gdp) && Number.isFinite(next.e.approval))
  return g
}
export function download(text: string, filename: string) {
  const a = document.createElement('a'),
    url = URL.createObjectURL(new Blob([text], { type: 'application/octet-stream' }))
  a.download = filename
  a.href = url
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}
