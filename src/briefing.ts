import { regions } from './world'
import { policies } from './policies'
import type { Game } from './types'
const delta = (x: number) =>
  Math.abs(x) < 0.05 ? '持平' : (x > 0 ? '上升' : '下降') + Math.abs(x).toFixed(1) + ' 个百分点'
export function briefing(g: Game, q: number) {
  const now = g.history[q],
    last = g.history[q - 1]
  const leader = g.p.governments.findLast((v) => v.q <= q)!
  const jobless = now.regional
    .map((r, i) => ({ ...r, name: regions[i].name }))
    .sort((a, b) => b.unemployment - a.unemployment)
  const movement = last
    ? now.regional
        .map((r, i) => ({
          name: regions[i].name,
          change: r.approval - last.regional[i].approval,
        }))
        .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))[0]
    : undefined
  const verdicts = g.p.records.filter((v) => v.resolved === q)
  const implementation = Object.entries(g.policies)
    .map(([k, start]) => ({ policy: policies[+k], due: start + policies[+k].lag, start }))
    .filter((r) => r.start <= q && r.due >= q)
    .sort((a, b) => a.due - b.due)
  const headlines = g.news.map((n, i) => ({ n, i })).filter(({ n }) => n.q === q)
  const election = g.p.elections.find((e) => e.q === q)
  const winner = election ? election.seats.indexOf(Math.max(...election.seats)) : -1
  const government = election
    ? election.names[winner] +
      '以 ' +
      election.seats[winner] +
      ' 席领跑本届议会，投票率 ' +
      election.turnout.toFixed(1) +
      '%。'
    : leader.pm + ' 内阁组阁时获 ' + leader.seats + ' 席支持，联合纲领为「' + leader.pledge + '」。'
  return {
    leader,
    headlines,
    jobless,
    implementation,
    verdicts,
    title: election
      ? '全国大选揭晓'
      : now.debt / now.gdp > 0.95
        ? '政府债务超过预警线'
        : now.growth < 0
          ? '实际产出同比收缩'
          : now.inflation > now.target + 1
            ? '物价涨幅高于央行目标'
            : verdicts.length
              ? '国会完成 ' + verdicts.length + ' 项表决'
              : now.growth >= 2
                ? '经济延续增长'
                : '经济温和扩张',
    government,
    economy:
      '实际 GDP 同比' +
      (now.growth < 0 ? '下降' : '增长') +
      Math.abs(now.growth).toFixed(1) +
      '%，' +
      (last
        ? '增速较上季' + delta(now.growth - last.growth)
        : '消费价格同比上涨 ' + now.inflation.toFixed(1) + '%') +
      '。政府支持率为 ' +
      now.approval.toFixed(1) +
      '%' +
      (last ? '，较上季' + delta(now.approval - last.approval) : '') +
      '。',
    region:
      jobless[0].name +
      '的失业率最高，达 ' +
      jobless[0].unemployment.toFixed(1) +
      '%，比' +
      jobless.at(-1)!.name +
      '高 ' +
      (jobless[0].unemployment - jobless.at(-1)!.unemployment).toFixed(1) +
      ' 个百分点。' +
      (movement && Math.abs(movement.change) >= 0.05
        ? movement.name + '的支持率变化最大，较上季' + delta(movement.change) + '。'
        : ''),
  }
}
