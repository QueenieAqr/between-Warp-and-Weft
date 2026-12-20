import { useEffect, useMemo, useRef, useState } from 'react'
import { COMPOSITIONS, MOTIFS, buildDiyArtwork } from '../../data/motifs.js'
import { ROLES, SCHEMES, THREADS } from '../../data/threads.js'
import { buildSegments } from '../../engine/weave.js'
import { hexToRgb, makeWarpCanvas, renderSilkCanvas } from '../../engine/silkTexture.js'
import ShuttleGlyph from '../system/ShuttleGlyph.jsx'

/*
 * 第三课 · 自定纹样：选纹样 → 配线色 → 定构图 → 引梭织造。
 * 织物按 240×285 根丝线逐像素织出（每格一线的色号 + 立体明暗），梭身后拖着几缕纬丝，织口一线金线随梭上行。
 */

const COLS = 240
const ROWS = 285
const TEX_W = 720 // 画布像素：每根丝线 3px
const TEX_H = 855
const ROW_PX = TEX_H / ROWS // 3
const ROW_MS = 17 // 每纬一行约 17ms（全程约 4.8 秒）

const THUMB_COLS = 72
const THUMB_ROWS = 85
const THUMB_W = 144
const THUMB_H = 170
const THUMB_ARTS = Object.fromEntries(
  MOTIFS.map((m) => [m.id, buildDiyArtwork(m.id, 'single', THUMB_COLS, THUMB_ROWS)])
)

const TRAIL_K = [-2.4, -0.9, 0.9, 2.4]

function Thumb({ motifId, colors }) {
  const ref = useRef(null)
  const colorKey = colors.join('|')
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const art = THUMB_ARTS[motifId]
    renderSilkCanvas({
      canvas: el,
      width: THUMB_W,
      height: THUMB_H,
      cols: THUMB_COLS,
      rows: THUMB_ROWS,
      idGrid: art.ids,
      shade: art.shade,
      palette: colors.map(hexToRgb),
      sheen: 0.4,
      seam: 0.3,
      shadeLift: 0.9,
      relief: 1.1,
      glow: 0.22,
      sheenBand: 0.16,
      vignette: 0.12,
      grain: 0.03,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motifId, colorKey])
  return <canvas ref={ref} width={THUMB_W} height={THUMB_H} className="diy-thumb" aria-hidden="true" />
}

// 在织物画布上画梭与它牵着的几缕丝（dir: 1 向右 · -1 向左）
function drawShuttle(ctx, sx, sy, dir) {
  ctx.save()
  ctx.lineCap = 'round'
  for (let i = 0; i < TRAIL_K.length; i++) {
    const k = TRAIL_K[i]
    const len = 44 + Math.abs(k) * 10
    ctx.strokeStyle = i % 2 ? `rgba(243,230,196,${0.5 - Math.abs(k) * 0.07})` : `rgba(233,190,119,${0.56 - Math.abs(k) * 0.07})`
    ctx.lineWidth = 1.3
    ctx.beginPath()
    ctx.moveTo(sx - dir * len, sy + k)
    ctx.quadraticCurveTo(sx - dir * len * 0.45, sy + k * 1.4, sx, sy + k * 0.35)
    ctx.stroke()
  }
  // 梭身
  ctx.save()
  ctx.translate(sx, sy)
  ctx.scale(dir, 1)
  ctx.fillStyle = 'rgba(0,0,0,.4)'
  ctx.beginPath()
  ctx.ellipse(0, 5, 20, 3.4, 0, 0, Math.PI * 2)
  ctx.fill()
  const wood = ctx.createLinearGradient(0, -6, 0, 6)
  wood.addColorStop(0, '#a06a40')
  wood.addColorStop(0.45, '#6d4428')
  wood.addColorStop(1, '#3d2314')
  ctx.fillStyle = wood
  ctx.beginPath()
  ctx.moveTo(-22, 0)
  ctx.bezierCurveTo(-11, -6, 11, -6, 22, 0)
  ctx.bezierCurveTo(11, 6, -11, 6, -22, 0)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,224,178,.4)'
  ctx.lineWidth = 0.8
  ctx.stroke()
  const tg = ctx.createLinearGradient(0, -3, 0, 3)
  tg.addColorStop(0, '#f2dfa8')
  tg.addColorStop(0.5, '#d2a857')
  tg.addColorStop(1, '#8f6f32')
  ctx.fillStyle = tg
  ctx.beginPath()
  ctx.roundRect(-9, -2.8, 18, 5.6, 2.8)
  ctx.fill()
  ctx.restore()
  ctx.restore()
}

// 第三课 · 自定纹样
export default function LessonDiy({ onFinish }) {
  const [motifId, setMotifId] = useState('peony')
  const [composition, setComposition] = useState('single')
  const [schemeId, setSchemeId] = useState('xuanjin')
  const [colors, setColors] = useState([...SCHEMES[0].colors])
  const [activeRole, setActiveRole] = useState(1)
  const [stage, setStage] = useState('choose') // choose | weaving | done

  const canvasRef = useRef(null)
  const numRef = useRef(null)
  const barRef = useRef(null)
  const rafRef = useRef(0)

  const artwork = useMemo(() => buildDiyArtwork(motifId, composition, COLS, ROWS), [motifId, composition])
  const grid = artwork.ids
  const segments = useMemo(() => buildSegments(grid, COLS, ROWS), [grid])
  const exchangeCount = useMemo(
    () => segments.reduce((n, s, i) => (i > 0 && s.color !== segments[i - 1].color ? n + 1 : n), 1),
    [segments]
  )

  const rowSegs = useMemo(() => {
    const arr = new Array(ROWS).fill(1)
    for (let r = 0; r < ROWS; r++) {
      let n = 1
      for (let c = 1; c < COLS; c++) if (grid[r * COLS + c] !== grid[r * COLS + c - 1]) n++
      arr[r] = n
    }
    return arr
  }, [grid])

  const suffix = useMemo(() => {
    const s = new Array(ROWS + 1).fill(0)
    for (let r = ROWS - 1; r >= 0; r--) s[r] = s[r + 1] + rowSegs[r]
    return s
  }, [rowSegs])

  const totalSegs = suffix[0]

  // 丝织纹理（随纹样、构图、线色重建）
  const pieceCanvas = useMemo(() => {
    const palette = colors.map(hexToRgb)
    return renderSilkCanvas({
      width: TEX_W,
      height: TEX_H,
      cols: COLS,
      rows: ROWS,
      idGrid: artwork.ids,
      shade: artwork.shade,
      palette,
      sheen: 0.5,
      seam: 0.34,
      warpMix: 1,
      shadeLift: 1,
      relief: 1.1,
      glow: 0.32,
      sheenBand: 0.28,
      vignette: 0.18,
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [artwork, colors.join('|')])

  const warpCanvas = useMemo(() => makeWarpCanvas(TEX_W, TEX_H, COLS, { alpha: 0.36 }), [])

  // woven ∈ [0, ROWS]：自下而上已织的纬行数（可带小数）
  const paintWeaving = (woven) => {
    const cv = canvasRef.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    const full = Math.floor(woven)
    const finished = full >= ROWS
    ctx.clearRect(0, 0, TEX_W, TEX_H)
    ctx.drawImage(warpCanvas, 0, 0)

    // 已织完的行（自下而上）
    if (full > 0) {
      const y0 = TEX_H - full * ROW_PX
      ctx.save()
      ctx.beginPath()
      ctx.rect(0, y0, TEX_W, full * ROW_PX + 0.6)
      ctx.clip()
      ctx.drawImage(pieceCanvas, 0, 0)
      ctx.restore()
    }

    let fellY = TEX_H - full * ROW_PX
    if (!finished && full < ROWS) {
      const frac = woven - full
      const r = ROWS - 1 - full
      const y = r * ROW_PX
      const dir = full % 2 === 0 ? 1 : -1
      if (frac > 0.001) {
        ctx.save()
        ctx.beginPath()
        if (dir > 0) ctx.rect(0, y, frac * TEX_W, ROW_PX + 0.6)
        else ctx.rect(TEX_W - frac * TEX_W, y, frac * TEX_W, ROW_PX + 0.6)
        ctx.clip()
        ctx.drawImage(pieceCanvas, 0, 0)
        ctx.restore()
        const sx = dir > 0 ? frac * TEX_W : TEX_W - frac * TEX_W
        drawShuttle(ctx, sx, y + ROW_PX * 0.5, dir)
      }
      fellY = y
    }

    // 织口金线
    if (!finished) {
      ctx.save()
      ctx.strokeStyle = 'rgba(240,212,154,.9)'
      ctx.lineWidth = 1.5
      ctx.shadowColor = 'rgba(232,201,142,.85)'
      ctx.shadowBlur = 6
      ctx.beginPath()
      ctx.moveTo(0, fellY + 0.5)
      ctx.lineTo(TEX_W, fellY + 0.5)
      ctx.stroke()
      ctx.restore()
    }
  }

  // 预览：选纹样时整幅呈现
  useEffect(() => {
    if (stage === 'choose') paintWeaving(ROWS)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, pieceCanvas])

  // 织造：逐纬上行
  useEffect(() => {
    if (stage !== 'weaving') return undefined
    const t0 = performance.now()
    const DUR = ROWS * ROW_MS
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / DUR)
      const woven = p * ROWS
      paintWeaving(woven)
      const full = Math.floor(woven)
      const frac = woven - full
      const rCur = ROWS - 1 - full
      const segWoven = rCur < 0 ? totalSegs : suffix[rCur + 1] + Math.round(frac * rowSegs[rCur])
      if (numRef.current) numRef.current.textContent = String(Math.min(totalSegs, segWoven))
      if (barRef.current) barRef.current.style.transform = `scaleX(${p.toFixed(4)})`
      if (p >= 1) {
        setStage('done')
        return
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, totalSegs])

  // 成匹后整幅重绘一次（去掉最后帧的细微截断）
  useEffect(() => {
    if (stage === 'done') paintWeaving(ROWS)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage])

  const applyScheme = (s) => {
    setSchemeId(s.id)
    setColors([...s.colors])
  }

  const applyColor = (hex) => {
    setSchemeId('custom')
    setColors((cs) => cs.map((c, i) => (i === activeRole ? hex : c)))
  }

  const motifName = MOTIFS.find((m) => m.id === motifId)?.name || ''
  const compName = COMPOSITIONS.find((c) => c.id === composition)?.name || ''
  const schemeName = schemeId === 'custom' ? '自选线色' : SCHEMES.find((s) => s.id === schemeId)?.name || ''

  const startWeave = () => {
    setStage('weaving')
  }

  const finish = () => {
    onFinish?.({
      motifId,
      motifName,
      composition,
      compName,
      schemeName,
      colors: [...colors],
      cols: COLS,
      rows: ROWS,
      segments: segments.length,
      exchangeCount,
    })
  }

  const locked = stage !== 'choose'

  return (
    <div className="lesson lesson-diy">
      <aside className="lesson__side lesson__side--diy">
        <p className="lesson__kicker">第三课</p>
        <h2 className="lesson__title">自定纹样</h2>

        <div className={`diy-config${locked ? ' is-locked' : ''}`}>
          <section className="diy-block">
            <h3>一、选纹样</h3>
            <div className="diy-motifs">
              {MOTIFS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`diy-motif${motifId === m.id ? ' is-active' : ''}`}
                  onClick={() => setMotifId(m.id)}
                  disabled={locked}
                >
                  <Thumb motifId={m.id} colors={colors} />
                  <span>{m.name}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="diy-block">
            <h3>二、配线色</h3>
            <div className="diy-schemes">
              {SCHEMES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`diy-scheme${schemeId === s.id ? ' is-active' : ''}`}
                  onClick={() => applyScheme(s)}
                  disabled={locked}
                >
                  <span className="diy-scheme__swatches" aria-hidden="true">
                    {s.colors.map((c, i) => (
                      <i key={i} style={{ background: c }} />
                    ))}
                  </span>
                  <span>{s.name}</span>
                </button>
              ))}
            </div>
            <div className="diy-custom">
              <div className="diy-roles" role="group" aria-label="选择要换的色">
                {ROLES.map((r) => (
                  <button
                    key={r.key}
                    type="button"
                    className={`diy-role${activeRole === r.key ? ' is-active' : ''}`}
                    onClick={() => setActiveRole(r.key)}
                    disabled={locked}
                    title={r.hint}
                  >
                    <i style={{ background: colors[r.key] }} />
                    <span>{r.name}</span>
                  </button>
                ))}
              </div>
              <div className="diy-palette" role="group" aria-label="十色线盘">
                {THREADS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    className={`diy-thread${colors[activeRole] === t.hex ? ' is-active' : ''}`}
                    style={{ background: t.hex }}
                    title={t.name}
                    aria-label={t.name}
                    onClick={() => applyColor(t.hex)}
                    disabled={locked}
                  />
                ))}
              </div>
            </div>
          </section>

          <section className="diy-block">
            <h3>三、定构图</h3>
            <div className="diy-comps">
              {COMPOSITIONS.map((cp) => (
                <button
                  key={cp.id}
                  type="button"
                  className={`diy-comp${composition === cp.id ? ' is-active' : ''}`}
                  onClick={() => setComposition(cp.id)}
                  disabled={locked}
                >
                  <b>{cp.name}</b>
                  <span>{cp.hint}</span>
                </button>
              ))}
            </div>
          </section>
        </div>
      </aside>

      <div className="lesson__stage diy">
        <div
          className={`diy-piece${stage === 'done' ? ' is-done' : ''}${stage === 'weaving' ? ' is-weaving' : ''}`}
        >
          <div className="diy-piece__beam diy-piece__beam--top" aria-hidden="true" />
          <div className="diy-piece__cloth">
            <canvas
              ref={canvasRef}
              width={TEX_W}
              height={TEX_H}
              className="diy-canvas"
              role="img"
              aria-label="正在织造的缂丝纹样"
            />
          </div>
          <div className="diy-piece__beam diy-piece__beam--bottom" aria-hidden="true" />
        </div>

        <div className="diy-foot">
          {stage === 'choose' && (
            <>
              <p className="diy-meta">
                {motifName}，{compName}，{schemeName}套色
                <span>预计 {segments.length} 梭</span>
              </p>
              <button type="button" className="btn-line btn-line--wb" onClick={startWeave}>
                <ShuttleGlyph className="btn-line__glyph" />
                <span>引梭开织</span>
              </button>
            </>
          )}

          {stage === 'weaving' && (
            <p className="lesson__progress diy-progress" aria-live="polite">
              已织 <b ref={numRef}>0</b> / 共 {totalSegs} 梭
              <span className="lesson__bar" aria-hidden="true">
                <i ref={barRef} style={{ transform: 'scaleX(0)' }} />
              </span>
            </p>
          )}

          {stage === 'done' && (
            <>
              <p className="diy-done-copy">
                成匹。共织 <b>{segments.length}</b> 梭，换梭 <b>{exchangeCount}</b> 次；其间经线未断一寸。
              </p>
              <div className="diy-done-actions">
                <button type="button" className="btn-line btn-line--wb" onClick={finish}>
                  <ShuttleGlyph className="btn-line__glyph" />
                  <span>收匹 · 去题签</span>
                </button>
                <button
                  type="button"
                  className="btn-line btn-line--wb btn-line--ghost"
                  onClick={() => setStage('choose')}
                >
                  <span>重织一幅</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
