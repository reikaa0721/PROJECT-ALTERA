// Same browser primitives and timeline as the player. Stream frames in order to ffmpeg.
import { chromium } from 'playwright'
import { createServer } from 'vite'
import { existsSync, mkdirSync } from 'node:fs'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'
const folder = resolve(process.env.RENDER_DIR || 'captures')
mkdirSync(folder, { recursive: true })
const output = folder + '/ALTERA-1080p.mp4'
const raw = folder + '/video.mp4'
async function picture() {
  let received = 0
  const ff = spawn(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-framerate',
      '30',
      '-vcodec',
      'mjpeg',
      '-i',
      'pipe:0',
      '-pix_fmt',
      'yuv420p',
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-crf',
      '16',
      '-threads',
      '2',
      '-colorspace',
      'bt709',
      '-vf',
      'scale=out_color_matrix=bt709',
      raw,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )
  const done = once(ff, 'close')
  const serve = await createServer({
    configFile: false,
    server: { host: '127.0.0.1', port: 0, hmr: false },
    plugins: [
      {
        name: 'frames',
        configureServer(server) {
          server.middlewares.use('/canvas', (req, res) => {
            res.setHeader('Content-Type', 'text/html;charset=utf-8')
            res.end('<!doctype html><html lang="zh-CN"><body></body></html>')
          })
          server.middlewares.use('/frame', async (req, res) => {
            if (req.method !== 'POST' || req.headers.origin !== 'http://' + req.headers.host) {
              res.writeHead(403).end()
              return
            }
            for await (const chunk of req) if (!ff.stdin.write(chunk)) await once(ff.stdin, 'drain')
            if (++received % 150 === 0) console.log(received + '/1800', new Date().toISOString())
            res.end('ok')
          })
        },
      },
    ],
  })
  await serve.listen()
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
  })
  try {
    const p = await browser.newPage()
    p.on('pageerror', console.error)
    await p.goto(serve.resolvedUrls.local[0] + 'canvas')
    await p.evaluate(async () => {
      const { drawFilm } = await import('/src/film.ts')
      const canvas = document.createElement('canvas')
      canvas.width = 1920
      canvas.height = 1080
      const ctx = canvas.getContext('2d', { alpha: false, willReadFrequently: true })
      drawFilm(ctx, 0)
      await document.fonts.ready
      for (let frame = 0; frame < 1800; frame++) {
        ctx.save()
        drawFilm(ctx, frame / 30)
        ctx.restore()
        const body = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.97))
        if (!(await fetch('/frame', { method: 'POST', body })).ok) throw Error('Frame rejected')
      }
    })
  } finally {
    ff.stdin.end()
    await browser.close()
    await serve.close()
  }
  if ((await done)[0] !== 0 || received !== 1800) throw Error('Incomplete render')
}
async function sound() {
  const { score } = await import('../src/score.ts')
  const [a, b] = score()
  const samples = new Float32Array(48000 * 60 * 2)
  if (a.length !== samples.length / 2 || b.length !== a.length) throw Error('Incorrect audio duration')
  for (let i = 0; i < a.length; i++) {
    samples[2 * i] = a[i]
    samples[2 * i + 1] = b[i]
  }
  const ff = spawn(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-i',
      raw,
      '-f',
      'f32le',
      '-ar',
      '48000',
      '-ac',
      '2',
      '-i',
      'pipe:0',
      '-c:v',
      'copy',
      '-c:a',
      'aac',
      '-b:a',
      '256k',
      '-movflags',
      '+faststart',
      output,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )
  ff.stdin.end(Buffer.from(samples.buffer))
  if ((await once(ff, 'close'))[0] !== 0) throw Error('Mux failed')
  console.log(output)
}
if (!process.argv.includes('--audio-only')) await picture()
if (!process.argv.includes('--video-only')) await sound()
