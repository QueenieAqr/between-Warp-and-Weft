import { useEffect, useRef } from 'react'
import { TABS } from '../../data/tabs.js'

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
              。先在「认识缂丝」看懂通经回纬与十七类技法，再走过「千年织造」的唐、宋、元、明、清，看见「当代新生」的十四处实践与纪录片《经纬流年》，最后走进「时空工坊」，亲手织一幅。
            </p>
          </section>
          <section>
            <h3>资料与出处</h3>
            <p>
              古代缂丝的定义、技法、历代风格与代表作品，依据故宫博物院「一寸缂丝一寸金——故宫博物院藏缂丝画精品展」专题整理；当代机构、人物与事件整理自《当代缂丝发展资料包》（公开资料整理，检索与核实截至 2026-12-20，共 14 处点位、49 条资料来源），不代表产业统计。
            </p>
            <p>
              历史作品图片为所提供参考图，原始版权归各收藏机构所有；当代点位图片版权归原作者、媒体或机构所有，均在图注中注明图源并附原文链接，仅作研究性展览与索引之用。技法「原理示意」、时代团花、开场动画与工坊织物均为本项目程序绘制的原创数字图像，非文物照片或历史复原。
            </p>
            <p>
              当代地图底图取自阿里云 DataV 行政区划边界数据简化绘制，仅供展览示意；正式公开发布请以自然资源部标准地图服务（含审图号）为准。边界与资料说明详见「当代新生」地图内「资料说明」。
            </p>
          </section>
          <section>
            <h3>纪录片</h3>
            <p>《经纬流年》为本项目拍摄制作的缂丝主题纪录片，记录缂丝非遗传承人、技艺实践者及当代创新者的故事。</p>
          </section>
          <section>
            <h3>配乐</h3>
            <p>Otomusu《蓮池に舟を浮かべて》（莲池浮舟），依作者利用规约免费商用、可加工，署名任意；此处致谢。音频文件不作另行再分发。</p>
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
