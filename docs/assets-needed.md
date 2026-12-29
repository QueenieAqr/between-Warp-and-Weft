# 素材清单与状态

## 现有参考素材（reference/，只读，不上站）

| 位置 | 内容 | 状态与用法 |
|---|---|---|
| `reference/织女/…png` | 国风织女剪影（墨色 + 朱红飘带，白底，带「即梦AI」水印） | **AI 生成参考图，不采用、不上站**（用户已决定另绘）。`WeaverFigure.jsx` 为原创矢量剪影，只取其「墨色人物 + 朱红飘带」的气质方向；三套服饰为艺术想象 |
| `reference/通经断纬.jpg` | 缂丝微距：竖向经线肋纹、横向色块纬线、阶梯状色界与细缝（来源水印：小红书） | 仅作织物肌理与配色参考；版权归原作者，不上站 |
| `reference/缂丝机/*` | 小型水平缂丝机、木机线描图、南宋工房想象图 | 仅作结构参考。第三阶段工坊场景为原创 SVG/CSS 绘制；「工房」图为 AI 风格想象图，不直接使用 |
| `reference/缂丝梭/*` | 三枚木梭绕橙/白/绿丝线 | 参考梭的造型与丝线色；入口与工作台的梭为程序绘制 |
| `reference/缂丝作品/*` | 展览现场与服饰照片（小红书截图） | 版权归原作者，不上站 |

## 需要用户提供的真实素材（暂缺）

| 槽位 | 规格建议 | 当前处理 |
|---|---|---|
| 正反面实物照片 | 同一件缂丝作品正面、背面各一张，光线均匀，≥ 1600px；附作品名、年代、拍摄者/授权方 | `public/images/real/` 预留，界面只做「工艺原理示意」并标注 |

## 配乐

| 项 | 内容 |
|---|---|
| 文件 | `public/music/lotus-pond.mp3`（4,061,455 字节，MP3 44.1kHz，2:49，ID3 头正常） |
| 曲名 | 《蓮池に舟を浮かべて》（莲池浮舟）——中华风纯音乐，二胡、古筝、笛子，治愈 / 空想，首尾和弦接近、适合循环 |
| 来源 | Otomusu（オトムス）曲目页 `https://otomusu.com/2026/11/30/蓮池に舟を浮かべて/`，音频 `https://otomusu.com/audio/蓮池に舟を浮かべて.mp3`，公开日 2026-11-30 |
| 授权 | Otomusu 利用规约（`https://otomusu.com/5-2/`）：免费、免注册；商用 / 非商用均可；明确列明可用于「Webサイト・ブログ・SNS・広告…」；可剪辑、循环、淡入淡出、调音量；**署名任意**（示例：`音楽：Otomusu（https://otomusu.com/）`） |
| 限制 | 不可把素材本身（含加工版）当作素材再分发、售卖或收录进素材集；不可把「曲子本身」当主要内容的作品发布；不可登记到音乐发行 / Content ID；不可声称自制。本站仅作为网站内背景配乐使用，符合规约。 |
| 制作说明 | 站方注明素材以生成 AI 技术辅助制作，由管理人筛选、编辑、调整 |
| 本站署名位置 | 右下角配乐开关的 `title` 属性；`docs/progress.md` 与本表；若公开发布，建议在说明页 / 页脚补一行「配乐：Otomusu（https://otomusu.com/）」 |
| 下载备注 | 单连接限速约 12KB/s，本次用 10 段并行 Range 请求下载后按序拼接（`.cache/music/` 为临时目录，可删） |

## 自托管字体

| 用途 | 来源 | 许可 |
|---|---|---|
| 主字 · 汇文明朝体 | `@fontpkg/huiwen-mincho-gbk` 的 TTF，经 `tools/build_font_subset.py` 子集化为 3.3MB woff2，置于 `src/assets/fonts/` | 作者特里王：可免费用于印刷、显示、嵌入、转发，可随软件套装销售，不可单独转卖字体文件 |
| 重字 · 思源宋体 | `@fontsource-variable/noto-serif-sc` | SIL OFL 1.1 |
| 叙事字 · 霞鹜文楷 | `lxgw-wenkai-webfont` | SIL OFL 1.1 |
| 西文/数字 · Cormorant Garamond | `@fontsource/cormorant-garamond` | SIL OFL 1.1 |

## 程序生成素材（无外部文件）

- 入口织物、光缝、梭、透光纹样、光丝：Canvas 2D 绘制（`src/engine/fabricMotif.js`、`src/engine/fabricRenderer.js`）
- 经线索引、印：HTML/CSS/SVG
- 工坊：织女剪影（`components/workshop/WeaverFigure.jsx`，原创矢量）、三期布景（`SceneBackdrop.jsx`，原创线描）、机上三事交互（`TaskWarpWeft` / `TaskShuttle` / `TaskQuiz`）
- 工作台：丝织纹理引擎（`engine/silkTexture.js`：逐丝线渲染、立体明暗打光、经线底子）、纹样工笔画稿引擎（`engine/patternArt.js`：矢量路径 → 色格 + 明暗两层 → 按经纬抽样）、小缂丝机（`LessonWeave.jsx` 内原创 SVG 木机，参考 `reference/缂丝机/小缂丝机模型` 的结构）、团扇（`LessonSides.jsx` + `data/fanArt.js`：原创矢量工笔「莲塘游鲤」240×240 丝线扇面 + 扇框/柄/流苏；`reference/团扇.png` 仅作纹样与精细度参考，画稿为本项目原创、未使用参考图文件）、五组原创纹样与三种构图（`data/motifs.js` + `data/motifArt.js`：牡丹 / 莲花游鲤 / 燕尾蝶 / 如意祥云 / 梨花栖禽，取意传统国画花鸟，均为原创数字纹样、非文物摹本）、十色线盘与六套套色（`data/threads.js`）、分梭逻辑（`engine/weave.js`）
- 作品卡：整张卡片为 Canvas 程序绘制（`engine/exportCard.js`：米白卡面、印章、字标、竖排题名与题句、档案条目、干支编号、1600×2240 导出）；织片复用 `silkTexture.js` 现算纹理；题句库 `data/verses.js`、织女评语 `data/voices.js` 均为原创文本

## 新站结构新增素材（2026-12-20）

| 素材 | 位置 | 来源 / 授权 / 说明 |
|---|---|---|
| 历史作品图 × 20 | `public/images/history/`（由 `reference/缂丝历史/` 复制改名；含 2026-12-20 用户补充的 `yuan-baxian.jpg` ← `缂丝八仙同轴（元）.jpg`，已用于元代代表作品《缂丝八仙图轴》） | 用户提供参考图并确认可上站；原始版权归各收藏机构所有，界面图注注明名称/年代/收藏机构（依所提供文件名）；2026-12-29 起每幅已展示作品图下方与放大层另标「原始出处：××藏 · 图片据项目所提供参考图，原始版权归××所有」。含《摹沈子蕃梨花双鸠》《摹崔白三秋图》《寒食帖》《拟白石旧游图》《拟陈之佛寒月孤雁》《老子青牛》《和服腰带（局部）》等来历/性质未详者，图注只作中性名称并标「所提供资料未注年代与藏地，仅作延伸观看」；`tang-mirror.jpg`（錾金背花鸟菱花镜，非缂丝）已复制但未作缂丝代表作品使用。 |
| 当代点位图 × 14 | `public/images/today/`（由资料包 `图片资源/` 复制改名） | 资料包注明「图片版权归原作者、媒体或机构所有；用于研究性整理与索引」；界面逐图显示图注、图源/摄影与原文链接；公开正式发布前需复核授权。 |
| 纪录片封面 | `public/media/film-cover.jpg`（由 `当代缂丝发展资料包/纪录片/经纬流年-封面.jpg` 复制） | 项目自有封面（3840×2160，自带白色片名）。 |
| 纪录片网页版视频 | `public/media/jingwei-liunian.mp4`（约 64MB / 66,950,141 字节，H.264 720p + AAC 128k，6:39） | 由项目原片（4K HEVC 10bit，814MB，6:39，资料包内）用本地缓存的 ffmpeg 转码（`-vf scale=-2:720 -crf 25 -preset fast -movflags +faststart`），用户已确认可转码。源文件未改动。 |
| 纪录片预告版视频 | `public/media/jingwei-liunian-trailer.mp4`（约 18.1MB / 18,100,986 字节，H.264 Main 1280×720 30fps + AAC 70k，1:28.5，显示为 1:29） | 由资料包 `当代缂丝发展资料包/纪录片/预告版经纬流年.mp4` 用 ffmpeg `-c copy -movflags +faststart` 无损封装复制（未重编码），项目自有素材，用作首页纪录片预告入口与「当代新生」先看预告。源文件未改动。 |
| 中国省级边界与境界线数据（2026-12-29 更新） | `src/data/chinaGeo.js`（约 710KB，34 个省级面要素 + 8 组境界线，62,025 个点，投影为平面坐标）；`src/data/mapSource.js`（审图号与出处常量）；`tools/build_china_geo.py`（生成脚本） | 国家地理信息公共服务平台（天地图）「行政区划可视化」省级数据 `https://cloudcenter.tianditu.gov.cn/administrativeDivision`，页面标示审图号 **GS（2024）0650号**，数据更新时间 2026 年 10 月（局部数据更新）；经公开可视化接口取得并解码为 GeoJSON 后投影，未增删要素。页面图面右下角、图注、「资料说明与边界」与「关于本展」均标注审图号；点位/文字为叠加标注，仅供展览示意，公开正式发布前须按《地图管理条例》送审。原阿里云 DataV 边界数据已不再使用。 |
| 技法原理示意 × 13 / 时代团花 × 5 | 运行时 Canvas 生成（`engine/techniqueSwatch.js`、`engine/eraEmblem.js`） | 项目原创程序绘制（丝织纹理引擎 + 工笔栅格），界面明确标注「原理示意 · 程序生成，非文物照片」「原创数字纹样示意，不摹文物」。 |
| 时代团花 / 地图 / 图表 / 开场动画 / 赛博画廊视觉 | 运行时 Canvas/SVG/CSS | 项目原创。 |
| 汇文明朝体子集（重建） | `src/assets/fonts/huiwen-mincho-subset.woff2`（3.38MB，chars=3975） | 新增文案后重跑 `tools/build_font_subset.py`。 |
| 纪录片转码工具 | `.cache/ffmpeg2/node_modules/@ffmpeg-installer/win32-x64/ffmpeg.exe` | 开发期临时工具（仅缓存目录，未写入 package.json）；`.cache/ffmpeg` 为一次未完成的下载残留，可删。 |
