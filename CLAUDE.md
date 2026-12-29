# 《经纬之间》Between Warp & Weft

以中国传统非遗「缂丝」为主题的数字交互体验网站。一场跨越千年的缂丝数字体验：
**看见缂丝 → 理解缂丝 → 体验缂丝**。

> **接续工作先读 `docs/progress.md`**（工作进度存档：五个阶段 + 配乐均已完成；各模块实现要点、设计决策时间线、自检结果、已知取舍与待办都在里面）。

## 常用命令

Node 安装在 `C:\Program Files\nodejs`。在 Git Bash 中如果 `node` 不在 PATH 里，先执行：

```bash
export PATH="/c/Program Files/nodejs:$PATH"
npm run dev      # 本地开发
npm run build    # 生产构建（每次阶段性自检必跑）
npm run preview  # 预览构建产物
```

自检截图（先起 dev server，默认 `http://127.0.0.1:5199/`；本机 playwright 装在 Python 3.13，用 `py -3.13 tools/…`）：
- `python tools/shoot_entry.py`：入口各状态、转场、减少动态效果、窄屏
- `python tools/shoot_workshop.py`：三期工坊全流程（`?period=southern-song|ming|qing` 指定时期）
- `python tools/shoot_workbench.py`：工作台三课 + 作品卡全流程，含改题名与导出 PNG（下载存为 `.shots/84-card-export.png`）
- `python tools/shoot_art.py`：团扇正背面、五纹样、套色、对影/团簇构图细看（DPR 2 裁切）
- `python tools/shoot_site.py`：新站全流程——开场五幕、首次/再次访问、认识缂丝（是什么/原理台/赛博画廊）、千年织造环形时间轴、当代新生（地图/筛选/纪录片/视频层/展望）、时空工坊衔接、关于本展
- 旧「入口」场景已作为「时空工坊」Tab 的门厅：`shoot_entry.py` 默认访问 `/?tab=workshop`；`shoot_workshop.py` 用 `?tab=workshop&period=…`；`shoot_workbench.py` 的 `?scene=workbench&period=ming` 仍可直达；`?tab=discover|history|today|workshop`、`?intro=1|0` 可直达/控开场

输出到 `.shots/`（已加入 .gitignore）。入口织物重画后，页面首帧约需 0.1–0.4 秒生成逐丝线纹理。

## 目录约定

```
CLAUDE.md               本文件：项目规则
docs/
  design-system.md      视觉与动效规范（token 的唯一文字来源）
  cultural-facts.md     文化事实台账（已核实 / 待核实 / 不采用 + 出处）
  assets-needed.md      素材清单、授权与标注状态
kesi-craft/             缂丝专业知识库（只读，故宫专题底本）——写任何文化文案前必读
reference/              用户提供的参考图（只读）；`缂丝历史/` 经用户确认已复制到 `public/images/history/` 上站并注明藏地，其余仍只作设计参考
public/                 静态资源：images/history（20）· images/today（14）· media/film-cover.jpg · media/jingwei-liunian.mp4（正片 720p 网页版）· media/jingwei-liunian-trailer.mp4（1:29 预告版）· music/
src/
  main.jsx  App.jsx     顶层：intro | site 外壳（开场动画 → 顶部导航 + 四 Tab；右下角 MusicDock）
  styles/               tokens.css（含素绢米白亮场 token、--nav-h）· base.css · fonts.css
  data/                 tabs · discover · techniques（17 技法）· historyEras（五期）· contemporarySites（14 点位/49 来源）· documentary · chinaGeo · 旧工坊数据（periods/threads/motifs/motifArt/fanArt/verses/voices…）
  engine/               weave · silkTexture · patternArt · motifArt/fanArt · fabricMotif/fabricRenderer · exportCard · techniqueSwatch（技法示意）· eraEmblem（时代团花）
  hooks/                usePrefersReducedMotion 等
  components/           site/（TopNav · SiteShell · AboutDialog · Reveal）· intro/ · discover/（PrincipleLab · TechniqueGallery · ZoomViewer）· history/ · today/ · workshop/（含 WorkshopFlow）· system/ · entry/ · workbench/
  scenes/               IntroScene · DiscoverScene · HistoryScene · TodayScene · EntryScene · WorkshopScene · WorkbenchScene · CardScene · Vestibule（无引用占位）
```

约定：
- 页面（scenes）只负责编排；交互与绘制拆到 components / engine。
- `engine/` 里的函数保持纯函数、可单测，不碰 DOM（导出绘制除外）。
- 设计素材集中管理：颜色、字体、间距、时长全部走 `styles/tokens.css` 的 CSS 变量，不在组件里写魔法值。
- 代码、命令、变量名用英文；面向用户的文案用中文。
- 动效默认用 CSS 变换 / SVG / Canvas + rAF；不引入 GSAP 等动画库，除非有明确收益。

## 视觉方向速查（详见 docs/design-system.md）

- 核心概念：**光从经纬之间透出来**。玄黛暗场里的一台织机，丝线之间漏光。
- 六主色：玄黛 `#101D1B` · 练丝 `#EFE9DB` · 黛青 `#2B4F4C` · 石绿 `#6F9A8C` · 缂金 `#C8A056` · 朱砂 `#BD3B2A`。
- 纪律：**缂金只作「线」**（细线、高光），**朱砂只作「印」**（落款、编号、确认瞬间），不做主按钮色、不做渐变字。
- 字体：主字 汇文明朝体（Web 子集，`src/styles/fonts.css`，`tools/build_font_subset.py` 生成）；重字思源宋体（印面/图解/回退）；叙事字 霞鹜文楷（对白、题跋、作品名）；西文 Cormorant Garamond。新增文案出现缺字时重跑子集脚本。
- 全站直角、无卡片阴影；层次靠光、线的疏密与留白。动效只对应织造动作（绷紧、穿梭、回纬、打纬、透光）。

## 文化准确性纪律（硬性）

1. 写任何缂丝相关文案前，先读 `kesi-craft/SKILL.md` 与对应 `references/*.md`；年代、尺寸、技法、款印照知识库原样引用，不凭印象。
2. 只有登记为「已核实」的条目才能出现在界面正文；「待核实」的不上界面或明确标「待考」。
3. 术语：正名「缂丝」；正式表述用「通经回纬」（页面可并注「通经断纬」）；「搭梭」「掼缂」「勾缂（构缂）」「子母经 ≠ 双子母经」按 `kesi-craft/references/terminology.md`。
4. 真实文物、原创数字纹样、AI 生成图、原理示意必须明确区分标注：
   - 纹样：「原创数字纹样，非历史文物复原」
   - 正反面：「工艺原理示意，非实物照片」
   - 场景：「数字场景（艺术想象）」
   - 织女：「虚构引导角色」；若用 AI 生成图为参考/素材，须标注「AI 生成示意」
5. 不得为了视觉效果歪曲工艺：不是所有色界都有「水路」；双面一致的「透缂」创制于清代。工作台的织造模型必须以 `engine/weave.js` 的分纬回纬逻辑为准。
6. 每条新增文案同步更新 `docs/cultural-facts.md`。

## 素材规则

- `reference/` 内为参考图（含小红书截图，版权归原作者）。除 `reference/缂丝历史/` 经用户明确确认可复制到 `public/images/history/` 上站（界面注明名称/年代/收藏机构，原始版权归各收藏机构）外，其余仍只作设计参考、不直接上站；`reference/团扇.png`、`reference/截图.webp` 仅作设计参考。
- 当代点位图（资料包 `图片资源/`）已复制到 `public/images/today/`，逐图注明图注、图源与原文链接；版权归原作者/媒体/机构，公开正式发布前需复核授权。
- 对外文案不出现「知识库」「kesi-craft」「*.md」等内部资料表述；出处写「故宫博物院『一寸缂丝一寸金』专题」「当代缂丝发展资料包」等公开名称。
- 地图底图：`src/data/chinaGeo.js`（国家地理信息公共服务平台（天地图）「行政区划可视化」省级数据，审图号 GS（2024）0650号，数据更新 2026-10；`tools/build_china_geo.py` 生成；34 个省级面 + 8 组境界线含南海诸岛与十段线）与 `src/data/mapSource.js`（审图号/出处常量）。图面右下角、图注、「资料说明与边界」与「关于本展」均标注审图号；点位与文字为叠加标注，仅供展览示意，公开正式发布前须按《地图管理条例》送审。
- 上站素材需登记在 `docs/assets-needed.md`：来源、授权状态、是否 AI 生成。
- 真实缂丝照片槽位：`public/images/real/`，未获授权前不放图，界面只做原理示意。
- 配乐：`public/music/lotus-pond.mp3`（Otomusu《蓮池に舟を浮かべて》，免费商用、可加工、署名任意；条款要点见 `docs/assets-needed.md`）。不得把配乐文件另行再分发；开关与淡入逻辑在 `src/components/system/MusicDock.jsx`。

## 协作红线（必须先问用户）

以下操作即使自动模式下也先停下确认：删除文件/目录；修改 .env、密钥、CI 配置；git push/rebase/reset；安装全局依赖或改系统配置；公开发布/部署。

## 阶段进度

- [x] 第一阶段：项目分析、设计系统、文化事实台账
- [x] 第二阶段：时空入口（印文「缂影传心」、主字汇文明朝体、织物逐丝线渲染；v3 按反馈去掉波动光丝，改为布面垂坠位移 + 随布弯折的透光主光缝）
- [x] 第三阶段：历史工坊与织女交互（南宋 / 明 / 清 随机落点；原创剪影三套服饰；入坊所见旁白 + 织女三句古风对白；机上三事；入场逐块柔焦光晕显现；屏上注记按用户要求隐藏）
- [x] 第四阶段：数字织造工作台（第一课 通经断纬·小缂丝机 / 第二课 正反面·装裱团扇 / 第三课 自定纹样；按反馈改为逐丝线织物、梭拖多缕纬丝；待用户确认）
- [x] 第五阶段：作品卡与 PNG 导出（`CardScene` + `engine/exportCard.js`；卡面米白底、墨字朱印、竖排题句（随机、可"换一句"）、可改题名、题签页附对应织女评语；导出 1600×2240 PNG；按用户要求卡面不再印出处注记）

- [x] 收尾：全站配乐（Otomusu《蓮池に舟を浮かべて》，`MusicDock`）+ 进度存档 `docs/progress.md`
- [x] 2026-12-20 作品精修：丝织引擎立体打光（`silkTexture.js` 明暗浮雕/主光/柔光带/暗角）；纹样改工笔花鸟矢量画稿（`engine/patternArt.js` + `data/motifArt.js` + `data/fanArt.js`；折枝重画为梨花栖禽）；团扇参照 `reference/团扇.png` 重画「莲塘游鲤」（240×240）；DIY 升 240×285 丝线；作品卡去除织片四周绿框（织片直落米白卡面）
- [x] 2026-12-29 首页预告 + 出处标注 + 标准地图 + 手机适配：新增 `public/media/jingwei-liunian-trailer.mp4`（1:29 预告版，无损封装）与首页纪录片预告入口（首屏「纪录片预告 · 1:29」深墨按钮 + 首屏下方玄黛影院带 `.dw-film`，`CineModal` 影院层与「当代新生」共用）；全站图片/资料补「原始出处」标注（首页大图、17 技法真迹配图、历史每幅作品图与放大层、当代点位图、地图审图号、纪录片、关于本展分项）；地图底图改用带审图号的天地图 GS（2024）0650号官方数据并重绘（含境界线/十段线与南海诸岛小图）；手机端（≤760px）适配：顶栏两行（`--nav-h: 98px`）、44px+ 触控目标、认识缂丝对比表改纵向分组卡、赛博画廊/千年织造/当代新生/工坊/工作台/作品卡/浮层逐屏重排、`body:has(浮层)` 隐藏配乐开关。`npm run build` 通过；桌面回归脚本全部通过；390/360 宽手机自检通过。
- [x] 2026-12-20 新站结构改版：品牌开场动画五幕 → 顶部固定导航 + 四 Tab：01 认识缂丝（是什么 + 赛博画廊 17 技法 + 复用两旧课的原理台）／02 千年织造（五期 唐·宋·元·明·清；上方知识面板 + 下方 3D 透视环形时间轴）／03 当代新生（14 点位地图 + 纪录片《经纬流年》720p + 未来展望）／04 时空工坊（旧流程原样保留，旧入口成为门厅）；滚动浮现（`Reveal`）；第二轮反馈：顶栏金线指示器改相对 tabs 测量、取消故宫专题统计一节、探索织造原理改小图标条目、减少「卡片+横线+渐变」改编辑式排版、纪录片注释去除、对外文案去掉「知识库」字样、补入元《缂丝八仙图轴》图

核心文件补充（2026-12-29）：
- `src/components/site/CineModal.jsx` + `cine.css`（影院层，正片/预告片共用，派发 `jw:media` 压下配乐、ESC 关闭、聚焦管理）
- `src/components/discover/HomeFilm`（`DiscoverScene.jsx` 内）与 `discover.css` `.dw-film*`；`data/documentary.js` 新增 `trailerSrc / trailerDuration / videoDuration / source`
- `src/data/mapSource.js`、`tools/build_china_geo.py`、`data/chinaGeo.js` 重生成（`CHINA_PROVINCES` + `CHINA_BOUNDARY_LINES`）
- 各模块 CSS 末尾追加 `@media (max-width: 760px)` 手机端规则；`tokens.css` 手机端 `--nav-h: 98px`；`index.html` viewport 加 `viewport-fit=cover`

核心文件补充（新站结构）：
- `scenes/IntroScene.jsx`、`DiscoverScene.jsx`、`HistoryScene.jsx`、`TodayScene.jsx`；`components/site/{TopNav,SiteShell,AboutDialog,Reveal}.jsx`；`components/discover/{PrincipleLab,TechniqueGallery,ZoomViewer}.jsx`；`components/workshop/WorkshopFlow.jsx`
- `engine/{techniqueSwatch,eraEmblem}.js`；`data/{tabs,discover,techniques,historyEras,documentary,contemporarySites,chinaGeo}.js`；`public/images/{history,today}`、`public/media/*`；`tools/shoot_site.py`
- 旧组件：`LessonWeave`/`LessonSides` 加 `embedded` 可选属性；`MusicDock` 监听 `jw:media`（视频播放时压下配乐）

核心文件补充（2026-12-20 精修）：
- `src/engine/patternArt.js`（矢量工笔画稿 → 色格 + 明暗两层 → 三构图抽样）、`src/data/motifArt.js`（五纹样画稿）、`src/data/fanArt.js`（团扇画稿 + `FAN_PALETTE`）
- `src/data/motifs.js`：`buildDiyArtwork`（返回 `{ids, shade}`）/ `buildDiyGrid`；`data/motifs.js` 不再含距离场函数
- `WorkbenchScene` 支持 `?scene=workbench&lesson=2|3` 直达；`tools/shoot_art.py`

核心文件补充（第五阶段）：
- `src/engine/exportCard.js`（米白卡面 Canvas 绘制、`defaultWorkName`、`ganzhiYear`、`ensureCardFonts`、`safeFileName`）
- `src/data/verses.js`（原创题句库，按纹样主题分卷）、`src/data/voices.js`（三位织女的评语，按工坊落点与创作编号取则）
- `src/scenes/CardScene.jsx`、`src/scenes/card.css`
- `App.jsx`：workbench → card（把本次工坊 `period` 一并传入）；`Vestibule.jsx` 已无场景使用（保留文件，未删）

已实现文件：
- `src/engine/fabricMotif.js`（原创团花纹样栅格，按丝线分辨率）、`src/engine/fabricRenderer.js`（逐像素织物层 + 垂坠位移场、随布光缝、梭）
- `src/engine/weave.js`（栅格 → 分梭纬段，教学示范与 DIY 共用）、`src/engine/silkTexture.js`（逐丝线丝织纹理 `renderSilkCanvas` / 经线底子 `makeWarpCanvas`，工作台三课共用）
- `src/components/entry/*`、`src/components/system/*`（SealMark 默认「缂影传心」、WarpIndex 支持亮/暗两种色调与跳转）
- `src/data/periods.js`（三期古风文案：intro / ask[3] / dialogue / quiz）、`src/data/siteNav.js`
- `src/data/lessonSample.js`、`src/data/motifs.js`（五组原创纹样 + 三种构图）、`src/data/threads.js`（十色线盘 + 六套套色）
- `src/scenes/EntryScene.jsx`、`src/scenes/WorkshopScene.jsx`、`src/scenes/WorkbenchScene.jsx`、`src/scenes/Vestibule.jsx`（题签占位）
- `src/components/workshop/*`（WeaverFigure、SceneBackdrop、TaskWarpWeft / TaskShuttle / TaskQuiz、workshop.css）
- `src/components/workbench/*`（LessonWeave、LessonSides、LessonDiy、workbench.css）
- `App.jsx` 状态机：entry → workshop → workbench → card-soon；入坊随机选期（sessionStorage 记住上一期）；`?scene=workbench|workshop&period=…` 供开发直达
