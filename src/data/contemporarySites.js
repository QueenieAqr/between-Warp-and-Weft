// 当代缂丝实践点位（14 处 · 9 城 · 49 条资料来源）。
// 数据整理自《当代缂丝发展资料包》（当代缂丝发展资料表.xlsx，资料检索与核实截至 2026-12-20）。
// 图片版权归原作者、媒体或机构所有，此处按资料包用于研究性整理与索引，并逐图注明图源与原文链接。

export const SITE_TYPES = [
  { id: 'research', name: '研究与保护', color: '#2b4f4c' },
  { id: 'heritage', name: '传承与生产', color: '#4e7a6e' },
  { id: 'brand', name: '品牌与跨界', color: '#a57f35' },
]
export const TYPE_TO_ID = { '研究与保护': 'research', '传承与生产': 'heritage', '品牌与跨界': 'brand' }

export const SITE_META = {
  verifiedAt: '2026-12-20',
  cities: 9,
  sites: 14,
  sources: 49,
  images: 14,
  clues: [
    '苏南—浙北仍是密度最高的核心：苏州 5 处、南通 1 处、德清 1 处，覆盖国家级/省级传承人、家族工坊、研究所与品牌。',
    '研究与保护形成“北京—杭州”双节点：故宫博物院侧重宫廷缂丝的修复、复制与展览；中国丝绸博物馆以纺织品文物保护与公共展示为支点。',
    '创新多发生在“缂丝＋X”：数码缂丝、双面三异、水波纹、3D 镂空、缂丝与罗结合，以及首饰、鞋包、家具、墙面材料等新品类。',
    '北方与西部各有一个支点：河北定州以职业教育、乡村工坊和文旅文创重建县域产业；新疆乌鲁木齐以“缂毛盘结”延续缂织传统。',
  ],
  boundaries: [
    '地图底图：国家地理信息公共服务平台（天地图）「行政区划可视化」省级数据，审图号 GS（2024）0650号（数据更新时间 2026 年 10 月）；境界线（含南海诸岛与十段线）随底图数据一并绘制。点位、连线与文字为叠加标注，仅供展览示意，公开正式发布前须按《地图管理条例》送审。',
    '“新刻”按北京总部、苏州研发基地归并；地图与表中均注明其研发基地在苏州。',
    '“JOOOYS”是品牌与渠道运营方，把缂丝与粤绣、宋锦等纺织非遗放入同一展览与产品体系，本身不是缂丝生产工坊。',
    '“宣和”原工商主体已注销，但王玉祥及团队在 2025—2026 年仍有公开传承、展览与行业活动；表中记其工坊与传承实践，不等同于“在营公司”。',
    '“缂毛盘结”是缂织传统的地毯分支，与苏州缂丝共享“通经断纬”逻辑，但材料、品类与传承谱系不同，因此单独标注为新疆的交叉实践。',
    '本表是公开资料整理，不是产业统计；点位数不等于产值、从业人数或市场排名。未找到近期公开证据的城市不强行补点。',
  ],
}

export const CONTEMPORARY_SITES = [
  {
    "id": 1,
    "city": "北京",
    "province": "北京",
    "place": "东城区 · 故宫博物院",
    "type": "研究与保护",
    "org": "故宫博物院 · 文保科技部",
    "people": "故宫博物院缂丝文物保护与研究团队",
    "innovation": "对装裱类缂丝文物开展保护修复与复制仿制；以专题展和线上展系统呈现宋至清缂丝画。",
    "detail": "故宫藏缂丝以书画、服饰、挂屏为主。文保团队针对虫蛀、糟朽、缂口断裂等病害，采用物理除尘、托裱加固、按纹样复织嵌补等方法；复制仿制时需要分析织物组织、经密纬密与丝线颜色，5×6厘米的图案有时要试织20余件小样。院方推出的“一寸缂丝一寸金”专题展系统梳理宋至清精品，兼具研究、修复与公共教育功能。",
    "image": "/images/today/01-beijing-palace.jpg",
    "imageCaption": "故宫博物院“一寸缂丝一寸金——故宫博物院藏缂丝画精品展”线上专题。",
    "imageCredit": "故宫博物院",
    "imageUrl": "https://www.dpm.org.cn/topic/onegold.html",
    "coords": [
      116.41,
      39.9
    ],
    "sources": [
      {
        "title": "故宫博物院：“一寸缂丝一寸金”专题",
        "publisher": "故宫博物院",
        "date": "—",
        "url": "https://www.dpm.org.cn/topic/onegold.html"
      },
      {
        "title": "装裱类缂丝文物的保护修复与复制仿制实践",
        "publisher": "故宫博物院",
        "date": "2018",
        "url": "https://www.dpm.org.cn/Uploads/File/2018/05/31/u5b0fc4097125c.pdf"
      }
    ]
  },
  {
    "id": 2,
    "city": "北京",
    "province": "北京",
    "place": "朝阳区 · 望京（总部）／苏州（研发基地）",
    "type": "品牌与跨界",
    "org": "北京蜜斯竹濑文化科技有限公司 · 新刻 KOSSU",
    "people": "张超群（创始人）、范炜焱（早期合作研发）",
    "innovation": "研发家具、家居、建筑、衣饰等场景的高端缂织面料；强化搭梭形成凹凸肌理，并尝试缂丝与罗结合。",
    "detail": "新刻2020年创立于北京，总部位于望京，依托苏州分公司设研发基地。团队从2010年起研发缂丝面料，2022年形成面向家具、家居、建筑、服饰等场景的系列面料。2023年PV深圳展上，其“雕塑结构”缂丝与缂丝＋罗面料首次在国内公开发布，现场样布被私人定制设计师购入。品牌把缂丝从“小幅观赏品”推向建筑与家居可用的宽幅产业面料。",
    "image": "/images/today/02-beijing-kossu.jpg",
    "imageCaption": "新刻研发的“雕塑感”缂丝面料，以搭梭工艺形成凹凸肌理。",
    "imageCredit": "文刀米／腾讯新闻（2023）",
    "imageUrl": "http://news.qq.com/rain/a/20231009A049BQ00",
    "coords": [
      116.41,
      39.9
    ],
    "sources": [
      {
        "title": "深圳服装供应链迎来“非遗时间”",
        "publisher": "人民网深圳",
        "date": "2023-09",
        "url": "http://sz.people.com.cn/n2/2023/0928/c202846-40590188.html"
      },
      {
        "title": "他们正在努力让传统手艺走进市场",
        "publisher": "腾讯新闻",
        "date": "2023-10",
        "url": "http://news.qq.com/rain/a/20231009A049BQ00"
      },
      {
        "title": "新刻公司简介（总部与苏州研发基地）",
        "publisher": "职友集",
        "date": "—",
        "url": "https://m.jobui.com/company/18464968/"
      }
    ]
  },
  {
    "id": 3,
    "city": "定州",
    "province": "河北",
    "place": "长安路街道孟家庄村／宋街",
    "type": "传承与生产",
    "org": "定州缂丝展览馆 · 思本堂王氏缂丝艺术馆",
    "people": "程苗欣、郭飞（郭氏）；王鹏巍（王氏第七代）",
    "innovation": "免费培训乡村妇女、进高校设大专班、研发微型教学织机与慕课、植物染与光变丝线、景区体验与文创。",
    "detail": "定州是宋代缂丝重镇，2021年“定州缂丝织造技艺”列入国家级非遗。孟家庄村的定州缂丝展览馆由程苗欣于2009年创办，已免费培养80余名女性缂丝技师；王鹏巍在冀中职业学院开设大专班，与北京服装学院等合作，并开发手包、耳钉、丝巾、灯具等“新潮国风”产品，在定州宋街设思本堂艺术馆。2026年，团队把植物染丝线与遇光变色丝线用于缂织，并带缂丝版《清明上河图》亮相省两会、深圳文博会。",
    "image": "/images/today/03-dingzhou-kesi.jpg",
    "imageCaption": "程苗欣在定州缂丝展览馆内缂织（2024年）。",
    "imageCredit": "中新网／白永民摄",
    "imageUrl": "http://www.chinanews.com.cn/cul/2024/05-22/10221510.shtml",
    "coords": [
      114.99,
      38.52
    ],
    "sources": [
      {
        "title": "河北定州：千年缂丝“织”出多彩生活",
        "publisher": "河北省人民政府",
        "date": "2025-03",
        "url": "http://www.hebei.gov.cn/columns/9606c0fb-414a-4d22-a9a6-7a7b0e242ff9/202503/06/4b0a3e3a-492b-4736-83d4-87a7bf3aaa4f.html"
      },
      {
        "title": "定州缂丝传承人：希望让更多人了解缂丝文化",
        "publisher": "中新网",
        "date": "2024-05",
        "url": "http://www.chinanews.com.cn/cul/2024/05-22/10221510.shtml"
      },
      {
        "title": "定州缂丝传承人王鹏巍：用传承和创新“织”出千年技艺年轻态",
        "publisher": "定州新闻网",
        "date": "2026-06",
        "url": "http://www.dingzhoudaily.com/renwu/2026-06-08/467336.html"
      },
      {
        "title": "缂丝织新意 产品变“潮品”",
        "publisher": "河北新闻网",
        "date": "2026-10",
        "url": "https://m.hebnews.cn/hebei/2026-10/05/content_9565881.htm"
      }
    ]
  },
  {
    "id": 4,
    "city": "苏州",
    "province": "江苏",
    "place": "吴中区 · 光福镇",
    "type": "传承与生产",
    "org": "吴中区光福马惠娟缂丝文化艺术研究所",
    "people": "马惠娟（国家级非遗代表性传承人）、肖峰（其子）",
    "innovation": "复缂《莲塘乳鸭图》《青碧山水》等宋元名作；带徒、进校园；探索年轻化展陈与设计。",
    "detail": "马惠娟19岁入行，曾在吴县缂丝总厂研究室工作，2014年在光福镇成立研究所。研究所占地300余平方米，常设七八台织机，以长短戗、参合戗等技法复缂宋代朱克柔《莲塘乳鸭图》等经典。2025年3月，马惠娟入选第六批国家级非遗代表性传承人；其子肖峰参与设计、展陈与传播，尝试让传统缂丝在题材和形式上接近当代观众。",
    "image": "/images/today/04-suzhou-mahuijuan.jpg",
    "imageCaption": "马惠娟复缂的《莲塘乳鸭图》（2006年）。",
    "imageCredit": "读特新闻／受访者供图",
    "imageUrl": "https://www.dutenews.com/n/article/7077602",
    "coords": [
      120.6,
      31.3
    ],
    "sources": [
      {
        "title": "苏州这7个人的绝活，上榜国家级",
        "publisher": "澎湃新闻",
        "date": "2025-03",
        "url": "https://m.thepaper.cn/newsDetail_forward_30465452"
      },
      {
        "title": "第六批国家级非遗代表性传承人公布",
        "publisher": "苏州市人民政府",
        "date": "2025-03",
        "url": "http://www.suzhou.gov.cn/szsrmzf/dstx/202503/be64706bc3b24e3593318f81ebea8283.shtml"
      },
      {
        "title": "生活在太湖边，她将宋画“复缂”成经典",
        "publisher": "澎湃新闻",
        "date": "2023-03",
        "url": "https://m.thepaper.cn/newsDetail_forward_21616833"
      },
      {
        "title": "一盏清茗酬匠心：马惠娟与缂丝",
        "publisher": "读特新闻",
        "date": "2022-11",
        "url": "https://www.dutenews.com/n/article/7077602"
      }
    ]
  },
  {
    "id": 5,
    "city": "苏州",
    "province": "江苏",
    "place": "吴中区 · 田上江路",
    "type": "品牌与跨界",
    "org": "苏州蔡霞明织绣品有限公司 · 蔡霞明缂丝艺术馆",
    "people": "蔡霞明（省级非遗代表性传承人）、吴星辰（其子）",
    "innovation": "攻关双面三异，让正反两面呈现异色、异样、异织；探索“数码缂丝”，即机器完成基础纹样、匠人负责创意设计与精细修饰。",
    "detail": "蔡霞明从苏州长桥缂丝厂起步，2019年在吴中经开区开设数百平方米的缂丝艺术馆，集设计、研发、生产、销售与培训于一体。她历时五年攻关双面三异，又用三年探索“数码缂丝”：由机器完成基础纹样，匠人专注创意设计与精细修饰。她与笠轩华服合作登上2017年巴黎时装周，近年开发敦煌元素缂丝首饰《莲·韵》《云·逸》，并培训徒弟80余人，每年接待研学2万余人次。",
    "image": "/images/today/05-suzhou-caixiaming.jpg",
    "imageCaption": "蔡霞明在缂丝艺术馆内操作织机。",
    "imageCredit": "澎湃新闻／江苏科技报（2026）",
    "imageUrl": "https://m.thepaper.cn/newsDetail_forward_34232337",
    "coords": [
      120.6,
      31.3
    ],
    "sources": [
      {
        "title": "在苏州吴中，遇见指尖上的非遗",
        "publisher": "澎湃新闻",
        "date": "2026-01",
        "url": "https://m.thepaper.cn/newsDetail_forward_32524601"
      },
      {
        "title": "蔡霞明：让非遗技艺链接多元市场",
        "publisher": "江苏科技报",
        "date": "2026-09",
        "url": "http://jskjb.jskx.org.cn/article.html?id=3204"
      },
      {
        "title": "她让缂丝艺术品走进生活",
        "publisher": "凤凰网江苏",
        "date": "2019-11",
        "url": "https://js.ifeng.com/c/7pCrPvP7AtK"
      },
      {
        "title": "进博会“上海非遗客厅”里的缂丝首饰",
        "publisher": "上观新闻",
        "date": "2023-11",
        "url": "https://www.jfdaily.com.cn/wx/detail.do?id=678470"
      }
    ]
  },
  {
    "id": 6,
    "city": "苏州",
    "province": "江苏",
    "place": "相城区 · 元和街道御窑社区",
    "type": "传承与生产",
    "org": "王氏缂丝世家工作室（陆慕王嘉良缂丝工作室）",
    "people": "王建江（第六代、市级代表性传承人）、胡燕（第七代）",
    "innovation": "为故宫、首都博物馆复制修复龙袍与挂屏；胡燕开发耳环、发夹、胸针、项链等日常文创，并用短视频、研学体验吸引年轻人。",
    "detail": "王氏家族先祖曾为宫廷织造，王建江从事缂丝数十年，曾为首都博物馆复制元明清三代龙袍，并参与故宫乾隆“福、寿、绵、长”四条屏修复。女儿胡燕2018年辞职返乡，2023年起开发几十元到上千元的缂丝耳环、发夹、胸针等，借助短视频吸引年轻人到工作室体验；父女分别面向收藏市场与日常消费市场。工作室保持开放研学，形成“收藏级修复复制＋轻量化文创”的双轨结构。",
    "image": "/images/today/06-suzhou-wangshi.jpg",
    "imageCaption": "王氏缂丝第七代传人胡燕在织机前。",
    "imageCredit": "引力播／腾讯新闻（2026）",
    "imageUrl": "http://news.qq.com/rain/a/20261122A09G3Q00",
    "coords": [
      120.6,
      31.3
    ],
    "sources": [
      {
        "title": "苏州85后非遗传承人胡燕：让缂丝从博物馆走进寻常百姓家",
        "publisher": "腾讯新闻",
        "date": "2026-11",
        "url": "http://news.qq.com/rain/a/20261122A09G3Q00"
      },
      {
        "title": "胡燕：做缂丝文创的“破局者”",
        "publisher": "新华日报",
        "date": "2023-08",
        "url": "http://xh.xhby.net/pc/att/202308/11/49d1a2fc-607f-4a89-8b8e-38f624333aba.pdf"
      },
      {
        "title": "缂丝“破圈”记",
        "publisher": "新浪财经",
        "date": "2026-11",
        "url": "https://k.sina.com.cn/article_5044281310_v12ca99fde02002mgzi.html"
      }
    ]
  },
  {
    "id": 7,
    "city": "苏州",
    "province": "江苏",
    "place": "高新区 · 镇湖街道绣品街",
    "type": "品牌与跨界",
    "org": "文康苑缂丝艺术馆 · 苏州西部民间缂丝织绣厂",
    "people": "吴文康（市级代表性传承人、江苏省工艺美术名人）、吴金兰（主理人、女儿）",
    "innovation": "研发200多种缂丝面料，包括3D镂空、受破洞牛仔启发的潮流肌理与宽幅缂丝；由女儿主理品牌化、线上推广与年轻化展陈。",
    "detail": "吴文康1988年创办苏州西部民间缂丝织绣厂，作品以双面缂丝、屏风等见长；2026年6月，父女在镇湖绣品街开设文康苑缂丝艺术馆，三层设手工面料展示区，陈列200多种自研面料。其中既有受破洞牛仔裤启发的“潮”面料，也有被国外设计师看中的3D镂空面料。吴金兰辞去金融工作回乡主理品牌化与线上推广，希望把缂丝从“藏品市场”带向服装、家居等产业面料市场。",
    "image": "/images/today/07-suzhou-wenkangyuan.jpg",
    "imageCaption": "吴文康缂丝作品《太湖山石》，亮相2025年“绿绎华韵”推广展。",
    "imageCredit": "中国网（2025）",
    "imageUrl": "http://m.toutiao.com/group/7512089209050513956/",
    "coords": [
      120.6,
      31.3
    ],
    "sources": [
      {
        "title": "缂丝父女开新馆了",
        "publisher": "新华日报",
        "date": "2026-07",
        "url": "http://xh.xhby.net/pad/con/202607/03/content_1568748.html"
      },
      {
        "title": "吴文康｜苏州非物质文化遗产信息网",
        "publisher": "苏州非遗",
        "date": "—",
        "url": "https://szfy.wglj.suzhou.com.cn/fy-heir/607"
      },
      {
        "title": "17.5米宽幅缂丝面料成功织就",
        "publisher": "华衣网",
        "date": "2021",
        "url": "http://m.ef360.com/NEWS/386437.HTML"
      }
    ]
  },
  {
    "id": 8,
    "city": "苏州",
    "province": "江苏",
    "place": "工业园区李公堤／姑苏区平江路",
    "type": "品牌与跨界",
    "org": "苏州市祯彩堂工艺社",
    "people": "陈文（省级非遗代表性传承人、创始人）",
    "innovation": "开发包袋、茶席、扇套、香囊、屏风、首饰等日用品；与苏州博物馆等合作开发IP产品；改良缂丝学习机、进校园开兴趣班。",
    "detail": "陈文1989年起从事缂丝设计，2001年创办祯彩堂。团队除复刻文物、做高级定制外，还开发缂丝包袋、茶席、扇套、香囊、屏风等日用品；2024年祯彩堂入选“江苏省非物质文化遗产创意空间”。陈文还改进缂丝学习机、在学校设兴趣班。2026年，她以紫色织金缂丝衣料为央视《非遗晚会》旗袍提供面料，并带产品参加深圳文博会，与苏州博物馆合作推出沈周玉兰包袋系列。",
    "image": "/images/today/08-suzhou-zhencaitang.jpg",
    "imageCaption": "祯彩堂缂丝生活馆内的包袋与茶席陈列。",
    "imageCredit": "苏州工业园区管委会",
    "imageUrl": "http://www.sipac.gov.cn/szgyyq/dthg202412/202412/72ee3b86072547c4a25d8689bbb4599c.shtml",
    "coords": [
      120.6,
      31.3
    ],
    "sources": [
      {
        "title": "祯彩堂获评2024年度江苏省非物质文化遗产创意空间",
        "publisher": "苏州工业园区管委会",
        "date": "2024-12",
        "url": "http://www.sipac.gov.cn/szgyyq/dthg202412/202412/72ee3b86072547c4a25d8689bbb4599c.shtml"
      },
      {
        "title": "陈文与祯彩堂：让缂丝走进现代生活",
        "publisher": "苏州市姑苏区人民政府",
        "date": "2022-02",
        "url": "https://www.gusu.gov.cn/gsq/zwyw/202202/c9cf16b0d5104431b9d121ef4d6bb61c.shtml"
      },
      {
        "title": "文博会观察：中国特色非遗产品“圈粉”八方来客",
        "publisher": "中国新闻网",
        "date": "2026-05",
        "url": "http://www.chinanews.com.cn/cul/2026/05-22/10626410.shtml"
      },
      {
        "title": "陈都灵穿苏州缂丝旗袍亮相央视",
        "publisher": "澎湃新闻",
        "date": "2026-02",
        "url": "https://m.thepaper.cn/newsDetail_forward_32639475"
      }
    ]
  },
  {
    "id": 9,
    "city": "南通",
    "province": "江苏",
    "place": "崇川区",
    "type": "传承与生产",
    "org": "宣和缂丝（原南通宣和缂丝研制所）",
    "people": "王玉祥（省级代表性传承人）、王晓星、朱晓峰、王晓丽",
    "innovation": "复原本缂、明缂、絽缂、绒缂、雕镂、紫峰、假缝等技法；复制历代名画、唐卡，并与华服品牌合作。",
    "detail": "王玉祥1979年开始调研并复兴南通缂丝，2016年“南通缂丝织造技艺”列入江苏省级非遗，宣和缂丝研制所为其保护单位。王玉祥掌握本缂、明缂、絽缂、绒缂、雕镂、紫峰、假缝等多种技法，带领家人和徒弟用缂丝复制历代名画60余幅，并把技法用于唐卡、华服。2008年与东北虎NE·TIGER合作制作12套缂丝华服；2010年参与设计的“鸾凤双栖牡丹”入藏首都博物馆。2025—2026年，王玉祥仍以传承人身份参与行业发布和展览。",
    "image": "/images/today/09-nantong-xuanhe.jpg",
    "imageCaption": "王玉祥在南通宣和缂丝工坊内讲解作品（2024年）。",
    "imageCredit": "新华社／许丛军摄",
    "imageUrl": "http://csj.news.cn/20240315/98f22d172fe246bfae3510ab07c385e9/c.html",
    "coords": [
      120.86,
      32.01
    ],
    "sources": [
      {
        "title": "江苏南通：缂丝技艺流传千年",
        "publisher": "新华社",
        "date": "2024-03",
        "url": "http://csj.news.cn/20240315/98f22d172fe246bfae3510ab07c385e9/c.html"
      },
      {
        "title": "王玉祥：用缂丝技艺“复制”名画",
        "publisher": "腾讯新闻",
        "date": "2023-03",
        "url": "https://view.inews.qq.com/a/20230329A07QVS00"
      },
      {
        "title": "南通染织绣优秀作品呈现“指尖繁花”",
        "publisher": "中国艺术信息网",
        "date": "2026-09",
        "url": "http://www.chinaartnews.com/display.php?id=20362"
      },
      {
        "title": "江苏缔凡蚕丝启动“店小二”全国战略",
        "publisher": "新华网江苏",
        "date": "2025-10",
        "url": "http://js.news.cn/20251023/8d934e57331f4efea4f40dfce732539e/c.html"
      }
    ]
  },
  {
    "id": 10,
    "city": "德清",
    "province": "浙江",
    "place": "乾元镇 · 缂金堂",
    "type": "传承与生产",
    "org": "缂金堂 · 乾元镇柯利亨缂丝工作室",
    "people": "柯翔祥（湖州市级代表性传承人）",
    "innovation": "独创“水波纹”面料与十几种新织法；开发桌旗、团扇、万花筒、箱包、首饰；与中国美院、上海大学合作，开展研学体验。",
    "detail": "柯翔祥1993年进入德清县工艺美术厂，2013年接手县内最后一家缂丝工坊；2018年成立“缂金堂”，2024年入驻乾元镇改造后的蔡家老宅。他独创缂丝“水波纹”面料，在特定光线下呈波澜起伏感，并研发十几种新织法，推出桌旗、包袋、团扇、首饰等“缂丝＋”产品。2025年入选“中国好人榜”，2026年缂金堂持续作为乾元镇非遗工坊开展研学，并被写入乾元镇政府工作报告。",
    "image": "/images/today/10-deqing-kejintang.jpg",
    "imageCaption": "缂丝师傅在德清乾元镇“缂金堂”内制作水波纹产品（2025年）。",
    "imageCredit": "新华社／翁忻旸摄",
    "imageUrl": "https://app.xinhuanet.com/news/article.html?articleId=1ae2ee2c7273b8869a2739cd887b40b7",
    "coords": [
      119.98,
      30.53
    ],
    "sources": [
      {
        "title": "千城百县看中国｜浙江德清：缂丝织就共富路",
        "publisher": "新华社",
        "date": "2025-08",
        "url": "https://app.xinhuanet.com/news/article.html?articleId=1ae2ee2c7273b8869a2739cd887b40b7"
      },
      {
        "title": "乾元镇政府工作报告（2026）",
        "publisher": "德清县人民政府",
        "date": "2026-02",
        "url": "http://www.deqing.gov.cn/zfxxgk/dfbmptlj/jdxxgk/qyz/hyjc/qthy/art/2026/art_10e1e2c001ec40308831cb665becd3e9.html"
      },
      {
        "title": "德清“浙个好”入库数连续三年全市第一",
        "publisher": "湖州市人民政府",
        "date": "2026-11",
        "url": "https://www.huzhou.gov.cn/col/col1229213487/art/2026/art_37d76790c2e5402682a8e4bbd80702b1.html"
      },
      {
        "title": "走进浙江省唯一缂丝织造技艺传承人柯翔祥的非遗视界",
        "publisher": "中国周刊",
        "date": "2026-01",
        "url": "http://www.chinaweekly.cn/html/sxzonghe/86578.html"
      }
    ]
  },
  {
    "id": 11,
    "city": "杭州",
    "province": "浙江",
    "place": "西湖区 · 玉皇山路",
    "type": "研究与保护",
    "org": "中国丝绸博物馆 · 纺织品文物保护国家文物局重点科研基地",
    "people": "中国丝绸博物馆纺织品修复与研究团队",
    "innovation": "修复清代紫地缂丝龙袍；将当代缂丝精品纳入藏品征集；以展览、织造坊和基本陈列向公众解释缂丝工艺。",
    "detail": "中国丝绸博物馆是我国第一座全国性丝绸专题博物馆，也是国家文物局纺织品文物保护重点科研基地。2020年，馆方公布一件清代紫地缂丝龙袍的完整修复：针对经线脆化、盘金线脱落，采用绢纺背衬、辅助经线、平纹编织与针线加固，历时9个多月。2024年，馆方在浙江省博物馆之江馆区展出馆藏陈文缂丝作品；2026年藏品征集计划明确将当代刺绣、缂丝精品纳入征集范围。博物馆同时通过“天蚕灵机”基本陈列和织造坊，向公众解释包括缂丝在内的蚕桑丝织技艺。",
    "image": "/images/today/11-hangzhou-silkmuseum.jpg",
    "imageCaption": "中国丝绸博物馆修复的清代紫地缂丝龙袍（修复前）。",
    "imageCredit": "中国丝绸博物馆",
    "imageUrl": "https://www.chinasilkmuseum.com/jz/info_15.aspx?itemid=27790",
    "coords": [
      120.15,
      30.28
    ],
    "sources": [
      {
        "title": "清代紫地缂丝龙袍的保护修复",
        "publisher": "中国丝绸博物馆",
        "date": "2020",
        "url": "https://www.chinasilkmuseum.com/jz/info_15.aspx?itemid=27790"
      },
      {
        "title": "2024年藏品工作回顾",
        "publisher": "中国丝绸博物馆",
        "date": "2024",
        "url": "https://www.chinasilkmuseum.com/fylm/info_308.aspx?itemid=31321"
      },
      {
        "title": "2026年藏品征集计划",
        "publisher": "中国丝绸博物馆",
        "date": "2026",
        "url": "https://www.chinasilkmuseum.com/xwdtIR/info_9.aspx?itemid=31737"
      }
    ]
  },
  {
    "id": 12,
    "city": "上海",
    "province": "上海",
    "place": "宝山区 · 顾村公园",
    "type": "品牌与跨界",
    "org": "上海公共艺术协同创新中心（PACC）／上海大学上海美术学院",
    "people": "章莉莉（PACC执行主任）、金江波、苗海燕、王建江、蔡霞明",
    "innovation": "以“传承人＋设计师＋高校师生”模式推动缂丝跨界：缂丝高定礼服、女鞋、手包、缂丝首饰，并进入进博会、上海设计周等平台。",
    "detail": "PACC是上海市教委设立的产学研平台，位于顾村公园内，长期承担中国非遗传承人群研修研习培训计划。它以“传承人＋设计师＋高校师生”模式推动缂丝跨界：2016年与王建江、设计师苗海燕合作《桃花源》系列；此后以《千里江山图》为灵感开发缂丝礼服、女鞋与手包，在进博会“上海非遗客厅”亮相；2021年蔡霞明在此参加研培，后与上海插画设计师合作开发敦煌元素缂丝首饰《莲·韵》《云·逸》。截至2026年，PACC仍以织绣工作室、设计师驻地和展览等方式推进非遗转化。",
    "image": "/images/today/12-shanghai-pacc.jpg",
    "imageCaption": "蔡霞明《莲·韵》缂丝首饰，由PACC选送亮相进博会。",
    "imageCredit": "上观新闻／解放日报",
    "imageUrl": "https://www.jfdaily.com.cn/wx/detail.do?id=678470",
    "coords": [
      121.47,
      31.23
    ],
    "sources": [
      {
        "title": "上海公共艺术协同创新中心简介",
        "publisher": "上海大学上海美术学院",
        "date": "—",
        "url": "https://safa.shu.edu.cn/mygk/xkpt/shggysxtcxzx.htm"
      },
      {
        "title": "上海公共艺术协同创新中心让非遗“活”在当下",
        "publisher": "中新网",
        "date": "2018-07",
        "url": "http://www.chinanews.com.cn/m/sh/2018/07-19/8572914.shtml"
      },
      {
        "title": "进博会“上海非遗客厅”里的缂丝首饰",
        "publisher": "上观新闻",
        "date": "2023-11",
        "url": "https://www.jfdaily.com.cn/wx/detail.do?id=678470"
      },
      {
        "title": "上大美院PACC非遗研培十年",
        "publisher": "澎湃新闻",
        "date": "2025-04",
        "url": "https://m.thepaper.cn/newsDetail_forward_30762382"
      }
    ]
  },
  {
    "id": 13,
    "city": "深圳",
    "province": "广东",
    "place": "福田区／龙华区（品牌运营）",
    "type": "品牌与跨界",
    "org": "深圳市简绎非遗文化发展有限公司 · JOOOYS、甄臻绎熠",
    "people": "赵亚坤（创始人／策划人）、吴文康（合作缂丝艺术家）",
    "innovation": "把缂丝与粤绣、宋锦、香云纱等纺织非遗放进同一展览与产品体系；以展会、IP联名、绿色设计、定制与跨境电商拓展市场。",
    "detail": "JOOOYS团队以深圳为品牌与运营基地，把缂丝与粤绣、宋锦、香云纱等纺织非遗放在同一展览与产品体系中。2025年4月，JOOOYS在广州番禺举办“绿绎华韵”推广展，展出吴文康缂丝作品；2025年9月，旗下“甄臻绎熠”与北京长安府举办“锦缂雅集”非遗定制展，吴文康现场演示并展出缂丝画；2026年6月，深圳福田站展览继续以绿色设计、IP开发、青年设计师合作和跨境电商为方向。其角色更偏向“品牌运营与渠道”，不是生产工坊。",
    "image": "/images/today/13-shenzhen-joooys.jpg",
    "imageCaption": "JOOOYS“绿绎华韵”纺织非遗推广展现场。",
    "imageCredit": "环球网／中国网（2025）",
    "imageUrl": "http://m.toutiao.com/group/7496073362440045110/",
    "coords": [
      114.06,
      22.55
    ],
    "sources": [
      {
        "title": "JOOOYS“甄臻绎熠”非遗定制展在北京启幕",
        "publisher": "中国网",
        "date": "2025-09",
        "url": "http://fashion.china.com.cn/2025-09/18/content_118084751.htm"
      },
      {
        "title": "JOOOYS“绿绎华韵”纺织非遗推广展在深圳举行",
        "publisher": "中国网",
        "date": "2026-06",
        "url": "http://m.toutiao.com/group/7658594410216604198/"
      },
      {
        "title": "“绿绎华韵”纺织非遗推广展在广州启幕",
        "publisher": "环球网",
        "date": "2025-04",
        "url": "http://m.toutiao.com/group/7496073362440045110/"
      },
      {
        "title": "深圳这家企业用非遗底色为时尚赋能",
        "publisher": "读特新闻",
        "date": "2021-11",
        "url": "https://m.dutenews.com/n/article/6349078?r=1"
      }
    ]
  },
  {
    "id": 14,
    "city": "乌鲁木齐",
    "province": "新疆",
    "place": "新疆艺术学院（教学与工作室）",
    "type": "传承与生产",
    "org": "新疆艺术学院（裴明工作室／客座教学）",
    "people": "裴明（自治区级代表性传承人）",
    "innovation": "复原清代宫廷缂毛盘结地毯工艺；恢复正反两面不同图案的“双面”做法；在新疆艺术学院、新疆职业大学授课带徒。",
    "detail": "缂毛盘结是把缂丝的“通经断纬”与地毯盘结结合的地毯工艺。裴明在清华大学美术学院学习缂丝、刺绣与编织，看到故宫藏清代新疆进贡盘金缂毛地毯后，回新疆着手复原。他多次带徒弟到苏州向缂丝艺人请教“双面”做法，经过两轮研究组和数年试验，复原出正反两面不同图案的缂毛盘结地毯；2025年该技艺列入新疆维吾尔自治区级非遗，裴明为代表性传承人，并在新疆艺术学院、新疆职业大学授课。",
    "image": "/images/today/14-urumqi-kemao.jpg",
    "imageCaption": "裴明在工作室展示缂毛盘结地毯。",
    "imageCredit": "天山网／受访者供图",
    "imageUrl": "https://www.ts.cn/xwzx/whxw/202610/t20261030_37020722.shtml",
    "coords": [
      87.62,
      43.83
    ],
    "sources": [
      {
        "title": "裴明：让缂毛盘结地毯技艺焕发新生",
        "publisher": "天山网",
        "date": "2026-10",
        "url": "https://www.ts.cn/xwzx/whxw/202610/t20261030_37020722.shtml"
      },
      {
        "title": "新疆非遗缂毛盘结地毯亮相北京时装周",
        "publisher": "新浪财经",
        "date": "2026-03",
        "url": "https://k.sina.com.cn/article_1870458911_6f7cf01f02701quow.html"
      },
      {
        "title": "新疆非遗缂毛盘结地毯亮相北京时装周",
        "publisher": "齐鲁网",
        "date": "2026-03",
        "url": "https://sdxw.iqilu.com/share/YS0yMS0xNzQ1NzQ5MA.html"
      }
    ]
  }
]
