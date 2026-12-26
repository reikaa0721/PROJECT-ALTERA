// ALTERA · The Republic — original electronic score and Foley, 120 bpm.
// Time is in seconds, pitches in MIDI note numbers. Render the same samples in
// the browser worker and the offline video encoder, with no sample library.
const rate = 48000
const frames = rate * 60
const tau = 2 * Math.PI
const size = 16384
const mask = size - 1
const at = (seconds: number) => Math.round(seconds * rate)
const pitch = (note: number) => 440 * 2 ** ((note - 69) / 12)
const decay = (seconds: number) => Math.exp(-1 / (rate * seconds))

// Keep upper harmonics band-limited. The brightest voice is only used below A5.
function wave(weights: number[]) {
  const table = new Float32Array(size)
  weights.forEach((value, h) => {
    for (let i = 0; i < size; i++) table[i] += value * Math.sin((tau * (h + 1) * i) / size)
  })
  return table
}
const sine = wave([1])
const velvet = wave([1, 0.41, -0.18, 0.07, 0.1, 0.05])
const reed = wave([0.78, 0.49, 0.27, 0.19, 0.16, 0.12, 0.1, 0.08, 0.07, 0.054, 0.046, 0.04, 0.028, 0.018])
const wire = wave([0.85, -0.36, 0.29, -0.14, 0.1, -0.07, 0.08, -0.05, 0.04])
const samples = () => new Float32Array(frames)

export function score(): Float32Array[] {
  let seed = 19240618
  function noise() {
    seed ^= seed << 13
    seed ^= seed >>> 17
    seed ^= seed << 5
    return seed / 2147483648
  }
  const l = samples(),
    r = samples(),
    room = samples(),
    echoes = samples()
  const duck = samples()
  duck.fill(1)

  // A detuned pair opens from a soft pad into a brighter bowed sound.
  function sustain(
    time: number,
    length: number,
    note: number,
    gain: number,
    pan: number,
    attack: number,
    tail: number,
    edge: number,
  ) {
    const start = at(time),
      end = Math.min(frames, at(time + length + tail))
    const f = (pitch(note) * size) / rate
    const a = 1 / at(attack),
      b = 1 / at(tail),
      hold = at(time + length)
    const gl = 1 - pan,
      gr = 1 + pan
    const wobble = ((0.26 + 0.15 * noise()) * size) / rate
    let phase = size * noise(),
      drift = size * noise(),
      vibrato = size * noise()
    for (let i = start; i < end; i++) {
      const env = Math.min(1, (i - start) * a) * (i <= hold ? 1 : (end - i) * b)
      const bright = edge * env
      const p = phase & mask,
        q = drift & mask
      const x = (velvet[p] + (reed[p] - velvet[p]) * bright) * env * gain
      const y = (velvet[q] + (reed[q] - velvet[q]) * bright) * env * gain
      l[i] += (x + 0.36 * y) * gl
      r[i] += (y + 0.36 * x) * gr
      room[i] += 0.28 * (x + y)
      const vibr = sine[vibrato & mask] * 0.00094
      phase += f * (1.00166 + vibr)
      drift += f * (0.9978 - 0.75 * vibr)
      vibrato += wobble
    }
  }

  // Bent glass chimes with a short non-harmonic strike and a long, soft body.
  function chime(time: number, note: number, gain: number, pan: number, ring = 0.54) {
    const start = at(time),
      end = Math.min(frames, at(time + ring * 6))
    const f = (pitch(note) * size) / rate,
      fall = decay(ring),
      damping = decay(ring * 0.21)
    let strike = 1,
      body = gain,
      phase = 0
    for (let i = start; i < end; i++) {
      const glass =
        0.39 * sine[(phase * 2.011) & mask] +
        0.22 * sine[(phase * 3.976) & mask] +
        0.1 * sine[(phase * 6.85) & mask]
      const s =
        (0.82 * sine[phase & mask] + 0.31 * sine[(phase * 1.003) & mask] + glass * strike) *
        body *
        Math.min(1, (i - start) / 195)
      l[i] += s * (1 - pan)
      r[i] += s * (1 + pan)
      echoes[i] += 0.32 * s
      room[i] += s * 0.86
      body *= fall
      phase += f * (1 + strike * 0.0018)
      strike *= damping
    }
  }

  // Mono low end. A parallel short-decay oscillator gives the bass and
  // sequencer their plucked transient, audible on small speakers.
  function pulse(time: number, note: number, duration: number, gain: number, pan = 0) {
    const start = at(time),
      end = Math.min(frames, at(time + duration))
    const f = (pitch(note) * size) / rate
    const sub = note < 40,
      a = 1 / at(sub ? 0.016 : 0.005),
      b = 1 / at(Math.min(duration * 0.34, 0.14))
    const fall = decay(Math.min(0.22, duration * 0.37))
    let phase = 0,
      edge = 1
    for (let i = start; i < end; i++) {
      const envelope = gain * Math.min(1, (i - start) * a, (end - i) * b)
      const p = phase & mask
      const s = sub
        ? (sine[p] + 0.24 * sine[(2 * phase) & mask] + 0.21 * edge * reed[p]) * envelope
        : (0.28 * velvet[p] + 0.72 * edge * wire[p]) * envelope
      l[i] += s * (1 - pan)
      r[i] += s * (1 + pan)
      if (!sub) {
        room[i] += s * 0.37
        echoes[i] += s * 0.18
      }
      edge *= fall
      phase += f
    }
  }

  // Swell, paper, clockwork and brushes share a pair of one-pole filters.
  function air(
    time: number,
    length: number,
    gain: number,
    attack: number,
    pan: number,
    lo: number,
    hi: number,
    flutter = 0,
  ) {
    const start = at(time),
      end = Math.min(frames, at(time + length))
    const a = 1 / at(attack),
      b = 1 / at(length - attack)
    const low = 1 - Math.exp((-tau * lo) / rate),
      high = 1 - Math.exp((-tau * hi) / rate)
    const speed = (size * flutter) / rate
    let x = 0,
      y = 0
    for (let i = start; i < end; i++) {
      const w = noise()
      x += (w - x) * high
      y += (w - y) * low
      const env = Math.min((i - start) * a, (end - i) * b)
      const breath = flutter ? 0.78 + 0.22 * sine[(i * speed) & mask] : 1
      const s = (x - y) * env * env * gain * breath
      l[i] += s * (1 - pan)
      r[i] += s * (1 + pan)
      room[i] += 0.29 * s
    }
  }

  function drum(time: number, gain: number, deep = false) {
    const start = at(time),
      end = Math.min(frames, start + at(deep ? 1.9 : 0.68))
    const drop = decay(deep ? 0.046 : 0.018),
      fall = decay(deep ? 0.3 : 0.104)
    const base = deep ? 41.2 : 51.91
    let phase = 0,
      bend = 1,
      volume = gain
    for (let i = start; i < end; i++) {
      const p = phase & mask
      const s =
        (sine[p] + 0.26 * sine[(2.013 * phase) & mask] + bend * 0.25 * reed[p]) *
        volume *
        Math.min(1, (i - start) / 76)
      l[i] += s
      r[i] += s
      room[i] += (deep ? 0.33 : 0.1) * s
      duck[i] = Math.min(duck[i], 1 - (0.59 * volume) / gain)
      phase += ((base + 158 * bend) * size) / rate
      volume *= fall
      bend *= drop
    }
    // Ramp into the downbeat to avoid cutting a sustained tone mid-cycle.
    const lead = at(0.006)
    for (let i = 1; i <= lead; i++) {
      duck[start - i] = Math.min(duck[start - i], 0.41 + (0.59 * i) / lead)
    }
    air(time, 0.052, gain * 0.36, 0.002, 0, 500, 4400)
  }

  function turnPage(t: number, pan: number) {
    air(t, 0.35, 0.27, 0.18, pan, 230, 2300, 29)
    air(t + 0.08, 0.29, 0.097, 0.17, -pan, 1650, 9500, 38)
    air(t + 0.26, 0.14, 0.25, 0.007, -pan, 170, 1450)
    air(t + 0.31, 0.04, 0.16, 0.004, pan, 470, 4400)
  }
  function stamp(t: number, power: number) {
    air(t, 0.12, 0.45 * power, 0.003, -0.12, 130, 1600)
    air(t + 0.012, 0.066, 0.15 * power, 0.001, 0.38, 1500, 6400)
    pulse(t, 51, 0.09, power * 0.19)
    pulse(t + 0.024, 47, 0.12, power * 0.12, 0.2)
  }

  // Harmonic changes line up to the edit. The low pedal carries common tones
  // across cuts. Faster off-beats enter with the economic and election scenes.
  const chords: [number, number, number[], number][] = [
    [0, 30, [49, 56, 57, 64], 0.72],
    [6, 38, [45, 52, 54, 61], 0.96],
    [10, 28, [47, 56, 61, 66], 0.82],
    [12, 35, [47, 54, 61, 62], 1],
    [16, 37, [47, 52, 57, 64], 1.02],
    [19, 30, [49, 52, 57, 68], 1.04],
    [22, 28, [47, 54, 56, 61], 0.99],
    [24, 37, [49, 56, 59, 66], 0.85],
    [26, 38, [45, 52, 54, 61], 0.62],
    [30, 35, [47, 54, 57, 62], 0.77],
    [32, 37, [49, 56, 59, 65], 0.91],
    [34, 38, [45, 52, 54, 61], 1.04],
    [36, 28, [47, 56, 61, 66], 1.08],
    [38, 30, [49, 57, 64, 68], 1.18],
    [40, 37, [45, 52, 59, 64], 1.17],
    [42, 35, [47, 54, 61, 62], 1.26],
    [44, 38, [45, 52, 54, 61], 1.23],
    [46, 28, [47, 56, 61, 66], 1.33],
    [48, 30, [49, 57, 64, 68], 1.32],
    [50, 37, [49, 56, 59, 65], 1.11],
    [51, 38, [45, 52, 54, 61], 0.68],
    [54, 35, [47, 54, 56, 64], 0.87],
    [56, 30, [42, 49, 57, 68], 1.14],
  ]
  chords.forEach(([t, root, notes, intensity], i) => {
    const bar = (chords[i + 1]?.[0] ?? 58.4) - t
    const drive = (t >= 19 && t < 26) || (t >= 34 && t < 51)
    const peak = t >= 42 && t < 51
    notes.forEach((n, j) =>
      sustain(
        t + j * 0.013,
        bar,
        n,
        0.048 * intensity,
        (j % 2 ? 1 : -1) * 0.21,
        t === 0 ? 1.64 : drive ? 0.19 : 0.48,
        t === 56 ? 1.58 : 0.71,
        drive ? 0.84 : 0.23,
      ),
    )
    if (peak) sustain(t, bar, notes[1] + 12, 0.04, 0, 0.28, 0.52, 1)
    if (!drive) pulse(t + 0.05, root, bar + 0.02, 0.13 * intensity)
    for (let j = 0; j < bar; j++) {
      const time = t + j
      if (drive) {
        pulse(time, root, 0.46, 0.21)
        pulse(time + 0.505, root + 12, 0.17, 0.13, 0.08)
        pulse(time + 0.75, root, 0.255, 0.19)
      }
      if (drive || (time >= 12 && time < 19) || (time >= 30 && time < 34)) {
        const vel = intensity * 0.092
        const shape = j % 2 ? [1, 3, 2, 0] : [0, 2, 1, 3]
        shape.forEach((idx, k) => {
          pulse(time + 0.25 * k, notes[idx], k % 2 ? 0.19 : 0.24, vel, (k - 1.5) * 0.22)
          if (peak || (time >= 23 && time < 26) || (time >= 38 && time < 42)) {
            pulse(time + 0.13 + 0.25 * k, notes[shape[3 - k]] + 12, 0.11, vel * 0.39, k % 2 ? -0.33 : 0.33)
          }
        })
      }
    }
  })

  // Glass beacon, mirrored in the upper strings when the election begins.
  const beacon: [number, number, number, number][] = [
    [0.68, 68, 0.105, 0.95],
    [1.53, 73, 0.11, 0.86],
    [3.03, 76, 0.077, 1.13],
    [4.26, 69, 0.082, 0.99],
    [6.23, 66, 0.12, 0.56],
    [6.98, 73, 0.088, 0.5],
    [7.75, 76, 0.082, 0.48],
    [8.51, 69, 0.092, 0.9],
    [10.01, 71, 0.11, 0.73],
    [11.24, 68, 0.073, 0.48],
    [11.51, 66, 0.06, 0.36],
    [12.04, 62, 0.084, 0.87],
    [13.76, 69, 0.102, 0.45],
    [14.5, 73, 0.104, 0.54],
    [15.26, 78, 0.08, 0.5],
    [16, 76, 0.092, 0.58],
    [17.25, 71, 0.093, 0.54],
    [17.75, 69, 0.086, 0.5],
    [18.25, 68, 0.08, 0.56],
    [19, 73, 0.137, 0.54],
    [20.51, 69, 0.1, 0.48],
    [21.25, 68, 0.07, 0.58],
    [22.25, 64, 0.123, 0.67],
    [24, 66, 0.12, 0.54],
    [24.76, 68, 0.108, 0.58],
    [25.25, 71, 0.097, 0.33],
    [26.52, 64, 0.114, 0.86],
    [27.51, 61, 0.091, 0.78],
    [29, 57, 0.11, 0.91],
    [30.25, 62, 0.089, 0.65],
    [31.51, 66, 0.076, 0.64],
    [32.52, 65, 0.082, 0.45],
    [33.25, 68, 0.073, 0.37],
    [34, 69, 0.12, 0.62],
    [34.76, 76, 0.098, 0.54],
    [35.51, 73, 0.111, 0.56],
    [36.24, 68, 0.111, 0.6],
    [37.25, 71, 0.103, 0.55],
    [38, 73, 0.125, 0.7],
    [39.53, 69, 0.102, 0.47],
    [40.26, 64, 0.132, 0.45],
    [41, 71, 0.09, 0.42],
    [41.49, 73, 0.103, 0.45],
    [42, 74, 0.14, 0.71],
    [42.76, 78, 0.111, 0.52],
    [43.51, 73, 0.121, 0.41],
    [44, 69, 0.145, 0.58],
    [45.27, 76, 0.097, 0.57],
    [46, 80, 0.114, 0.67],
    [47.24, 76, 0.081, 0.37],
    [47.76, 73, 0.11, 0.47],
    [48.51, 81, 0.12, 0.54],
    [49.25, 80, 0.085, 0.44],
    [49.75, 78, 0.11, 0.55],
    [50.26, 77, 0.1, 0.34],
    [51.26, 76, 0.092, 0.63],
    [52, 73, 0.099, 0.75],
    [53.25, 66, 0.091, 0.7],
    [54.26, 68, 0.109, 0.64],
    [55, 71, 0.098, 0.49],
    [55.5, 76, 0.091, 0.32],
    [56, 78, 0.162, 0.93],
    [56.24, 73, 0.089, 0.71],
    [56.5, 68, 0.092, 0.79],
    [57.5, 66, 0.095, 0.74],
  ]
  beacon.forEach(([time, n, power, ring], index) => {
    chime(time, n, power, ((index % 3) - 1) * 0.19, ring)
    if (time >= 34 && time < 51) sustain(time, ring, n - 12, 0.061, 0.08, 0.073, 0.32, 0.7)
  })

  // Air and cuts. The muted electronic pulse is replaced by a physical
  // page turn during the legislative passage, then doubled for the count.
  for (let i = 0; i < 15; i++) {
    air(4 * i, 5.5, 0.091, 2.3, -0.7, 100, 660, 0.55)
    air(4 * i + 0.18, 5.3, 0.087, 2.84, 0.7, 140, 780, 0.28)
  }
  for (const t of [6, 12, 19, 26, 34, 42, 51, 56]) {
    air(t - 1.35, 1.51, 0.22, 1.31, -0.22, 170, 2100)
    air(t - 0.71, 0.87, 0.098, 0.66, 0.27, 800, 7800)
    air(t, 1.75, 0.12, 0.04, 0.2, 250, 4600)
  }
  drum(0.08, 0.24, true)
  for (const t of [6, 12, 19, 34, 42, 48, 51, 56]) drum(t, t === 51 ? 0.36 : 0.63, true)
  for (let t = 7; t < 51; t++) {
    if (t >= 26 && t < 34) continue
    const drive = t >= 19,
      peak = t >= 42
    if (![12, 19, 42, 48].includes(t)) drum(t, drive ? 0.45 : 0.31)
    if (drive) {
      if (t % 2 === 1 || peak) drum(t + 0.75, 0.24)
      if (peak && t % 2 === 0) drum(t + 0.5, 0.25)
    }
    if (t % 2 || peak) {
      air(t, 0.28, 0.31, 0.004, 0.19, 540, 3900)
      air(t + 0.013, 0.16, 0.23, 0.005, -0.31, 880, 4700)
      pulse(t, 53, 0.104, 0.105)
    }
    for (let h = 0; h < (drive ? 4 : 2); h++) {
      const f = drive ? h * 0.25 : h * 0.5
      air(
        t + f + (h % 2 ? 0.009 : 0),
        h % 2 ? 0.095 : 0.047,
        h % 2 ? 0.093 : 0.065,
        0.0014,
        0.37 * (h % 2 ? 1 : -1),
        4900,
        11500,
      )
    }
  }
  turnPage(25.83, -0.53)
  turnPage(28.47, 0.45)
  stamp(30, 0.85)
  stamp(33, 1)
  turnPage(51.61, 0.48)
  turnPage(53.46, -0.52)
  stamp(55.73, 1)
  for (let i = 0; i < 96; i++) {
    const t = 42 + 8.5 * (i / 96) ** 0.84
    const side = 0.66 * noise()
    air(t, 0.036, 0.23, 0.0008, side, 2100, 8300)
    air(t + 0.018, 0.057, 0.179, 0.002, -side, 340, 2850)
    pulse(t, 76 + 4 * noise(), 0.026, 0.055, side)
  }

  // Cross-feedback stereo room with four incommensurate delay lengths.
  // Low-pass the recirculation so the mechanical ticks recede naturally.
  const a = new Float32Array(2081),
    b = new Float32Array(2477),
    c = new Float32Array(2969),
    d = new Float32Array(3259)
  const eighth = at(0.375)
  let va = 0,
    vb = 0,
    vc = 0,
    vd = 0
  for (let i = 0; i < frames; i++) {
    const j = i % a.length,
      k = i % b.length,
      m = i % c.length,
      n = i % d.length
    const delay = i >= eighth ? echoes[i - eighth] : 0
    const bounce = i >= 2 * eighth ? echoes[i - 2 * eighth] : 0
    echoes[i] += bounce * 0.31
    const input = room[i] + 0.5 * (delay + bounce)
    va += 0.36 * (a[j] - va)
    vb += 0.36 * (b[k] - vb)
    vc += 0.36 * (c[m] - vc)
    vd += 0.36 * (d[n] - vd)
    a[j] = input + 0.396 * (va + vb + vc + vd)
    b[k] = input + 0.396 * (va - vb + vc - vd)
    c[m] = input + 0.396 * (va + vb - vc - vd)
    d[n] = input + 0.396 * (va - vb - vc + vd)
    l[i] = l[i] * duck[i] + 0.68 * delay + 0.21 * bounce + 0.126 * (va - vc + vb)
    r[i] = r[i] * duck[i] + 0.76 * bounce + 0.25 * delay + 0.126 * (vd + vc - vb)
  }

  // Linked, short look-ahead limiter, followed by a sample-accurate tail.
  let envelope = 1
  for (let i = frames - 1; i >= 0; i--) {
    envelope = Math.max(Math.abs(l[i]), Math.abs(r[i]), envelope * 0.9992)
    duck[i] = Math.min(1, 0.905 / (1.57 * envelope))
  }
  let gain = 1
  for (let i = 0; i < frames; i++) {
    gain = Math.min(duck[i], gain + 0.000115)
    const master = 1.33 * gain * Math.min(1, (frames - i - 1) / at(1.44))
    l[i] *= master
    r[i] *= master
  }
  return [l, r]
}
