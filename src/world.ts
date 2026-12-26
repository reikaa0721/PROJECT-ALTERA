// Population in millions, annual disposable income in ATR, demographic shares in %.
function region(
  name: string,
  c: string,
  pop: number,
  income: number,
  urban: number,
  old: number,
  education: number,
  industry: string,
) {
  const cities = c.split(' ')
  return { name, capital: cities[0], cities, pop, income, urban, old, education, industry }
}
export const regions = [
  region('维兰', '维兰市 白庭 宪章城 银桥', 5.21, 68740, 97, 15, 58, '金融'),
  region('北境', '霜石 鹰堡 灰山 松溪', 2.53, 36420, 55, 23, 21, '能源'),
  region('海岚', '海岚港 沙松 北湾 岚角', 3.76, 49210, 79, 18, 37, '交通'),
  region('西林', '柏原 西庭 林河 黛尔', 3.22, 39830, 62, 20, 26, '制造业'),
  region('湖原', '镜湖 泽安 临溪 塞林', 3.84, 45140, 69, 18, 30, '农业'),
  region('河谷', '金穗 洛仓 岩丘 绿浦', 3.13, 33420, 49, 24, 18, '农业'),
  region('南湾', '明湾 南帆 赤沙 温泉', 4.35, 53260, 86, 16, 39, '交通'),
  region('松岭', '松岭城 石阶 雾堡 文港', 3.65, 47120, 73, 16, 37, '制造业'),
  region('莱茵', '莱茵城 云塔 新堡 星桥', 4.25, 59780, 89, 13, 52, '科技'),
  region('东港', '东港市 海关城 白堤 曙光', 5.03, 64210, 93, 14, 53, '金融'),
  region('科恩', '科恩城 蓝岩 潮生 南陵', 3.88, 51970, 80, 18, 38, '建筑业'),
  region('星屿', '星屿港 望礁 灯岛 珊瑚', 2.47, 43210, 65, 22, 30, '旅游'),
]
