import type { Politics } from './politics'
import type { Economy } from './economy'
export const modes = ['执政', '政党', '央行', '沙盒', '观察者'] as const
export type Mode = (typeof modes)[number]
export type Bill = { name: string; stance: number; kind: '预算' | '改革' | '修宪'; data: any }
export type News = {
  pm?: string
  approval?: number
  q: number
  month: number
  title: string
  body: string
  category: string
}
export type Game = {
  version: 1
  seed: number
  rng: number
  q: number
  p: Politics
  e: Economy
  mode: Mode
  player: number
  history: Economy[]
  policies: Record<string, number>
  news: News[]
  pending: number[]
  answered: number[]
}
export type PageProps = { g: Game; act: (fn: (g: Game) => void) => void; page: string }
