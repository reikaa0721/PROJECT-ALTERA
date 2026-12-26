import { chromium } from 'playwright'
import { existsSync } from 'node:fs'
import assert from 'node:assert/strict'
const b = await chromium.launch({
  executablePath: process.env.CHROMIUM || (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined),
})
try {
  const errors = []
  for (const width of [1366, 375]) {
    const p = await b.newPage({ viewport: { width, height: 830 } })
    p.on('pageerror', (e) => errors.push(e.message))
    p.setDefaultTimeout(12000)
    const url = process.env.URL || 'http://localhost:3000'
    const click = (name) => p.getByRole('button', { name, exact: true }).first().click()
    await p.goto(url + '/#lab', { waitUntil: 'networkidle', timeout: 60000 })
    await click('公共住房计划')
    await click('10 年')
    await p.getByLabel('对照路线').selectOption('2')
    await p.getByLabel('趋势指标').selectOption('5')
    await p.getByLabel('推演季度').fill('17')
    const csv = p.waitForEvent('download')
    await click('导出 CSV')
    const stream = await (await csv).createReadStream()
    let text = ''
    stream.setEncoding('utf8')
    for await (const line of stream) text += line
    assert.equal(text.split('\r\n').length, 83)
    assert.ok(text.includes('公立大学扩招'))
    assert.ok(text.includes('公共住房计划'))
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    if (process.env.CAPTURE) await p.screenshot({ path: process.env.CAPTURE + 'lab' + width + '.png' })
    await click('保存进度')
    const data = p.waitForEvent('download')
    await click('导出当前世界')
    const raw = await (await data).path()
    await p.locator('dialog input[type=file]').setInputFiles(raw)
    await p.locator('.slot').first().waitFor()
    await click('读取')
    await p.waitForURL('**/#overview')
    await p.goBack()
    await p.locator('h1').getByText('政策实验室').waitFor()
    await p.locator('.date').click()
    await click('模拟 40 个季度')
    await p
      .getByText(/全国选举 3 次/)
      .first()
      .waitFor()
    await click('备份当前世界并接手')
    await p.locator('dialog').waitFor({ state: 'hidden' })
    assert.match(await p.locator('.date').innerText(), /2036/)
    await p.reload({ waitUntil: 'networkidle' })
    assert.match(await p.locator('.date').innerText(), /2036/)
    await p.goto(url + '/#treasury', { waitUntil: 'networkidle' })
    await p.getByLabel('预算预测指标').first().waitFor({ state: 'attached' })
    await p.close()
    console.log(width, 'lab graph+CSV, JSON, deep linking OK')
  }
  assert.deepEqual(errors, [])
} finally {
  await b.close()
}
