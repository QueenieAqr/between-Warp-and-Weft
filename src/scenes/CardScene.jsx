import { useEffect, useMemo, useRef, useState } from 'react'
import ShuttleGlyph from '../components/system/ShuttleGlyph.jsx'
import WarpIndex from '../components/system/WarpIndex.jsx'
import WeaverFigure from '../components/workshop/WeaverFigure.jsx'
import { SITE_NAV } from '../data/siteNav.js'
import { getVerses } from '../data/verses.js'
import { weaveVoice } from '../data/voices.js'
import { defaultWorkName, ganzhiYear, renderWorkCard, safeFileName } from '../engine/exportCard.js'
import './card.css'

// 数字作品卡：米白卡面 + 随机题句；可改题名、换题句；卡面随之重绘；「存为图片」导出 PNG。
// 右侧另有本次工坊织女对这幅作品的评语。
export default function CardScene({ work, period, onBackToWorkbench, onExitEntry, onExitWorkshop }) {
  const defaultName = useMemo(() => defaultWorkName(work), [work])
  const [name, setName] = useState(defaultName)
  const [serial] = useState(() =>
    work.serial ? String(work.serial) : String(1000 + Math.floor(Math.random() * 9000))
  )
  const verses = useMemo(() => getVerses(work.motifId), [work.motifId])
  const [verseIdx, setVerseIdx] = useState(() => Math.floor(Math.random() * verses.length))
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const canvasRef = useRef(null)

  const displayName = name.trim() || defaultName
  const verse = verses[verseIdx % verses.length]
  const era = useMemo(() => ganzhiYear(new Date().getFullYear()), [])
  const voice = useMemo(() => (period ? weaveVoice(period.id, { ...work, serial }, displayName) : ''), [
    period,
    work,
    serial,
    displayName,
  ])

  // 名称、题句或作品变化后重绘卡面（略作防抖）
  useEffect(() => {
    let cancelled = false
    const id = window.setTimeout(() => {
      if (cancelled || !canvasRef.current) return
      renderWorkCard(canvasRef.current, { work, name: displayName, serial, verse }).catch(() => {})
    }, 50)
    return () => {
      cancelled = true
      window.clearTimeout(id)
    }
  }, [work, displayName, serial, verse])

  const swapVerse = () => {
    setVerseIdx((i) => (i + 1) % verses.length)
  }

  const handleExport = async () => {
    if (busy) return
    setBusy(true)
    setStatus('正在存图…')
    try {
      const cv = canvasRef.current
      await renderWorkCard(cv, { work, name: displayName, serial, verse })
      const blob = await new Promise((resolve) => cv.toBlob(resolve, 'image/png'))
      if (!blob) throw new Error('toBlob failed')
      const fileName = `经纬之间-${safeFileName(displayName)}-${serial}.png`
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = fileName
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 5000)
      setStatus(`已存下图片：${fileName}`)
    } catch {
      setStatus('存图没有成功，请再试一次。')
    } finally {
      setBusy(false)
    }
  }

  const roleNames = ['地色', '主色', '副色', '点色']

  return (
    <main className="card-scene">
      <div className="card-scene__body">
        <div className="card-scene__preview">
          <div className="card-frame">
            <canvas
              ref={canvasRef}
              className="card-canvas"
              role="img"
              aria-label={`作品卡：${displayName}`}
            />
          </div>
        </div>

        <aside className="card-side">
          <p className="card-side__kicker">收匹 · 题签</p>
          <h1 className="card-side__title">为它题个名</h1>
          <p className="card-side__lead">绢帛已成，只差落款。题名可改，卡面随之换字；存成图片，就能带走。</p>

          <label className="card-field">
            <span className="card-field__label">作品名称</span>
            <input
              className="card-field__input"
              type="text"
              value={name}
              maxLength={10}
              placeholder={defaultName}
              onChange={(e) => setName(e.target.value.replace(/[\r\n]/g, ''))}
              aria-label="作品名称，最多十个字"
              autoComplete="off"
              spellCheck={false}
            />
            <span className="card-field__count" aria-hidden="true">
              {Array.from(name).length}/10
            </span>
          </label>

          <div className="card-poem">
            <span className="card-poem__label">题句</span>
            <p className="card-poem__text" key={verseIdx} aria-live="polite">
              「{verse.a}，{verse.b}。」
            </p>
            <button type="button" className="card-poem__swap" onClick={swapVerse}>
              换一句
            </button>
          </div>

          <dl className="card-facts">
            <div>
              <dt>主题</dt>
              <dd>{work.motifName}</dd>
            </div>
            <div>
              <dt>构图</dt>
              <dd>{work.compName}</dd>
            </div>
            <div>
              <dt>套色</dt>
              <dd>{work.schemeName}</dd>
            </div>
            <div>
              <dt>线色</dt>
              <dd>
                <span className="fact-swatches">
                  {work.colors.map((c, i) => (
                    <i key={i} style={{ background: c }} title={roleNames[i]} />
                  ))}
                </span>
              </dd>
            </div>
            <div>
              <dt>织造</dt>
              <dd>
                {work.segments} 梭，换梭 {work.exchangeCount} 次
              </dd>
            </div>
            <div>
              <dt>创作编号</dt>
              <dd>
                {era}年 · 第 {serial} 号
              </dd>
            </div>
          </dl>

          {period && (
            <section className={`card-voice card-voice--${period.theme}`} aria-label={`${period.guide}的评语`}>
              <WeaverFigure theme={period.theme} className="card-voice__figure" />
              <div className="card-voice__body">
                <p className="card-voice__head">
                  <span className="card-voice__name">{period.guide}</span>
                  <span className="card-voice__era">{period.title}</span>
                </p>
                <p className="card-voice__text" key={voice}>
                  「{voice}」
                </p>
              </div>
            </section>
          )}

          <div className="card-actions">
            <button type="button" className="btn-line btn-line--wb" onClick={handleExport} disabled={busy}>
              <ShuttleGlyph className="btn-line__glyph" />
              <span>存为图片</span>
            </button>
            <p className="card-side__hint">PNG · 1600 × 2240</p>
          </div>
          <p className="card-side__status" aria-live="polite">
            {status}
          </p>

          <div className="card-side__links">
            <button type="button" className="card-link" onClick={onBackToWorkbench}>
              回去再织一幅
            </button>
            <button type="button" className="card-link" onClick={onExitEntry}>
              回到入口
            </button>
          </div>
        </aside>
      </div>

      <WarpIndex
        items={SITE_NAV}
        current="card"
        onNavigate={(id) => {
          if (id === 'entry') onExitEntry()
          else if (id === 'workshop') onExitWorkshop?.()
          else if (id === 'workbench') onBackToWorkbench()
        }}
      />
    </main>
  )
}
