import { regions } from './world'

export const parties = [
  {
    name: '公民联盟',
    color: '#386be8',
    leader: '伊安·洛文',
    deputy: '莉雅·岑',
    symbol: '日',
    year: 1958,
    story: '港口商会与文官改革社共建，主持了统一医保立法。',
    base: '城市专业人士与中等收入家庭',
    wings: '社会派 · 制度派',
    platform: '稳健投资、平等就业、海域多边协作',
    axes: [16, 26, 35, 64, 23],
    org: 86,
  },
  {
    name: '社会民主党',
    color: '#ef685e',
    leader: '海伦·诺瓦',
    deputy: '维克·安德',
    symbol: '麦',
    year: 1932,
    story: '从铁路工会发展而来，曾组阁推动最低工资制度。',
    base: '工业工人、租户与退休者',
    wings: '工会派 · 新左翼',
    platform: '累进税制、公共住宅、劳工条约',
    axes: [-74, 42, 46, 24, 39],
    org: 91,
  },
  {
    name: '绿洲党',
    color: '#18b396',
    leader: '安雅·里德',
    deputy: '尤恩·艾伦',
    symbol: '叶',
    year: 1983,
    story: '源自河口保育运动，首次入阁后推动清洁海岸法。',
    base: '青年、高学历选民与沿海居民',
    wings: '生态派 · 温和派',
    platform: '碳定价、少数群体权利、跨国减排',
    axes: [-42, 92, -25, 72, 98],
    org: 68,
  },
  {
    name: '自由党',
    color: '#f5af34',
    leader: '埃米尔·肖',
    deputy: '苏菲·罗森',
    symbol: '炬',
    year: 1965,
    story: '由大学自由社发起，曾执掌财政部并废除出口配额。',
    base: '创业者与高收入家庭',
    wings: '市场派 · 民权派',
    platform: '削减企业税、隐私保障、自由贸易',
    axes: [90, 48, -35, 90, 2],
    org: 65,
  },
  {
    name: '地方同盟',
    color: '#9268dd',
    leader: '玛拉·奎恩',
    deputy: '法比奥·凯',
    symbol: '峰',
    year: 1947,
    story: '各地乡镇议会的联合名单，曾以少数政府盟友身份争取分税权。',
    base: '农户、乡镇商人及地方公务员',
    wings: '农牧派 · 自治派',
    platform: '农业信贷、基层自治、审慎开放',
    axes: [-8, -29, -96, -22, 47],
    org: 74,
  },
  {
    name: '共和阵线',
    color: '#91a2b9',
    leader: '卡洛·马汀',
    deputy: '诺拉·西恩',
    symbol: '盾',
    year: 2002,
    story: '由退伍军人协会和小企业主发起，尚未单独组阁。',
    base: '传统家庭和进口竞争行业',
    wings: '秩序派 · 主权派',
    platform: '产业保护、传统家庭、边境安全',
    axes: [53, -89, 68, -87, -61],
    org: 62,
  },
]
export const systems = ['混合并立制', '比例代表制', '相对多数制', '双轮多数制']
export const portfolios = ['财政部', '外交部', '公共服务部', '司法部', '内政部', '产业部']
export const president = '奥莉薇·贝尔'
export const charter = [
  [
    '第一章　共和国',
    '阿尔特拉为统一的议会民主共和国。主权属于全体公民。维兰市为首都。公权力之行使须有法律依据。',
  ],
  [
    '第二章　基本权利',
    '人人享有平等、信仰、表达、结社、罢工与正当程序权。全体成年公民享有普遍、秘密和平等投票权。紧急状态下亦不得剥夺生命权及司法救济。',
  ],
  [
    '第三章　总统',
    '国会及各地代表共同推举总统，任期六年。总统任命获国会绝对多数支持的总理，公布法律。对涉及基本权利的法案，总统可在公布前请求违宪审查。',
  ],
  [
    '第四章　国会',
    '国会为一院制，任期四年。选举委员会独立登记选民、提名及计票。选举法规定名单与选区议席。选区席空缺须补选，名单席由同党递补。',
  ],
  [
    '第五章　内阁',
    '总理领导政府并任免部长。联盟书面协定须列明联合纲领。政府对国会负责。信任案须获全体过半支持，不信任案须获同等多数同意。失去信任后转看守，国会须于一季内完成组阁，否则总统解散国会。',
  ],
  [
    '第六章　立法',
    '内阁及议员可提案。专门委员会审查后，由全院二读修正并三读表决。普通议案须获全体过半赞成。涉及地方权限者须征询地方议会意见。',
  ],
  [
    '第七章　财政',
    '税收、支出和国债上限须经国会授权。预算案由内阁提出，未通过时暂按原预算执行。国家审计院独立核查决算并向国会公开报告。中央银行独立制定货币政策。',
  ],
  [
    '第八章　司法',
    '法官独立审判，非依法不得免职。宪法法院对机关争议、基本权利及选举平等作终局裁判。禁止以超过百分之八的全国门槛排除少数意见。',
  ],
  [
    '第九章　自治与文官',
    '一级行政区每四年直选地方议会，多数推举行政长官。地方自主编列公共服务预算。常任文官择优录取，依法保持政治中立。',
  ],
  [
    '第十章　紧急状态',
    '战争、灾害或迫切危机时，内阁可经国会追认宣告一季度紧急状态。期满自动失效。紧急期间不得修宪。',
  ],
  [
    '第十一章　修宪',
    '修宪案须经全体议员三分之二同意并由总统公布。共和国体制、选举权及司法独立不得成为废止对象。',
  ],
]

const sum = (a: number[]) => a.reduce((n, v) => n + v, 0)
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))
const zeros = () => parties.map(() => 0)
const rank = (a: number[]) => a.map((_, i) => i).sort((i, j) => a[j] - a[i] || i - j)
const toPct = (a: number[]) => {
  const total = sum(a)
  return a.map((v) => (total ? (v * 100) / total : 0))
}
/** Independent deterministic draw indexed by seed, date, geography and candidate. */
function draw(...keys: number[]) {
  let h = 1779033703
  for (const k of keys) {
    h = Math.imul(h ^ (k | 0), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507)
  h = Math.imul(h ^ (h >>> 13), 3266489909)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
/** d'Hondt. Ties by raw votes, then ballot order. If no party qualifies waive the threshold. */
export function dhondt(votes: number[], n: number, threshold = 0) {
  const seats = votes.map(() => 0)
  let eligible = rank(votes).filter((i) => votes[i] > 0 && votes[i] * 100 >= sum(votes) * threshold)
  if (!eligible.length) eligible = rank(votes)
  for (let k = 0; k < n; k++) {
    const winner = eligible.reduce((best, i) =>
      votes[i] * (1 + seats[best]) > votes[best] * (1 + seats[i]) ? i : best,
    )
    seats[winner]++
  }
  return seats
}

import type { Game, Bill } from './types'
import { date, enact, log } from './game'

export type District = {
  id: number
  eligible: number
  votes: number[]
  winner: number
  runoff: number[] | null
  margin: number
  member: string
}
export type Election = {
  nominationCodes?: number[]
  q: number
  system: number
  threshold: number
  districts: District[]
  votes: number[]
  turnout: number
  eligible: number
  seats: number[]
  direct: number[]
  list: number[]
  names: string[]
  leaders: string[]
}
export type Member = {
  party: number
  name: string
  district: number
  stance: number
  discipline: number
  region: number
}
type Proposal = Bill & {
  id: number
  stage: number
  sponsor: number
  whips: number[]
  compromise: number
  committee: string
  votes: { yes: number[]; counts: number[]; name: string }[]
  status: string
  proposed: number
  resolved?: number
}
export type Politics = {
  president: string
  names: string[]
  leaders: string[]
  seats: number[]
  coalition: number[]
  stability: number
  nextElection: number
  elections: Election[]
  members: Member[]
  system: number
  threshold: number
  cash: number[]
  campaign: number[][]
  ratings: number[]
  nominees: number[][]
  debate: number[]
  lastDebate: number[]
  mandates: number[]
  local: number[][]
  cabinet: number[]
  ministers: string[]
  platforms: number[]
  governments: {
    q: number
    pm: string
    parties: string[]
    seats: number
    pledge: string
    portfolios?: number[]
  }[]
  forming: boolean
  emergency: number
  lastMotion: number
  bills: Proposal[]
  records: Proposal[]
  vacancy: number
  term: number
}

const first =
  '艾拉 凯恩 伊森 安东 埃德 艾德 亚伦 玛雅 莉莉 伦恩 佳禾 丹尼 安妮 西娅 哈罗 诺曼 拉斐 纳迪 西蒙 盖尔 裴琳 丽达 米洛 婕娜 艾琳 林恩 雅克 萨拉 雷蒙 诺安 莱雅 何塞 梅尔 柯林 安德 雷伊 索尼娅 依莲 艾伦 菲尔 丽塔 戴维 克莱 伊登 乔安'.split(
    ' ',
  )
const last =
  '维尔 森 朴 许 文森 斯通 黎 康诺 伍德 里德 艾伦 路易 米尔 杜兰 库珀 菲尔德 克拉克 齐安 富勒 桑德 伯格 瓦尔 德文 杨 史密斯 赵 李 弗林 顾 佩雷斯 罗斯 高 罗兰 哈特 蒙特 史丹 杜瓦 韦斯 范恩 霍普 陈 斯图尔 蔡 盖茨 吴 凯勒 陶 白 吴森'.split(
    ' ',
  )
// Permutation of the name grid keeps active district and list candidates distinct.
function nameAt(index: number) {
  const slot = (index * 853) % (first.length * last.length)
  return first[slot % first.length] + '·' + last[Math.floor(slot / first.length)]
}
export const candidate = (id: number, party: number, nominee: number) => nameAt(id * 12 + party * 2 + nominee)
export const districtName = (id: number) => regions[Math.floor(id / 8)].name + ' · 第' + ((id % 8) + 1) + '区'
export const majority = (p: Politics) => Math.floor(sum(p.seats) / 2) + 1
export const coalitionSeats = (p: Politics, ids = p.coalition) => sum(ids.map((i) => p.seats[i]))
export const agenda = ['生活成本', '就业保障', '绿色转型', '减税创业', '地方自治', '公共秩序']
export const committees = ['预算与审计', '社会与发展', '宪政与司法']
export const hasControl = (g: Game) => g.mode === '执政' || g.mode === '沙盒' || g.mode === '政党'
export const controlled = (g: Game) => (g.mode === '政党' ? g.player : g.p.coalition[0])
export const governs = (g: Game) =>
  hasControl(g) && (g.mode !== '政党' || g.player === g.p.coalition[0]) && !g.p.forming
export const fame = (seed: number, id: number, i: number, n: number) =>
  Math.floor(31 + draw(seed, id, i, n, 55) * 62)
const distance = (i: number, j: number) =>
  sum(parties[i].axes.map((v, k) => Math.abs(v - parties[j].axes[k]))) / 5
const partyStance = (p: Politics, i: number) =>
  0.78 * parties[i].axes[0] + 0.22 * parties[p.platforms[i]].axes[0]
const members = (seed: number, r: Election, p: Politics): Member[] => {
  const list: Member[] = []
  function add(party: number, name: string, district: number) {
    const k = list.length
    list.push({
      name,
      district,
      party,
      stance: Math.round(clamp(partyStance(p, party) + draw(seed, k, 74) * 74 - 37, -100, 100)),
      discipline: Math.round(40 + draw(seed, k, 14) * 55),
      region: district >= 0 ? Math.floor(district / 8) : k % 12,
    })
  }
  if (r.system !== 1) r.districts.forEach((d) => add(d.winner, d.member, d.id))
  r.list.forEach((n, i) => {
    for (let j = 0; j < n; j++) add(i, nameAt(1152 + list.length), -1)
  })
  return list
}

type Context = Pick<Game, 'seed' | 'q' | 'p'> & {
  e: Pick<Game['e'], 'approval' | 'inflation' | 'unemployment' | 'growth'> &
    Partial<Pick<Game['e'], 'regional'>>
}
// District composition is persistent; economic sentiment, turnout and campaign activity change per cycle.
export function constituency(seed: number, id: number, regional?: Game['e']['regional']) {
  const r = (regional ?? regions)[Math.floor(id / 8)]
  const shift = (j: number) => draw(seed, id, j) - 0.5
  const urban = clamp(r.urban + shift(1) * 48, 15, 99)
  const education = clamp(r.education + shift(2) * 20, 12, 99)
  const old = clamp(r.old + shift(3) * 11, 6, 42)
  const income = r.income * (1 + shift(4) * 0.46)
  const workers = clamp(88 - education * 0.62 - urban * 0.13 + shift(5) * 25, 10, 77)
  const values = shift(6) * 130 + (urban - 70) * 0.68 - (old - 18) * 1.9
  const eligible = Math.round((r.pop * 1e6 * 0.79) / 8)
  return { urban, education, old, income, workers, values, eligible }
}
const base = [30, 26, 14, 12, 10, 8]
function preference(g: Context, id: number, simulate: boolean) {
  const { p, seed, q, e } = g
  const a = constituency(seed, id, e.regional)
  const r = Math.floor(id / 8)
  const localEconomy = e.regional?.[r]
  const shock = clamp(
    0.13 * (e.growth - 2) -
      0.2 * (e.inflation - 2) -
      0.24 * ((localEconomy?.unemployment ?? e.unemployment) - 5),
    -2,
    1,
  )
  const rich = clamp((a.income / 45000 - 1) * 90, -65, 76)
  const ideal = [
    rich - (a.workers - 45) * 1.1 + shock * 9,
    a.values,
    (a.urban - 75) * 1.6 + (draw(seed, id, 21) - 0.5) * 156,
    a.education - 38 + a.values * 0.54,
    (a.education - 38) * 0.8 + draw(seed, id, 26) * 85 - 18,
  ]
  const mood = clamp(
    (e.approval * 0.6 + (localEconomy?.approval ?? e.approval) * 0.4 - 51) * 0.014 + shock * 0.078,
    -0.51,
    0.38,
  )
  const weights = parties.map((party, i) => {
    const affinity = sum(party.axes.map((x, j) => x * ideal[j])) / 32000
    const local = (draw(seed, r, i, 37) - 0.5) * 1.01 + (draw(seed, id, i, 31) - 0.5) * 0.69
    const candidateEffect = (fame(seed, id, i, p.nominees[i][id]) - 60) * 0.006
    const governing = p.coalition.includes(i) ? (i === p.coalition[0] ? 1 : 0.55) : -0.52
    const incumbency =
      i === p.coalition[0]
        ? Math.min(
            0.65,
            0.008 * Math.max(0, q - (p.governments.at(-1)?.q ?? q)) + 0.22 * Math.max(0, p.mandates[i] - 1),
          )
        : 0
    const campaign = Math.log1p(p.campaign[i][r]) * 0.085 + p.debate[i] * 0.019
    const ballot = simulate
      ? (draw(seed, q, id, i, 203) - 0.5) * 0.27 + (draw(seed, q, r, i, 204) - 0.5) * 0.13
      : 0
    const issue = parties[p.platforms[i]].axes
    const pledge = sum(issue.map((x, j) => x * ideal[j])) / 103000
    return (
      base[i] *
      Math.exp(
        clamp(
          affinity +
            local -
            incumbency +
            candidateEffect +
            governing * mood +
            campaign +
            pledge +
            (p.ratings[i] - 50) * 0.012 +
            ballot,
          -2,
          2,
        ),
      )
    )
  })
  const turnout = clamp(
    64 +
      (a.old - 15) * 0.5 +
      (a.education - 38) * 0.2 +
      Math.abs(mood) * 13 +
      Math.log1p(sum(p.campaign.map((row) => row[r]))) * 1.8 +
      (draw(seed, q, id, 41) - 0.5) * 10,
    47,
    94,
  )
  return { support: toPct(weights), total: Math.round((a.eligible * turnout) / 100), eligible: a.eligible }
}

export function poll(g: Game, region?: number) {
  const votes = zeros()
  const start = (region ?? 0) * 8
  for (let id = start; id < start + (region == null ? 96 : 8); id++) {
    const { support, total } = preference(g, id, false)
    support.forEach((share, i) => (votes[i] += share * total))
  }
  return toPct(votes)
}
function district(g: Context, id: number): District {
  const { support, total, eligible } = preference(g, id, true)
  const votes = support.map((v) => Math.floor((v * total) / 100))
  const [a, b] = rank(votes)
  votes[a] += total - sum(votes)
  let runoff: number[] | null = null,
    winner = a
  if (g.p.system === 3 && votes[a] * 2 <= total) {
    runoff = zeros()
    runoff[a] = votes[a]
    votes.forEach((n, i) => {
      if (i !== a && i !== b)
        runoff![a] += Math.round(n * clamp(0.5 + (distance(i, b) - distance(i, a)) / 185, 0.12, 0.88))
    })
    runoff[b] = total - runoff[a]
    winner = rank(runoff)[0]
  }
  const count = runoff ?? votes
  return {
    id,
    eligible,
    votes,
    winner,
    runoff,
    margin: (Math.abs(count[a] - count[b]) * 100) / total,
    member: candidate(id, winner, g.p.nominees[winner][id]),
  }
}
export function countBallots(system: number, threshold: number, districts: District[]) {
  const votes = zeros(),
    direct = zeros()
  let eligible = 0
  districts.forEach((d) => {
    d.votes.forEach((v, i) => (votes[i] += v))
    eligible += d.eligible
    if (system !== 1) direct[d.winner]++
  })
  const list =
    districts.length === 0 ? zeros() : dhondt(votes, system === 0 ? 84 : system === 1 ? 180 : 0, threshold)
  return {
    votes,
    eligible,
    turnout: eligible ? (sum(votes) * 100) / eligible : 0,
    direct,
    list,
    seats: direct.map((v, i) => v + list[i]),
  }
}
export function election(g: Context): Election {
  const { p, q } = g
  const districts = Array.from({ length: 96 }, (_, i) => district(g, i))
  return {
    q,
    system: p.system,
    threshold: p.threshold,
    districts,
    ...countBallots(p.system, p.threshold, districts),
    leaders: [...p.leaders],
    names: [...p.names],
  }
}
// Each party nominates one of two candidates. Keep a six-bit snapshot per constituency
// only when publishing results. Projections need no archive, and consume no additional draws.
function rememberElection(p: Politics, record: Election) {
  record.nominationCodes = record.districts.map((d) =>
    p.nominees.reduce((mask, row, i) => mask | (row[d.id] << i), 0),
  )
  p.elections.push(record)
}
export function districtReport(r: Election, id: number, prior?: Election) {
  const d = r.districts[id],
    prev = prior?.districts[id]
  const final = d.runoff ?? d.votes
  const runner = rank(final).find((i) => i !== d.winner)!
  const ballots = sum(d.votes)
  const code = r.nominationCodes?.[id]
  const nominees = r.names.map((_, i) =>
    code === undefined ? (i === d.winner ? d.member : '') : candidate(id, i, (code >> i) & 1),
  )
  const turnout = (ballots * 100) / d.eligible
  const firstShare = toPct(d.votes)
  return {
    d,
    runner,
    nominees,
    ballots,
    turnout,
    firstShare,
    prior: prev,
    marginVotes: final[d.winner] - final[runner],
    changed: prev !== undefined && prev.winner !== d.winner,
    turnoutDelta: prev ? turnout - (sum(prev.votes) * 100) / prev.eligible : undefined,
    shareDelta: prev ? toPct(prev.votes).map((x, i) => firstShare[i] - x) : undefined,
  }
}
export type DistrictQuery = {
  query: string
  region: number
  winner: number
  filter: 'all' | 'change' | 'close' | 'runoff'
  sort: 'margin' | 'turnout' | 'id' | 'votes'
}
export const initialQuery: DistrictQuery = {
  query: '',
  region: -1,
  winner: -1,
  filter: 'all',
  sort: 'margin',
}
const norm = (s: string) => s.normalize('NFKC').replace(/[·・.第\s]/g, '')
export function districtRows(r: Election, prior: Election | undefined, count: number, q: DistrictQuery) {
  const needle = norm(q.query)
  return r.districts
    .slice(0, count)
    .map((d) => districtReport(r, d.id, prior))
    .filter(
      ({ d, changed, nominees }) =>
        (q.region < 0 || Math.floor(d.id / 8) === q.region) &&
        (q.winner < 0 || d.winner === q.winner) &&
        (q.filter === 'all' ||
          (q.filter === 'change' && changed) ||
          (q.filter === 'close' && d.margin <= 5) ||
          (q.filter === 'runoff' && !!d.runoff)) &&
        (!needle || [districtName(d.id), ...nominees].some((n) => norm(n).includes(needle))),
    )
    .sort((a, b) =>
      q.sort === 'id'
        ? a.d.id - b.d.id
        : q.sort === 'turnout'
          ? b.turnout - a.turnout
          : q.sort === 'votes'
            ? a.marginVotes - b.marginVotes
            : a.d.margin - b.d.margin,
    )
}
export const pledges = ['民生优先', '均衡施政', '企业振兴']
export function cohesion(p: Politics, ids: number[], pledge: number) {
  if (!ids.length) return 0
  const friction = sum(ids.map((i) => distance(ids[0], i))) / ids.length
  const mismatch = sum(ids.map((i) => Math.abs(partyStance(p, i) - (pledge - 1) * 58))) / ids.length
  return clamp(Math.round(91 - friction * 0.68 - mismatch * 0.15 - (ids.length - 1) * 3), 5, 95)
}
// Priorities are fixed by the party's social base. One priority ministry counts for two in bargaining.
export const priorities = [0, 2, 5, 1, 3, 4]
const rotatingCabinet = (ids: number[]) => (ids.length ? portfolios.map((_, i) => ids[i % ids.length]) : [])
function demands(p: Politics, ids: number[], pledge: number) {
  const seats = coalitionSeats(p, ids)
  return ids.map((id, index) => {
    const separation = distance(ids[0], id)
    const gap = Math.abs(partyStance(p, id) - (pledge - 1) * 58)
    const share = seats ? p.seats[id] / seats : 0
    const required =
      index === 0
        ? 1
        : Math.max(1, Math.floor(share * 5), separation > 110 ? 3 : separation >= 60 || gap > 80 ? 2 : 1)
    const reason =
      index === 0
        ? '首席党'
        : separation >= 60
          ? '理念分歧'
          : gap > 80
            ? '纲领分歧'
            : required > 1
              ? '席位占比'
              : '参政条件'
    return { id, required, reason, priority: priorities[id] }
  })
}
/** Both NPCs and the signing action use the same deterministic floor for each caucus. */
export function negotiate(p: Politics, ids: number[], pledge: number, cabinet = rotatingCabinet(ids)) {
  if (ids.some((i) => !parties[i])) return { response: [], accepted: false, stability: 0 }
  const requests = demands(p, ids, pledge)
  const response = requests.map((r) => {
    const count = cabinet.filter((i) => i === r.id).length
    const weight = count + Number(cabinet[r.priority] === r.id)
    return { ...r, count, weight, ok: weight >= r.required }
  })
  const valid =
    ids.length > 0 &&
    new Set(ids).size === ids.length &&
    ids.every((i) => p.seats[i] > 0) &&
    cabinet.length === portfolios.length &&
    cabinet.every((i) => ids.includes(i)) &&
    Boolean(pledges[pledge])
  const accepted = valid && response.every((x) => x.ok) && coalitionSeats(p, ids) >= majority(p)
  // Fair representation and priority concessions raise trust relative to the rotation convention.
  const balance = (offer: number[]) =>
    sum(
      requests.map((r) => {
        const target = (p.seats[r.id] / Math.max(1, coalitionSeats(p, ids))) * portfolios.length
        const n = offer.filter((i) => i === r.id).length
        return Number(offer[r.priority] === r.id) * 3 - Math.abs(target - n) * 1.5
      }),
    )
  const adjustment = Math.round(balance(cabinet) - balance(rotatingCabinet(ids)))
  return {
    response,
    accepted,
    stability: ids.length ? clamp(cohesion(p, ids, pledge) + adjustment, 5, 95) : 0,
  }
}
export function allocateCabinet(p: Politics, ids: number[], pledge: number) {
  if (!ids.length || ids.some((i) => !parties[i])) return []
  const offer = portfolios.map(() => -1)
  const needs = demands(p, ids, pledge)
  // Offer each caucus its own priority first, then meet remaining minima and apportion vacant posts.
  for (const r of needs) offer[r.priority] = r.id
  for (const r of needs) {
    for (let n = 2; n < r.required && offer.includes(-1); n++) offer[offer.indexOf(-1)] = r.id
  }
  while (offer.includes(-1)) {
    const ratio = (i: number) => p.seats[i] / (offer.filter((k) => k === i).length + 1)
    offer[offer.indexOf(-1)] = ids.reduce((a, b) => (ratio(b) > ratio(a) ? b : a))
  }
  return offer
}
function defaultOffer(p: Politics, ids: number[], pledge: number) {
  const rotation = rotatingCabinet(ids)
  return negotiate(p, ids, pledge, rotation).accepted ? rotation : allocateCabinet(p, ids, pledge)
}
export function autoCoalition(p: Politics, required?: number) {
  let best = -1e6,
    ids: number[] = [],
    pledge = 1
  const order = rank(p.seats)
  for (let mask = 1; mask < 64; mask++) {
    const block = order.filter((i) => mask & (1 << i))
    const margin = coalitionSeats(p, block) - majority(p)
    if (
      margin < 0 ||
      block.some((i) => p.seats[i] === 0) ||
      (required !== undefined && !block.includes(required))
    )
      continue
    for (let k = 0; k < 3; k++) {
      const score =
        cohesion(p, block, k) -
        Math.abs(margin - 9) * 0.32 +
        p.seats[block[0]] * 0.78 +
        p.ratings[block[0]] * 0.15
      if (score > best && negotiate(p, block, k, defaultOffer(p, block, k)).accepted) {
        best = score
        ids = block
        pledge = k
      }
    }
  }
  return { ids, pledge, cabinet: defaultOffer(p, ids, pledge) }
}
export const ministerCandidates = (p: Politics, party: number, office: number) => {
  const aligned = p.members.filter(
    (m) => m.party === party && Math.abs(m.stance - partyStance(p, party)) < 28,
  )
  return [aligned[office]?.name ?? nameAt(1400 + office * 6 + party), nameAt(1560 + office * 6 + party)]
}
export function appoint(g: Game, office: number, party: number, candidateName: string) {
  const p = g.p
  if (
    !governs(g) ||
    !p.coalition.includes(party) ||
    !ministerCandidates(p, party, office).includes(candidateName) ||
    p.stability < 2
  )
    return
  const promised = p.governments.at(-1)?.portfolios
  const breaksPromise = promised && promised[office] === p.cabinet[office] && party !== p.cabinet[office]
  if (breaksPromise) {
    p.stability = Math.max(2, p.stability - 6)
    log(
      g,
      '阁位协议争议',
      p.names[p.cabinet[office]] + '失去约定的' + portfolios[office] + '提名权，联盟稳定性额外降低 6 点。',
      '政治',
    )
  }
  p.cabinet[office] = party
  p.ministers[office] = candidateName
  p.stability -= 2
  log(
    g,
    portfolios[office] + '部长更替',
    p.governments.at(-1)!.pm + '任命' + p.names[party] + '提名的' + candidateName + '为新任部长。',
    '政治',
  )
}
function install(
  p: Politics,
  q: number,
  ids: number[],
  pledge: number,
  cabinet = defaultOffer(p, ids, pledge),
) {
  p.coalition = [...ids]
  p.forming = false
  p.stability = negotiate(p, ids, pledge, cabinet).stability
  p.cabinet = [...cabinet]
  p.ministers = portfolios.map((_, i) => ministerCandidates(p, p.cabinet[i], i)[0])
  p.mandates[ids[0]]++
  p.governments.push({
    q,
    pm: p.leaders[ids[0]],
    parties: ids.map((i) => p.names[i]),
    seats: coalitionSeats(p),
    pledge: pledges[pledge],
    portfolios: [...cabinet],
  })
}
export function form(g: Game, ids: number[], pledge: number, cabinet = defaultOffer(g.p, ids, pledge)) {
  const p = g.p
  if (!p.forming || !negotiate(p, ids, pledge, cabinet).accepted) return
  install(p, g.q, ids, pledge, cabinet)
  log(
    g,
    '新内阁获国会授权',
    p.president +
      '总统任命' +
      p.leaders[ids[0]] +
      '为总理。' +
      ids.map((i) => p.names[i]).join('、') +
      '共掌握 ' +
      coalitionSeats(p) +
      ' 席，联合纲领为「' +
      pledges[pledge] +
      '」。阁位分配为' +
      ids.map((i) => p.names[i] + ' ' + cabinet.filter((c) => c === i).length + ' 席').join('、') +
      '。',
    '政治',
  )
}
function localElection(g: Context) {
  const p = g.p
  p.local = regions.map((_, r) => {
    const votes = zeros()
    for (let i = 0; i < 8; i++) district(g, r * 8 + i).votes.forEach((v, j) => (votes[j] += v))
    return dhondt(votes, 25, 3)
  })
}
export function initPolitics(seed: number): Politics {
  const p: Politics = {
    president,
    names: parties.map((a) => a.name),
    leaders: parties.map((a) => a.leader),
    seats: zeros(),
    coalition: [0, 2],
    stability: 80,
    nextElection: 8,
    elections: [],
    members: [],
    system: 0,
    threshold: 4,
    cash: [81, 72, 51, 58, 42, 36],
    campaign: parties.map(() => regions.map(() => 0)),
    ratings: parties.map(() => 50),
    nominees: parties.map(() => Array(96).fill(0)),
    debate: zeros(),
    lastDebate: parties.map(() => -1),
    mandates: zeros(),
    local: [],
    cabinet: [],
    ministers: [],
    platforms: parties.map((_, i) => i),
    governments: [],
    forming: false,
    emergency: 0,
    lastMotion: -1,
    bills: [],
    records: [],
    vacancy: -1,
    term: 0,
  }
  const g = { p, q: -8, seed, e: { approval: 53, inflation: 2.3, unemployment: 5.3, growth: 2.2 } }
  const r = election(g)
  rememberElection(p, r)
  p.seats = [...r.seats]
  p.members = members(seed, r, p)
  const { ids, pledge } = autoCoalition(p)
  install(p, -8, ids, pledge)
  localElection({ ...g, q: -4 })
  return p
}

export function canPropose(g: Game) {
  return !g.p.forming && g.p.bills.length < 4
}
export function propose(
  g: Game,
  bill: Bill,
  sponsor = bill.kind === '预算' ? g.p.coalition[0] : controlled(g),
) {
  const p = g.p
  if ((bill.kind === '预算' || bill.data?.emergency) && sponsor !== p.coalition[0]) return
  if (
    !canPropose(g) ||
    p.bills.some((b) => b.name === bill.name) ||
    (bill.kind === '修宪' && p.emergency > g.q)
  )
    return
  const committee = committees[bill.kind === '预算' ? 0 : bill.kind === '修宪' || bill.data?.law ? 2 : 1]
  const id = p.bills.length + p.records.length + 1
  p.bills.push({
    ...bill,
    id,
    committee,
    sponsor,
    stage: 0,
    whips: [],
    compromise: 0,
    votes: [],
    status: '审议中',
    proposed: g.q,
  })
  log(
    g,
    bill.name + '提交国会',
    p.leaders[sponsor] + '将第 ' + id + ' 号议案交' + committee + '委员会审议。',
    '政治',
  )
}

export function thresholdFor(p: Politics, b: Proposal) {
  return b.kind === '修宪' ? Math.ceil((sum(p.seats) * 2) / 3) : majority(p)
}
export function vote(g: Game, b: Proposal, round = b.stage) {
  const p = g.p,
    yes = zeros(),
    counts = zeros()
  const pledge = pledges.indexOf(p.governments[p.governments.length - 1].pledge) - 1
  p.members.forEach((m, index) => {
    if (round === 0 && index % 3 !== committees.indexOf(b.committee)) return
    const i = m.party
    counts[i]++
    const goal = b.stance * 100
    const discipline = m.discipline / 100
    const deviation =
      Math.abs(goal - m.stance) * (1 - discipline) + Math.abs(goal - partyStance(p, i)) * discipline
    const isCoalition = p.coalition.includes(i) && p.coalition.includes(b.sponsor)
    const agreement = isCoalition
      ? (p.stability - 35) * 0.52 + (Math.abs(pledge * 50 - goal) < 40 ? 7 : 0)
      : 0
    const local = g.e.regional[m.region]
    const localBias = (local.income / 50000 - 1) * 22 * b.stance + (p.local[m.region][i] / 25 - 0.15) * 16
    const pressure = (local.approval - 50) * 0.25 * (p.coalition.includes(b.sponsor) ? 1 : -1)
    const support =
      64 -
      deviation * 0.43 +
      agreement +
      pressure +
      localBias +
      (i === b.sponsor ? 27 : 0) +
      (b.whips.includes(i) ? 34 : 0) +
      b.compromise * 9 +
      (round < 2 ? 4 : 0)
    if (support >= draw(g.seed, b.id, index, round, 100) * 100) yes[i]++
  })
  return { yes, counts, name: ['委员会', '二读', '三读'][round] }
}
function archive(g: Game, b: Proposal, status: string) {
  const p = g.p
  b.status = status
  b.resolved = g.q
  p.bills = p.bills.filter((x) => x.id !== b.id)
  p.records.push(b)
  if (p.coalition.includes(b.sponsor)) p.stability = clamp(p.stability + (status === '通过' ? 3 : -5), 0, 100)
  log(
    g,
    b.name + ' · ' + status,
    b.committee +
      '委员会第 ' +
      b.id +
      ' 号议案。' +
      b.votes.map((v) => v.name + ' ' + sum(v.yes) + ' / ' + sum(v.counts)).join('，') +
      '。',
    '政治',
  )
}
function legislate(g: Game, b: Proposal) {
  const p = g.p
  const result = vote(g, b)
  b.votes.push(result)
  const needed = b.stage === 2 ? thresholdFor(p, b) : Math.floor(sum(result.counts) / 2) + 1
  if (sum(result.yes) < needed) {
    archive(g, b, result.name + '未通过')
    return
  }
  if (++b.stage < 3) {
    log(
      g,
      b.name + '通过' + result.name,
      '获 ' +
        sum(result.yes) +
        ' 票支持，' +
        (sum(result.counts) - sum(result.yes)) +
        ' 票反对。下季进入' +
        (b.stage === 1 ? '二读修正。' : '三读表决。'),
      '政治',
    )
    return
  }
  if (b.data?.law) {
    if (b.data.law.system < 2 && b.data.law.threshold > 8) {
      archive(g, b, '总统提请审查，宪法法院否决超额门槛')
      return
    }
    p.system = b.data.law.system
    p.threshold = b.data.law.threshold
  } else if (b.data?.emergency) {
    p.emergency = g.q + 1
    g.e.stability = clamp(g.e.stability + 8, 0, 100)
    g.e.trust = clamp(g.e.trust - 5, 0, 100)
  } else if (b.kind === '修宪' && p.emergency > g.q) {
    archive(g, b, '紧急状态期间不得修宪')
    return
  } else enact(g, b)
  archive(g, b, '通过')
}

export function confidence(g: Game, noConfidence = false) {
  const p = g.p
  if (p.lastMotion === g.q || p.forming) return
  p.lastMotion = g.q
  const votes = p.members.filter((m, i) => {
    const inside = p.coalition.includes(m.party)
    const favor = inside
      ? 0.62 + p.stability * 0.003 + m.discipline * 0.002
      : 0.1 + (g.e.approval - 50) * 0.003
    return draw(g.seed, g.q, i, 47) < favor
  }).length
  const total = sum(p.seats)
  const passed = (noConfidence ? total - votes : votes) >= majority(p)
  const falls = passed === noConfidence
  if (falls) p.forming = true
  p.stability = clamp(p.stability + (falls ? -20 : 5), 0, 100)
  log(
    g,
    (noConfidence ? '不信任' : '信任') + '案' + (passed ? '通过' : '未通过'),
    '政府获得 ' +
      votes +
      ' 票支持，' +
      (total - votes) +
      ' 票反对。' +
      (falls ? '总统启动看守程序，限一季内重组内阁。' : '内阁留任。'),
    '政治',
  )
}
export function earlyElection(g: Game) {
  if (!g.p.forming && g.mode !== '沙盒') return
  g.p.nextElection = g.q + 1
  log(g, '总统宣布解散议会', '选举委员会将于 ' + date(g.q + 1) + ' 举行全国大选。', '选举')
}
function renew(g: Game) {
  const p = g.p
  const result = election(g)
  rememberElection(p, result)
  p.seats = [...result.seats]
  p.members = members(g.seed, result, p)
  p.nextElection = g.q + 16
  p.term++
  p.vacancy = -1
  p.forming = true
  p.campaign = parties.map(() => regions.map(() => 0))
  p.debate = zeros()
  p.bills.slice().forEach((b) => archive(g, b, '议届届满'))
  const top = rank(p.seats)[0]
  log(
    g,
    p.names[top] + '以 ' + p.seats[top] + ' 席领跑全国大选',
    systems[p.system] +
      '投票率为 ' +
      result.turnout.toFixed(1) +
      '%。' +
      p.leaders[top] +
      '取得优先组阁权，' +
      majority(p) +
      ' 席可获信任。',
    '选举',
  )
}
export function debate(g: Game, i: number, topic: number) {
  const p = g.p
  if (p.lastDebate[i] === p.term || p.cash[i] < 8) return
  p.lastDebate[i] = p.term
  p.cash[i] -= 8
  const issue = topic === 1 ? g.e.unemployment - 4 : topic === 0 ? g.e.inflation - 1 : 0
  const score = clamp(
    Math.round(draw(g.seed, g.q, i, topic, 73) * 10 - 6 + issue + (topic === p.platforms[i] ? 3 : 0)),
    -7,
    10,
  )
  p.debate[i] = score
  log(
    g,
    p.leaders[i] + '出席电视辩论',
    '议题为「' +
      agenda[topic] +
      '」。' +
      p.names[i] +
      '竞选声势' +
      (score >= 0 ? '上升 ' : '下降 ') +
      Math.abs(score) +
      ' 点。',
    '选举',
  )
}

function npc(g: Game) {
  const { p, q, seed } = g
  const projection = poll(g)
  parties.forEach((party, i) => {
    p.cash[i] = clamp(p.cash[i] + Math.round(party.org / 19 + p.seats[i] * 0.045), 0, 250)
    const alignment = p.coalition.includes(i) ? (g.e.approval - 53) / 36 : (53 - g.e.approval) / 64
    p.ratings[i] = clamp(p.ratings[i] * 0.92 + 4 + alignment, 12, 85)
    if (hasControl(g) && controlled(g) === i) return
    if (p.nextElection - q <= 6) {
      const r = rank(
        regions.map((_, r) => {
          const strength = p.local[r][i]
          return draw(seed, q, i, r, 63) * 5 - Math.abs(7 - strength) * 0.52 - p.campaign[i][r] * 0.17
        }),
      )[0]
      const cost = Math.min(10, p.cash[i])
      p.cash[i] -= cost
      p.campaign[i][r] += cost
      if (p.nextElection - q <= 2) debate(g, i, p.platforms[i])
      const id = 8 * r + Math.floor(draw(seed, q, i, 66) * 8)
      p.nominees[i][id] = fame(seed, id, i, 1) > fame(seed, id, i, 0) ? 1 : 0
    }
    if (!p.forming && projection[i] < base[i] * 0.72 && draw(seed, q, i, 69) < 0.15) {
      p.platforms[i] = g.e.unemployment > 6 ? 1 : g.e.inflation > 3 ? 0 : rank(projection)[0]
      log(
        g,
        p.names[i] + '调整竞选纲领',
        p.leaders[i] + '希望以「' + agenda[p.platforms[i]] + '」扭转支持率下滑。',
        '政治',
      )
    }
  })
  const actor = Math.floor(draw(seed, q, 70) * 6)
  if (draw(seed, q, 71) < 0.115) {
    p.ratings[actor] = Math.max(10, p.ratings[actor] - 12)
    const old = p.leaders[actor]
    p.leaders[actor] = old === parties[actor].leader ? parties[actor].deputy : nameAt(1400 + q)
    if (p.coalition.includes(actor)) p.stability -= 13
    log(
      g,
      p.names[actor] + '爆发献金丑闻',
      old + '辞去党主席，' + p.leaders[actor] + '接任。政治声望下跌 12 点。',
      '政治',
    )
  }
  if (draw(seed, q, 72) < 0.085 && p.seats[actor] > 2) {
    const rebel = p.members.find((m) => m.party === actor)
    if (rebel) {
      const dest = rank(parties.map((_, i) => (i === actor ? -999 : -distance(i, actor))))[0]
      p.seats[actor]--
      p.seats[dest]++
      rebel.party = dest
      log(
        g,
        rebel.name + '宣布退党',
        '因路线分歧转入' + p.names[dest] + '，' + p.names[actor] + '余 ' + p.seats[actor] + ' 席。',
        '政治',
      )
    }
  }
  if (draw(seed, q, 75) < 0.07 && p.seats[actor] < 20 && p.names[actor] === parties[actor].name) {
    const old = p.names[actor]
    p.names[actor] = ['公民革新党', '新工党', '生态联盟', '开放同盟', '自治新党', '新共和党'][actor]
    p.platforms[actor] = (actor + 1) % 6
    p.ratings[actor] = 55
    log(
      g,
      old + '分裂，新名单登记',
      parties[actor].wings.split(' · ')[0] + '与独立人士合并，沿用原党团席位，改组为' + p.names[actor] + '。',
      '政治',
    )
  }
  if (draw(seed, q, 77) < 0.08) {
    const port = Math.floor(draw(seed, q, 78) * 6)
    p.cabinet[port] = p.coalition[(port + 1) % p.coalition.length]
    p.ministers[port] = ministerCandidates(p, p.cabinet[port], port).find((n) => n !== p.ministers[port])!
    p.stability -= 4
    log(
      g,
      portfolios[port] + '部长请辞',
      '内阁调整分工，由' + p.names[p.cabinet[port]] + '接掌' + portfolios[port] + '。',
      '政治',
    )
  }
}
export function localLeader(p: Politics, r: number) {
  const votes = p.local[r]
  const first = rank(votes)[0]
  const order = rank(votes.map((v, i) => (i === first ? 1000 : v - distance(first, i) * 0.25)))
  const ids: number[] = []
  for (const i of order) {
    if (votes[i]) ids.push(i)
    if (sum(ids.map((j) => votes[j])) >= 13) break
  }
  return { governor: nameAt(1800 + r * 6 + first), ids }
}
export function politicsStep(g: Game) {
  const { p, q, seed } = g
  if (p.forming && q < p.nextElection) {
    const { ids, pledge } = autoCoalition(p)
    if (ids.length) form(g, ids, pledge)
    else earlyElection(g)
  }
  npc(g)
  if (!p.forming) p.bills.slice().forEach((b) => legislate(g, b))
  if (q % 16 === 12) {
    localElection(g)
    const winner = rank(parties.map((_, i) => sum(p.local.map((row) => row[i]))))[0]
    log(
      g,
      '地方议会改选完成',
      p.names[winner] + '在十二个地方议会共获 ' + sum(p.local.map((row) => row[winner])) + ' 席。',
      '选举',
    )
  }
  if (q % 24 === 12) {
    // Votes in the electoral college are delegated by caucus.
    const college = p.seats.map((s, i) => s + sum(p.local.map((r) => r[i])))
    const top = rank(college)[0]
    p.president = nameAt(1690 + (q % 72) + top)
    log(
      g,
      '总统选举团完成投票',
      p.names[top] + '提名的' + p.president + '以 ' + college[top] + ' 票当选，任期六年。',
      '政治',
    )
  }
  if (q % 4 === 0) {
    const year = [...g.history.slice(-3), g.e]
    const outlays = sum(year.map((e) => e.outlays)) / 4
    const revenue = sum(year.map((e) => e.revenue)) / 4
    log(
      g,
      '国家审计院公布滚动年度决算',
      '过去四季度财政收入 ' +
        revenue.toFixed(1) +
        ' 亿元，支出 ' +
        outlays.toFixed(1) +
        ' 亿元，收支差额 ' +
        (revenue - outlays).toFixed(1) +
        ' 亿元。',
      '财政',
    )
  }
  if (q >= p.nextElection) {
    p.stability = clamp(p.stability, 0, 100)
    renew(g)
    if (!hasControl(g)) {
      const { ids, pledge } = autoCoalition(p)
      form(g, ids, pledge)
    }
    return
  }
  if (p.vacancy >= 0) {
    const d = district(g, p.vacancy)
    const m = p.members.find((m) => m.district === p.vacancy)!
    p.seats[m.party]--
    p.seats[d.winner]++
    Object.assign(m, { party: d.winner, name: d.member, stance: partyStance(p, d.winner) })
    p.vacancy = -1
    log(
      g,
      districtName(d.id) + '完成补选',
      p.names[d.winner] + '候选人' + d.member + '当选，领先 ' + d.margin.toFixed(1) + ' 个百分点。',
      '选举',
    )
  } else if (p.elections[p.elections.length - 1].system !== 1 && draw(seed, q, 79) < 0.105) {
    p.vacancy = Math.floor(draw(seed, q, 80) * 96)
    log(g, districtName(p.vacancy) + '议员宣布离任', '选委会将在下一季举行补选，原议员履职至交接。', '选举')
  }
  p.stability = clamp(
    p.stability + (g.e.approval - 53) * 0.075 + (g.e.growth - 2) * 0.3 + (68 - p.stability) * 0.035,
    0,
    100,
  )
  if (!p.forming && (p.stability < 25 || coalitionSeats(p) < majority(p))) {
    if (p.coalition.length > 1 && p.stability < 25) {
      const leaving = p.coalition.pop()!
      p.cabinet.forEach((id, i) => {
        if (id === leaving) {
          p.cabinet[i] = p.coalition[0]
          p.ministers[i] = ministerCandidates(p, p.coalition[0], i)[0]
        }
      })
      log(g, p.names[leaving] + '退出执政联盟', '合作协议破裂，国会将重新确认对政府的信任。', '政治')
    }
    confidence(g)
  }
}

/** Short-horizon uncertainty conditional on current candidates, rolls and rule. */
export function projection(g: Game, n = 48) {
  const samples = parties.map(() => [] as number[])
  for (let j = 0; j < n; j++) {
    const scenario = {
      ...g,
      p: { ...g.p, ratings: g.p.ratings.map((x, i) => x + (draw(g.seed, g.q, i, j, 81) - 0.5) * 15) },
    }
    election(scenario).seats.forEach((count, i) => samples[i].push(count))
  }
  return samples.map((row) => {
    row.sort((a, b) => a - b)
    return [row[Math.floor(n * 0.1)], row[Math.floor(n * 0.5)], row[Math.floor(n * 0.9)]]
  })
}
