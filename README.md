# PROJECT-ALTERA

**ALTERA · The Republic** 是一款可在浏览器本地运行的中文政治经济沙盒。扮演阿尔特拉共和国的总理、政党主席或央行行长，也可以切换到沙盒或观察者模式。

[开始游戏](https://altera-the-republic.vercel.app) · [系统架构](ARCHITECTURE.md) · [选举与宪制](POLITICS.md) · [宏观经济与财政](ECONOMY.md)

[观看《共和国的重量》](https://altera-the-republic.vercel.app/#pv) · [下载 1080p MP4](https://github.com/reikaa0721/PROJECT-ALTERA/releases/download/v1.1.0/ALTERA-1080p.mp4) · [开启分步引导](https://altera-the-republic.vercel.app/#tutorial) · [直接进游戏](https://altera-the-republic.vercel.app/#overview)

## 第一次执政

首次和回访均从官网进入。已有世界会显示当前季度和「继续游戏」。点右上角「新手引导」，内阁秘书长林澜会跟着当前世界逐步解释行动，直到首次大选及组阁。**引导中的决定会保存到正式进度**，想保留起点时请先手动存档。引导可以随时缩小、跳章或关闭，点击顶部问号可重新开启、查阅十二个部门的手册和常见问题。官网中的地区、席位、住房和开票演示独立于玩家存档。

默认种子 19240618。2026 年第一季度，人口 4532 万。国会 180 席，公民联盟与绿洲党共 94 席，仅比多数门槛多三席。

1. 阅读国家简报，处理住房租金听证与东港扩建环评。
2. 在[政策实验室](https://altera-the-republic.vercel.app/#lab)选择公共住房计划，比较现行路线与新方案的房价收入比、消费和债务率。提交法案。
3. 在国会政治的立法议程争取跨党支持，逐季度完成委员会、二读和三读。通过后还需等待四季实施。
4. 在[选举中心](https://altera-the-republic.vercel.app/#elections)安排提名、投放与辩论。2028 年首场大选后，查看逐区开票，协商联合纲领与阁位。未及时组阁时，各党会自行谈判。
5. 点击顶部日期可委托各机构独立运转 1、4、10 或 25 年。查看分支结果后决定是否接手。

浏览器通过 IndexedDB 保存世界。手动存档可并行保留多条路线。换设备、换域名或清理浏览器前请先导出 JSON。导入会新建一个独立存档。无账号、无云同步、无外部付费 API。

## 界面主题

点击页面标题旁的「界面主题」打开预览面板。手机上点调色板图标，也可以在「游戏设置」里选择主题。选择后立即生效，偏好只保存在本机浏览器。下表中的链接可临时预览，在面板里点选后才会记住。切换主题保留当前进度、国旗与政党色。

| 试用主题 | 设计特点 | 设计参考 |
| --- | --- | --- |
| [夜航图志](https://altera-the-republic.vercel.app/?theme=night) | 墨绿海图、金色罗盘、星轨刻线与衬线标题 | ALTERA 原创 |
| [英国](https://altera-the-republic.vercel.app/?theme=uk) | 亮蓝刊头、黑色标题、绿色操作键和黄色键盘焦点 | [GOV.UK](https://www.gov.uk/) · [品牌色](https://brand.design-system.service.gov.uk/colour/govuk-blue/) |
| [法国](https://altera-the-republic.vercel.app/?theme=fr) | 蓝白红页眉、方形组件、蓝色标题与底线 | [法国政府](https://www.info.gouv.fr/) · [DSFR 色板](https://www.systeme-de-design.gouv.fr/static/html/v1.14/palette/primaire.html) |
| [加拿大](https://altera-the-republic.vercel.app/?theme=ca) | 英法双语刊头、深蓝导航、红色标题短线 | [Canada.ca](https://www.canada.ca/en.html) · [用色指南](https://design.canada.ca/styles/colours.html) |
| [新加坡](https://altera-the-republic.vercel.app/?theme=sg) | 红色强调、青色地图、圆角服务卡片 | [Gov.sg](https://www.gov.sg/) · [SGDS](https://www.designsystem.tech.gov.sg/foundations/colour) |
| [共和国蓝](https://altera-the-republic.vercel.app/?theme=classic) | 靛蓝侧栏与浅色仪表盘 | ALTERA 默认外观 |

这些外观借鉴公共网站的设计语言，标识为虚构共和国专门设计，与各国政府无隶属关系。开发者可在 `src/themes.ts` 注册主题和色阶，向 `src/Appearance.tsx` 添加刊头与预览，在 `src/themes.css` 配置样式。主题偏好与世界存档独立，导出世界时不携带外观设置。

## 深入分析

- 在选举之夜检索候选人，筛选摇摆、决选和易手选区。点击某一行会定位地图，历史比较对齐同一选区。旧版 v1 开票记录只能检索当时保存的领先人。
- 在经济分析推进一季后切换到增长分解。支出法与生产法可以分别核对同一实际增长率。产业分析还可拆分资本、劳动和生产率的贡献。
- 新闻中心提供历史季度报告与文本下载。手动存档可重命名、置顶、检索和比较，同期曲线与数据表可供复盘。
- 游戏设置提供标准和大号文字。窄屏用左上菜单，按 Esc 可收起菜单或对话框。

## 本地运行

推荐 Node.js 24 与 npm 11。依赖版本由 package-lock.json 锁定。

```sh
npm ci
npm run dev
```

打开 http://localhost:3000 。若要执行检查或生产构建，请另开终端。

```sh
npm run check
npm test
npm run build
```

本地服务运行时可用 Playwright 做交互检查。脚本优先使用 CHROMIUM 指定的可执行文件或 /usr/bin/chromium，其他环境先执行 npx playwright install chromium。

```sh
npm run test:premiere
npm run test:tutorial
npm run test:ui
npm run test:revisions
npm run test:widths
npm run test:themes
npm run test:journeys
```

设置 URL 环境变量可对已部署的同一版本运行这些测试。脚本使用独立的无痕浏览器上下文。

## 重新渲染宣传片

网页按需运行 Canvas 时间轴，音频在 Web Worker 中合成，播放时由 Web Audio 定时。首次观看可能要等待数秒。点画面可以暂停，拖动进度条可以定位。浏览器限制声音时可手动点播放，或使用带声音的 MP4。

在具备中文衬线字体（建议 Noto Serif CJK SC）、Chromium 和 FFmpeg（含 libx264 及 AAC 编码器）的开发环境中，执行以下命令。

```sh
npm ci
npm run render:pv
```

输出 `captures/ALTERA-1080p.mp4`，60 秒、1920 × 1080、30 fps、48 kHz 立体声。默认使用本地 Chromium 或 Playwright 浏览器，也可设置 CHROMIUM 与 RENDER_DIR。支持 `-- --video-only` 和 `-- --audio-only` 分别渲染视频轨、基于现有 video.mp4 重新混音封装。视频不进入 Vercel 构建。更换公开下载版本时同时更新播放器与本页的 GitHub Release 链接。

官网海岸线和省界来自游戏地图。执行 `python tools/relief.py` 可用 NumPy、SciPy 和 Pillow 从几何数据重新生成地形和夜间灯光。地图高程仅用于表现地貌。站名字体 Cinzel 的 OFL 许可随站点发布。

## 部署与维护

在 Vercel 的 New Project 中导入本仓库，项目根目录选仓库根目录，使用 Vite 预设、npm ci、npm run build 和 dist 输出目录。无需环境变量。也可以在项目根目录运行以下命令，按提示选择团队和项目。已有项目需连接到正确的项目名。

```sh
npx vercel login
npx vercel link
npx vercel deploy --prod
```

所有页面使用哈希路由，刷新或直接访问不会触发子路径 404。每次发布前运行类型检查与测试，再核对实际生产地址和静态资源。变更数据结构前请提供旧存档迁移或升级存档版本。当前部署通过 Vercel API 发布本地构建产物，GitHub 仓库保留源文件。推送到仓库本身不会自动触发这条发布路径。

## 范围

所有国家、人物、机构和统计数据均属虚构。模拟基于选区和群体而非逐人追踪，政党分合保留六个名单位置。司法、文官和审计以规则与事件触发。经济模型经过会计一致性与稳定性测试，参数未经现实世界校准。推演结果仅适用于本游戏。
