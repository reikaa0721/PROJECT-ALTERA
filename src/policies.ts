// name, fiscal cost in percentage points of GDP per year (+ spending, - saving), delay in quarters, economic alignment, beneficiaries, effect
export const policies = [
  ['低薪减税', 0.6, 1, -0.4, '工薪家庭', '提高可支配收入与消费，扩大赤字'],
  ['弹性退休', -0.45, 4, 0.45, '在职中老年人', '扩大劳动力供给，降低养老金支出，短期引发抗议'],
  ['公立大学扩招', 0.45, 8, -0.6, '青年学生', '提高教育水平与长期劳动生产率，推迟就业'],
  ['社区医疗网', 0.55, 3, -0.7, '老龄社区', '降低死亡率，改善基层满意度，增加财政负担'],
  ['灵活用工法', 0.1, 2, 0.7, '小微企业', '降低结构性失业，扩大收入差距'],
  ['清洁能源计划', 0.7, 5, -0.3, '沿海工业带', '降低能源冲击与污染，增加建设成本'],
  ['国企混合所有制', -0.25, 3, 0.9, '民营资本', '促进投资，增加分配压力'],
  ['港口自由贸易区', 0.2, 2, 0.6, '出口企业', '促进进出口，加剧进口竞争'],
  ['公共住房计划', 0.8, 4, -0.8, '租房家庭', '缓解房价压力，增加政府支出'],
  ['地方财政均衡法', 0.35, 2, -0.5, '低收入省份', '扶持落后地区，减轻地方财政压力'],
  ['司法透明法', 0.12, 2, 0.1, '全体公民', '提高社会信任，增加合规支出'],
  ['独立审计修正案', -0.15, 4, 0.3, '纳税人', '节约行政开支，提高制度信任'],
].map(([name, cost, lag, stance, target, effect], i) => ({
  id: String(i),
  name: String(name),
  cost: +cost,
  lag: +lag,
  stance: +stance,
  target: String(target),
  effect: String(effect),
}))
export function active(g: { policies: Record<string, number>; q: number }, i: number) {
  return g.q >= g.policies[i] + policies[i].lag
}
