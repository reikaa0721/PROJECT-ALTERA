import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
const base = process.env.URL || 'http://localhost:3000'
try {
  for (const width of [360, 1440]) {
    const p = await browser.newPage({
      viewport: { width, height: width === 1440 ? 940 : 800 },
      reducedMotion: 'reduce',
    })
    p.setDefaultTimeout(30000)
    const errors = []
    const guide = p.locator('.coach')
    const button = (name, root = p) => root.getByRole('button', { name, exact: true })
    const coach = async (name) => button(name, guide).click()
    const check = async (n) => {
      await p.locator(`.coach[data-lesson="${n}"]`).waitFor()
      assert.ok(
        await p.evaluate(
          () =>
            document.documentElement.scrollWidth <= innerWidth + 1 &&
            document.querySelector('.coach').scrollWidth <= document.querySelector('.coach').clientWidth + 1,
        ),
        'overflow at ' + width + ' · ' + n,
      )
      if (process.env.CAPTURES && [1, 5, 8, 10, 11].includes(n))
        await p.screenshot({ path: process.env.CAPTURES + '/tut-' + width + '-' + n + '.png' })
      console.log(width, n, await guide.locator('h3').innerText())
    }
    p.on('pageerror', (e) => errors.push(e.message))
    try {
      await p.goto(base + '/?theme=' + (width === 1440 ? 'classic' : 'night') + '#tutorial', {
        waitUntil: 'networkidle',
        timeout: 60000,
      })
      await check(1)
      await coach('读简报')
      await button('关闭').click()
      await coach('下一步')
      await check(2)
      await coach('收起引导')
      await guide.getByText(/展开引导/).click()
      await coach('下一步')
      await check(3)
      await coach('下一步')
      await check(4)
      await coach('查看议题')
      await p
        .locator('dialog .choice')
        .nth(width === 360 ? 1 : 0)
        .click()
      await check(5)
      await coach('关闭引导')
      await guide.waitFor({ state: 'hidden' })
      await p.reload({ waitUntil: 'networkidle' })
      assert.equal(await guide.count(), 0)
      await button('游戏指南').click()
      await button('开启分步引导').click()
      await check(5)
      await coach('前往政策实验室')
      await coach('定位改革')
      await button('公共住房计划').click()
      await coach('定位提案')
      await button('提交国会审议').click()
      await check(6)
      await coach('前往立法议程')
      await p.locator('[data-coach="bill-1"]').waitFor()
      for (let i = 0; i < 3; i++) await button('推进季度').click()
      await check(7)
      await coach('前往财政预算')
      await coach('下一步')
      await check(8)
      await coach('定位')
      await p.locator('[data-coach="campaign"]').click()
      await coach('定位辩论')
      if (width === 360) await p.getByLabel('主攻议题').selectOption('1')
      await button('参加辩论 · 8 点').click()
      await coach('下一步')
      await check(9)
      for (let i = 0; i < 5; i++) await button('推进季度').click()
      await button('前往选举中心').click()
      await p.getByLabel('开票进度').press('End')
      await coach('组阁协商')
      await check(10)
      if (width === 360) {
        await coach('定位推荐方案')
        await p.locator('[data-coach="offer"]').click()
      }
      await coach('定位签署')
      await button('签署协议并组阁').click()
      await check(11)
      await coach('完成引导')
      await p.reload({ waitUntil: 'networkidle' })
      await p.locator('.date').waitFor()
      assert.equal(await guide.count(), 0)
      assert.match(await p.locator('.date').innerText(), /2028/)
      assert.deepEqual(errors, [])
    } catch (e) {
      console.log(
        errors,
        await guide.allTextContents(),
        await p
          .locator('dialog')
          .allTextContents()
          .then((xs) => xs.join('').slice(0, 100)),
      )
      if (process.env.CAPTURES) await p.screenshot({ path: process.env.CAPTURES + '/tut-fail.png' })
      throw e
    } finally {
      await p.close()
    }
  }
} finally {
  await browser.close()
}
