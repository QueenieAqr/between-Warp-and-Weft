import { useCallback, useEffect, useRef, useState } from 'react'
import EntryCanvas from '../components/entry/EntryCanvas.jsx'
import TransitionVeil from '../components/entry/TransitionVeil.jsx'
import SealMark from '../components/system/SealMark.jsx'
import ShuttleGlyph from '../components/system/ShuttleGlyph.jsx'
import WarpIndex from '../components/system/WarpIndex.jsx'
import { SITE_NAV } from '../data/siteNav.js'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'
import '../components/entry/entry.css'

const TITLE_CHARS = ['经', '纬', '之', '间']

export default function EntryScene({ onEntered }) {
  const [phase, setPhase] = useState('idle') // idle | leaving
  const [slitX, setSlitX] = useState(null)
  const reduced = usePrefersReducedMotion()
  const enteredRef = useRef(onEntered)
  enteredRef.current = onEntered

  const handleLayout = useCallback(({ slitX: x }) => {
    setSlitX((prev) => (prev !== null && Math.abs(prev - x) < 0.5 ? prev : x))
  }, [])

  const handleEnter = () => {
    if (phase !== 'idle') return
    setPhase('leaving')
  }

  useEffect(() => {
    if (phase !== 'leaving') return undefined
    // 转场结束后进入下一场景；减少动态效果时直接切换
    const id = window.setTimeout(() => enteredRef.current?.(), reduced ? 120 : 1120)
    return () => window.clearTimeout(id)
  }, [phase, reduced])

  return (
    <main
      className="entry"
      data-phase={phase}
      style={slitX !== null ? { '--slit-x': `${slitX}px` } : undefined}
    >
      <div className="entry__warp-bg" aria-hidden="true" />
      <EntryCanvas reduced={reduced} leaving={phase === 'leaving'} onLayout={handleLayout} />
      <div className="entry__scrim" aria-hidden="true" />

      <header className="entry__head">
        <h1 className="entry__title" aria-label="经纬之间">
          {TITLE_CHARS.map((ch, i) => (
            <span className="entry__char" key={ch} style={{ '--i': i }} aria-hidden="true">
              <span>{ch}</span>
            </span>
          ))}
        </h1>
        <span className="entry__seal">
          <SealMark size={46} />
        </span>
      </header>

      <div className="entry__foot">
        <p className="entry__en" lang="en">
          Between Warp &amp; Weft
        </p>
        <p className="entry__tagline">一场跨越千年的缂丝数字体验</p>
        <div className="entry__action">
          <button
            type="button"
            className="btn-line"
            onClick={handleEnter}
            disabled={phase === 'leaving'}
          >
            <ShuttleGlyph className="btn-line__glyph" />
            <span className="btn-line__label">入坊</span>
          </button>
          <p className="entry__hint">推梭入坊，随机抵达一间旧时织坊</p>
        </div>
      </div>

      <WarpIndex
        items={SITE_NAV}
        current="entry"
        onNavigate={(id) => {
          if (id === 'workshop' || id === 'workbench') handleEnter()
        }}
      />

      <TransitionVeil active={phase === 'leaving'} reduced={reduced} />
    </main>
  )
}
