# 《经纬之间》工作进度存档

> 更新：2026-12-29　｜　接续工作时先读本文件，再读 `docs/cultural-facts.md`（`CLAUDE.md` 部分条目待同步：改版当天该文件被 Word 占用无法写入，改动已全部记在本文件与 `docs/new-site-plan.md`）。

## 一句话现状

**2026-12-29 新增（已完成）**：① 纪录片《经纬流年》**预告版（1:29）**上站，首页「认识缂丝」新增醒目播放入口（首屏深墨按钮「纪录片预告 · 1:29」+ 首屏下方玄黛影院带 `.dw-film`，`CineModal` 全屏播放），「当代新生」纪录片区同时可看正片 6:40 / 预告片 1:29；② 全站图片与资料补齐「原始出处」标注（首页大图与放大层、赛博画廊配图、历史每幅作品图与放大层、当代点位图、纪录片、关于本展分项列表）；③ 地图底图改用**带审图号 GS（2024）0650号**的天地图「行政区划可视化」省级官方数据（34 省 + 8 组境界线，含南海诸岛与十段线），图面右下角/图注/资料说明/关于本展均标注审图号；④ **手机端（≤760px）适配**：顶栏两行、44px+ 触控目标、对比表改纵向分组卡、各板块/浮层逐屏重排。`npm run build` 通过；`shoot_site.py` / `shoot_workbench.py` / `shoot_workshop.py` / `shoot_entry.py` 回归无报错；390/360 宽手机流程自检通过。

**2026-12-20 新站结构改版完成（P0–P6 全部落地）**：网站从单一沉浸体验扩展为「**品牌开场动画 → 顶部固定导航 + 四个 Tab**」的数字非遗展览网站——
`01 认识缂丝`（缂丝是什么 · 数据带 · 工艺对比 · 探索织造原理［复用工作台「通经断纬」「正反面」两组件 embedded 模式］ · 赛博画廊 17 类技法轮盘）→ `02 千年织造`（五期环形轮转时间轴：唐·宋·元·明·清，仿 `reference/截图.webp` 的半环 + 顶点选中 + 下方内容版式）→ `03 当代新生`（14 处点位地图［真实省级边界 + 南海诸岛小图 + 三色类型筛选 + 详情/来源］· 纪录片《经纬流年》影院区［720p 网页版约 64MB 可播］· 未来展望）→ `04 时空工坊`（旧入口 → 工坊 → 工作台 → 作品卡**原样保留**；旧入口成为工坊门厅）。`npm run build` 通过（约 7s）；`shoot_site.py` 全流程无报错；旧 `shoot_workbench.py` / `shoot_workshop.py` / `shoot_entry.py`（已改新 URL）回归通过。

此前同日完成：五个阶段（入口→工坊→工作台→作品卡）+ 配乐；作品精修（丝织立体打光、工笔花鸟纹样、团扇「莲塘游鲤」、作品卡去绿框）。

## 快速开始

Node 在 `C:\Program Files\nodejs`；Git Bash 里若 `node` 不在 PATH，先 `export PATH="/c/Program Files/nodejs:$PATH"`。

```bash
export PATH="/c/Program Files/nodejs:$PATH"
npm run dev        # 开发（之前会话在 5199 端口起过：http://127.0.0.1:5199/）
npm run build      # 生产构建
npm run preview    # 预览 dist
```

自检脚本（Playwright Python，驱动本机 Edge；需先起 dev server）：

```bash
python tools/shoot_entry.py      # 入口：初始/透光/悬停/转场/减少动态/窄屏
python tools/shoot_workshop.py   # 三期工坊全流程（?period=southern-song|ming|qing）
python tools/shoot_workbench.py  # 工作台三课 → 作品卡 → 改题名 → 换题句 → 导出 PNG（下载到 .shots/84-card-export.png）
python tools/shoot_art.py        # 纹样/团扇细看：团扇正背面、五纹样、套色、对影/团簇构图（DPR 2 裁切截图）
python tools/shoot_site.py       # 新站全流程：开场五幕 / 首次与再访 / 认识缂丝（含原理台、赛博画廊）/ 千年织造 / 当代新生（地图、筛选、纪录片视频层、展望）/ 工坊衔接 / 关于本展
python tools/build_font_subset.py ".cache/fonts/package/汇文明朝体GBK.ttf" "src/assets/fonts/huiwen-mincho-subset.woff2"
```

（本机 Python 3.13 装有 playwright：用 `py -3.13 tools/…` 运行；默认 `python` 无此包。）

开发直达参数：`?tab=discover|history|today|workshop` 指定板块；`?intro=1` 强制完整开场、`?intro=0` 跳过开场；一次访问后 `localStorage['jw-intro-seen']='1'`，再访播 1.7 秒短版自动进站（「关于本展 → 重看开场」可重播）。旧参数保留：`?scene=workbench&period=ming`（直达工作台并落在 04 工坊 Tab）、`?scene=workbench&lesson=2|3`、`?period=…`（配合 `?tab=workshop`）。旧「入口」场景现为时空工坊门厅，`shoot_entry.py` 默认访问 `/?tab=workshop`、`shoot_workshop.py` 用 `?tab=workshop&period=…`。

截图输出在 `.shots/`（已 gitignore）；`tools/` 为开发脚本，不影响构建。

## 完成度

| 阶段 | 内容 | 状态 |
|---|---|---|
| 一 | 分析、设计系统（`docs/design-system.md`）、文化事实台账（`docs/cultural-facts.md`） | 完成 |
| 二 | 时空入口（v3：垂坠织物 + 随布弯折的透光主光缝 + 梭） | 完成 |
| 三 | 历史工坊（三期随机、原创剪影、古风对白、机上三事、逐块光晕柔焦入场） | 完成 |
| 四 | 数字织造工作台（通经断纬·小缂丝机 / 正反面·团扇 / 自定纹样） | 完成 |
| 五 | 数字作品卡（米白卡面、竖排题名题句、织女评语、PNG 导出） | 完成 |
| 增 | 全站配乐（Otomusu《蓮池に舟を浮かべて》，右下角开关，首次手势淡入） | 完成 |
| 六 | 新站结构改版（开场动画 + 顶栏四 Tab：认识缂丝 / 千年织造 / 当代新生 / 时空工坊；赛博画廊、环形时间轴、发展地图、纪录片、展望） | 完成（2026-12-20） |
| 七 | 2026-12-29 精修：首页预告入口（1:29 预告版）、全站原始出处标注、带审图号标准地图底图（GS（2024）0650号）、手机端全站适配 | 完成（2026-12-29） |

## 目录与职责

```
CLAUDE.md                 项目规则（命令、纪律、红线、阶段）
docs/progress.md          本文件：工作进度存档
docs/design-system.md     设计规范 + 各场景实现要点（随迭代更新到 6.5）
docs/cultural-facts.md    文化事实台账（已核实/待核实/不采用/界面注记处理）
docs/assets-needed.md     素材清单、授权与来源
kesi-craft/               缂丝知识库（故宫专题底本，只读；写文案前必读）
reference/                用户参考图（只读，不上站）
public/music/lotus-pond.mp3   配乐（Otomusu，3.9MB，2:49，循环）
public/favicon.svg
tools/                    自检脚本 + 字体子集脚本
.cache/fonts/             汇文明朝体源 TTF（44MB，gitignore，子集重建要用）
src/
  main.jsx  App.jsx       入口与场景状态机（entry → workshop → workbench → card）+ MusicDock
  styles/                 tokens.css · base.css · fonts.css（汇文明朝体 @font-face）
  assets/fonts/           huiwen-mincho-subset.woff2（3.3MB，子集）
  data/
    siteNav.js            经线索引节点（入口/工坊/工作台就绪，作品仅在有作品后出现）
    periods.js            三期工坊全部文案（intro / ask[3] / dialogue / quiz）
    lessonSample.js       第一课 24×14 指导栅格（G/S/O/C/E）
    threads.js            十色线盘 + 六套套色 + 四角色
    motifs.js             五纹样表 + buildDiyArtwork / buildDiyGrid（色格 + 明暗，默认 240×285；画稿层 480×570，带缓存）
    motifArt.js           五纹样工笔画稿（牡丹 / 莲花游鲤 / 燕尾蝶 / 如意祥云 / 梨花栖禽），矢量路径 + 明暗晕染
    fanArt.js             团扇扇面工笔画稿「莲塘游鲤」（荷花、荷叶、双锦鲤、浮萍）+ FAN_PALETTE（11 色）
    verses.js             作品卡题句库（每纹样 3 句原创吉语）
    voices.js             三位织女评语（每位 2 则，按创作编号取）
  engine/
    patternArt.js         工笔画稿引擎：路径工具（花瓣/锯齿叶/枝干带/螺旋）、双画布画笔、rasterizeArt、三构图抽样
    fabricMotif.js        入口原创团花栅格（按丝线分辨率，带水路）
    fabricRenderer.js     入口织物：逐像素平纹+垂坠位移场、缝两侧错位、光缝/光晕、梭
    silkTexture.js        通用丝织纹理 renderSilkCanvas（色格 + 可选明暗浮雕打光/主光/柔光带/暗角/冷调）/ makeWarpCanvas
    weave.js              buildSegments：栅格→分梭纬段（自下而上，同色连续段为一梭）
    exportCard.js         作品卡 Canvas 绘制（800×1120 设计稿，2× 输出 1600×2240）、
                          defaultWorkName / ganzhiYear / ensureCardFonts / safeFileName
  hooks/usePrefersReducedMotion.js
  components/
    system/   SealMark（默认印文 缂影传心）· ShuttleGlyph · WarpIndex（暗/亮两色调、可跳转）· MusicDock + music.css
    entry/    EntryCanvas · TransitionVeil · entry.css
    workshop/ WeaverFigure（三期原创剪影）· SceneBackdrop（三期线描布景）· TaskWarpWeft · TaskShuttle · TaskQuiz · workshop.css
    workbench/ LessonWeave（小缂丝机 + 条带织物）· LessonSides（团扇·莲塘游鲤）· LessonDiy（240×285 逐行织造）· workbench.css
  scenes/   EntryScene · WorkshopScene · WorkbenchScene · CardScene（+card.css）· Vestibule（已无引用，占位老文件，未删）
```

## 各模块现状（实现要点 / 交互）

### 入口 EntryScene

- 视觉：玄黛暗场，右侧整幅织物（约占 55% 宽），左侧竖排题名「经纬之间」（汇文明朝体 400）+ 朱印「缂影传心」+ Between Warp & Weft + 定位语 + 「入坊」线框按钮 + 提语；右缘经线索引。
- 织物（`fabricRenderer`）：按「一根经 × 一根纬」约 3 设备像素逐像素渲染；平纹浮沉、圆柱高光、个体光泽、色界暗缝、水路；横向垂坠位移场（越往下摆幅越大）+ 纵向褶光 + 下摆收暗；D 取 `min(devicePixelRatio, 1.5)`。
- 光缝：沿布褶位移走（不是直线），团花心最宽约 18px、上下收细并有 sin 收放；缝左侧采样下移 5.6px 形成错位；缝内渐变 + 顺缝亮芯；边口暗边（厚度）+ 受光亮缘 + 长短丝头；叠加漫光/柔光。
- 梭：指针驱动（弹簧跟随、朝向），经过处透光显纹（fx 径向遮罩把「亮织物」裁出来），留金线轨迹；停 2.4s 后自动巡行；滑入左侧暗场（x < 布缘）淡出，不压按钮文字。绕线颜色每 2.6s 换一色。
- 转场：光缝横向张开（veil-fill）+ 拉长经线（veil-threads）+ 白场（veil-flush），约 1.12s 后进入工坊。
- 载入编排：经线淡入 → 题名逐字上移织入 → 印章 → 英文/定位语/按钮依次升入。
- **已移除**：v2 加过的「千丝万缕」波动光丝、入口右下「注记」文字。
- 减少动态：静态帧，亮织物 0.66 透明度整幅可见，无巡行；入坊直接切换。

### 工坊 WorkshopScene

- 随机落点：入坊时 `pickPeriodId()`（sessionStorage 记上次避免连撞；`?period=` 可强制）。
- 三期主题：`workshop--song/ming/qing`（月白青 / 秋香生丝 / 藕荷灰），墨字 `#17211f`、深朱强调、深金 `#96722f`。
- 织女（`WeaverFigure`）：原创矢量剪影，420×900 viewBox：南宋·蘅娘（高髻簪钗、窄袖褙子、长裙、双飘带）；明·阿绫（䯼髻金箍+顶髻、比甲罩袄、马面裙、宫绦流苏）；清·阿锦（脑后低髻珠簪、立领大襟盘扣宽袖袄、长裙、汗巾）。飘带/流苏/手中丝线有轻微摆动动画。**未用参考 AI 图**。
- 布景（`SceneBackdrop`）：只放左侧与中缝（窗、竹月、挂轴、屏风、圆窗），不压右栏文字。
- 对白流：`intro`（旁白「入坊所见」，交代穿越到何时何地）→ `ask[3]`（织女三句古风白话，生活细节+求助，按钮：上前一步 / 继续听 / 应下这桩事）→ `t1` 分经纬（点经线再点纬线，点错轻摇）→ `t2` 推一梭（按住梭推过金色段，到色界停住折回）→ `t3` 答一问（三选一，选错可重选，答对给解释）→ `done`「上机」→ 工作台。
- 入场（按用户要求）：右侧无注记、只留 题名 → 对白 → 任务 → 进度；各块以 `opacity + filter: blur(8px→0) + box-shadow 光晕扩散消失` 依次显现：左侧画面（布景+织女 0.12s/1.9s）→ 题名（1.25s）→ 对白（1.75s）→ 按钮（2.35s）→ 进度（2.8s）→ 索引（2.5s）。
- 已移除注记：「数字场景（艺术想象）」「虚构引导角色 / 服饰为艺术想象」、页脚依据说明、按钮下小字。

### 工作台 WorkbenchScene（三课依次解锁）

- 顶栏：字标 + 三课页签（一 通经断纬 / 二 正反面 / 三 自定纹样），完成朱砂菱形、当前金色菱形、锁定置灰。右缘索引「工作台」点亮。
- **第一课 通经断纬**（`LessonWeave`）：舞台是一架原创 SVG 小缂丝机（上横梁与端钮、立柱机脚、斜撑、吊综绳、筘档、卷布轴与绕丝、落影）。教学栅格 24×14，每格 8×8 根丝线 = 192×112；模块级缓存 14 条 1152×50 丝织条带；画布 1200×700。四步：绷经（经线底子淡入）→ 通纬（拖梭织满最下一行本白，`PLAIN_START..PLAIN_END`）→ 回纬（先预织两侧黛青，梭只在 8–15 格金色段走，到 `TURN_END` 停住 320ms 折回，过 1250ms 进自动）→ 成纹（rAF 自下而上 12 行，每行 200ms，左右往返，梭后 4 缕丝、织口金线，按梭计进度）。完成后「下一课 · 正反面」。
- **第二课 正反面**（`LessonSides` + `data/fanArt.js`）：一柄装裱团扇（扇面 320px：扇框木环、扇柄、朱红流苏轻摆、墙面聚光、底部投影、整体倾 -2.5°）。扇面 **240×240 根丝线**渲染 960px，原创工笔「莲塘游鲤」（参照 `reference/团扇.png` 的纹样与精细度）：暖缃金丝地 + 左下荷叶（波缘、放射叶脉、深叶心、浅绿缘带、V 形缺口）+ 荷花（粉瓣三叠 + 缃金莲蓬）+ 花苞 + 茎 + 两尾锦鲤（右上月白身朱红首、右下朱红身月白横斑，鳞纹飘尾）+ 浮萍水纹。正面主光左上、背面光向反转并偏冷（`cool`），纹样同一份（透缂：两面一致、无线头）。`rotateY` 1.15s 翻转；先翻看背面才解锁下一课。文案提到团扇仿透缂装裱。
- **第三课 自定纹样**（`LessonDiy`）：**240×285 根丝线**（画布 720×855，3px/线；上下木卷轴；画稿层 480×570）。
  - 选纹样：牡丹 / 莲花 / 蝴蝶 / 祥云 / 折枝花卉（`data/motifArt.js` 工笔矢量画稿，色格 + 明暗两层；缩略图 72×85 走 `renderSilkCanvas` 实时套色）。纹样取意传统国画花鸟：牡丹为波浪重瓣 + 锯齿复叶 + 小蝶；莲花为尖瓣莲花 + 带缺口的荷叶 + 游鲤；蝴蝶为燕尾蛱蝶；祥云为如意云头 + 四条飘带；折枝花卉为梨花栖禽（渐细枝干、花梗、成对尖叶、五瓣花与苞、一只栖禽）。
  - 配线色：六预设（玄金/月白/秋香/藕荷/靛青/朱墨）+ 自选（点角色 地/主/副/点 → 点十色线盘）。
  - 定构图：独幅 / 对影（左右镜像相向）/ 团簇（主纹 + 左下、右上两枚小纹，均为水平镜像不颠倒）。
  - 预览即整幅丝织品（`renderSilkCanvas` 带明暗打光按需重建）；「引梭开织」rAF 自下而上 285 行（每行 17ms 约 4.8s，左右往返、梭后 4 缕丝、织口金线、未织处露经线底子），进度按梭计；成匹显示「共 N 梭，换梭 M 次」+「收匹 · 去题签」「重织一幅」（例：玄金莲花独幅约 2040 梭、换梭 1756 次）。
- 默认题名在 `exportCard.defaultWorkName`：牡丹 花信 / 莲花 清塘 / 蝴蝶 栩栩 / 祥云 卿云 / 折枝花卉 疏影；对影、团簇加后缀。

### 作品卡 CardScene（收匹 · 题签）

- 左侧卡面预览（Canvas，1600×2240 内部分辨率，CSS 高度约 85vh）；右侧操作栏：题名输入（≤10 字，实时重绘）、题句（随机，可「换一句」）、档案信息、织女评语小笺、存图按钮、状态提示、两个文字链接（回去再织一幅 / 回到入口）。
- 卡面（**米白底**，按用户最新要求）：`#F5F0E5→#E3DAC6` 渐变 + 暖光 + 右下微压暗 + 40 单位淡墨经线细纹；墨字 `#1B2522`、缂金线 `#A57F35`、编号数字深朱 `#A6321F`、朱印朱砂；双线边框（外金内墨）+ 四角角花；页眉：印「缂影传心」+「经纬之间 / Between Warp & Weft」+ 右「缂丝数字织造 · 作品档案」+ 金短标线。
- 主区：织片**直接落在卡面上**（2026-12-20 按反馈去除原深黛青装裱「绿框」）：432×511（PX=88, PY=192），纹理 864×1022 缓存（240×285 丝线 + 明暗打光）；暖白衬底 + 落影 + 淡墨细线 + 外一圈细金线；下方两行小注（「缂丝小样 · 240 经 × 285 纬」「N 梭 · 换梭 M 次」）。右栏细金竖线由 MY 至小注上方，朱印下限随织片底边。
- 右栏：细金竖线（x=574.5）；题句竖排两列（文楷 18.5px、步进 26.5，上句 x=622 在右、下句 x=597 在左）；竖排题名（汇文明朝体 40px、步进 48、x=668、最多 10 字）；题名下朱印「缂」（深色压在白底上）。
- 档案条目四列：主题 / 构图 / 套色 / 线色（4 色块 22px + 小字 地/主/副/点 及标签）；分隔线；创作编号：`{干支}年 第 {4位编号} 号`（`ganzhiYear`：2026 → 丙午）；分隔线；页脚「经纬之间 · 缂丝数字织造」/「Between Warp & Weft」。
- **已去除**：「原创数字纹样 · 非历史文物复原」注记（连同入口、工坊的注记一起，全站屏上不再出现；记录在 `docs/cultural-facts.md`）。
- 题句（`data/verses.js`）：每纹样 3 句原创吉语，进入页面随机取一；「换一句」循环切换。示例：莲花「清塘风定莲初绽，寸寸丝光不染尘」；牡丹「花信年年好，金梭寸寸新」；祥云「云头叠叠生如意，金线回环绕福来」。
- 织女评语（`data/voices.js`）：`App` 把本次工坊 `period` 传入；评语按落点取人、按编号取则（每位 2 则），嵌入题名/主题/套色/构图口诀/梭数或换梭数。只在题签页出现，不进导出卡。小笺用该时期工坊亮场地色 + 织女小剪影（53×112）。
- 导出：`ensureCardFonts()` 载入四款字体 → 重绘画布 → `toBlob('image/png')` → 下载 `经纬之间-{题名}-{编号}.png`；成功/失败文案写入状态行。

### 配乐 MusicDock（全局，App 根部常驻）

- 曲目：Otomusu《蓮池に舟を浮かべて》（莲池浮舟），中华风纯音乐（二胡、古筝、笛子，治愈/空灵），2:49，循环；文件 `public/music/lotus-pond.mp3`（4,061,455 字节，ID3 MP3）。
- 授权：Otomusu 利用规约——免费、免注册、商用 OK、可加工（剪辑/循环/淡入淡出/调音量）、**明确允许网站使用**、署名任意（感谢署名 `音楽：Otomusu（https://otomusu.com/）`）。素材由站方以生成 AI 辅助制作并筛选调整；禁止把素材本身作为素材再分发/单独售卖。详见 `docs/assets-needed.md`。
- 行为：右下角固定方形小笺（暗色半透明 + 金细框 + 四根跳动小竖条 +「配乐 · 开/关」），亮场/暗场都可读。浏览器限制自动出声：**首次点击或按键**时起播（入坊点击即触发），2.4s 淡入到音量 0.36；手动关闭时 0.42s 淡出并暂停，偏好写入 `localStorage['jw-music']='off'`，之后再进不再自动起播；标签页隐藏暂停、回来续播；同理以 `<audio>.paused` 实际状态为准切换。标题属性含曲名与出处。

### 全局系统

- `WarpIndex`：右缘竖排四节点；`tone="light"` 用于工坊；`ready` 且非当前者可点（`onNavigate(id)`）；当前项菱形标记（暗场金色、亮场朱砂）。「作品」节点在任何场景都保持锁定，仅进入 CardScene 后以当前项点亮。
- `SealMark`：默认印文 `['缂','影','传','心']`，2×2 自右向左排（右列 缂影、左列 传心），思源宋体 900，朱砂渐变底。
- 按钮：`.btn-line`（暗场）/`.btn-line--ink`（工坊亮场）/`.btn-line--wb` + `.btn-line--ghost`（工作台、作品卡）。
- 字体（`tokens.css` + `fonts.css`）：`--f-main` 汇文明朝体（Web 子集，单字重 400，不做伪粗体）；`--f-bold` 思源宋体 Variable（印面、小重字）；`--f-narr` 霞鹜文楷（对白、题句、评语、注）；`--f-latin` Cormorant Garamond（西文与数字）。

### 新站结构（2026-12-20 改版，2026-12-20 实施）

- 设计书：`docs/new-site-plan.md`（原规划 + 实施记录）；需求源：`新网页结构设计要求.md`（docx）；用户确认：明代加为第五节点、reference 与资料包图片均可用、视频转码、关于入口、地图、再访缩短、旧入口作门厅、参考截图 `reference/截图.webp`。
- **App 外壳**（`App.jsx`）：`stage: intro | site`；首访完整开场（约 9s 可跳过），`localStorage['jw-intro-seen']='1'` 后再访播 1.7s 短版并自动进站；`?intro=1|0`、`?tab=` 直达并跳过开场（`tab=discover` 深链除外）；`MusicDock` 全局常驻。
- **开场动画**（`IntroScene.jsx` + `intro/intro.css`）：玄黛暗场 Canvas 五幕——①金线自左下蜿蜒生长（贝塞尔 + 三层柔光 + 末端微光）②34 根经线依次绷开、小梭带 4 缕纬丝逐趟揭示平纹③「莲塘游鲤」纹样（`buildDiyArtwork('lotus')` + `renderSilkCanvas` 预渲染 480×570）随梭逐行织出、金线织口④纹样退为暗纹底，DOM 落款「经纬之间」逐字织入 + 朱印「缂影传心」+ Between Warp & Weft +「一梭一线，织就千年。」⑤「进入展览」+ 光幕转场；右下「跳过动画」（位于配乐开关上方）；`prefers-reduced-motion` 静态落款；ESC 跳过、Enter 进入。
- **SiteShell / TopNav / AboutDialog**：顶部导航恒定 64px 玄黛实色条（细经线纹 + 底部金线），左印+字标，中四 Tab（01 认识缂丝 / 02 千年织造 / 03 当代新生 / 04 时空工坊，编号 + 中文 + 英文），金线指示器按当前项实测滑移，ARIA tablist + 方向键；右「关于本展」浮层（展览怎么看、资料与出处、纪录片、配乐、重看开场）。四面板首次访问时挂载、之后 `hidden` 保活（工坊进度、轮盘角度、地图选点等不丢）；`.tab-panel--workshop { transform: translateZ(0) }` 让旧 fixed 场景落在导航之下；`?tab=` 同步到 URL（离开工坊时清除 `scene/lesson/period`）。
- **01 认识缂丝**（`DiscoverScene.jsx` + `discover/*`）：子导航两卷。壹「缂丝是什么」（素绢米白编辑排版）：首屏定义 + 《莲塘乳鸭图》大图（可点击放大看纹理）→ 四则（正名/通经回纬/至迟 7 世纪/一寸缂丝一寸金）→ 两条价值根因 → 数据带（1,300+ 年 / 17 类 / 5 位名匠 / 28 件；28 件按朝代点阵：宋 2 元 1 明 3 清 22；高峰序列五节点）→ 缂丝/织锦织成/刺绣三列对比（含经纬剖面小 SVG）→「探索织造原理」两张入口牌（原地打开全屏原理台 `PrincipleLab`，复用 `LessonWeave`/`LessonSides` 的 `embedded` 模式）→ 非遗保护与传承（仅资料包已核实 3 条）。贰「赛博画廊」（玄黛暗场）：倾斜椭圆丝线圆环排 17 类技法（六族色点），当前技法在环顶正前，环心圆形视窗显示真迹图或程序生成的「技法原理示意」；拖动轮盘（指针捕获 + 松手吸附到最近节点）、← → 键、左右按钮、点节点、底部谱系索引、族筛高亮；右侧详情（族属/别名/一句话/工艺原理/工艺特点/辨识要点/关联作品/出处）；真实图可点开 `ZoomViewer`（滚轮/±/拖动/双击/方向键/ESC，按原图分辨率限最大倍率）；透缂条目附「去看正反面交互演示」。技法 17 条与配图规则见 `data/techniques.js`（平缂→唐几何菱纹腰带；长短戗→莲塘乳鸭图；勾缂→同作者沈子蕃《秋山诗意》并注明非青碧山水；搭梭→新刻 KOSSU 当代应用；其余 13 类为示意肌理）。
- **02 千年织造**（`HistoryScene.jsx`）：参考 `reference/截图.webp`——米白暖地、左上大标题、上半椭圆三股丝线弧轨（刻度 + 菱格带）、五期节点（唐/宋/元/明/清）沿弧分布、选中位于顶点并放大 + 金环光晕，节点为程序织出的「时代团花」圆章（`engine/eraEmblem.js`：唐菱格 / 宋折枝团花 / 元金云 / 明凤尾 / 清团花）叠时代大字；拖动（指针）带吸附、← → 键与两侧按钮、底部菱形 dots；下方内容面板左右两栏（时期/年代、定位句、概述、历史背景/发展情况/工艺与风格、关键词标签；右栏代表作品图可放大、缩略图切换、《摹…》两张作延伸观看、其余代表作品文字列表；元期无授权图以团花 + 文献呈现）。内容出自 `data/historyEras.js`（history.md / masterpieces.md / masters.md）。
- **03 当代新生**（`TodayScene.jsx`）：① 当代缂丝发展地图：暖纸底 + 中国省级边界（`data/chinaGeo.js`，阿里云 DataV GeoAtlas 简化投影，含南海诸岛小图与九段线；主图 viewBox 0 0 625 375），9 城 14 点位（苏州/北京簇点带数字），长三角 5 城用引线错位防重叠；类型筛选（全部 14 / 研究保护 2 / 传承生产 6 / 品牌跨界 6）；点击城市/簇点 → 右侧详情（城市点位切换、类型、机构、代表人物、当代创新实践、详细介绍、图片 + 图注 + 图源外链、资料来源逐条外链）；下方四条空间线索、按城市浏览、「资料说明与边界」折叠（5 条边界 + 图片版权说明）；底图注「仅供展览示意，正式发布以标准地图服务为准」。② 纪录片《经纬流年》玄黛影院区：项目封面 16:9 + 右下「播放影片 · 6:40」、简介、四位受访者文字介绍（谈水娥/刘修明/刘子浩/范炜焱）、素材位说明；播放打开影院层 `<video controls>`（`public/media/jingwei-liunian.mp4`，720p 网页版约 64MB，原片 814MB 4K HEVC 在资料包内），打开/关闭派发 `jw:media` 事件令 `MusicDock` 压下并恢复。③ 未来展望：四条方向 + 收束句「千年前，一梭一线织成寸锦；今天，这根线交到你手里。」+「走进时空工坊」按钮（切到 04 Tab）。
- **04 时空工坊**（`WorkshopFlow.jsx`）：旧 `EntryScene`（门厅）→ `WorkshopScene` → `WorkbenchScene` → `CardScene` 原样保留；仅 `LessonWeave`/`LessonSides` 增加 `embedded` 属性（隐藏「下一课」、kicker 改「探索织造原理」），默认行为不变；`WorkbenchScene` 的 `?lesson=2|3` 仍有效。
- **技术取舍**：未引入路由库、GSAP、地图库或图表库；新场景 `React.lazy` 分包；新板块样式按场景独立 CSS（`site.css` / `intro.css` / `discover.css` / `history.css` / `today.css`）。

## 设计决策与用户反馈时间线

1. 初版方案：概念「光从经纬之间透出来」、六主色纪律（缂金只作线、朱砂只作印）、直角、不用卡片阴影；获认可。
2. 入口 v1→v2：印文改「缂影传心」；主字从思源宋体换汇文明朝体（子集化自托管）；色块马赛克改为逐丝线丝织感；加光丝（后被否）。
3. 入口 v2→v3：去掉波动光丝；主光缝随布弯折、布面垂坠位移、缝两侧错位与受光边口。
4. 工坊：入场改「逐块柔焦+光晕扩散」慢节奏；文案改古风并加入「入坊所见」+ 织女三句生活化求助；织女另绘原创剪影、三朝服饰区分；去除屏上注记。
5. 工作台：全面改细——逐丝线纹理引擎、梭拖 4 缕丝；正反面改装裱团扇（100×100 丝线、锦边、木框流苏、3D 翻转）；DIY 改 120×142 丝线 + 木卷轴 + 逐行织造；第一课加入小缂丝机木机模型。
6. 作品卡：卡面改米白底并整体换墨字配色；去掉「原创数字纹样」注记；加随机题句（竖排两列 + 可换一句）；题签页加对应织女评语。
7. 收尾：加全站配乐（Otomusu，首次手势淡入、右下开关）；整理本进度文档。
8. 2026-12-20 作品精修（按反馈）：作品产出太粗糙 → 参考 `reference/团扇.png` 的纹样与精细度做丝状纹理与打光差别；纹样参考真实国画花鸟重做，折枝花枝不合理 → 重画为梨花栖禽；要求 3D 空间打光感；作品卡去掉作品旁一圈绿框。
   - 渲染：`silkTexture.js` 加 `shade` 浮雕打光（主光、柔光带、暗角、冷调），平纹明度拉近去棋盘格；丝线加细（DIY 240×285、团扇 240×240）。
   - 纹样：新增 `engine/patternArt.js`（矢量工笔 → 色格 + 明暗两层 → 按经纬抽样），`data/motifArt.js` 五个画稿、`data/fanArt.js` 团扇画稿；构图改为等比例区域抽样，对影铺满、团簇右下小纹改水平镜像（不颠倒）。
   - 团扇：改为暖缃金丝地 + 荷花荷叶 + 双锦鲤 + 浮萍，去掉旧织锦菱格边。
   - 作品卡：删深黛青装裱底，织片直落米白卡面（暖白衬底 + 落影 + 淡墨线 + 外细金线）。
   - 开发：`WorkbenchScene` 支持 `?lesson=2|3` 直达；新增 `tools/shoot_art.py`。
9. 2026-12-20 新站结构改版（依 `新网页结构设计要求.md`）：用户确认 ① 历史时间轴改**五节点**（唐 → 宋 → 元 → 明 → 清）；② `reference/缂丝历史/` 全部图片与资料包 14 张新闻图均可上站（注明图源/收藏机构）；③ 纪录片视频同意转码；④ 导航右侧只放「关于本展」；⑤ 地图要求「标准地图轮廓」→ 采用真实省级边界数据（阿里云 DataV GeoAtlas，含南海诸岛小图）替代自绘示意轮廓，页面与关于浮层注明底图来源与审图号事项；⑥ 再访开场缩短 1.7s 自动进站；⑦ 旧入口改为时空工坊门厅；⑧ 参考截图 `reference/截图.webp` 用于千年织造版式（半环弧轨 + 顶点选中 + 下方内容）。实施中：新板块浅色按钮改用 `.btn-paper`；`ZoomViewer` 修复平移 state 命名错误；`SiteShell` 保留工坊开发参数不被 URL 同步清掉；历史团章字下加径向暗晕提升可读性；地图南海小图移到左下、上海等标注不再被遮。

## 文化准确性（写新文案前必读 `docs/cultural-facts.md` 与 `kesi-craft/`）

- 已核实 22 条（F01–F22）+ 待核实 7 条（P01–P07）；界面文案只用已核实条目。
- 术语纪律：正名「缂丝」；正式表述「通经回纬」（可并注「通经断纬」）；「搭梭」「掼缂」「勾缂（构缂）」「子母经 ≠ 双子母经」；不透缂创制于清代（不能写成自古两面一致）；不是所有色界都有水路。
- 艺术想象标注：因用户要求屏上注记已隐藏；织女 SVG 保留 `aria-label`；记录在台账。所有纹样均为原创数字纹样（非文物摹本）；参考图只读不上站；织女参考图（AI 生成）未采用。

## 素材与授权一览

| 素材 | 位置 | 来源 / 授权 |
|---|---|---|
| 汇文明朝体（子集 3.3MB） | `src/assets/fonts/huiwen-mincho-subset.woff2` | `@fontpkg/huiwen-mincho-gbk` TTF 子集化；作者特里王授权可免费用于印刷/显示/嵌入/转发、可随软件套装销售、不可单独转卖 |
| 思源宋体 Variable / 霞鹜文楷 / Cormorant Garamond | npm | SIL OFL 1.1 |
| 配乐《蓮池に舟を浮かべて》 | `public/music/lotus-pond.mp3` | Otomusu（https://otomusu.com/，曲目页 2026/11/30）免费商用、可加工、署名任意、允许网站使用；不可作为素材再分发 |
| 入口织物、团扇、纹样、缂丝机、织女、布景、作品卡 | 全部程序绘制 / 原创 SVG / 原创矢量画稿 | 项目原创（`reference/团扇.png`、`reference/缂丝历史/*` 只作设计参考，未上站） |

## 自检记录（最近）

- 2026-12-20 新站改版：`npm run build` 通过（约 7s，新增 `chinaGeo.js` 约 280KB 与懒加载分包）；`shoot_site.py` 全流程无报错、无控制台错误（s01–s34：开场五幕/首次/再访短版自动进站/认识缂丝三屏/原理台两课/赛博画廊切换与索引/千年织造五期/当代地图、苏州、乌鲁木齐、筛选、纪录片区、视频层（6:40 播放中）、展望/工坊门厅、入坊、切 Tab 保活/关于本展）；`check_extra`：减少动态开场直接显示「进入展览」、放大查看与缩放 125%、1280×720 下 Discover/Gallery/History/Today 布局、画廊拖动（13/17）、画廊图放大、历史拖动（02/05）均正常。回归：`shoot_workbench.py` 通过（三课 → 团扇 → DIY → 作品卡 → 导出 PNG 4.58MB）；`shoot_workshop.py` 三期通过；`shoot_entry.py` 通过。字体子集重建：chars=3975 → 3.38MB。
- 2026-12-20 精修后：`npm run build` 通过（约 1.7s）；`shoot_art.py` 无报错（团扇正/背面、五纹样、套色、对影/团簇全部出图）；`shoot_workbench.py` 全流程通过（第一课→团扇→莲花玄金独幅 2040 梭→成匹→题名「月下清塘」→换题句→导出 1600×2240 PNG 约 4.6MB），无控制台报错。逐图目检：团扇「莲塘游鲤」纹样与精细度贴近参考图；五纹样有明暗晕染与左上受光；作品卡无绿框。
- `npm run build`：通过（约 0.7–1.3s；产物 dist 约 17MB，主要是中文字体分片 + 4MB 配乐）。
- `shoot_workbench.py`（工作台三课 → 改题名「月下清塘」→ 换题句 → 导出）：通过，导出 `经纬之间-月下清塘-XXXX.png`（1600×2240，约 4.3MB）；无控制台报错。
- `shoot_workshop.py`：三期全流程通过，无报错。
- 配乐专项：音频文件有效（duration 169.2s，error=null）；首屏未交互时 paused=true；点击入坊后开始播放并淡入（vol 0→0.36）；点开关暂停（vol→0、标签「配乐 · 关」），再点恢复；无报错。
- 遇到并已修复的坑：入口正弦查找表用了小数下标返回 undefined → 画面发黑；工坊评语块里织女剪影被 `.weaver` 全局高度撑大 → 用 `.card-voice .card-voice__figure` 固定 53×112；自检脚本对零高度水平 `<line>` 不可点 → 改为按坐标点击；otomusu 单连接下载很慢（~12KB/s）→ 用 10 段并行 Range + curl 下载再拼接（中途一次并行 Node 版失败留下全零文件，已重下校验）。
- 后台进程提醒：dev server 若仍在跑（旧会话 PID），改动经 Vite HMR 自动生效；重启看门狗任务时注意 `vite:command-lock` 可能提示已有实例。

## 已知取舍 / 待办

- **真实照片槽位为空**：`public/images/real/` 尚未放真实缂丝正反面照片；现正反面为「透缂」原理示意（团扇）。拿到授权照片后可在第二课加「实物对照」。
- `src/scenes/Vestibule.jsx` + `vestibule.css`：早期占位场景，已无引用；按红线未删，可择机清理（需用户同意）。
- 配乐为单曲循环；若日后要分场景配乐，可在 `MusicDock` 加切曲逻辑（注意仍受 Otomusu 条款约束）。
- 汇文明朝体子集只含 GB2312 一级常用字 + 源码用字：新增界面文案若出现生僻字需重跑 `tools/build_font_subset.py`（Canvas 卡面已有思源宋体回退，DOM 文案回退到系统宋体）。
- 响应式：桌面为主（≥1280 体验最佳）；2026-12-29 已完成 ≤760px 手机端逐屏适配（390 / 360 宽自检通过）：顶栏两行（`--nav-h: 98px`）、触控目标 ≥44px、`body:has(浮层)` 隐藏配乐开关；平板 768–1100 宽沿用堆叠布局。
- 无后端、无分享短链；作品不持久化（刷新即回到入口，配乐开关偏好除外；入坊上一期记在 sessionStorage）。
- 性能：入口首帧逐像素织物在 1.5×DPR 下约 0.1–0.4s；DIY 换色重建纹理约 0.1s；如需进一步提速可把 `renderSilkCanvas` 放到 Web Worker 或缓存变色。
- 待核实：P01–P07（见 `docs/cultural-facts.md`），尤其是织女服饰细节与「承空视之」原始出处。

## 下一步可做（建议）

1. 真实缂丝照片到位后，第二课加正反面实物对照与来源标注。
2. 文案/纹样扩充：更多 DIY 纹样（如鱼、鹤、山水小景）与更多题句；为工作台加一个「自由绣稿」？——须继续遵守「只用已核实事实」。
3. 体验：作品卡加「重新命名后保存历史作品列表」（localStorage）；分享文案生成。
4. 工程：把 `Vestibule` 清理（先问用户）；拆分 `workbench.css`；为 `weave.js` / `motifs.js` 加最小单测（node --test）。
5. 部署前：确认字体、配乐署名（页脚或说明页）、Otomusu 条款与汇文明朝体授权的公开引用方式。

## 变更日志

- 2026-12-19　完成阶段一至五；入口、工坊、工作台、作品卡多轮按反馈改版；接入配乐；创建本进度文档。
- 2026-12-20　作品精修：丝织引擎立体打光；五纹样改工笔花鸟矢量画稿（折枝改梨花栖禽）；团扇参照参考图重画「莲塘游鲤」；DIY 升 240×285、团扇 240×240；作品卡去除绿框。
- 2026-12-20　新站结构改版：开场动画五幕 + 顶栏四 Tab；01 认识缂丝（是什么 + 赛博画廊 17 技法 + 原理台复用两旧课）；02 千年织造（五期环形时间轴，按 `reference/截图.webp` 版式）；03 当代新生（DataV 边界中国地图 + 14 点位/49 来源 + 纪录片 720p 影院区 + 未来展望）；04 时空工坊原样保留（旧入口作门厅）；字体子集重建；新增 `tools/shoot_site.py`。

### 2026-12-20 第二轮反馈修订（新站）

1. **顶栏指示器对位**：金线指示器是 `.topnav__tabs` 的子元素，原按整个顶栏测量导致整体左偏一个字标宽度；改为相对 tabs 容器测量，并加 ResizeObserver + `document.fonts.ready` 复测，四 Tab 下金线均与所选 Tab 居中对齐。
2. **01 / 03 滚动浮现**：新增 `components/site/Reveal.jsx`（IntersectionObserver，root 为 `.disc__view` / `.tab-panel`，一次性 `is-in`；跳滚越过的元素也立即显示；`prefers-reduced-motion` 直接显示）。认识缂丝（首屏两栏、四则、两条根因、对比表头与各行、原理标题与两入口、非遗）与当代新生（页头、筛选、地图、详情、线索、城市、纪录片海报与正文、展望四栏与收束）均按组错峰浮现（每项 60–180ms 递进，CSS 0.7–0.85s `--ease-tension`）。
3. **取消故宫专题统计一节**：删除 `dw-stats`（1,300+ 年 / 17 类 / 5 位名匠 / 28 件、28 件点阵、高峰序列）及 `discover.js` 中 `DISCOVER_STATS / WORKS_BY_ERA / PEAKS` 与相关 CSS。
4. **探索织造原理入口改小图标**：去掉边框卡片，改为两行编辑式入口——小图标（自绘 SVG：小缂丝机 / 翻面团扇）+ 名称 + 一行说明 + 「展开演示 ↗」，细线分隔。
5. **减少「卡片 + 横线 + 渐变」**：亮场背景改平涂素纸（仅极淡竖经线纹）；地图右栏详情去掉边框卡片改编辑式左细线栏；类型筛选 / 城市切换 / 城市浏览改文字下划线式；点位图、历史作品图去掉边框底盒仅留落影与底色；技法轮盘节点去掉描边方框改为悬空文字 + 菱点，选中项文字更亮 + 金色下划线；环心标签与「放大看纹理」去盒；表格缂丝列去渐变底改左侧金细线；非遗块去底色只留左细线；纪录片播放按钮改下划线文字式、海报去边框；删除 `film__note` 注释（及影院层中的「网页压缩版 · 720p」）。
6. **千年织造改版**：布局改为**上方知识面板 + 下方面向正面的 3D 透视环形时间轴**（投影：θ=62°、焦距 1100、R=500、轮心贴底，`x=CX+R sin a·k`、`y=CY−R cos a·cosθ·k`、`k=F/(F−z)`；近侧节点更大更亮、远侧略小略模糊，选中 1.32× 位于弧顶）；顶部标题改为上下两行（kicker + 标题），dots 与计数移到右上；作品图改为贴合图片的按钮、缩略图去盒改下划线选中；**元代图片已补**：`reference/缂丝历史/缂丝八仙同轴（元）.jpg` → `public/images/history/yuan-baxian.jpg`，入 `historyEras.yuan.works`（缂丝八仙图轴 · 元 · 100×45 厘米 · 清宫旧藏，原藏御书房），plates 余东方朔偷桃图、紫汤鹅戏莲片、缂丝花卉。
7. **技法画廊对外表述**：「知识库所记代表作品」→「专题所记代表作品」；木梳戗 / 勾缂 / 搭梭中的「知识库」改为「专题」；对比表出处去掉内部文件路径改「故宫博物院『一寸缂丝一寸金』专题（术语与技法）」；「关于本展」去掉「专业知识库」措辞；全站界面文案不再出现「知识库 / kesi-craft / *.md」（脚本遍历 17 技法详情核验无残留）。
- 自检：`npm run build` 通过（4.9s）；`shoot_site.py` 无报错；`check_final.py`：滚动半程可见浮现过渡、文字审计通过、纪录片注释已去除、无报错；截图 `r01…r06` 复核新布局与元代配图。`CLAUDE.md` 已解除占用并同步。

### GitHub Pages 部署准备（2026-12-20，待 GitHub 登录后完成推送）

- **适配改动**：`vite.config.js` 原已 `base: './'`；新增 `src/engine/asset.js`（`asset(path)` → `BASE_URL + path`），历史/技法/地图/纪录片/首页大图等全部 `public/` 资源改为经 `asset()` 引用；`index.html` 图标改 `%BASE_URL%favicon.svg`；`MusicDock` 原本即用 `BASE_URL`。构建产物可同时跑在域名根目录与 `/仓库名/` 子路径。
- **子路径实测**：`dist` 复制到 `.cache/gh-pages-test/between-warp-and-weft/` 以 `python -m http.server` 托管，Playwright 访问 `http://127.0.0.1:4199/between-warp-and-weft/`：标题、字体（Huiwen）、首页大图、赛博画廊真迹图、历史五期图（含元八仙图轴）、地图图片、纪录片视频（readyState 4 / 时长 400s / 播放中）、工坊门厅画布全部正常，无 404、无控制台错误。
- **仓库准备**：`.gitignore` 追加排除 `reference/`、`当代缂丝发展资料包/`（含 815MB 4K 原片）、`claude/`、`新网页结构设计要求.md`、`~$*`；新增 `.gitattributes`、`README.md`、`.github/workflows/deploy.yml`（push main / 手动触发 → npm ci → build → configure-pages → upload-pages-artifact → deploy-pages）。敏感信息扫描（token/密钥/私钥/个人路径/邮箱）无命中。本地 `git init -b main`，首提交 `4f12257`：137 个文件约 83MB，最大单文件 `public/media/jingwei-liunian.mp4` 63.8MB（< GitHub 100MB 单文件上限）。
- **阻塞项**：本机无 GitHub 登录凭据（`gh` 未安装、无 SSH 密钥、Git Credential Manager 未存 github.com 凭据、无 GITHUB_TOKEN），因此**尚未创建远程仓库、未推送、未启用 Pages**。需用户登录/授权后继续（见回复中的两种方式）。预计网址：`https://<GitHub 用户名>.github.io/<仓库名>/`。

### GitHub Pages 部署结果（2026-12-20，已上线）

- 仓库：`https://github.com/QueenieAqr/between-Warp-and-Weft`（用户已设为公开，经再次扫描：无 API Key / token / 私钥 / 邮箱 / 个人目录；仅 `CLAUDE.md` 与本文档含通用路径 `C:\Program Files\nodejs`）。
- 已推送 `main`（本地提交 `4f12257`、`0ef36dc`），Pages 以 **GitHub Actions** 方式启用（`build_type: workflow`，强制 HTTPS），Actions 工作流 `Deploy to GitHub Pages` 运行成功（build + deploy 全绿）。
- **线上网址：https://queenieaqr.github.io/between-Warp-and-Weft/**
- 线上验证（Playwright，2026-12-20）：首访显示开场动画、跳过进入 01 认识缂丝；字体（汇文明朝体）、首页《莲塘乳鸭图》、赛博画廊真迹图（长短戗）、千年织造元代《缂丝八仙图轴》、当代地图点位图、纪录片视频（readyState 4，时长 400s，可播放）、配乐音频（169s 起播）、时空工坊门厅画布与「入坊」按钮全部正常；**无 404、无控制台错误**。国内网络首次冷加载懒加载分包与字体较慢（约 10 秒），之后切换板块正常。
- 更新方式：本地改动后 `git add -A && git commit -m "说明" && git push`，Actions 自动构建部署（约 1–2 分钟）；或在仓库 Actions 页手动 Run workflow。
- 注意：`public/media/jingwei-liunian.mp4` 约 64MB，超过 GitHub 50MB 推荐值（未超过 100MB 硬限制），推送时会有 warning，不影响部署。


### 2026-12-29 首页预告 + 出处标注 + 标准地图 + 手机适配

**1. 纪录片预告版与首页入口**
- 资源：`public/media/jingwei-liunian-trailer.mp4`（18.1MB，1280×720 H.264 + AAC，1:28.5）由资料包 `当代缂丝发展资料包/纪录片/预告版经纬流年.mp4` 以 ffmpeg `-c copy -movflags +faststart` 无损封装复制（未重编码）；`data/documentary.js` 新增 `trailerSrc / trailerDuration: '1:29' / videoDuration: '6:40' / source`。
- 共用影院层：`components/site/CineModal.jsx` + `cine.css`（`<video controls autoPlay playsInline>`、加载时显示时长、ESC/关闭、聚焦返回、打开时派发 `jw:media` 压下配乐并隐藏 `MusicDock`；手机端标题/关闭按钮重排）。`TodayScene` 旧内联影院层移除，正片与预告片共用；`FilmSection` 新增「先看预告片 · 1:29」下划线按钮与来源行。
- 首页入口（`DiscoverScene` 的 `WhatIsKesi`）：首屏按钮组第三个 `.btn-paper--film`「纪录片预告 · 1:29」（深墨底练丝字 + 缂金三角，无需滚动即见）；首屏下方 `HomeFilm` 玄黛影院带 `.dw-film`（左 16:9 项目封面 + 大播放按钮，右「经纬流年」大标题、主题句、简介、金框播放按钮与「正片 6:40 · 可在当代新生观看全片」、出处行）。两者均打开预告片 `CineModal`。

**2. 原始出处标注**
- `data/discover.js`：`heroCaption.source` 改为「原始出处：上海博物馆藏 · 图片据项目所提供参考图，原始版权归上海博物馆所有」；新增 `DPM_TOPIC`（含链接）与 `PACKAGE_SOURCE`。`DiscoverScene` 放大层传 `credit` 修正原 fallback 文案；对比表依据与非遗出处加链接。
- `data/techniques.js`：4 幅配图 `credit` 改为「原始出处：××藏 …」（搭梭 KOSSU 图加原文 `url`）；`TechniqueGallery` 图注区渲染原文链接、放大层使用同一 `credit`，底部说明补全文字/图片/程序示意三类出处。
- `data/historyEras.js`：14 幅作品图各加 `credit`（原藏机构/拍品 + 所提供参考图说明）；`HistoryScene` 图注下显示 `.hs__credit`、放大层拼接 `note + credit`、缩略图延伸图用自身 `credit`；时代出处行附专题原文链接。
- `TodayScene`：图注外链前缀由「图源」改「原始出处」；地图右下角新增 `.map__approval` 审图号徽标，图下 `.map__note` 改静态说明并加数据来源链接；`contemporarySites.js` 的 `boundaries` 首条改为地图底图与审图号说明。
- `documentary.js`：新增 `source`（本项目拍摄制作 · 素材出自《当代缂丝发展资料包》纪录片文件夹（正片 6:40、预告版 1:29）），用于首页影院带、预告片影院层与「当代新生」纪录片区。
- `AboutDialog`：「资料与出处」重写为分项：文字资料（故宫专题链接 + 资料包）、历史作品图片（各收藏机构）、当代点位图片（各媒体/机构，逐图注明原文）、地图（天地图 GS（2024）0650号 + 送审提示）、程序绘制与原创图像、纪录片、配乐与字体；并在「展览怎么看」提到首页可先看 1 分 29 秒预告片。`site.css` 增加 `.about__body a/b` 与各出处链接样式。

**3. 标准地图底图（带审图号）**
- 数据：天地图「行政区划可视化」页面（`https://cloudcenter.tianditu.gov.cn/administrativeDivision`，页面标示「审图号：GS（2024）0650号」、数据更新时间 2026 年 10 月）。经其公开可视化接口 `/api/portal/region/map?gb=156000000&level=2` 取得省级数据（pako/gzip 压缩的 4 字节偏移整数编码 JSON），解码得 GeoJSON：42 个要素 = 34 个省级 MultiPolygon + 8 组 MultiLineString 境界线（其中 156990000 含 10 段南海线段），共约 7.5 万点。官方「下载数据」按钮需登录，本页使用同一可视化接口返回的公开数据。
- 生成：`tools/build_china_geo.py`（输入 `.cache/region_2.json` 不入库）→ `src/data/chinaGeo.js`（约 710KB）：沿用投影 x=(lon−73)×10、y=(54.5−lat)×10、保留 0.1 单位；导出 `CHINA_PROVINCES`（原 `adcode/gb/name/d`）与 `CHINA_BOUNDARY_LINES`（`gb/name/d`）；审图号与出处常量移至 `data/mapSource.js`（避免「关于本展」主包引入整份边界数据）。
- 渲染：`TodayScene` 省级面改 `fillRule="evenodd"`（保留洞），境界线以细墨实线绘制（含十段线），南海诸岛小图同样绘制省面 + 境界线；新增透明热区圆 `.map__hit`（r=15，便于手机点选）、`.map__label/.map__count/.map__dot` 类以便手机放大文字与圆点。审图号以「审图号：GS（2024）0650号」显示在图面右下角（`.map__approval`），图下注明底图名称、审图号、更新时间、叠加标注说明与送审提示。诚实口径：底图为投影重绘且叠加点位/文字，不宣称「无修改」，公开正式发布前须送审。

**4. 手机端（≤760px）适配**
- 全局：`index.html` viewport 加 `viewport-fit=cover`；`tokens.css` 手机端 `--nav-h: 98px; --pad-x: 16px`；`base.css` 手机端 `-webkit-text-size-adjust`、`touch-action: manipulation`、`.btn-line` 最小 50px 高、隐藏旧 `WarpIndex`。
- 顶栏（`site.css`）：≤760px 两行——上行品牌印/字标 + 「关于本展」（44px 高），下行四 Tab 等宽（每个约 90px × 48px）；编号与英文隐藏；金线指示器仍相对 tabs 测量。
- 认识缂丝（`discover.css`）：子导航两分卷等宽 48px；首屏按钮竖排通栏；首页影院带单列、播放按钮通栏；四则改单列；对比表 `dw-table` 隐藏，新增 `.dw-compare__cards` 纵向分组卡（每工艺：微图标 + 名称 + 三轴说明）；赛博画廊舞台 440px、节点字号缩小、按钮 44px、隐藏拖动提示、谱系索引按族分行、每项 40px 高；原理台顶栏换行、分卷通栏、主体可滚动、`LessonWeave/LessonSides` 采用既有 ≤1100 堆叠；放大层工具按钮 44px、标题/图注分行。
- 千年织造（`history.css`）：时期 dots 整行均分、44px 高；面板单列、字段标签列 64px 不换行；环形时间轴 224px、单幅作品图最高 36vh、两侧箭头 44px。
- 当代新生（`today.css`）：统计行换行；筛选/城市切换/按城市浏览 44px 高；地图竖向排布、图下说明改静态段落、SVG 标签字体增大（12px）、圆点与热区放大；详情栏无内滚；纪录片海报播放按钮 44px、两按钮通栏；未来展望单列、按钮通栏。
- 时空工坊（`entry.css` 既有窄屏 + 新 `workshop.css` / `workbench.css` / `card.css` 追加）：门厅沿用画布窄屏模式（全幅织物 + 遮罩 + 竖题名）；工坊织女高 32vh、隐藏横穿文字的布景线描、步骤切换自动将任务区滚入视口、问答选项 48px 高；工作台三课沿用既有堆叠；作品卡操作区通栏、换句/链接 44px 高；配乐开关 44px 高并在任意浮层打开时通过 `body:has(...)` 隐藏。
- 自检：390×844 与 360×740（移动模拟、触屏）下 `document.documentElement.scrollWidth === innerWidth`；顶栏/子导航/影院带均无横向溢出；工坊 → 工作台三课 → 作品卡 → 导出 PNG 全流程通过；手机端主面板 <40px 高按钮审计为空。

**5. 新增/变更文件**：`src/components/site/CineModal.jsx`、`src/components/site/cine.css`、`src/data/mapSource.js`、`tools/build_china_geo.py`；变更 `DiscoverScene.jsx`、`TodayScene.jsx`、`HistoryScene.jsx`、`WorkshopScene.jsx`、`TechniqueGallery.jsx`、`AboutDialog.jsx`、`documentary.js`、`discover.js`、`techniques.js`、`historyEras.js`、`contemporarySites.js`、`chinaGeo.js`、`public/media/jingwei-liunian-trailer.mp4`、`index.html`、`tokens.css`、`base.css`、`site.css`、`discover.css`、`history.css`、`today.css`、`workshop.css`、`card.css`、`music.css`、字体子集（chars=3976 → 3.38MB）。

**6. 自检记录（2026-12-29）**：`npm run build` 通过（约 8s；TodayScene 分包约 748KB，含新版 `chinaGeo` 710KB）；`shoot_site.py` 无报错；`shoot_workbench.py`（导出 PNG 4.58MB）、`shoot_workshop.py`（三期）、`shoot_entry.py` 无报错；桌面 1440/1280/768 与手机 390/360 截图逐屏目检；预告片 `<video>` 在桌面与手机均 `readyState=4`、时长 88.5s、可播放；文案扫描无「知识库 / kesi-craft / *.md / reference/ / DataV / 非标准地图」残留。
