// npm run test:ui with a running local server, or URL=https://... npm run test:ui
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
const executablePath =
  process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)
const browser = await chromium.launch({ executablePath })
const url = process.env.URL || 'http://localhost:3000'
const errors = []
try {
  for (const width of [1440, 390]) {
    const p = await browser.newPage({ viewport: { width, height: 900 } })
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url() + ' ' + r.status())
    })
    p.setDefaultTimeout(16000)
    const btn = (name) => p.getByRole('button', { name, exact: true })
    const click = async (name) => btn(name).first().click()
    const nav = async (n) => {
      if (width <= 1024) await click('打开菜单')
      await p.locator('aside button[title="' + n + '"]').click()
      await p.locator('h1').getByText(n, { exact: true }).waitFor()
      assert.equal(
        await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        true,
        n + ' overflow',
      )
    }
    const response = await p.goto(url + '/#overview', { waitUntil: 'networkidle', timeout: 60000 })
    assert.equal(response.status(), 200)
    await p.locator('.kpi').first().waitFor()
    assert.equal(await p.locator('.seatWrap circle').count(), 180)
    console.log(url, width, 'dashboard OK')
    await p.locator('.agenda').first().click()
    await p.locator('dialog .choice').first().click()
    await p.locator('.story').first().click()
    await click('市场观察')
    await click('关闭')
    await click('保存进度')
    await p.locator('dialog input[placeholder]').fill('start')
    await click('创建存档')
    await nav('政策实验室')
    await click('公共住房计划')
    await click('10 年')
    await click('提交国会审议')
    await nav('国会政治')
    await p.locator('.tabs button').filter({ hasText: '立法议程' }).click()
    for (let k = 0; k < 3; k++) await click('推进季度')
    await nav('历史档案')
    await click('立法记录')
    assert.match(await p.locator('main').innerText(), /公共住房计划/)
    await p.reload({ waitUntil: 'networkidle' })
    assert.match(await p.locator('.date').innerText(), /(第 4 季度|Q4)/)
    console.log('decision, bill, archive, autosave OK')
    for (let k = 0; k < 5; k++) await click('推进季度')
    await click('前往选举中心')
    await p.locator('[aria-label="开票进度"]').waitFor()
    await click('组阁协商')
    const recommend = p.getByRole('button', { name: /采用推荐方案/ }).first()
    if ((await recommend.isEnabled()) && !(await recommend.innerText()).includes('已采用'))
      await recommend.click()
    const sign = btn('签署协议并组阁')
    for (let j = 0; j < 6 && !(await sign.isEnabled()); j++)
      await p.locator('.pol-forming button.pol-choice:not(.chosen):enabled').first().click()
    await sign.click()
    await nav('国会政治')
    await p.getByText(/2028.*就职/).waitFor()
    console.log('election and coalition OK')
    await click('保存进度')
    await click('比较')
    await p.locator('dialog table').waitFor()
    await click('读取')
    await p.locator('dialog').waitFor({ state: 'hidden' })
    assert.match(await p.locator('.date').innerText(), /2026.*(第 1 季度|Q1)/)
    for (const page of [
      '国家地图',
      '经济分析',
      '财政预算',
      '中央银行',
      '社会人口',
      '对外关系',
      '新闻中心',
      '国家总览',
    ])
      await nav(page)
    await click('快速推进')
    await p.waitForTimeout(930)
    await click('暂停')
    assert.match(await p.locator('.date').innerText(), /2026.*(第 [23] 季度|Q[23])/)
    console.log('save, restore, all pages and speed controls OK')
    await p.close()
  }
  assert.deepEqual(errors, [])
} finally {
  if (errors.length) console.error(errors)
  await browser.close()
}
