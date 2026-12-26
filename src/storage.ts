import { get, set, entries, del } from 'idb-keyval'
import type { Game } from './types'
const root = 'altera-v1-'
export const autosave = (g: Game) => set(root + 'live', g)
export const restore = () => get<Game>(root + 'live')
export type Slot = { name: string; id: string; at: number; g: Game }
export async function slots() {
  return (await entries<string, Slot>())
    .filter(([k]) => typeof k === 'string' && k.startsWith(root + 'slot-'))
    .map(([, s]) => s)
    .sort((a, b) => b.at - a.at)
}
export const remove = (s: Slot) => del(s.id)
export async function save(name: string, g: Game) {
  const at = Date.now(),
    id = root + 'slot-' + at
  await set(id, { id, name, g, at })
}
