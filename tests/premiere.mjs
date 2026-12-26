import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
const base = (process.env.URL || 'http://localhost:3000').replace(/\/$/, '')
const errors = []
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  p.setDefaultTimeout(30000)
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.status() + ' ' + r.url())
  })
  const btn = (name) => p.getByRole('button', { name, exact: true })
  const link = (name) => p.getByRole('link', { name, exact: true })
  await p.goto(base, { waitUntil: 'networkidle' })
  for (const width of [340, 390, 768, 1024, 1440, 1920]) {
    await p.setViewportSize({ width, height: width < 600 ? 800 : 950 })
    await link('开始执政').waitFor()
    assert.ok(
      await p.evaluate(() =>
        [...document.querySelectorAll('.portal button,.portal a,.partyPicks span')]
          .filter((el) => el.getBoundingClientRect().width)
          .every(
            (el) =>
              el.getBoundingClientRect().right <= innerWidth + 1 && el.getBoundingClientRect().left >= -1,
          ),
      ),
      String(width),
    )
  }
  console.log('Portal and six layouts OK')
  await btn('维兰地区').press('Enter')
  await p.getByText('维兰 · 维兰市').waitFor()
  await btn('关闭地区资料').click()
  await p.locator('.partyPicks button').nth(2).click()
  await p.getByText('已选 78 席').waitFor()
  await btn('10 年').click()
  await btn('模拟开票').click()
  await p.getByLabel('演示开票进度').press('End')
  await p.getByText('已报 96 / 96 区').waitFor()
  console.log('All four demos OK')
  await link('观看宣传片').click()
  await p.locator('.deck').waitFor()
  const slider = p.getByLabel('宣传片进度')
  await p.waitForFunction(() => +document.querySelector('.deck input').value > 0.5)
  await btn('暂停').click()
  await btn('静音').click()
  await btn('取消静音').click()
  for (const t of [6, 13, 21, 30, 36, 46, 53, 58]) {
    await slider.evaluate((el, v) => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, v)
      el.dispatchEvent(new Event('input', { bubbles: true }))
    }, t)
    await p.waitForTimeout(90)
  }
  await btn('播放').click()
  await link('开启分步引导').waitFor()
  await link('返回官网').click()
  await link('开始执政').waitFor()
  await p.setViewportSize({ width: 390, height: 840 })
  console.log('Playback, seek and replay OK')
  await link('新手引导').click()
  await p.locator('.coach').waitFor()
  await btn('关闭引导').click()
  await btn('推进季度').click()
  await btn('游戏指南').click()
  await p.getByText('随身手册').waitFor()
  await btn('返回官网').click()
  await link('继续游戏').waitFor()
  await p.goto(base, { waitUntil: 'networkidle' })
  await p.getByText(/2026 年 第 2 季度/).waitFor()
  await link('继续游戏').click()
  await p.locator('.kpi').first().waitFor()
  assert.match(await p.locator('.dateShort').textContent(), /Q2/)
  await p.goto(base + '/#pv', { waitUntil: 'networkidle' })
  await btn('播放预告片').click()
  await p.waitForFunction(() => +document.querySelector('.deck input').value > 0.5)
  await btn('全屏').click()
  await btn('退出全屏').click()
  await link('继续游戏').click()
  await p.locator('.kpi').first().waitFor()
  assert.deepEqual(errors, [])
  console.log(
    'Portal, 6 widths, interactive demos, 9 shots, audio, seeking, fullscreen, save and guide re-entry passed.',
  )
} finally {
  await browser.close()
}
