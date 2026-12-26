import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
const p = await browser.newPage()
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
try {
  const base = process.env.URL || 'http://localhost:3000'
  await p.goto(base + '/#overview', { waitUntil: 'networkidle' })
  for (const width of [340, 390, 740, 915, 1025, 1120, 1370, 1600]) {
    await p.setViewportSize({ width, height: 860 })
    for (const slug of [
      'overview',
      'map',
      'parliament',
      'elections',
      'economy',
      'treasury',
      'bank',
      'society',
      'foreign',
      'press',
      'lab',
      'archive',
    ]) {
      await p.goto(base + '/#' + slug)
      await p.waitForTimeout(100)
      const result = await p.evaluate(() => [
        document.documentElement.scrollWidth,
        document.querySelector('h1')?.textContent,
      ])
      if (result[0] > width + 1 || !result[1]) errors.push([width, slug, result])
    }
    console.log('width', width, errors.length)
  }
  console.log(errors)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
