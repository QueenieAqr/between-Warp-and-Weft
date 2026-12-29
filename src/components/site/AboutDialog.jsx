import { useEffect, useRef } from 'react'
import { TABS } from '../../data/tabs.js'
import { MAP_REVIEW_NUMBER, MAP_SOURCE } from '../../data/mapSource.js'

// 「关于本展」浮层：展览说明、资料来源与版权、配乐署名、重看开场。
export default function AboutDialog({ onClose, onReplayIntro }) {
  const closeRef = useRef(null)

  useEffect(() => {
    const prev = document.activeElement
    closeRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (prev && prev.focus) prev.focus()
    }
  }, [onClose])

  return (
    <div className="about" role="dialog" aria-modal="true" aria-labelledby="about-title" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
      <div className="about__card">
        <header className="about__head">
          <div>
            <p className="about__kicker">关于本展</p>
            <h2 id="about-title" className="about__title">《经纬之间》</h2>
            <p className="about__sub" lang="en">Between Warp &amp; Weft · 一场跨越千年的缂丝数字文化展览</p>
          </div>
          <button ref={closeRef} type="button" className="about__close" onClick={onClose} aria-label="关闭">
            关闭
          </button>
        </header>

        <div className="about__body">
          <section>
            <h3>展览怎么看</h3>
            <p>
              {TABS.map((t, i) => (
                <span key={t.id}>
                  {i > 0 && ' → '}
                  {t.num} {t.name}
                </span>
              ))}
              。先在「认识缂丝」看懂通经回纬与十七类技法（首页可先看纪录片《经纬流年》1 分 29 秒预告片），再走过「千年织造」的唐、宋、元、明、清，看见「当代新生」的十四处实践与纪录片《经纬流年》正片，最后走进「时空工坊」，亲手织一幅。
            </p>
          </section>
          <section>
            <h3>资料与出处</h3>
            <p>
              <b>文字资料</b>：古代缂丝的定义、技法、历代风格与代表作品，依据
              <a href="https://www.dpm.org.cn/topic/onegold.html" target="_blank" rel="noreferrer">
                故宫博物院「一寸缂丝一寸金——故宫博物院藏缂丝画精品展」专题
              </a>
              整理；当代机构、人物、事件与非遗名录信息整理自《当代缂丝发展资料包》（公开资料整理，检索与核实截至 2026-12-20，共 14 处点位、49 条资料来源），不代表产业统计。
            </p>
            <p>
              <b>历史作品图片</b>：来源于项目所提供参考图，界面逐图标注名称、年代与原始出处（收藏机构）；原始版权归各收藏机构所有（包括上海博物馆、台北故宫博物院、北京故宫博物院、辽宁省博物馆、新疆博物馆、大英博物馆、大都会艺术博物馆、法国吉美博物馆等，以及 2016 年中国嘉德秋拍拍品图），仅作展览展示与延伸观看。
            </p>
            <p>
              <b>当代点位图片（14 张）</b>：来自《当代缂丝发展资料包》图片资源，版权归原作者、媒体或机构所有（如故宫博物院、新华社、中新网、澎湃新闻、读特新闻、中国丝绸博物馆等）；逐图在图注注明原始出处、作者或机构并附原文链接，资料来源逐条列出原文，仅作研究性整理与索引，公开正式发布前需复核授权。
            </p>
            <p>
              <b>地图</b>：底图采用
              <a href={MAP_SOURCE.url} target="_blank" rel="noreferrer">
                {MAP_SOURCE.name}
              </a>
              省级数据，<b>审图号：{MAP_REVIEW_NUMBER}</b>（数据更新时间 {MAP_SOURCE.updated}），仅作投影绘制；点位、连线与文字为叠加标注，仅供展览示意，公开正式发布前须按《地图管理条例》送审。
            </p>
            <p>
              <b>程序绘制与原创图像</b>：技法「原理示意」、时代团花、开场动画、入口织物、工坊织女与布景、工作台丝织纹理、团扇与纹样画稿均为本项目程序绘制或原创设计，非文物照片或历史复原；项目参考图只作设计参考，未直接上站。
            </p>
          </section>
          <section>
            <h3>纪录片</h3>
            <p>
              《经纬流年》为本项目拍摄制作的缂丝主题纪录片（正片 6:40、预告片 1:29），素材出自《当代缂丝发展资料包》纪录片文件夹，记录缂丝非遗传承人、技艺实践者及当代创新者的故事。首页可播放预告片，「当代新生」板块可观看正片。
            </p>
          </section>
          <section>
            <h3>配乐与字体</h3>
            <p>配乐：Otomusu《蓮池に舟を浮かべて》（莲池浮舟），依作者利用规约免费商用、可加工，署名任意；此处致谢。音频文件不作另行再分发。</p>
            <p>字体：主字汇文明朝体（作者特里王授权，子集嵌入）、思源宋体、霞鹜文楷、Cormorant Garamond（SIL OFL 1.1）。</p>
          </section>
        </div>

        <footer className="about__foot">
          <button type="button" className="about__link" onClick={onReplayIntro}>
            重看开场动画
          </button>
          <span className="about__tip">按 ESC 或点击空白处关闭</span>
        </footer>
      </div>
    </div>
  )
}
