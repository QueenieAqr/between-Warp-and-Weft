// 版面 01 · 认识缂丝「缂丝是什么」的内容数据。
// 每条事实均出自 kesi-craft/（故宫博物院「一寸缂丝一寸金」专题）与 docs/cultural-facts.md，界面只展示已核实内容。

export const DISCOVER_HERO = {
  title: '认识缂丝',
  en: 'DISCOVER KESI',
  lead: '以本色丝为经，各色彩丝为纬，依纹样轮廓或色彩变化不断换梭、局部回纬织制图案——这就是「通经回纬」。成品只露纬丝，不露经丝。',
  heroImage: '/images/history/song-liantang.jpg',
  heroCaption: {
    title: '《莲塘乳鸭图》',
    meta: '南宋 · 朱克柔 · 上海博物馆藏',
    source: '原始出处：上海博物馆藏 · 图片据项目所提供参考图，原始版权归上海博物馆所有',
  },
}

// 资料出处（公开名称，界面上可点击）
export const DPM_TOPIC = {
  name: '故宫博物院「一寸缂丝一寸金——故宫博物院藏缂丝画精品展」专题',
  short: '故宫博物院「一寸缂丝一寸金」专题',
  url: 'https://www.dpm.org.cn/topic/onegold.html',
}
export const PACKAGE_SOURCE = '当代缂丝发展资料包（公开资料整理，检索与核实截至 2026-12-20）'

export const DISCOVER_FACTS = [
  {
    k: '正名',
    v: '缂丝',
    text: '正名「缂丝」，别称刻丝、克丝、剋丝，均为历史上的假借与俗写。《玉篇》释「缂，紩也，织纬也」。',
    ref: 'F01 · F02',
  },
  {
    k: '基本技法',
    v: '通经回纬',
    text: '页面正文亦作「通经断纬」：以本色丝作经、各色彩丝作纬，依纹样轮廓或色彩变化不断换梭、局部回纬。',
    ref: 'F03',
  },
  {
    k: '出现年代',
    v: '至迟 7 世纪',
    text: '通经断纬最先用于毛织物（缂毛），南北朝已有缂毛实物；至迟在唐代移用于丝织物，出现最早的缂丝作品。',
    ref: 'F04',
  },
  {
    k: '为什么贵',
    v: '一寸缂丝一寸金',
    text: '一是耗工巨大，「如妇人一衣，终岁方成」；二是缂技易学难精，摹缂书画需纯熟的工艺技巧与相当的书画修养。加之多为皇家宝藏，故贵比金玉。',
    ref: 'SKILL.md',
  },
]

// 「为什么贵比金玉」两条根因（拆开供版面排版）
export const VALUE_REASONS = [
  { n: '一', title: '耗工巨大', text: '如妇人一衣，终岁方成。' },
  { n: '二', title: '易学难精', text: '摹缂书画不是照葫芦画瓢：需纯熟工艺技巧，再加相当书画修养。' },
]

// 三种丝织工艺对比（依据 terminology.md / techniques.md，不夸大）：见下方 CRAFT_COMPARE；
export const CRAFT_COMPARE = [
  {
    id: 'kesi',
    name: '缂丝',
    en: 'KESI',
    rows: {
      weft: '纬线依色块局部回纬、在色界折返；一色一梭，各走各的一段',
      surface: '成品只露纬丝，不露经丝',
      clue: '花与地交接处留有明显缝隙（水路）；长垂直接缝以搭梭加固',
    },
  },
  {
    id: 'zhicheng',
    name: '织锦 / 织成',
    en: 'WEAVING / ZHICHENG',
    rows: {
      weft: '按服饰或用品的形制规格整体设计织造，纬线通贯全幅',
      surface: '经纬交织成形，图案随整体织造而成',
      clue: '「织成」泛指按成品形制整体设计织造的纺织品，与缂丝不可互代',
    },
  },
  {
    id: 'embroidery',
    name: '刺绣',
    en: 'EMBROIDERY',
    rows: {
      weft: '在已成织物之上用针线加绣，图案不由织造时的纬线分段形成',
      surface: '图案为织物表面的绣线（浮线）',
      clue: '缂丝图案由纬线织成，缂丝 ≠ 刺绣；清代另有缂、绣、彩绘结合的「缂绣混色法」',
    },
  },
]

export const COMPARE_AXES = [
  { key: 'weft', label: '图案怎样形成' },
  { key: 'surface', label: '成品表面' },
  { key: 'clue', label: '辨识线索' },
]

// 非遗保护与传承（仅列资料包已核实事实，其余不写）
export const HERITAGE_NOTE = {
  title: '非遗保护与传承',
  items: [
    '2021 年，「定州缂丝织造技艺」列入国家级非物质文化遗产代表性项目名录。',
    '2025 年 3 月，马惠娟入选第六批国家级非物质文化遗产代表性传承人。',
    '2016 年，「南通缂丝织造技艺」列入江苏省级非物质文化遗产；2025 年，缂毛盘结列入新疆维吾尔自治区级非物质文化遗产。',
  ],
  source: '当代缂丝发展资料包（公开资料整理，检索截至 2026-12-20）',
}
