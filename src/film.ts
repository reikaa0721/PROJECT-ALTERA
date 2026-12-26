// The Weight of a Republic. Resolution-independent 1920 × 1080 camera; no wall-clock state.
import { centers, provinces, districts } from './atlasData'
import { create, respond, scenario, step, billFor } from './game'
import { autoCoalition, controlled, countBallots, debate, form, parties, propose } from './politics'
import { regions } from './world'
import { policies } from './policies'

type C = CanvasRenderingContext2D
const { sin, cos, PI, min, max, round, floor } = Math
const tau = PI * 2,
  gold = '#edc585',
  cream = '#fff0ce',
  sea = '#77dbca',
  ink = '#041315',
  faint = '#99b4ad'
const serif = 'Georgia,"Noto Serif CJK SC","Songti SC","STSong",serif',
  roman = '"Times New Roman",' + serif,
  mono = '"Courier New",monospace'
const clamp = (p: number) => min(1, max(0, p))
function smooth(x: number) {
  const p = clamp(x)
  return p * p * (3 - 2 * p)
}
const ease = (x: number) => 1 - (1 - clamp(x)) ** 3
const fract = (n: number) => n - floor(n)
const random = (i: number) => fract(sin(i * 12.9898 + 78.233) * 43758.5453)
const fmt = (n: number) => String(n).padStart(2, '0')
const sum = (arr: number[]) => arr.reduce((a, b) => a + b, 0)
function group(c: C, alpha: number, f: () => void) {
  if (alpha <= 0) return
  c.save()
  c.globalAlpha *= min(1, alpha)
  f()
  c.restore()
}
function line(c: C, x: number, y: number, X: number, Y: number, col: string, w = 1) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(X, Y)
  c.lineWidth = w
  c.strokeStyle = col
  c.stroke()
}
function disk(c: C, x: number, y: number, r: number, col: string, w = 0, a = 0, b = tau) {
  c.beginPath()
  c.arc(x, y, r, a, b)
  if (w) {
    c.lineWidth = w
    c.strokeStyle = col
    c.stroke()
  } else {
    c.fillStyle = col
    c.fill()
  }
}
function text(
  c: C,
  s: string,
  x: number,
  y: number,
  size: number,
  col = cream,
  align: CanvasTextAlign = 'center',
  font = serif,
  spacing = 0,
  bold = 400,
) {
  c.font = bold + ' ' + size + 'px ' + font
  c.fillStyle = col
  c.textAlign = align
  c.textBaseline = 'middle'
  if ('letterSpacing' in c) c.letterSpacing = spacing + 'px'
  c.fillText(s, x, y)
}
function label(
  c: C,
  s: string,
  x: number,
  y: number,
  col = gold,
  align: CanvasTextAlign = 'center',
  size = 21,
) {
  text(c, s, x, y, size, col, align, mono, 3)
}
function glow(c: C, x: number, y: number, r: number, col = gold) {
  const g = c.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, col + 'cf')
  g.addColorStop(0.18, col + '46')
  g.addColorStop(1, col + '00')
  c.fillStyle = g
  c.fillRect(x - r, y - r, r * 2, r * 2)
}
function plate(w: number, h: number, draw: (c: C) => void) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d')!)
  return canvas
}
function insignia(c: C, x: number, y: number, r: number, angle: number) {
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  for (const m of [0.77, 0.87, 0.99]) disk(c, 0, 0, m * r, gold, 1.6)
  for (let i = 0; i < 72; i++) {
    line(c, 0, 0.99 * r, 0, (i % 9 ? 0.92 : 0.78) * r, gold, i % 9 ? 1 : 2)
    c.rotate(tau / 72)
  }
  c.rotate(-angle + PI / 4)
  c.scale(0.72, 0.72)
  for (let j = 0; j < 2; j++) {
    for (let i = 0; i < 4; i++) {
      c.beginPath()
      c.moveTo(-0.17 * r, 0.17 * r)
      c.lineTo(0, r)
      c.lineTo(0.17 * r, 0.17 * r)
      c.lineTo(0, 0)
      c.closePath()
      c.fillStyle = gold
      c.fill()
      c.lineWidth = 1.8
      c.strokeStyle = gold
      c.stroke()
      c.beginPath()
      c.moveTo(0.17 * r, 0.17 * r)
      c.lineTo(0, r * 0.93)
      c.lineTo(0, 0.02 * r)
      c.fillStyle = ink
      c.fill()
      c.rotate(PI / 2)
    }
    c.rotate(-PI / 4)
    c.scale(1.62, 1.62)
  }
  c.restore()
}

// The official start, both counterfactuals and all 97 intermediate counts are derived once.
function simulate() {
  const g = create(),
    seats = [...g.p.seats]
  respond(g, 0, false)
  const id = policies.findIndex((p) => p.name === '公共住房计划')
  const base = scenario(g, null, 20).history,
    reform = scenario(g, id, 20).history
  propose(g, billFor(id))
  for (let k = 0; k < 8; k++) {
    if (k === 7) debate(g, controlled(g), 0)
    step(g)
  }
  const election = g.p.elections.at(-1)!
  const live = Array.from({ length: 97 }, (_, i) =>
    countBallots(election.system, election.threshold, election.districts.slice(0, i)),
  )
  const { ids, pledge } = autoCoalition(g.p)
  form(g, ids, pledge)
  return { base, reform, seats, votes: g.p.records[0].votes, election, live, gov: g.p.governments.at(-1)! }
}
type Run = ReturnType<typeof simulate>
function backdrop(c: C) {
  const g = c.createRadialGradient(990, 390, 110, 940, 455, 1190)
  g.addColorStop(0, '#123939')
  g.addColorStop(0.58, '#0a2426')
  g.addColorStop(1, '#020c10')
  c.fillStyle = g
  c.fillRect(0, 0, 1920, 1080)
  for (let i = 0; i < 36; i++) {
    c.beginPath()
    for (let k = 0; k <= 260; k++) {
      const a = (k * PI) / 130,
        r = 960 + i * 19 + sin(8 * a + i * 0.101) * 60 + sin(17 * a) * 20 + sin(21 * a - i * 0.13) * 11
      c.lineTo(960 + cos(a) * r, 524 + sin(a) * r * 0.52)
    }
    c.strokeStyle = i % 5 ? '#d2c69e14' : '#d2c69e28'
    c.stroke()
  }
  for (let i = 0; i < 26; i++) line(c, i * 80, 0, i * 80, 1080, '#85beb712')
  for (let i = 0; i < 16; i++) line(c, 0, i * 80, 1920, i * 80, '#85beb712')
  for (let i = 0; i < 64000; i++) {
    c.fillStyle = i % 2 ? '#ffeac40b' : '#00000014'
    c.fillRect(random(2 * i) * 1920, random(2 * i + 1) * 1080, 1.6, 1.6)
  }
}
function atlasPlate(c: C) {
  c.scale(0.5, 0.5)
  const land = new Path2D()
  const p = provinces.map((d) => new Path2D(d))
  p.forEach((s) => land.addPath(s))
  c.lineJoin = 'round'
  for (const w of [150, 112, 82, 60, 40, 22, 12, 6]) {
    c.lineWidth = w
    c.strokeStyle = w > 20 ? '#79bfaa12' : '#d2ca8c4c'
    c.stroke(land)
  }
  const g = c.createLinearGradient(1500, 80, 1700, 2000)
  g.addColorStop(0, '#366965')
  g.addColorStop(0.5, '#326159')
  g.addColorStop(1, '#183d39')
  c.fillStyle = g
  c.fill(land, 'evenodd')
  c.save()
  c.clip(land, 'evenodd')
  c.beginPath()
  for (let i = 0; i < 700; i++) {
    c.moveTo(i * 10 - 2200, 2200)
    c.lineTo(i * 10, 0)
  }
  c.lineWidth = 2
  c.strokeStyle = '#fbefd023'
  c.stroke()
  for (let i = 0; i < 5600; i++) {
    const x = random(i) * 4000,
      y = random(i + 74) * 2100
    if (sin(x * 0.012) + sin(y * 0.019) + cos((x + y) * 0.009) > 0.58) {
      line(c, x - 8, y, x, y - 13, '#eddda129', 2)
      line(c, x, y - 13, x + 8, y, '#08272147', 3)
    }
  }
  c.restore()
  c.strokeStyle = '#f5da96'
  c.lineWidth = 2.8
  c.stroke(land)
}
function art() {
  return {
    data: simulate(),
    bg: plate(1920, 1080, backdrop),
    atlas: plate(2000, 1040, atlasPlate),
    zones: districts.map((d) => new Path2D(d)),
    paper: plate(800, 850, paper),
  }
}
type Art = ReturnType<typeof art>
let cache: Art | undefined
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
function geography(c: C, t: number, a: Art) {
  const p = smooth((t - 3.4) / 3.6),
    z = 4.3 - 2.85 * p - 0.039 * t + 0.19
  c.save()
  c.translate(960, 473)
  c.rotate(-0.23 * (1 - p) + 0.009 * (t - 8))
  c.scale(z, z * (0.83 + 0.17 * p))
  c.translate(-400 - 77 * p - 10 * t, -256)
  const edge = 110 + 880 * ease(t / 6)
  c.save()
  c.beginPath()
  c.rect(-100, 0, edge + 100, 520)
  c.clip()
  c.drawImage(a.atlas, 0, 0, 1000, 520)
  const g = c.createLinearGradient(edge - 62, 0, edge, 0)
  g.addColorStop(0, '#ffd17d00')
  g.addColorStop(1, '#ffda833c')
  if (t < 4) {
    c.fillStyle = g
    c.fillRect(edge - 62, 0, 62, 520)
  }
  c.restore()
  if (t < 5.8) {
    line(c, edge, 0, edge, 520, gold, 0.5)
    glow(c, edge, 245, 72)
  }
  const v = t - 5.15
  if (v > 0) {
    centers.forEach(([x, y], i) =>
      group(c, smooth(v - 0.32 - (i % 12) * 0.13), () => disk(c, x, y, 1.7, cream)),
    )
    capitals.forEach(([x, y], i) => {
      const r = ease((v - i * 0.19) / 1.15)
      if (!r || !i) return
      const X = 462 + (x - 462) * r,
        Y = 281 + (y - 281) * r
      const h = 48 + Math.abs(x - 462) * 0.24
      c.beginPath()
      c.moveTo(462, 281)
      c.quadraticCurveTo((462 + X) / 2, (281 + Y) / 2 - h * r, X, Y - 2 * h * r * (1 - r))
      c.strokeStyle = '#f1cd88ba'
      c.lineWidth = 1
      c.stroke()
    })
    capitals.forEach(([x, y], i) =>
      group(c, ease((v - i * 0.19 - 0.55) / 0.7), () => {
        const pulse = fract((t + i * 0.4) * 0.48)
        glow(c, x, y, 17)
        disk(c, x, y, 3.3, cream)
        group(c, 1 - pulse, () => disk(c, x, y, 4 + pulse * 18, gold, 1.2))
        c.save()
        c.shadowBlur = 5
        c.shadowColor = ink
        text(c, regions[i].name, x, y - 19, i ? 17 : 21, cream, 'center', serif, 2, 650)
        c.restore()
      }),
    )
  }
  c.restore()
  if (t < 6)
    group(c, smooth(t / 0.9) * smooth((6 - t) / 0.8), () => {
      const g = c.createLinearGradient(0, 0, 1400, 0)
      g.addColorStop(0, '#03131af2')
      g.addColorStop(1, '#03131a00')
      c.fillStyle = g
      c.fillRect(0, 0, 1600, 1080)
      insignia(c, 243, 326, 60, 0.08 * t)
      text(c, '阿尔特拉共和国', 176, 492, 95, cream, 'left', serif, 7, 600)
      label(c, 'THE REPUBLIC OF ALTERA', 184, 608, gold, 'left', 29)
    })
  if (t >= 6)
    group(c, smooth((t - 6) / 1.8), () => {
      insignia(c, 1690, 270, 68, t * 0.05)
      label(c, 'N', 1690, 167)
      label(c, '镜   海', 1172, 773, faint)
      label(c, '朔   海', 525, 190, faint)
    })
}
const dots = [18, 23, 27, 32, 38, 42]
  .flatMap((n, row) => Array.from({ length: n }, (_, i) => ({ theta: (PI * i) / (n - 1), row })))
  .sort((a, b) => a.theta - b.theta)
function chamber(c: C, t: number, r: Run) {
  const p = ease(t / 4)
  c.save()
  c.translate(960, 677)
  c.rotate(-0.18 * (1 - p))
  c.scale(1.44 - 0.54 * p + 0.005 * t, 0.63 + 0.12 * p)
  for (let j = 0; j < 10; j++) disk(c, 0, 0, 183 + j * 91, '#dcc99845', 1, PI, tau)
  for (let j = 0; j <= 60; j++) {
    const h = (PI * j) / 60
    line(
      c,
      770 * cos(h),
      -770 * sin(h),
      (j % 5 ? 781 : 803) * cos(h),
      -(j % 5 ? 781 : 803) * sin(h),
      gold,
      1.5,
    )
  }
  let party = 0,
    limit = r.seats[0]
  const seats = dots
    .map(({ theta, row }, i) => {
      if (i >= limit) limit += r.seats[++party]
      const h = theta - 0.17 * (1 - p),
        radius = 278 + row * 86
      return { x: -cos(h) * radius, y: -sin(h) * radius, id: party, i }
    })
    .sort((a, b) => a.y - b.y)
  for (const { x, y, id, i } of seats) {
    const v = ease((t - i * 0.019) / 0.54),
      h = 5 + v * 30,
      col = parties[id].color
    disk(c, x, y, 22, '#345154', 1)
    c.fillStyle = v ? col + '9e' : '#0c1c1d'
    c.fillRect(x - 15, y - h, 30, h)
    disk(c, x, y - h, 15, v ? col : '#52736d')
    disk(c, x, y - h, 15, v ? '#fff7e28c' : '#648c7a', 1.7)
    if (v > 0 && v < 1) glow(c, x, y - h, 39, cream)
  }
  c.restore()
  const n = round(180 * clamp(t / 3.4))
  text(c, String(n), 960, 594, 128, gold, 'center', roman, 1)
  label(c, '国会席位', 960, 688, cream, 'center', 25)
  group(c, smooth(t - 3), () => {
    for (let i = 0; i < 6; i++) {
      const x = 121 + i * 289,
        y = 807
      disk(c, x, y, 9, parties[i].color)
      text(c, parties[i].name, x + 26, y, 29, cream, 'left')
      text(c, String(r.seats[i]), x + 238, y, 35, gold, 'right', roman)
    }
  })
}
function graph(
  c: C,
  values: number[],
  p: number,
  x: number,
  y: number,
  w: number,
  h: number,
  lo: number,
  hi: number,
  col: string,
  dashed = false,
) {
  const n = (values.length - 1) * clamp(p)
  const k = min(values.length - 2, floor(n)),
    v = values[k] + (values[k + 1] - values[k]) * (n - k)
  const posX = (i: number) => x + (i * w) / (values.length - 1),
    posY = (z: number) => y - (h * (z - lo)) / (hi - lo)
  const X = posX(n),
    Y = posY(v)
  c.save()
  c.beginPath()
  for (let i = 0; i <= k; i++) c.lineTo(posX(i), posY(values[i]))
  c.lineTo(X, Y)
  c.lineJoin = 'round'
  if (dashed) c.setLineDash([13, 9])
  c.strokeStyle = col
  c.lineWidth = 4
  c.stroke()
  if (!dashed) {
    c.lineTo(X, y)
    c.lineTo(x, y)
    const g = c.createLinearGradient(0, y - h, 0, y)
    g.addColorStop(0, col + '5c')
    g.addColorStop(1, col + '00')
    c.fillStyle = g
    c.fill()
  }
  c.restore()
  glow(c, X, Y, 39, col)
  disk(c, X, Y, 7, col)
  disk(c, X, Y, 3, cream)
  return v
}
function grid(c: C, x: number, y: number, w: number, h: number) {
  for (let i = 0; i <= 20; i++)
    line(c, x + (w * i) / 20, y, x + (w * i) / 20, y - h, i % 4 ? '#6ba99b2d' : '#bfd4c957')
  for (let i = 0; i <= 6; i++) line(c, x, y - (h * i) / 6, x + w, y - (h * i) / 6, '#89a99b52')
  for (let i = 0; i <= 5; i++) label(c, String(2026 + i), x + (w * i) / 5, y + 37, faint)
}
function economy(c: C, t: number, r: Run) {
  const p = clamp(1 - (1 - clamp(t / 6.6)) ** 1.4)
  c.save()
  c.translate(960, 450)
  c.scale(1.18 - 0.18 * ease(t / 3), 1)
  c.transform(1, -0.1 * (1 - ease(t / 4)), 0, 1, 0, 0)
  c.translate(-960, -450)
  grid(c, 200, 778, 1520, 440)
  label(c, '%', 158, 322)
  for (let i = 0; i <= 6; i++) label(c, String(i - 1), 159, 778 - ((0.5 + i) * 440) / 7.5, faint)
  const cols = [gold, sea, '#ff9081']
  for (const [i, key] of (['growth', 'inflation', 'unemployment'] as const).entries()) {
    const value = graph(
      c,
      r.base.map((e) => e[key]),
      p,
      200,
      778,
      1520,
      440,
      -1.5,
      6,
      cols[i],
    )
    const x = 396 + i * 565
    text(c, ['实际经济增长', '通货膨胀率', '失业率'][i], x, 181, 33, cream, 'center', serif, 4)
    text(c, value.toFixed(2) + '%', x, 262, 80, cols[i], 'center', roman)
  }
  const X = 200 + p * 1520
  line(c, X, 323, X, 778, cream)
  c.restore()
}
function paper(c: C) {
  c.fillStyle = '#e5d4af'
  c.fillRect(0, 0, 800, 850)
  for (let i = 0; i < 24000; i++) {
    c.fillStyle = i % 2 ? '#fff6e332' : '#75663f14'
    c.fillRect(random(2 * i) * 800, random(2 * i + 1) * 850, 2, 2)
  }
  const black = '#242f29',
    tan = '#87724f'
  c.strokeStyle = tan
  c.lineWidth = 2
  c.strokeRect(25, 25, 750, 800)
  c.strokeRect(30, 30, 740, 790)
  c.save()
  c.translate(400, 420)
  c.globalAlpha = 0.13
  for (let i = 0; i < 110; i++) {
    c.rotate(tau / 110)
    c.beginPath()
    c.ellipse(0, 83, 75, 192, 0, 0, tau)
    c.lineWidth = 0.7
    c.stroke()
  }
  c.restore()
  disk(c, 400, 109, 51, black)
  insignia(c, 400, 109, 42, 0)
  text(c, '阿尔特拉共和国国会', 400, 208, 35, black, 'center', serif, 6, 600)
  label(c, 'NATIONAL ASSEMBLY    /    2026', 400, 261, tan)
  line(c, 68, 299, 732, 299, tan, 2)
  line(c, 68, 306, 732, 306, tan, 1)
  text(c, '公共住房计划', 400, 387, 76, black, 'center', serif, 7, 700)
  label(c, 'PUBLIC HOUSING BILL      01', 400, 474, tan)
  const items = [
    '社会与发展委员会审查',
    '每年财政成本约占 GDP 的 0.8%',
    '法案通过四季度后实施',
    '提案方    公民联盟',
  ]
  for (let i = 0; i < 4; i++) {
    const y = 558 + i * 64
    line(c, 71, y + 32, 730, y + 32, '#9b815659')
    text(c, items[i], 85, y, 29, black, 'left', serif, 1, 550)
  }
}
function bill(c: C, t: number, a: Art) {
  c.save()
  c.translate(560, 489 + 740 * (1 - ease(t / 0.96)))
  c.rotate(-0.12 + 0.012 * t)
  c.scale(0.77 + 0.006 * t, 0.77 + 0.006 * t)
  for (let i = 3; i >= 0; i--) {
    c.save()
    c.rotate(0.038 * i)
    c.fillStyle = '#00000044'
    c.fillRect(-391, -408, 800, 850)
    c.fillStyle = ['', '#ac9e82', '#bdb094', '#d7c8a9'][i]
    c.fillRect(-400, -425, 800, 850)
    if (!i) c.drawImage(a.paper, -400, -425)
    c.restore()
  }
  group(c, smooth((t - 6.74) / 0.23), () => {
    c.translate(235, 240)
    c.rotate(-0.21)
    const z = 1 + (1 - ease((t - 6.74) / 0.26)) * 2.3
    c.scale(z, z)
    const red = '#9d372d'
    disk(c, 0, 0, 101, red, 5)
    disk(c, 0, 0, 93, red, 2)
    text(c, '通过', 0, 0, 58, red, 'center', serif, 5, 800)
    for (const y of [-42, 42]) line(c, -66, y, 66, y, red, 2)
    label(c, '2026', 0, 64, red, 'center', 17)
  })
  c.restore()
  label(c, 'LEGISLATIVE RECORD   /   01', 1070, 209, gold, 'left')
  text(c, '国会表决', 1065, 300, 68, cream, 'left', serif, 7)
  a.data.votes.forEach((v, i) => {
    const y = 438 + i * 147,
      p = ease((t - [1.1, 3.2, 5.16][i]) / 1.44)
    text(c, v.name, 1070, y, 38, cream, 'left')
    const n = sum(v.counts),
      yes = sum(v.yes)
    text(c, round(yes * p) + ' / ' + n, 1710, y, 54, p === 1 ? gold : faint, 'right', roman)
    for (let j = 0; j < 60; j++) {
      c.fillStyle = j / 60 < (yes * p) / n ? gold : '#43615d'
      c.fillRect(1070 + j * 10.8, y + 43, 7, 19)
    }
  })
}
function projection(c: C, t: number, r: Run) {
  label(c, '2026  —  2031    /    POLICY LAB', 960, 184)
  const p = smooth(t / 5.6)
  for (let i = 0; i < 2; i++) {
    const x = 167 + i * 894
    text(c, ['房价收入比', '政府债务占 GDP 比重'][i], x + 345, 271, 45, cream, 'center', serif, 3)
    grid(c, x, 687, 690, 328)
    for (const [j, hist] of [r.base, r.reform].entries()) {
      const col = j ? gold : sea
      const v = graph(
        c,
        hist.map((e) => (i ? (e.debt / e.gdp) * 100 : e.afford)),
        p,
        x,
        687,
        690,
        328,
        i ? 55 : 5.5,
        i ? 62 : 7.3,
        col,
        !j,
      )
      const X = x + j * 367
      text(c, j ? '住房改革' : '现行政策', X, 796, 29, col, 'left')
      text(c, v.toFixed(2) + (i ? '%' : ' 倍'), X + 322, 796, 48, col, 'right', roman)
    }
  }
}
function count(c: C, t: number, a: Art) {
  const n = round(96 * smooth(t / 7.45)),
    r = a.data.live[n]
  c.save()
  c.translate(710, 532)
  const z = 1.31 + 0.28 * (1 - ease(t / 5))
  c.scale(z, z)
  c.translate(-500, -260)
  c.drawImage(a.atlas, 0, 0, 1000, 520)
  c.scale(0.25, 0.25)
  c.lineWidth = 3
  c.strokeStyle = '#d5e7da9c'
  for (let i = 0; i < 96; i++) {
    if (i < n) {
      c.fillStyle = parties[a.data.election.districts[i].winner].color
      c.fill(a.zones[i])
    }
    c.stroke(a.zones[i])
  }
  c.scale(4, 4)
  if (n && n < 96)
    for (let i = max(0, n - 7); i < n; i++) {
      const [x, y] = centers[i]
      group(c, (8 + i - n) / 7, () => {
        disk(c, x, y, 4, cream)
        disk(c, x, y, 4 + 2 * (n - i), cream, 1.5)
      })
    }
  c.restore()
  const fade = c.createRadialGradient(150, 140, 12, 150, 140, 332)
  fade.addColorStop(0, '#051819')
  fade.addColorStop(0.53, '#071b1dd2')
  fade.addColorStop(1, '#071b1d00')
  c.fillStyle = fade
  c.fillRect(0, 0, 570, 510)
  label(c, '2028    /    GENERAL ELECTION', 110, 153, gold, 'left')
  text(c, '全国大选', 108, 220, 56, cream, 'left', serif, 6)
  line(c, 1385, 190, 1385, 797, '#d6cd9d88')
  text(c, '已报选区', 1438, 208, 32, cream, 'left')
  text(c, n + ' / 96', 1786, 208, 52, gold, 'right', roman)
  for (let i = 0; i < 96; i++) {
    c.fillStyle = i < n ? gold : '#315552'
    c.fillRect(1440 + i * 3.6, 253, 2.3, 16)
  }
  parties.forEach((party, i) => {
    const y = 350 + i * 82
    disk(c, 1443, y, 8, party.color)
    text(c, party.name, 1468, y, 29, cream, 'left')
    text(c, String(r.seats[i]), 1782, y, 43, gold, 'right', roman)
    line(c, 1441, y + 33, 1780, y + 33, '#73928b4a', 5)
    line(c, 1441, y + 33, 1441 + (339 * r.seats[i]) / 180, y + 33, party.color, 5)
  })
}
function coalition(c: C, t: number, r: Run) {
  const p = ease(t / 2.9)
  const gov = r.gov
  for (const [i, name] of gov.parties.entries()) {
    const side = i === 0 ? -1 : 1,
      x = 960 + side * (690 - 410 * p),
      y = 473
    const j = parties.findIndex((v) => v.name === name),
      col = parties[j].color
    group(c, 0.28, () => glow(c, x, y, 420, col))
    disk(c, x, y, 371, col, 3)
    disk(c, x, y, 357, col, 1)
    for (let k = 0; k < 128; k++) {
      const a = (k * PI) / 64 + t * 0.04
      line(c, x + 376 * cos(a), y + 376 * sin(a), x + 384 * cos(a), y + 384 * sin(a), col, 2)
    }
    text(c, name, 960 + side * 453, 376, 44, cream, 'center', serif, 4)
    text(c, String(r.election.seats[j]), 960 + side * 453, 501, 116, cream, 'center', roman)
  }
  group(c, smooth((t - 1.2) / 0.8), () => {
    text(c, String(round(gov.seats * ease((t - 1.2) / 1.3))), 960, 421, 118, gold, 'center', roman)
    text(c, '联合执政', 960, 527, 31, cream)
  })
  group(c, smooth((t - 2.34) / 0.58), () => {
    const band = c.createLinearGradient(0, 664, 0, 846)
    band.addColorStop(0, '#0b252600')
    band.addColorStop(0.3, '#092222ed')
    band.addColorStop(0.71, '#092222ed')
    band.addColorStop(1, '#09222200')
    c.fillStyle = band
    c.fillRect(0, 664, 1920, 182)
    text(c, gov.pm + ' 内阁就职', 960, 726, 49, cream, 'center', serif, 5)
    label(c, '2028    /    NEW CABINET', 960, 790)
  })
}
const cuts = [0, 6, 12, 19, 26, 34, 42, 51, 56, 60]
const captions = [
  '一个国家的命运……',
  '4,532 万人，十二个地区。',
  '180 个席位。91 席，决定谁能执政。',
  '每一次增长，都有代价。',
  '改革，需要多少支持？',
  '同一个国家，不同的未来。',
  '最终，人民将作出选择。',
  '权力终会交接，历史将会留下。',
]
const titles = [
  'THE REPUBLIC',
  'GEOGRAPHY',
  'PARLIAMENT',
  'ECONOMIC OUTLOOK',
  'LEGISLATION',
  'DIVERGING PATHS',
  'ELECTION NIGHT',
  'COALITION',
]
export function drawFilm(c: C, time: number) {
  const a = (cache ??= art())
  const t = min(60, max(time, 0)),
    i = min(
      8,
      cuts.findLastIndex((x) => x <= t),
    ),
    u = t - cuts[i],
    left = cuts[i + 1] - t
  c.save()
  c.fillStyle = ink
  c.fillRect(0, 0, 1920, 1080)
  c.drawImage(a.bg, 0, 0)
  group(c, smooth(u / (i ? 0.38 : 1)) * (i === 8 ? 1 : smooth(left / 0.35)), () => {
    if (i < 2) geography(c, t, a)
    if (i === 2) chamber(c, u, a.data)
    if (i === 3) economy(c, u, a.data)
    if (i === 4) bill(c, u, a)
    if (i === 5) projection(c, u, a.data)
    if (i === 6) count(c, u, a)
    if (i === 7) coalition(c, u, a.data)
    if (i === 8) {
      group(c, 0.15, () => c.drawImage(a.atlas, -118 + u * 8, -53, 2156, 1121))
      insignia(c, 960, 310, 112, 0.06 * t)
      const spacing = 26 + 22 * (1 - ease(u / 2.7))
      text(c, 'ALTERA', 960 + spacing / 2, 594, 226, cream, 'center', roman, spacing)
      text(c, 'THE REPUBLIC', 966, 759, 47, gold, 'center', roman, 13)
      line(c, 330, 759, 607, 759, gold)
      line(c, 1313, 759, 1590, 759, gold)
      group(c, smooth((u - 0.72) / 1.1), () =>
        text(c, '阿尔特拉共和国', 960, 892, 37, cream, 'center', serif, 12),
      )
    }
  })
  for (let k = 0; k < 148; k++) {
    const x = fract(random(k) + t * 0.003 * (random(k + 9) + 0.2)) * 1920,
      y = fract(random(k + 102) - t * 0.009 * (random(k + 11) + 0.2)) * 1080
    group(c, 0.37 + 0.3 * sin(k + t * 1.3), () => disk(c, x, y, 0.7 + 1.6 * random(k + 8), gold))
  }
  if (i < 8) {
    const grad = c.createLinearGradient(0, 815, 0, 1080)
    grad.addColorStop(0, '#04131500')
    grad.addColorStop(0.46, '#041315d9')
    grad.addColorStop(1, ink)
    c.fillStyle = grad
    c.fillRect(0, 815, 1920, 265)
    group(c, smooth(u / 0.64) * smooth(left / 0.42), () => {
      label(c, 'ALTERA    /    ' + fmt(i + 1), 110, 74, gold, 'left')
      label(c, titles[i], 1810, 74, gold, 'right')
      line(c, 348, 74, 1450, 74, '#f6d79a55')
      text(c, captions[i], 960, 928 + 18 * (1 - ease(u / 0.86)), 54, cream, 'center', serif, 4, 600)
    })
  }
  c.restore()
}
