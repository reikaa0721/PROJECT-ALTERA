import { useState, useEffect, useRef } from 'react'
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  ArrowRight,
  ChevronLeft,
  RotateCcw,
  Download,
  LoaderCircle,
} from 'lucide-react'
import { drawFilm } from './film'
import { takeDevice } from './soundtrack'
import './cinema.css'

const timecode = (t: number) => (t >= 60 ? '01:00' : '00:' + String(Math.floor(t)).padStart(2, '0'))
const source = 'https://github.com/reikaa0721/PROJECT-ALTERA/releases/download/v1.1.0/ALTERA-1080p.mp4'
export default function Cinema({ saved }: { saved: boolean }) {
  const stage = useRef<HTMLDivElement>(null),
    canvas = useRef<HTMLCanvasElement>(null)
  const [device, setDevice] = useState<AudioContext | undefined>(takeDevice)
  const [ready, loaded] = useState(false),
    [muted, mute] = useState(false),
    [playing, play] = useState(!!device),
    [t, show] = useState(0),
    [full, expand] = useState(false),
    [silent, fallback] = useState(false)
  const current = useRef(0),
    buffer = useRef<Float32Array[]>([]),
    music = useRef<AudioBuffer | undefined>(undefined),
    node = useRef<AudioBufferSourceNode | undefined>(undefined)
  const controls = useRef<HTMLButtonElement>(null)
  const render = (t: number) => {
    const el = canvas.current
    if (!el) return
    const ctx = el.getContext('2d', { alpha: false })!
    ctx.setTransform(el.width / 1920, 0, 0, el.height / 1080, 0, 0)
    drawFilm(ctx, t)
  }
  function seek(value: number) {
    const to = Math.min(60, Math.max(0, value))
    play(false)
    current.current = to
    show(to)
    render(to)
  }
  function toggle() {
    if (playing) {
      play(false)
      return
    }
    if (current.current >= 60) seek(0)
    if (!device && !silent) {
      try {
        const ac = new AudioContext()
        setDevice(ac)
        void ac.resume().catch(() => fallback(true))
      } catch {
        fallback(true)
      }
    } else if (device) void device.resume().catch(() => fallback(true))
    play(true)
  }
  function zoom() {
    if (document.fullscreenElement) void document.exitFullscreen()
    else if (full) expand(false)
    else if (stage.current?.requestFullscreen)
      void stage.current.requestFullscreen().catch(() => expand(true))
    else expand(true)
  }
  useEffect(() => {
    const hide = () => {
      if (document.hidden) play(false)
    }
    const fullscreen = () => expand(!!document.fullscreenElement)
    let worker: Worker | undefined
    try {
      worker = new Worker(new URL('./score.worker.ts', import.meta.url), { type: 'module' })
    } catch {
      fallback(true)
      loaded(true)
    }
    const fail = () => {
      fallback(true)
      loaded(true)
      worker?.terminate()
    }
    if (worker)
      worker.onmessage = (e: MessageEvent<Float32Array[]>) => {
        clearTimeout(timeout)
        buffer.current = e.data
        loaded(true)
        worker?.terminate()
      }
    if (worker) worker.onerror = fail
    const timeout = setTimeout(() => {
      if (!buffer.current.length) fail()
    }, 15000)
    const resize = () => {
      const el = canvas.current!
      el.width = innerWidth > 1250 || document.fullscreenElement ? 1920 : innerWidth > 650 ? 1440 : 960
      el.height = (el.width * 9) / 16
      render(current.current || 3.5)
    }
    resize()
    document.addEventListener('visibilitychange', hide)
    document.addEventListener('fullscreenchange', fullscreen)
    window.addEventListener('resize', resize)
    return () => {
      clearTimeout(timeout)
      worker?.terminate()
      document.removeEventListener('visibilitychange', hide)
      document.removeEventListener('fullscreenchange', fullscreen)
      window.removeEventListener('resize', resize)
    }
  }, [])
  useEffect(
    () => () => {
      if (device) void device.close().catch(() => {})
    },
    [device],
  )
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && full) {
        expand(false)
        return
      }
      if ((e.target as HTMLElement)?.matches('input,button,a')) return
      if (e.code === 'Space') {
        e.preventDefault()
        controls.current?.click()
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft')
        seek(current.current + (e.key === 'ArrowRight' ? 5 : -5))
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [full])
  useEffect(() => {
    if (!ready || !playing) return
    const offset = current.current
    let frame = 0
    const clock = () => (device && !silent ? device.currentTime : performance.now() / 1000)
    if (device && !silent) {
      if (device.state !== 'running') {
        let cancelled = false
        const timeout = setTimeout(() => {
          if (!cancelled && device.state !== 'running') play(false)
        }, 1200)
        const awake = () => {
          if (!cancelled && device.state === 'running') {
            clearTimeout(timeout)
            begin()
          }
        }
        device.addEventListener('statechange', awake, { once: true })
        return () => {
          cancelled = true
          clearTimeout(timeout)
          device.removeEventListener('statechange', awake)
          stop()
        }
      }
    }
    function stop() {
      cancelAnimationFrame(frame)
      node.current?.stop()
      node.current?.disconnect()
      node.current = undefined
    }
    function begin() {
      if (device && !silent) {
        if (!music.current) {
          const buf = device.createBuffer(2, 48000 * 60, 48000)
          buffer.current.forEach((channel, i) => buf.getChannelData(i).set(channel))
          music.current = buf
          buffer.current = []
        }
        const src = device.createBufferSource()
        src.buffer = music.current
        if (!muted) src.connect(device.destination)
        src.start(0, offset)
        node.current = src
      }
      const start = clock()
      let previous = -1
      function paint() {
        const now = Math.min(60, offset + clock() - start)
        if (Math.floor(now * 30) !== previous) {
          previous = Math.floor(now * 30)
          current.current = now
          show(now)
          render(now)
        }
        if (now >= 60) {
          play(false)
          return
        }
        frame = requestAnimationFrame(paint)
      }
      paint()
    }
    begin()
    return stop
  }, [ready, playing, device, silent])
  function sound() {
    if (!device && !playing) {
      mute(!muted)
      return
    }
    if (device && node.current) {
      if (muted) node.current.connect(device.destination)
      else node.current.disconnect()
    }
    mute(!muted)
  }
  return (
    <div className="theatre">
      <div className="filmHead">
        <a href="#home">
          <ChevronLeft size={17} />
          返回官网
        </a>
        <span>ALTERA　/　THE REPUBLIC</span>
        <a href="#overview">
          {saved ? '继续游戏' : '进入游戏'}
          <ArrowRight size={17} />
        </a>
      </div>
      <div className={'projector' + (full ? ' expanded' : '')} ref={stage}>
        <div className="filmCanvas" onClick={toggle}>
          <canvas ref={canvas} aria-label="共和国的重量，60 秒中文预告片" />
          {(!playing || !ready) && (
            <button
              className="bigPlay"
              aria-label={t >= 60 ? '重播预告片' : '播放预告片'}
              onClick={(e) => {
                e.stopPropagation()
                toggle()
              }}
            >
              {!ready && playing ? (
                <>
                  <LoaderCircle className="spin" />
                  正在合成配乐
                </>
              ) : t >= 60 ? (
                <>
                  <RotateCcw />
                  重新播放
                </>
              ) : (
                <>
                  <Play fill="currentColor" />
                  {t ? '继续播放' : '播放预告片'}
                </>
              )}
            </button>
          )}
        </div>
        <div className="deck">
          <button ref={controls} aria-label={playing ? '暂停' : '播放'} onClick={toggle}>
            {playing ? <Pause fill="currentColor" /> : <Play fill="currentColor" />}
          </button>
          <span>{timecode(t)}</span>
          <input
            aria-label="宣传片进度"
            min={0}
            max={60}
            value={t}
            step={0.1}
            type="range"
            onChange={(e) => seek(+e.target.value)}
          />
          <span>01:00</span>
          <button
            disabled={silent}
            aria-label={silent ? '音频不可用' : muted ? '取消静音' : '静音'}
            onClick={sound}
          >
            {muted || silent ? <VolumeX /> : <Volume2 />}
          </button>
          <button aria-label={full ? '退出全屏' : '全屏'} onClick={zoom}>
            {full ? <Minimize /> : <Maximize />}
          </button>
        </div>
      </div>
      <div className="filmFoot">
        <div>
          <h1>共和国的重量</h1>
          <p>{silent ? '音频不可用 · 静音播放' : '官方预告片　·　原创电子配乐'}</p>
        </div>
        <a href={source}>
          <Download size={17} />
          下载 1080p
        </a>
      </div>
      {t >= 60 && (
        <div className="filmNext">
          <a href="#tutorial">开启分步引导</a>
          <a href="#overview">
            {saved ? '继续游戏' : '开始执政'} <ArrowRight size={18} />
          </a>
        </div>
      )}
    </div>
  )
}
