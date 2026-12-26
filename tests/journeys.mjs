import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
const base = process.env.URL || 'http://localhost:3000'
try {
  const problems = []
  for (const width of [1366, 375]) {
    const p = await b.newPage({ viewport: { width, height: 850 } })
    p.setDefaultTimeout(15000)
    p.on('pageerror', (error) => problems.push(error.message))
    const button = (name) => p.getByRole('button', { name, exact: true }).first()
    const click = (name) => button(name).click()
    await p.goto(base + '/#overview', { waitUntil: 'networkidle', timeout: 60000 })
    if (width < 1025) {
      await click('打开菜单')
      await p.keyboard.press('Escape')
      assert.ok(!(await p.locator('aside').isVisible()))
      await click('打开菜单')
    }
    await click('游戏设置')
    await click('大号')
    await click('关闭')
    await click('推进季度')
    await click('保存进度')
    await p.getByLabel('新存档名称').fill('待比较')
    await click('创建存档')
    await click('推进季度')
    await click('保存进度')
    await click('重命名')
    await p.getByLabel('新名称').fill('新路线')
    await click('保存名称')
    await p.locator('.slot').getByText('新路线').waitFor()
    await click('置顶存档')
    await button('取消置顶').waitFor()
    await click('置顶')
    await click('比较')
    await p.locator('.checkpoint summary').click()
    await p.getByLabel('历史季度').fill('1')
    const dlg = await p.locator('dialog').evaluate((el) => el.scrollWidth - el.clientWidth)
    if (dlg > 1) problems.push(['dialog', width, dlg])
    await click('关闭')
    await click('季度报告')
    await p.getByLabel('报告季度').selectOption('1')
    const dl = p.waitForEvent('download')
    await click('导出报告')
    assert.match((await dl).suggestedFilename(), /2026-Q2/)
    await click('回到本季')
    for (const slug of [
      'archive',
      'elections',
      'economy',
      'treasury',
      'press',
      'parliament',
      'map',
      'overview',
    ]) {
      await p.goto(base + '/#' + slug)
      await p.waitForTimeout(360)
      if (slug === 'elections') {
        await click('选举之夜')
        await p.getByLabel('选区所属地区').selectOption('1')
        await p
          .getByText(/8 \/ 96 区/)
          .first()
          .waitFor()
        await click('重置筛选')
      }
      if (slug === 'economy') {
        await click('增长分解')
        await click('生产法')
      }
      const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      if (over > 1) problems.push([slug, width, over])
    }
    await p.close()
    console.log(width, 'report, checkpoints, sector & constituency filters and text scaling verified')
  }
  assert.deepEqual(problems, [])
} finally {
  await b.close()
}
