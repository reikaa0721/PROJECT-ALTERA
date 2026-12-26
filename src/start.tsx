import { createRoot } from 'react-dom/client'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import type { Game, Mode } from './types'
import { create } from './game'
import { paths } from './locale'
import { restore } from './storage'
import './style.css'
import './layout.css'
import './themes.css'

const App = lazy(() => import('./main'))
const Home = lazy(() => import('./Home'))
const Cinema = lazy(() => import('./Cinema'))
function route() {
  const hash = location.hash.slice(1)
  if (hash === 'pv') return 'pv'
  if (hash === 'tutorial') return 'coach'
  if (
    (paths as readonly string[]).includes(hash) ||
    (!hash && new URL(location.href).searchParams.has('theme'))
  )
    return 'play'
  return 'home'
}
function Site({ saved, local }: { saved?: Game; local: boolean }) {
  const live = useRef(saved)
  const [screen, screenTo] = useState(route)
  useEffect(() => {
    const jump = () => screenTo(route())
    window.addEventListener('hashchange', jump)
    return () => window.removeEventListener('hashchange', jump)
  }, [])
  useEffect(() => {
    window.scrollTo(0, 0)
    if (screen === 'coach') history.replaceState(null, '', '#overview')
    const marketing = screen === 'pv' || screen === 'home'
    if (marketing)
      document.title = screen === 'pv' ? '共和国的重量 · ALTERA' : 'ALTERA · The Republic | 阿尔特拉共和国'
    document
      .querySelector('meta[name=theme-color]')
      ?.setAttribute(
        'content',
        marketing ? '#06191c' : getComputedStyle(document.documentElement).getPropertyValue('--bg'),
      )
  }, [screen])
  function play(mode: Mode) {
    if (!live.current) live.current = create(undefined, mode)
    location.hash = 'overview'
  }
  return (
    <Suspense
      fallback={
        <div
          role="status"
          style={{
            background: '#06191c',
            color: '#d9ba83',
            minHeight: '100dvh',
            display: 'grid',
            placeItems: 'center',
            font: '24px Georgia',
            letterSpacing: 6,
          }}
        >
          ALTERA
        </div>
      }
    >
      {screen === 'home' ? (
        <Home saved={live.current} start={play} />
      ) : screen === 'pv' ? (
        <Cinema saved={!!live.current} />
      ) : (
        <App
          local={local}
          initial={live.current ?? create()}
          onWorld={(w) => {
            live.current = w
          }}
          guided={screen === 'coach'}
        />
      )}
    </Suspense>
  )
}
async function boot() {
  try {
    document.documentElement.classList.toggle('readable', localStorage.getItem('altera-text') === '1')
  } catch {}
  let saved: Game | undefined,
    local = true
  try {
    const s = await restore()
    if (s?.version === 1) saved = s
  } catch {
    local = false
  }
  createRoot(document.getElementById('root')!).render(<Site saved={saved} local={local} />)
}
void boot()
