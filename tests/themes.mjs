import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'

const base = (process.env.URL || 'http://localhost:3000').replace(/\/$/, '')
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
const errors = []
const skins = { classic: '共和国蓝', night: '夜航图志', uk: '英国', fr: '法国', ca: '加拿大', sg: '新加坡' }
const sections = [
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
]
try {
  for (const width of [1440, 390, 340]) {
    const p = await browser.newPage({ viewport: { width, height: width === 340 ? 650 : 900 } })
    p.setDefaultTimeout(12000)
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
    })
    const theme = () => p.locator('html').getAttribute('data-theme')
    const button = (name) => p.getByRole('button', { name, exact: true })
    const party = () =>
      p.locator('.seatWrap circle').evaluateAll((dots) => dots.map((x) => x.getAttribute('fill')))
    await p.goto(base + '/?theme=night#overview', { waitUntil: 'networkidle', timeout: 60000 })
    assert.equal(await theme(), 'night')
    assert.equal(await p.evaluate(() => localStorage.getItem('altera-theme-v1')), null)
    await p.locator('.step').click()
    await p.waitForFunction(() => document.querySelector('.dateShort')?.textContent.includes('Q2'))
    const baseline = await party()
    assert.equal(baseline.length, 180)
    const palettes = new Set()
    for (const [id, name] of Object.entries(skins)) {
      await button('界面主题').click()
      assert.equal(await p.locator('.swatch').count(), 6)
      await button(name).click()
      assert.equal(await button(name).getAttribute('aria-pressed'), 'true')
      assert.equal(await theme(), id)
      assert.ok(
        await p.locator('dialog').evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        'gallery width ' + width + ' ' + id,
      )
      await button('完成').click()
      assert.equal(await p.evaluate(() => location.search + location.hash), '#overview')
      assert.equal(await p.evaluate(() => localStorage.getItem('altera-theme-v1')), id)
      assert.deepEqual(await party(), baseline)
      palettes.add(await p.locator('.alt-atlas-region').first().getAttribute('fill'))
      assert.match(await p.locator('.dateShort').textContent(), /Q2/)
      for (const slug of sections) {
        await p.goto(base + '/#' + slug)
        await p.waitForTimeout(80)
        const layout = await p.evaluate(() => [
          document.documentElement.scrollWidth,
          document.querySelector('h1')?.textContent,
          document.querySelector('.title')?.getBoundingClientRect().width,
        ])
        if (layout[0] > width + 1 || !layout[1] || !layout[2]) errors.push({ width, id, slug, layout })
      }
      await p.goto(base + '/#overview')
      await p.locator('.kpi').first().waitFor()
    }
    assert.equal(palettes.size, 6)
    await p.reload()
    await p.locator('.kpi').first().waitFor()
    assert.equal(await theme(), 'sg')
    assert.match(await p.locator('.dateShort').textContent(), /Q2/)
    if (width < 1024) await button('打开菜单').click()
    await p.locator('aside button[title=游戏设置]').click()
    await p.getByLabel('切换界面主题').selectOption('ca')
    await p.keyboard.press('Escape')
    assert.equal(await theme(), 'ca')
    await p.goto(base + '/?theme=invalid#lab')
    await p.locator('.themeToggle').waitFor()
    assert.equal(await theme(), 'ca')
    console.log(width, 'six themes × 12 routes, settings, persistence and party colours OK')
    await p.close()
  }
  console.log(errors)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
}
