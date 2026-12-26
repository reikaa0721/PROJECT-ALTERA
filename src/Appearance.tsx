import { Check, Palette } from 'lucide-react'
import { choices, themes, type Theme } from './themes'
import { provinces } from './atlasData'

export function StarSeal() {
  return (
    <svg viewBox="0 0 64 64" width="45" height="45" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="27.5" stroke="currentColor" strokeWidth="1" />
      <circle cx="32" cy="32" r="23.5" stroke="currentColor" strokeWidth=".55" />
      {Array.from({ length: 48 }, (_, i) => (
        <path
          key={i}
          transform={'rotate(' + i * 7.5 + ' 32 32)'}
          d={i % 6 ? 'M32 5v2' : 'M32 2v9'}
          stroke="currentColor"
          strokeWidth={i % 6 ? 0.7 : 1.4}
        />
      ))}
      <path fill="currentColor" d="m32 9 4.9 17.8L52 32l-15.1 5L32 55l-5-18-15-5 15-5.2Z" />
      <path d="M32 15v34l-3.4-13.6L16 32h16l3.6-3.5L48 32H32Z" fill="#122d2c" />
      <path stroke="currentColor" d="M19 19l26 26m0-26L19 45" />
    </svg>
  )
}
export function Wordmark({ theme: t }: { theme: Theme }) {
  if (t === 'fr')
    return (
      <>
        <span className="frMonogram">A</span>
        <span>
          RÉPUBLIQUE
          <br />
          D’ALTERA<small>Liberté · Équité</small>
        </span>
      </>
    )
  if (t === 'ca')
    return (
      <>
        <svg viewBox="0 0 60 38" width="42" aria-hidden="true" fill="#c52d31">
          <path d="M0 0h12v38H0zm48 0h12v38H48zM30 4l4 11h11l-9 7 3 11-9-7-9 7 3-11-9-7h11z" />
        </svg>
        <span>
          Altera<small>Republic · République</small>
        </span>
      </>
    )
  if (t === 'uk')
    return (
      <>
        <svg viewBox="0 0 44 44" width="34" fill="currentColor" aria-hidden="true">
          <path d="M22 2 2 38h9l11-20 11 20h9L22 2Zm0 23-6 13h12Z" />
        </svg>
        <span>
          ALTERA<small>PUBLIC SERVICE</small>
        </span>
      </>
    )
  return (
    <>
      {t === 'night' ? <StarSeal /> : <img width="39" src="/logo.svg" alt="Altera" />}
      <span>
        ALTERA<small>{t === 'sg' ? 'Public Services' : 'THE REPUBLIC'}</small>
      </span>
    </>
  )
}

// Scaled previews use the same coastline, map scale and palette as the actual game.
function Sample({ id }: { id: Theme }) {
  const { map, charts } = themes[id]
  const [paper, nav, bar, card, focus, water, ink] = {
    classic: ['#f1f4fa', '#101e37', '#fff', '#fff', '#3868dd', '#dfeef9', '#243654'],
    night: ['#0b2021', '#0a191a', '#122a2a', '#163031', '#dfbd83', '#0e2629', '#eedabb'],
    uk: ['#fff', '#f3f2f1', '#1d70b8', '#fff', '#00703c', '#e1f0fd', '#0b0c0c'],
    fr: ['#fff', '#f5f5fe', '#fff', '#f5f5fe', '#000091', '#e3e6fc', '#000091'],
    ca: ['#fff', '#26374a', '#fff', '#f3f5f7', '#b42d30', '#def0f7', '#24374e'],
    sg: ['#f9f9fb', '#fff', '#fff', '#fff', '#c12243', '#e5f5f4', '#1b4051'],
  }[id]
  const r = id === 'sg' ? 6 : id === 'classic' ? 4 : id === 'night' ? 2 : 0
  return (
    <svg viewBox="0 0 216 120" className="themeSample" aria-hidden="true">
      <rect width="216" height="120" fill={paper} />
      <rect width="45" height="120" fill={nav} />
      <rect width="216" height="15" fill={bar} />
      <rect width="45" height="15" fill={id === 'classic' || id === 'night' ? nav : bar} />
      <rect x="6" y="5" width="29" height="5" fill={id === 'classic' || id === 'uk' ? 'white' : focus} />
      <rect x="175" y="4" width="31" height="7" rx={r} fill={focus} />
      <rect x="51" y="21" width="40" height="5" fill={ink} />
      {id === 'ca' && <path d="M0 15H216M51 29h16" stroke={focus} strokeWidth="1.5" />}
      <rect x="4" y="20" width="37" height="10" rx={r} fill={focus} />
      {Array.from({ length: 8 }, (_, k) => (
        <rect
          x="9"
          y={36 + 10 * k}
          key={k}
          width={k % 2 ? 18 : 25}
          height="3"
          fill={['uk', 'fr', 'sg'].includes(id) ? ink : 'white'}
          opacity=".45"
        />
      ))}
      {charts.map((color, k) => (
        <g key={k} transform={'translate(' + (51 + k * 40) + ' 33)'}>
          <rect width="37" height="22" rx={r} fill={card} stroke={ink} strokeOpacity=".16" strokeWidth=".7" />
          <rect x="4" y="5" width="13" height="2.5" fill={ink} opacity=".5" />
          <path d="M4 15h7" strokeWidth="4" stroke={ink} />
          <path d="M16 16l4-4 3 2 5-5 2 2 4-5" stroke={color} strokeWidth="1.45" fill="none" />
        </g>
      ))}
      <rect x="51" y="60" width="98" height="53" rx={r} fill={water} />
      <g transform="translate(51 61) scale(.0245)">
        {provinces.map((d, i) => (
          <path
            key={i}
            d={d}
            fill={map[[5, 0, 2, 1, 1, 0, 3, 2, 4, 5, 3, 1][i]]}
            stroke={paper}
            strokeWidth="23"
          />
        ))}
      </g>
      <rect x="153" y="60" width="55" height="53" rx={r} fill={card} stroke={ink} strokeOpacity=".16" />
      <path d="M162 86a18 18 0 0 1 36 0" stroke={charts[0]} fill="none" strokeWidth="8" />
      <path d="M185 68a18 18 0 0 1 13 18" stroke={charts[2]} fill="none" strokeWidth="8" />
      <path d="M160 95h38m-38 7h27" stroke={ink} opacity=".36" strokeWidth="2.5" />
    </svg>
  )
}
export function Appearance({
  theme,
  choose,
  persistent,
  close,
}: {
  theme: Theme
  choose: (id: Theme) => void
  persistent: boolean | null
  close: () => void
}) {
  return (
    <div className="appearance">
      <p>选择主题即可切换。国旗、党色和游戏进度保持不变。</p>
      <div className="themeGrid" role="group" aria-label="可用主题">
        {choices.map((id) => (
          <button
            key={id}
            className="swatch"
            aria-pressed={theme === id}
            onClick={() => choose(id)}
            aria-label={themes[id].name}
          >
            <Sample id={id} />
            <span className="themeLabel">
              <b>{themes[id].name}</b>
              <small>{themes[id].source}</small>
              {theme === id && <Check size={17} />}
            </span>
          </button>
        ))}
      </div>
      <div className="themeFoot">
        <div aria-live="polite">
          <span>
            <Palette size={16} />
            {themes[theme].name} · {themes[theme].note}
          </span>
          <small>
            {persistent === null
              ? '正在预览主题，点选后保存偏好。'
              : persistent
                ? '偏好保存在此浏览器中。'
                : '浏览器限制了本地存储，偏好仅在本次使用期间生效。'}
          </small>
        </div>
        <button className="btn primary" onClick={close}>
          完成
        </button>
      </div>
    </div>
  )
}
