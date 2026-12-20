import { useEffect, useRef, useState } from 'react'
import {
  L1_COLORS,
  L1_COLS,
  L1_PLAIN_ROW,
  L1_ROWS,
  L1_TURN_C0,
  L1_TURN_C1,
  L1_TURN_ROW,
  buildLessonGrid,
} from '../../data/lessonSample.js'
import { hexToRgb, makeWarpCanvas, renderSilkCanvas } from '../../engine/silkTexture.js'
import ShuttleGlyph from '../system/ShuttleGlyph.jsx'

/* —— 坐标（SVG 覆盖层 viewBox 740×440） —— */
const CELL = 25
const X0 = 70
const Y0 = 44
const LW = 740
const LH = 440
const CLOTH_W = L1_COLS * CELL // 600
const CLOTH_H = L1_ROWS * CELL // 350

/* —— 织物画布内部像素：1200×700（每根丝线约 6px） —— */
const DISP_W = 1200
const DISP_H = 700
const ROW_PX = DISP_H / L1_ROWS // 50
const T = 8 // 每个教学格 = 8×8 根丝线
const TCOLS = L1_COLS * T // 192
const TROWS = L1_ROWS * T // 112
const STRIP_W = 1152
const STRIP_H = 50

const PLAIN_START = X0 + 8
const PLAIN_END = X0 + CLOTH_W - 8
const TURN_START = X0 + L1_TURN_C0 * CELL + 10
const TURN_END = X0 + (L1_TURN_C1 + 1) * CELL - 8

const STEP_LIST = [
  { id: 'warp', name: '绷经' },
  { id: 'plain', name: '通纬' },
  { id: 'turn', name: '回纬' },
  { id: 'auto', name: '成纹' },
]

const COPY = {
  warp: {
    title: '一 · 绷经',
    text: '缂丝以本色丝作经。经线自木机这头绷到那头，一根根笔直，贯通全幅——先把它绷上。',
  },
  plain: {
    title: '二 · 通纬',
    text: '若纬线一口气从这头走到那头，整行同色，这叫通纬。按住梭子，把这一行本白从最左推到最右。',
  },
  turn: {
    title: '三 · 回纬',
    text: '要换色了。金线只走中间这一小段——把梭推过金色的一格一格；到了色界，它过不去，只能折回。',
  },
  auto: {
    title: '四 · 成纹',
    text: '一色一梭，各走各的一段；经线却自始至终贯着全幅。这就是通经回纬，也写作通经断纬。',
  },
  done: {
    title: '织成了',
    text: '整幅只露纬丝，经线藏在底下；色块交界留一线暗缝，叫作「水路」。通经回纬，你已亲手走过一遍。',
  },
}

/* —— 静态织物数据（模块级缓存，只算一次） —— */
const CHAR_ID = { G: 0, S: 1, O: 2, C: 3, E: 4 }
const PALETTE = ['G', 'S', 'O', 'C', 'E'].map((k) => hexToRgb(L1_COLORS[k]))

let _logical = null
let _threadIds = null
let _strips = null
let _warp = null
let _rowSegs = null
let _suffix = null

function getLogical() {
  if (!_logical) _logical = buildLessonGrid().map((ch) => CHAR_ID[ch])
  return _logical
}

function getThreadIds() {
  if (!_threadIds) {
    const lg = getLogical()
    const g = new Uint8Array(TCOLS * TROWS)
    for (let tr = 0; tr < TROWS; tr++) {
      const lr = Math.floor(tr / T)
      for (let tc = 0; tc < TCOLS; tc++) {
        g[tr * TCOLS + tc] = lg[lr * L1_COLS + Math.floor(tc / T)]
      }
    }
    _threadIds = g
  }
  return _threadIds
}

function getStrips() {
  if (!_strips) {
    const ids = getThreadIds()
    _strips = []
    for (let r = 0; r < L1_ROWS; r++) {
      _strips.push(
        renderSilkCanvas({
          width: STRIP_W,
          height: STRIP_H,
          cols: TCOLS,
          rows: T,
          idGrid: ids,
          rowOffset: r * T,
          palette: PALETTE,
          sheen: 0.4,
          seam: 0.42,
        })
      )
    }
  }
  return _strips
}

function getWarp() {
  if (!_warp) _warp = makeWarpCanvas(DISP_W, DISP_H, TCOLS, { alpha: 0.42 })
  return _warp
}

function getSuffix() {
  if (!_suffix) {
    const lg = getLogical()
    _rowSegs = []
    for (let r = 0; r < L1_ROWS; r++) {
      let n = 1
      for (let c = 1; c < L1_COLS; c++) if (lg[r * L1_COLS + c] !== lg[r * L1_COLS + c - 1]) n++
      _rowSegs.push(n)
    }
    _suffix = new Array(L1_ROWS + 1).fill(0)
    for (let r = L1_ROWS - 1; r >= 0; r--) _suffix[r] = _suffix[r + 1] + _rowSegs[r]
  }
  return { rowSegs: _rowSegs, suffix: _suffix }
}

// 在织物画布上织出第 r 行里 [f0, f1] 这一段（0..1）
function drawRowFraction(ctx, strips, r, f0, f1) {
  const a = Math.max(0, Math.min(1, f0))
  const b = Math.max(0, Math.min(1, f1))
  if (b - a <= 0.0005) return
  const y = r * ROW_PX
  ctx.save()
  ctx.beginPath()
  ctx.rect(a * DISP_W, y, (b - a) * DISP_W, ROW_PX + 0.5)
  ctx.clip()
  ctx.drawImage(strips[r], 0, y, DISP_W, ROW_PX)
  ctx.restore()
}

const TRAIL_OFFSETS = [-2.1, -0.75, 0.75, 2.1]

// 第一课 · 通经断纬：绷经 → 通纬 → 回纬 → 成纹（示范小样织在木机上，逐根丝线上色）
export default function LessonWeave({ onNext, embedded = false }) {
  const [step, setStep] = useState('warp')
  const [x, setX] = useState(PLAIN_START)
  const [dragging, setDragging] = useState(false)
  const [hint, setHint] = useState('')

  const svgRef = useRef(null)
  const canvasRef = useRef(null)
  const fellRef = useRef(null)
  const trailRefs = useRef([])
  const shuttleRef = useRef(null)
  const numRef = useRef(null)
  const barRef = useRef(null)
  const xRef = useRef(x)
  xRef.current = x
  const dragRef = useRef(false)
  const timers = useRef([])

  const later = (fn, ms) => {
    timers.current.push(window.setTimeout(fn, ms))
  }
  useEffect(() => {
    const list = timers.current
    return () => list.forEach((id) => window.clearTimeout(id))
  }, [])

  const { rowSegs, suffix } = getSuffix()
  const totalSegs = suffix[0]
  const autoStartSegs = suffix[L1_TURN_ROW]

  const rowMid = (r) => Y0 + r * CELL + CELL / 2

  // —— 覆盖层：织口金线、梭、牵出的几缕丝 ——
  const setOverlay = ({ row = null, xSvg = 0, dir = 1, fellRow = null }) => {
    const fell = fellRef.current
    if (fell) {
      if (fellRow === null) fell.setAttribute('opacity', '0')
      else {
        const y = Y0 + fellRow * CELL
        fell.setAttribute('opacity', '1')
        fell.setAttribute('x1', X0 - 8)
        fell.setAttribute('x2', X0 + CLOTH_W + 8)
        fell.setAttribute('y1', y)
        fell.setAttribute('y2', y)
      }
    }
    const sh = shuttleRef.current
    if (sh) {
      if (row === null) sh.setAttribute('opacity', '0')
      else {
        sh.setAttribute('opacity', '1')
        sh.setAttribute('transform', `translate(${xSvg} ${rowMid(row)})`)
      }
    }
    const mid = row === null ? 0 : rowMid(row)
    const paths = trailRefs.current
    for (let i = 0; i < TRAIL_OFFSETS.length; i++) {
      const p = paths[i]
      if (!p) continue
      if (row === null) {
        p.setAttribute('opacity', '0')
        continue
      }
      const k = TRAIL_OFFSETS[i]
      const lo = X0 + 3
      const hi = X0 + CLOTH_W - 3
      const xe = Math.max(lo, Math.min(hi, xSvg))
      const len = 36 + Math.abs(k) * 9
      const x0 = Math.max(lo, Math.min(hi, xSvg - dir * len))
      const xm = x0 + (xe - x0) * 0.55
      const d = `M ${x0.toFixed(1)} ${(mid + k).toFixed(1)} Q ${xm.toFixed(1)} ${(mid + k * 1.35).toFixed(1)} ${xe.toFixed(1)} ${(mid + k * 0.35).toFixed(1)}`
      p.setAttribute('d', d)
      p.setAttribute('opacity', (0.66 - Math.abs(k) * 0.12).toFixed(2))
    }
  }

  // —— 按当前状态重绘织物 ——
  const paintStep = (s, xv) => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const strips = getStrips()
    ctx.clearRect(0, 0, DISP_W, DISP_H)
    if (s === 'warp') return
    ctx.drawImage(getWarp(), 0, 0, DISP_W, DISP_H)
    const f = Math.max(0, Math.min(1, (xv - X0) / CLOTH_W))
    if (s === 'plain') {
      drawRowFraction(ctx, strips, L1_PLAIN_ROW, 0, f)
    } else if (s === 'turn') {
      drawRowFraction(ctx, strips, L1_PLAIN_ROW, 0, 1)
      drawRowFraction(ctx, strips, L1_TURN_ROW, 0, L1_TURN_C0 / L1_COLS)
      drawRowFraction(ctx, strips, L1_TURN_ROW, (L1_TURN_C1 + 1) / L1_COLS, 1)
      drawRowFraction(
        ctx,
        strips,
        L1_TURN_ROW,
        L1_TURN_C0 / L1_COLS,
        Math.min((L1_TURN_C1 + 1) / L1_COLS, Math.max(L1_TURN_C0 / L1_COLS, f))
      )
    }
  }

  const paintAll = () => {
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const strips = getStrips()
    ctx.clearRect(0, 0, DISP_W, DISP_H)
    ctx.drawImage(getWarp(), 0, 0, DISP_W, DISP_H)
    for (let r = 0; r < L1_ROWS; r++) drawRowFraction(ctx, strips, r, 0, 1)
  }

  const activeRow = step === 'plain' ? L1_PLAIN_ROW : step === 'turn' ? L1_TURN_ROW : null

  // 状态变化：重绘 + 更新覆盖层
  useEffect(() => {
    if (step === 'warp' || step === 'plain' || step === 'turn') {
      paintStep(step, x)
      if (activeRow !== null) setOverlay({ row: activeRow, xSvg: x, dir: 1, fellRow: activeRow })
      else setOverlay({})
    } else if (step === 'done') {
      paintAll()
      setOverlay({})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, x])

  // 成纹：自动自下而上把余下的行织完
  useEffect(() => {
    if (step !== 'auto') return undefined
    const ctx = canvasRef.current.getContext('2d')
    const strips = getStrips()
    const ROW_MS = 200
    const TOTAL = L1_TURN_ROW // 12 行：11…0
    const t0 = performance.now()
    let raf = 0
    const tick = (now) => {
      const t = (now - t0) / ROW_MS
      if (t >= TOTAL) {
        paintAll()
        setOverlay({})
        if (numRef.current) numRef.current.textContent = String(totalSegs)
        if (barRef.current) barRef.current.style.transform = 'scaleX(1)'
        setStep('done')
        return
      }
      const k = Math.floor(t)
      const frac = t - k
      const r = L1_TURN_ROW - 1 - k
      const dir = k % 2 === 0 ? 1 : -1
      ctx.clearRect(0, 0, DISP_W, DISP_H)
      ctx.drawImage(getWarp(), 0, 0, DISP_W, DISP_H)
      drawRowFraction(ctx, strips, L1_PLAIN_ROW, 0, 1)
      drawRowFraction(ctx, strips, L1_TURN_ROW, 0, 1)
      for (let rr = L1_TURN_ROW - 1; rr > r; rr--) drawRowFraction(ctx, strips, rr, 0, 1)
      if (dir > 0) drawRowFraction(ctx, strips, r, 0, frac)
      else drawRowFraction(ctx, strips, r, 1 - frac, 1)

      const xSvg = X0 + (dir > 0 ? frac : 1 - frac) * CLOTH_W
      setOverlay({ row: r, xSvg, dir, fellRow: r })
      if (numRef.current) numRef.current.textContent = String(suffix[r + 1] + Math.round(frac * rowSegs[r]))
      if (barRef.current) barRef.current.style.transform = `scaleX(${((k + frac) / TOTAL).toFixed(4)})`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step])

  const toSvgX = (clientX) => {
    const rect = svgRef.current.getBoundingClientRect()
    return ((clientX - rect.left) / rect.width) * LW
  }

  const onDown = (e) => {
    if (step !== 'plain' && step !== 'turn') return
    const sx = toSvgX(e.clientX)
    if (Math.abs(sx - xRef.current) > 92) {
      setHint('先按住梭子，再顺着这一行往右推。')
      return
    }
    e.currentTarget.setPointerCapture?.(e.pointerId)
    dragRef.current = true
    setDragging(true)
    setHint('')
  }

  const onMove = (e) => {
    if (!dragRef.current) return
    const sx = toSvgX(e.clientX)
    if (step === 'plain') setX(Math.max(PLAIN_START, Math.min(PLAIN_END, sx)))
    else if (step === 'turn') setX(Math.max(TURN_START, Math.min(TURN_END, sx)))
  }

  const onUp = () => {
    dragRef.current = false
    setDragging(false)
  }

  // 通纬织到头 → 进入回纬
  useEffect(() => {
    if (step !== 'plain' || x < PLAIN_END - 0.5) return
    dragRef.current = false
    setDragging(false)
    later(() => {
      setStep('turn')
      setX(TURN_START)
      setHint('')
    }, 850)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [x, step])

  // 回纬织到色界 → 梭折回 → 自动成纹
  useEffect(() => {
    if (step !== 'turn' || x < TURN_END - 0.5) return
    dragRef.current = false
    setDragging(false)
    later(() => setX(TURN_START), 320)
    later(() => {
      setHint('')
      setStep('auto')
    }, 1250)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [x, step])

  const copy = COPY[step]
  const stepIndex = { warp: 0, plain: 1, turn: 2, auto: 3, done: 4 }[step] ?? 0
  const warped = step !== 'warp'

  return (
    <div className="lesson lesson-weave">
      <aside className="lesson__side">
        <p className="lesson__kicker">{embedded ? '探索织造原理' : '第一课'}</p>
        <h2 className="lesson__title">通经断纬</h2>
        <ol className="lesson__steps" aria-label="本课步骤">
          {STEP_LIST.map((s, i) => (
            <li
              key={s.id}
              className={i < stepIndex ? 'is-done' : i === stepIndex ? 'is-current' : ''}
              aria-current={i === stepIndex ? 'step' : undefined}
            >
              <i aria-hidden="true" />
              <span>{s.name}</span>
            </li>
          ))}
        </ol>
        <div className="lesson__copy" key={step}>
          <h3>{copy.title}</h3>
          <p>{copy.text}</p>
        </div>
        <div className="lesson__actions">
          {step === 'warp' && (
            <button
              type="button"
              className="btn-line btn-line--wb"
              onClick={() => {
                setStep('plain')
                setX(PLAIN_START)
                setHint('')
              }}
            >
              <ShuttleGlyph className="btn-line__glyph" />
              <span>绷上经线</span>
            </button>
          )}
          {(step === 'plain' || step === 'turn') && (
            <p className="lesson__hint" aria-live="polite">
              {hint || (step === 'plain' ? '按住梭子，从左往右推。' : '按住梭子，把金色这一段织满。')}
            </p>
          )}
          {step === 'auto' && (
            <p className="lesson__progress" aria-live="polite">
              已织 <b ref={numRef}>{autoStartSegs}</b> / 共 {totalSegs} 梭
              <span className="lesson__bar" aria-hidden="true">
                <i ref={barRef} style={{ transform: 'scaleX(0)' }} />
              </span>
            </p>
          )}
          {step === 'done' &&
            (embedded ? (
              <p className="lesson__hint" aria-live="polite">
                演示完成。一色一梭、各走各的一段，就是通经回纬。
              </p>
            ) : (
              <button type="button" className="btn-line btn-line--wb" onClick={onNext}>
                <ShuttleGlyph className="btn-line__glyph" />
                <span>下一课 · 正反面</span>
              </button>
            ))}
        </div>
      </aside>

      <div className={`lesson__stage lw${warped ? ' is-warped' : ''}${step === 'done' ? ' is-done' : ''}`}>
        <div className="lw__stage">
          {/* 木机：上横梁、立柱、机脚、筘档、卷布轴 */}
          <svg className="lw__loom" viewBox={`0 0 ${LW} ${LH}`} preserveAspectRatio="xMidYMid meet" aria-hidden="true">
            <defs>
              <linearGradient id="lw-beamH" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#3a2414" />
                <stop offset="0.18" stopColor="#6e4a2a" />
                <stop offset="0.42" stopColor="#8c6038" />
                <stop offset="0.7" stopColor="#694425" />
                <stop offset="1" stopColor="#33200f" />
              </linearGradient>
              <linearGradient id="lw-post" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#2f1d10" />
                <stop offset="0.35" stopColor="#6f4a29" />
                <stop offset="0.6" stopColor="#84592f" />
                <stop offset="1" stopColor="#3a2414" />
              </linearGradient>
              <linearGradient id="lw-roll" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#22130a" />
                <stop offset="0.28" stopColor="#7e5630" />
                <stop offset="0.5" stopColor="#a07344" />
                <stop offset="0.8" stopColor="#5a3a20" />
                <stop offset="1" stopColor="#24150b" />
              </linearGradient>
              <radialGradient id="lw-knob" cx="0.35" cy="0.32" r="0.75">
                <stop offset="0" stopColor="#b18350" />
                <stop offset="0.5" stopColor="#6e4a29" />
                <stop offset="1" stopColor="#2e1c0e" />
              </radialGradient>
            </defs>
            <ellipse cx="370" cy="436" rx="336" ry="6" fill="rgba(0,0,0,.5)" />
            <path d="M52 36 L20 118 L32 122 L64 40 Z" fill="#4d321c" />
            <path d="M688 36 L720 118 L708 122 L676 40 Z" fill="#4d321c" />
            <rect x="26" y="34" width="15" height="366" rx="2" fill="url(#lw-post)" />
            <rect x="699" y="34" width="15" height="366" rx="2" fill="url(#lw-post)" />
            <path d="M26 398 L41 398 L36 436 L18 436 Z" fill="#4a2f1b" />
            <path d="M699 398 L714 398 L722 436 L704 436 Z" fill="#4a2f1b" />
            <rect x="36" y="20" width="668" height="19" rx="5" fill="url(#lw-beamH)" />
            <rect x="42" y="23" width="656" height="2.5" rx="1.25" fill="rgba(255,224,178,.22)" />
            <circle cx="36" cy="29.5" r="11" fill="url(#lw-knob)" />
            <circle cx="704" cy="29.5" r="11" fill="url(#lw-knob)" />
            <g stroke="rgba(222,206,176,.5)" strokeWidth="1.4" fill="none">
              <path d="M150 39 C160 50 176 50 188 41" />
              <path d="M590 39 C580 50 564 50 552 41" />
            </g>
            <rect x="60" y="39" width="620" height="5" rx="2.5" fill="#2a190d" />
            <rect x="60" y="39" width="620" height="1.6" rx="0.8" fill="rgba(255,220,170,.25)" />
            <rect x="22" y="398" width="696" height="24" rx="12" fill="url(#lw-roll)" />
            <rect x="40" y="403" width="660" height="2.4" rx="1.2" fill="rgba(255,226,180,.18)" />
            <circle cx="22" cy="410" r="15" fill="url(#lw-knob)" />
            <circle cx="718" cy="410" r="15" fill="url(#lw-knob)" />
            <circle cx="22" cy="410" r="4.5" fill="#1c1008" />
            <circle cx="718" cy="410" r="4.5" fill="#1c1008" />
            <rect x="86" y="399.5" width="568" height="4" rx="2" fill="rgba(239,233,219,.28)" />
          </svg>

          {/* 布面：逐根丝线上色 */}
          <div
            className="lw__cloth"
            style={{
              left: `${(X0 / LW) * 100}%`,
              top: `${(Y0 / LH) * 100}%`,
              width: `${(CLOTH_W / LW) * 100}%`,
              height: `${(CLOTH_H / LH) * 100}%`,
            }}
          >
            <canvas ref={canvasRef} width={DISP_W} height={DISP_H} className="lw__canvas" aria-hidden="true" />
          </div>

          {/* 覆盖层：织口、梭、丝缕 */}
          <svg
            ref={svgRef}
            className={`lw__svg${dragging ? ' is-dragging' : ''}`}
            viewBox={`0 0 ${LW} ${LH}`}
            preserveAspectRatio="xMidYMid meet"
            role="group"
            aria-label="织机上的通经断纬示范：先绷经，再推梭织一行通纬，再试一梭回纬"
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={onUp}
            onPointerCancel={onUp}
          >
            <line ref={fellRef} className="lw__fell" opacity="0" />
            <g aria-hidden="true">
              {TRAIL_OFFSETS.map((_, i) => (
                <path
                  key={i}
                  ref={(el) => {
                    trailRefs.current[i] = el
                  }}
                  fill="none"
                  stroke={i % 2 ? '#F3E6C4' : '#E9BE77'}
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  opacity="0"
                />
              ))}
            </g>
            <g ref={shuttleRef} className="lw__shuttle" opacity="0" aria-hidden="true">
              <ellipse cx="0" cy="6" rx="30" ry="4.5" fill="rgba(0,0,0,.35)" />
              <path
                d="M-30 0 C-16 -8 14 -8 30 0 C14 8 -16 8 -30 0 Z"
                fill="#7A4E2D"
                stroke="rgba(255,224,178,.4)"
                strokeWidth="1"
              />
              <rect x="-12" y="-3.8" width="24" height="7.6" rx="3.8" fill={step === 'plain' ? '#EFE9DB' : '#D2A857'} />
              <rect x="-12" y="-1" width="24" height="1.2" fill="rgba(0,0,0,.22)" />
              <rect x="-12" y="1.4" width="24" height="1.2" fill="rgba(0,0,0,.22)" />
              <circle cx="-20" cy="0" r="1.5" fill="#1B0F09" />
              <circle cx="21" cy="0" r="1.5" fill="#1B0F09" />
            </g>
            {step === 'plain' && !dragging && (
              <g transform={`translate(${PLAIN_START + 44}, ${rowMid(L1_PLAIN_ROW) - 16})`} aria-hidden="true">
                <path className="lw__nudge" d="M0 0 l9 6 l-9 6" />
              </g>
            )}
          </svg>
        </div>
      </div>
    </div>
  )
}
