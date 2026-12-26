import { ArrowRight, BookOpen } from 'lucide-react'
import { paths, zhCN, type Route } from './locale'

const notes: Record<Route, string> = {
  overview:
    '先读简报，再翻政务日程。点一件待决案，比较两种处理方式。点下选项就会执行。若直接推进季度，内阁会替你处理剩余事项。',
  map: '切换地图指标，点一个地区读当地资料。先看收入，再看失业。两处颜色深浅相似，居民的处境也可能完全不同。',
  parliament:
    '先看执政联盟有几席，再看「立法议程」。每过一季表决一轮。预计票数不够时，先争取其他党团，再推进季度。点「共和国宪法」可以核对程序。',
  elections:
    '从「民意与预测」看全国形势，到「竞选总部」选区投放。辩论每届只有一次。选后先看开票，再谈组阁，别急着推进下一季。',
  economy:
    '从「国民收入核算」看消费、投资与进出口。推进一季后再打开增长分解，找出哪一项拉动了实际增长。年度增速按同比计算。',
  treasury:
    '先在「收入」里试改一个税率，再看「财政部测算」里的赤字和债务。也可翻到「拨款」分配支出。提交预算案后，还要等国会表决。',
  bank: '物价涨得快，先看政策利率，再看银行的信贷。执政时央行独立决策。想亲自调整工具，去游戏设置选择央行或沙盒模式。',
  society:
    '在「地区差异」中挑选一个地区，再看「群体施政支持率」。全国支持率是平均数，常会掩盖两群人截然相反的意见。',
  foreign:
    '先选贸易伙伴，读懂对方的主要产业和双边关系。正式访问可提升 8 点关系。达到 65 后可签自贸协定，记得核算少收的关税。',
  press:
    '点一条新闻，再切换媒体。同一件事，财经报和地方记者关切不同。需要复盘时，打开季度报告，按季度查原始记录。',
  lab: '选「公共住房计划」，保留现行政策作为对照。先看五年后的房价收入比，再看债务率。试算不改变存档，点「提交国会审议」才会正式立案。',
  archive:
    '打开「立法记录」核对通过与否。想知道一项改革为何迟迟看不到效果，再对照政策的实施时滞。公共住房计划通过后要等四季。',
}
const faq = [
  [
    '担心点错，能先留个退路吗？',
    '点「保存进度」，取一个好认的名字，比如“住房法案表决前”，再点「创建存档」。自动保存只跟着当前进度走。换设备前，请导出 JSON 存档。',
  ],
  [
    '为什么多数党也可能组不成政府？',
    '180 席的国会需要 91 席支持。第一大党未必过半。先试「采用推荐方案」，再查各党对联合纲领和部长职位的要求。签署协议才算完成组阁。',
  ],
  [
    '为什么同一个按钮有时点不了？',
    '先看左上方的身份。政府管理预算，党主席调动本党经费，行长掌握利率。看守期也会限制提案。想同时试验几项权力，可选沙盒模式。',
  ],
  [
    '支持率只变了 1 pp 是多少？',
    '从 58% 升到 59%，就是上升 1 个百分点，记为 1 pp。看数字时留意单位，利率、占比和增长率都可能用到它。',
  ],
  [
    '时间走得太快了，怎么办？',
    '点顶部暂停键。单次「推进季度」走三个月。自动推进每 3 秒一季，快速推进每 0.6 秒一季。点日期可试算 1 至 25 年的托管结果，确认接手后才会切换世界。',
  ],
]
export function Guidebook({
  go,
  coach,
  toggle,
  page,
}: {
  go: (s: string) => void
  coach: boolean
  toggle: () => void
  page: string
}) {
  return (
    <div className="stack handbook">
      <div className="note">
        我是内阁秘书长林澜。桌上有十二只卷宗，不必一口气读完。先挑眼前最棘手的一件，我带您去办。
      </div>
      <div className="flex" style={{ flexWrap: 'wrap' }}>
        <button className="btn primary" onClick={toggle}>
          {coach ? '关闭分步引导' : '开启分步引导'}
        </button>
        <button className="btn" onClick={() => (location.hash = 'home')}>
          返回官网
        </button>
        <button className="btn" onClick={() => (location.hash = 'pv')}>
          观看宣传片
        </button>
      </div>
      <small>引导会跟随当前正式存档。可以随时收起，关闭后从这里接着学。</small>
      <h3>
        <BookOpen size={17} /> 随身手册
      </h3>
      <div>
        {paths.map((key) => {
          const name = zhCN.pages[key]
          return (
            <details key={key} name="desk" open={name === page}>
              <summary>{name}</summary>
              <p>{notes[key]}</p>
              <button className="btn" onClick={() => go(name)}>
                前往{name} <ArrowRight size={15} />
              </button>
            </details>
          )
        })}
      </div>
      <h3>秘书处答疑</h3>
      <div>
        {faq.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </div>
  )
}
