import { createContext, useContext, useState } from 'react'

// Presentation preferences stay outside the simulated world and all portable saves.
export const themes = {
  classic: {
    name: '共和国蓝',
    source: 'ALTERA · 原版',
    note: '靛蓝导航与明亮的统计工作区',
    chrome: '#101e37',
    map: ['#bfdbfa', '#96c3f3', '#73aae9', '#508edc', '#3473cc', '#2157ab'],
    charts: ['#346fea', '#0ca68c', '#f19a24', '#8861ee'],
  },
  night: {
    name: '夜航图志',
    source: 'ALTERA · 原创',
    note: '墨绿海图、鎏金星轨与衬线标题',
    chrome: '#0c2224',
    map: ['#224348', '#275456', '#336966', '#488177', '#70a393', '#bbcdaf'],
    charts: ['#e6bc79', '#69cfba', '#f19373', '#a5b3e0'],
  },
  uk: {
    name: '英国',
    source: 'GOV.UK',
    note: '亮蓝页眉、粗体标题与绿色行动键',
    chrome: '#1d70b8',
    map: ['#c8e7f9', '#8bc9f0', '#61abd8', '#388dc8', '#1d70b8', '#074e89'],
    charts: ['#1d70b8', '#007e69', '#d65b00', '#803f95'],
  },
  fr: {
    name: '法国',
    source: 'GOUVERNEMENT',
    note: '法兰西蓝、红色细节与严整方格',
    chrome: '#000091',
    map: ['#d7dbff', '#b3baff', '#8a93ed', '#686ed2', '#4748b7', '#000091'],
    charts: ['#000091', '#09816d', '#e6454d', '#806bb1'],
  },
  ca: {
    name: '加拿大',
    source: 'CANADA.CA',
    note: '深海军蓝、红色短线和双语刊头',
    chrome: '#23384e',
    map: ['#c5dfea', '#9abfcf', '#719fb7', '#507c96', '#315772', '#1d3854'],
    charts: ['#284e71', '#148579', '#be3a38', '#7464a5'],
  },
  sg: {
    name: '新加坡',
    source: 'GOV.SG',
    note: '珊瑚红、海湾青与圆角服务卡片',
    chrome: '#942138',
    map: ['#c5eae6', '#94d9d5', '#6ac7c7', '#39a3ab', '#167d8e', '#135666'],
    charts: ['#bc2345', '#008984', '#da7c1d', '#785dc1'],
  },
} as const
export type Theme = keyof typeof themes
export const choices = Object.keys(themes) as Theme[]
const key = 'altera-theme-v1'
const valid = (s: string | null): s is Theme => s !== null && Object.hasOwn(themes, s)
function initialTheme(): Theme {
  if (typeof window === 'undefined') return 'classic'
  const preview = new URL(location.href).searchParams.get('theme')
  if (valid(preview)) return preview
  try {
    const saved = localStorage.getItem(key)
    if (valid(saved)) return saved
  } catch {
    /* private session */
  }
  return 'classic'
}
function paint(t: Theme) {
  document.documentElement.dataset.theme = t
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', themes[t].chrome)
}
const initial = initialTheme()
if (typeof document !== 'undefined') paint(initial)
export const ThemeContext = createContext<Theme>('classic')
export const useColors = () => themes[useContext(ThemeContext)]
export function useTheme() {
  const [theme, set] = useState<Theme>(initialTheme)
  const [persistent, confirm] = useState<boolean | null>(
    valid(new URL(location.href).searchParams.get('theme')) ? null : true,
  )
  function choose(t: Theme) {
    paint(t)
    set(t)
    try {
      localStorage.setItem(key, t)
      confirm(true)
    } catch {
      confirm(false)
    }
    const url = new URL(location.href)
    if (url.searchParams.has('theme')) {
      url.searchParams.delete('theme')
      history.replaceState(history.state, '', url)
    }
  }
  return { theme, choose, persistent }
}
