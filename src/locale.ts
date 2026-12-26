// Route IDs are stable save-independent keys. Other language packs can implement the same interface.
export const paths = [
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
] as const
export type Route = (typeof paths)[number]
export type Catalogue = { pages: Record<Route, string>; period: (q: number) => string }
export const zhCN: Catalogue = {
  pages: {
    overview: '国家总览',
    map: '国家地图',
    parliament: '国会政治',
    elections: '选举中心',
    economy: '经济分析',
    treasury: '财政预算',
    bank: '中央银行',
    society: '社会人口',
    foreign: '对外关系',
    press: '新闻中心',
    lab: '政策实验室',
    archive: '历史档案',
  },
  period: (q) => 2026 + Math.floor(q / 4) + ' 年 第 ' + (1 + (((q % 4) + 4) % 4)) + ' 季度',
}
