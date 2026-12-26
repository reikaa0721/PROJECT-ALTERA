import { chromium } from 'playwright'
import { existsSync, mkdirSync } from 'node:fs'
const out = process.env.CAPTURE || 'captures'
mkdirSync(out, { recursive: true })
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
try {
  const p = await b.newPage()
  p.on('pageerror', console.error)
  await p.goto(process.env.URL || 'http://localhost:3000/#overview', { waitUntil: 'networkidle' })
  for (const w of [1440, 1280, 390]) {
    await p.setViewportSize({ width: w, height: w === 1440 ? 960 : 844 })
    await p.waitForTimeout(370)
    await p.screenshot({ path: out + '/overview-' + w + '.png' })
  }
} finally {
  await b.close()
}
