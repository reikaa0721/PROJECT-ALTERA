import { useId, useState, useRef, type PointerEvent } from 'react'
import { Plus, Minus, LocateFixed } from 'lucide-react'
import { regions } from './world'
import { districtName } from './politics'
import { shores, provinces, districts as constituencies, centers } from './atlasData'
import { useColors } from './themes'
import './atlas.css'

interface AtlasProps {
  values: number[]
  colors?: string[]
  onSelect: (index: number) => void
  districts?: boolean
  selected?: number
  formatValue?: (v: number, index: number) => string
  legendTitle?: string
}

const capitals = [
  [462, 281],
  [463, 112],
  [243, 152],
  [182, 264],
  [400, 209],
  [304, 350],
  [427, 379],
  [535, 197],
  [689, 125],
  [731, 214],
  [610, 302],
  [791, 368],
]
// Three secondary cities per province, located at district interior points.
const cityIndices = [
  [0, 5, 7],
  [0, 4, 7],
  [0, 2, 4],
  [0, 2, 7],
  [0, 5, 7],
  [0, 4, 7],
  [0, 5, 7],
  [0, 3, 5],
  [2, 6, 7],
  [0, 3, 5],
  [0, 7, 6],
  [1, 3, 4],
]
const maritimeLabels = [
  [213, 53, -5, '朔 海'],
  [621, 447, 4, '镜 海'],
  [100, 351, 25, '西 林 海 峡'],
]
const distances = [100, 75, 50, 30, 20]
const scales = [1, 1.45, 2.2, 3.3, 5]
const defaultView = { level: 0, x: 0, y: 0 }
function fit(level: number, x: number, y: number) {
  const bound = scales[level] - 1
  return {
    level,
    x: Math.max(-500 * bound, Math.min(500 * bound, x)),
    y: Math.max(-260 * bound, Math.min(260 * bound, y)),
  }
}

function shade(shades: readonly string[], value: number) {
  const slot = Math.min(1, Math.max(0, value)) * (shades.length - 1)
  const i = Math.min(shades.length - 2, Math.floor(slot))
  const parts = [1, 3, 5].map((n) => {
    const a = parseInt(shades[i].slice(n, n + 2), 16)
    const b = parseInt(shades[i + 1].slice(n, n + 2), 16)
    return Math.round(a + (b - a) * (slot - i))
      .toString(16)
      .padStart(2, '0')
  })
  return '#' + parts.join('')
}

function dark(color: string) {
  // Select label ink from relative luminance, including interpolated and party fills.
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(color.slice(i, i + 2), 16) / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.19
}

function labelStyle(color: string) {
  const lightText = dark(color)
  return {
    fill: lightText ? '#fff' : '#081c2f',
    stroke: lightText ? '#14294799' : '#e9f6ff88',
  }
}

const getValue = (v: number) => v?.toLocaleString('zh-CN', { maximumFractionDigits: 2 })

export function Atlas({
  values,
  colors,
  onSelect,
  districts = false,
  selected,
  formatValue = getValue,
  legendTitle,
}: AtlasProps) {
  const { map: shades } = useColors()
  const id = useId()
  const [view, setView] = useState(defaultView)
  const [hover, setHover] = useState<number>()
  const drag = useRef<{ x: number; y: number; dx: number; dy: number; dragging: boolean } | undefined>(
    undefined,
  )
  const [focus, setFocus] = useState(0)
  const { level, x, y } = view,
    zoom = scales[level]
  const paths = districts ? constituencies : provinces
  const min = Math.min(...values),
    max = Math.max(...values)
  const fills = paths.map(
    (_, i) => colors?.[i] ?? shade(shades, max === min ? 0.5 : (values[i] - min) / (max - min)),
  )
  const name = (i: number) => (districts ? districtName(i) : regions[i].name + ' · ' + regions[i].capital)
  const positions = districts ? centers : capitals
  const zoomTo = (index: number) => {
    const ratio = scales[index] / zoom
    setView(fit(index, x * ratio, y * ratio))
  }
  const pan = (e: PointerEvent<SVGSVGElement>) => {
    const start = drag.current
    if (!start || !level || !e.buttons) return
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y
    if (!start.dragging && Math.hypot(dx, dy) < 4) return
    start.dragging = true
    setHover(undefined)
    e.currentTarget.setPointerCapture(e.pointerId)
    const k = 1000 / e.currentTarget.clientWidth
    setView(fit(level, start.dx + dx * k, start.dy + dy * k))
  }
  const position = (i: number) => {
    const [cx, cy] = positions[i]
    const px = (cx - 500) * zoom + 500 + x,
      py = (cy - 260) * zoom + 260 + y
    return {
      left: 'clamp(min(100px,50%), ' + px / 10 + '%, max(50%,100% - 100px))',
      top: py < 100 ? Math.max(1, py / 5.2 + 7) + '%' : Math.min(98, py / 5.2 - 7) + '%',
      transform: py < 100 ? 'translateX(-50%)' : 'translate(-50%,-100%)',
    }
  }
  return (
    <div className="alt-atlas" data-focus={level > 0}>
      <svg
        className="alt-atlas-map"
        viewBox="0 0 1000 520"
        aria-label={districts ? '阿尔特拉选区地图' : '阿尔特拉行政区地图'}
        onPointerDown={(e) => {
          drag.current = {
            x: e.clientX,
            y: e.clientY,
            dx: x,
            dy: y,
            dragging: false,
          }
        }}
        onPointerMove={pan}
        onPointerLeave={() => setHover(undefined)}
      >
        <defs>
          <pattern id={id + 'grid'} width="117" height="91" x="32" y="33" patternUnits="userSpaceOnUse">
            <path
              d="M0 91V0H117"
              stroke="var(--map-grid,#75a8cf)"
              strokeWidth="1.2"
              opacity=".21"
              fill="none"
            />
          </pattern>
          <g id={id + 'land'} transform="scale(.25)" fillRule="evenodd">
            <path d={shores} />
            {provinces.map((d, i) => (
              <path key={i} d={d} />
            ))}
          </g>
        </defs>
        <g transform={`translate(${x + 500},${y + 260}) scale(${zoom}) translate(-500,-260)`}>
          <rect width="1000" height="520" fill={`url(#${id}grid)`} />
          <g fill="var(--map-coast,#ecf6fd)" strokeLinejoin="round">
            <use href={'#' + id + 'land'} stroke="var(--map-shore,#e1f1fb)" strokeWidth="112" />
            <use href={'#' + id + 'land'} stroke="var(--map-surf,#e8f5fe)" strokeWidth="53" />
            <use href={'#' + id + 'land'} stroke="var(--map-bank,#aed2eb)" strokeWidth="15" />
          </g>
          <path
            d={shores}
            transform="scale(.25)"
            fill="var(--map-neighbor,#f4f5f2)"
            stroke="var(--map-edge,#bfced8)"
            strokeWidth="4"
            fillRule="evenodd"
          />
          {maritimeLabels.map(([a, b, r, l]) => (
            <text key={l} x={a} y={b} transform={`rotate(${r} ${a} ${b})`} className="alt-atlas-sea">
              {l}
            </text>
          ))}
          <g
            transform="scale(.25)"
            fillRule="evenodd"
            strokeLinejoin="round"
            stroke="var(--map-border,#fff)"
            strokeWidth={districts ? 3.6 : 6.2}
          >
            {paths.map((d, i) => (
              <path
                d={d}
                fill={fills[i]}
                key={i}
                className="alt-atlas-region"
                aria-label={name(i) + ' ' + formatValue(values[i], i)}
                onClick={(e) => {
                  if (!drag.current?.dragging || !e.detail) onSelect(i)
                  setHover(undefined)
                }}
                onPointerEnter={(e) => {
                  if (!e.buttons && e.pointerType !== 'touch') setHover(i)
                }}
                onPointerLeave={() => setHover(undefined)}
                role="button"
                tabIndex={i === Math.min(focus, paths.length - 1) ? 0 : -1}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelect(i)
                  }
                  if (e.key === 'Escape') e.currentTarget.blur()
                  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
                    e.preventDefault()
                    const step = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1
                    const next = (i + step + paths.length) % paths.length
                    const target =
                      e.currentTarget.parentElement?.querySelectorAll<SVGPathElement>('.alt-atlas-region')[
                        next
                      ]
                    target?.focus({ preventScroll: true })
                  }
                }}
                onFocus={(e) => {
                  setFocus(i)
                  if (e.currentTarget.matches(':focus-visible')) {
                    setHover(i)
                    const [cx, cy] = positions[i]
                    setView(fit(level, (500 - cx) * zoom, (260 - cy) * zoom))
                  }
                }}
                onBlur={() => setHover(undefined)}
              />
            ))}
            {districts &&
              provinces.map((d, i) => (
                <path key={i} d={d} fill="none" strokeWidth="7" pointerEvents="none" />
              ))}
            {[selected, hover].map(
              (i, k) =>
                i !== undefined &&
                paths[i] && (
                  <path
                    key={k}
                    d={paths[i]}
                    pointerEvents="none"
                    fill={k ? '#fff2' : 'none'}
                    stroke={k ? '#172f5999' : '#f5ba45'}
                    strokeWidth={k ? 6 : 11}
                  />
                ),
            )}
          </g>
          <g pointerEvents="none" className="alt-atlas-labels">
            {districts && level >= 1
              ? centers.map(([cx, cy], i) => (
                  <text
                    key={i}
                    x={cx}
                    y={cy}
                    dy="0.33em"
                    fontSize={17 / Math.sqrt(zoom)}
                    textAnchor="middle"
                    {...labelStyle(fills[i])}
                  >
                    {level >= 2 ? regions[Math.floor(i / 8)].name[0] : ''}
                    {(i % 8) + 1}
                  </text>
                ))
              : regions.map((r, i) => {
                  const [cx, cy] = capitals[i]
                  const color = districts ? fills[i * 8] : fills[i]
                  return (
                    <g key={i} transform={`translate(${cx},${cy}) scale(${1 / Math.sqrt(zoom)})`}>
                      {i === 0 ? (
                        <path
                          d="M0-14 3.5-4.6 13.2-4 5.7 2.4 8 11.3 0 6.3-8 11.3-5.7 2.4-13.2-4-3.5-4.6Z"
                          fill="#ffcc48"
                          stroke="#fff"
                          strokeWidth="2"
                        />
                      ) : (
                        <circle r="5.3" fill="#163963" stroke="#fff" strokeWidth="2.8" />
                      )}
                      <text
                        x={i === 0 ? 19 : 13}
                        dy=".33em"
                        className={i === 0 ? 'alt-atlas-capital' : 'alt-atlas-state'}
                        {...(districts
                          ? { fill: '#fff', stroke: '#223f68', strokeWidth: 3 }
                          : labelStyle(color))}
                      >
                        {level > 1 ? r.capital : r.name}
                      </text>
                    </g>
                  )
                })}
            {!districts &&
              level >= 2 &&
              regions.map((r, i) =>
                r.cities.slice(1).map((c, j) => {
                  const [cx, cy] = centers[i * 8 + cityIndices[i][j]]
                  return (
                    <g
                      className="alt-atlas-city"
                      key={c}
                      transform={`translate(${cx},${cy}) scale(${1 / zoom})`}
                    >
                      <circle r="4.5" fill="white" stroke="#254678" strokeWidth="1.4" />
                      <text dy="-10" fontSize="18" textAnchor="middle" {...labelStyle(fills[i])}>
                        {c}
                      </text>
                    </g>
                  )
                }),
              )}
          </g>
        </g>
      </svg>
      {hover !== undefined && paths[hover] && (
        <div className="alt-atlas-tip" style={position(hover)}>
          {name(hover)}
          <strong>{formatValue(values[hover], hover)}</strong>
        </div>
      )}
      <svg className="alt-atlas-north" viewBox="0 0 30 53" aria-hidden="true">
        <text x="15" y="13" fill="currentColor" fontWeight="700" textAnchor="middle" fontSize="14">
          N
        </text>
        <path d="M15 18 26 49 15 42 4 49Z" stroke="currentColor" strokeWidth="1.3" fill="white" />
        <path d="M15 18V42L4 49Z" fill="currentColor" />
      </svg>
      <div className="alt-atlas-ui">
        {level > 0 && (
          <button type="button" title="复位地图" aria-label="复位地图" onClick={() => setView(defaultView)}>
            <LocateFixed size={16} />
          </button>
        )}
        <button
          type="button"
          title="放大地图"
          aria-label="放大地图"
          onClick={() => zoomTo(level + 1)}
          disabled={level === scales.length - 1}
        >
          <Plus size={17} />
        </button>
        <button
          type="button"
          title="缩小地图"
          aria-label="缩小地图"
          onClick={() => zoomTo(level - 1)}
          disabled={!level}
        >
          <Minus size={17} />
        </button>
      </div>
      <div className="alt-atlas-key">
        {!colors && (
          <>
            {legendTitle && <div>{legendTitle}</div>}
            <div className="alt-atlas-gradient">
              低
              <span>
                {shades.map((c) => (
                  <i key={c} style={{ backgroundColor: c }} />
                ))}
              </span>
              高
            </div>
          </>
        )}
        <div className="alt-atlas-scale">
          <i style={{ width: (distances[level] * zoom) / 10 + 'cqi' }} />
          {distances[level]} km
        </div>
      </div>
    </div>
  )
}
