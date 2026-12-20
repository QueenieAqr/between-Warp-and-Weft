import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { TABS } from '../../data/tabs.js'
import SealMark from '../system/SealMark.jsx'

// 顶部固定导航：玄黛实色「墨带」+ 底部金线；四 Tab 按参观顺序排列，金线指示器在选中项下平滑滑移。
export default function TopNav({ tab, onTab, onAbout }) {
  const tabsRef = useRef(null)
  const btnRefs = useRef({})
  const [ind, setInd] = useState({ left: 0, width: 0, ready: false })

  // 指示器是 .topnav__tabs 的子元素，位置必须相对它测量（而非整个顶栏，否则左侧字标宽度会造成偏移）
  useLayoutEffect(() => {
    const measure = () => {
      const el = btnRefs.current[tab]
      const host = tabsRef.current
      if (!el || !host) return
      const a = el.getBoundingClientRect()
      const b = host.getBoundingClientRect()
      setInd((prev) => {
        const left = a.left - b.left + a.width / 2
        if (prev.ready && Math.abs(prev.left - left) < 0.25 && Math.abs(prev.width - a.width) < 0.25) return prev
        return { left, width: a.width, ready: true }
      })
    }
    measure()
    const raf = requestAnimationFrame(measure)
    window.addEventListener('resize', measure)
    let ro = null
    if (typeof ResizeObserver !== 'undefined' && tabsRef.current) {
      ro = new ResizeObserver(measure)
      ro.observe(tabsRef.current)
    }
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => requestAnimationFrame(measure)).catch(() => {})
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', measure)
      if (ro) ro.disconnect()
    }
  }, [tab])

  const onKeyDown = (e, idx) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'Home' && e.key !== 'End') return
    e.preventDefault()
    let next = idx
    if (e.key === 'ArrowRight') next = (idx + 1) % TABS.length
    if (e.key === 'ArrowLeft') next = (idx - 1 + TABS.length) % TABS.length
    if (e.key === 'Home') next = 0
    if (e.key === 'End') next = TABS.length - 1
    onTab(TABS[next].id)
    const b = btnRefs.current[TABS[next].id]
    if (b) b.focus()
  }

  return (
    <header className="topnav">
      <button type="button" className="topnav__brand" onClick={() => onTab('discover')} aria-label="经纬之间 · 回到认识缂丝">
        <SealMark size={30} />
        <span className="topnav__wordmark">
          <b>经纬之间</b>
          <i lang="en">Between Warp &amp; Weft</i>
        </span>
      </button>

      <nav className="topnav__tabs" ref={tabsRef} role="tablist" aria-label="展览板块" onKeyDown={(e) => {
        const idx = TABS.findIndex((t) => t.id === tab)
        onKeyDown(e, idx < 0 ? 0 : idx)
      }}>
        {TABS.map((t) => {
          const active = t.id === tab
          return (
            <button
              key={t.id}
              ref={(el) => {
                btnRefs.current[t.id] = el
              }}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={active}
              aria-controls={`panel-${t.id}`}
              tabIndex={active ? 0 : -1}
              className={`topnav__tab${active ? ' is-active' : ''}${t.id === 'workshop' ? ' topnav__tab--last' : ''}`}
              onClick={() => onTab(t.id)}
            >
              <span className="topnav__num" aria-hidden="true">
                {t.num}
              </span>
              <span className="topnav__name">{t.name}</span>
              <span className="topnav__en" lang="en">
                {t.en}
              </span>
            </button>
          )
        })}
        <span
          className={`topnav__indicator${ind.ready ? ' is-ready' : ''}`}
          aria-hidden="true"
          style={{ left: `${ind.left}px`, width: `${ind.width}px`, marginLeft: `${-ind.width / 2}px` }}
        />
      </nav>

      <button type="button" className="topnav__about" onClick={onAbout}>
        关于本展
      </button>
    </header>
  )
}
