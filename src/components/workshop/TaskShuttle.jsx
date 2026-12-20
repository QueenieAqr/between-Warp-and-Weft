import { useEffect, useRef, useState } from 'react'

const GX0 = 152
const GX1 = 292
const ROW_Y = 58
const ROW_H = 46
const START_X = 52
const TRACK_Y = 132
const WARPS = Array.from({ length: 21 }, (_, i) => 30 + i * 20)

/**
 * 机上第二事 · 推一梭：按住梭子沿梭道向右推，把金色这一块织满。
 * 梭推到金色边缘（GX1）就停住、折回——回纬的直观演示。
 */
export default function TaskShuttle({ onDone }) {
  const svgRef = useRef(null)
  const [x, setX] = useState(START_X)
  const [dragging, setDragging] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [msg, setMsg] = useState('')
  const doneRef = useRef(onDone)
  doneRef.current = onDone
  const completedRef = useRef(false)
  const xRef = useRef(x)
  xRef.current = x

  const toSvgX = (clientX) => {
    const svg = svgRef.current
    const r = svg.getBoundingClientRect()
    return ((clientX - r.left) / r.width) * 460
  }

  const handleDown = (e) => {
    if (completedRef.current) return
    const sx = toSvgX(e.clientX)
    // 得先握住梭子（离梭子不远）才开始推
    if (Math.abs(sx - xRef.current) > 80) {
      setMsg('先按住梭子，再顺着梭道往右推。')
      return
    }
    e.currentTarget.setPointerCapture?.(e.pointerId)
    setDragging(true)
    setMsg('')
  }

  const handleMove = (e) => {
    if (!dragging || completedRef.current) return
    const sx = Math.max(START_X, Math.min(GX1, toSvgX(e.clientX)))
    setX(sx)
  }

  const handleUp = () => {
    if (!completedRef.current) setDragging(false)
  }

  useEffect(() => {
    if (completedRef.current) return undefined
    if (x >= GX1 - 0.5) {
      completedRef.current = true
      setCompleted(true)
      setDragging(false)
      // 梭在边界折回
      window.setTimeout(() => setX(GX0), 380)
      window.setTimeout(() => doneRef.current?.(), 1650)
    }
    return undefined
  }, [x])

  const fillW = Math.max(0, Math.min(GX1, x) - GX0)
  const caption = completed
    ? '到边界了——纬线折回来，这一梭就成了。'
    : dragging
      ? x > GX0
        ? '织进去……到金色边缘就停。'
        : '再往右推，推到金色那一块。'
      : msg || '按住梭子，顺着梭道向右推。'

  return (
    <div className={`task task-shuttle${completed ? ' is-done' : ''}`}>
      <svg
        ref={svgRef}
        viewBox="0 0 460 170"
        role="group"
        aria-label="按住梭子，沿梭道向右推过金色区域"
        className={dragging ? 'is-dragging' : ''}
        onPointerDown={handleDown}
        onPointerMove={handleMove}
        onPointerUp={handleUp}
        onPointerCancel={handleUp}
      >
        <defs>
          <pattern id="taskGoldWeave" width="6" height="4" patternUnits="userSpaceOnUse">
            <rect width="6" height="4" fill="#C99C50" />
            <rect y="3" width="6" height="1" fill="#A37C3A" opacity="0.55" />
          </pattern>
          <clipPath id="taskGoldClip">
            <rect x={GX0} y={ROW_Y} width={fillW} height={ROW_H} />
          </clipPath>
        </defs>

        {WARPS.map((wx) => (
          <line key={wx} x1={wx} y1="12" x2={wx} y2="160" className="shuttle-warp" />
        ))}

        <rect x={GX0} y={ROW_Y} width={GX1 - GX0} height={ROW_H} className="shuttle-target" />
        <rect x={GX0} y={ROW_Y} width={GX1 - GX0} height={ROW_H} fill="url(#taskGoldWeave)" clipPath="url(#taskGoldClip)" />
        <g clipPath="url(#taskGoldClip)" className="shuttle-filled-warp">
          {WARPS.filter((wx) => wx > GX0 && wx < GX1).map((wx) => (
            <line key={wx} x1={wx} y1={ROW_Y} x2={wx} y2={ROW_Y + ROW_H} />
          ))}
        </g>

        {/* 两侧的水路 */}
        <line x1={GX0} y1={ROW_Y - 10} x2={GX0} y2={ROW_Y + ROW_H + 10} className="shuttle-slit" />
        <line x1={GX1} y1={ROW_Y - 10} x2={GX1} y2={ROW_Y + ROW_H + 10} className="shuttle-slit" />

        {/* 梭道 */}
        <line x1="36" y1={TRACK_Y} x2="432" y2={TRACK_Y} className="shuttle-track" />

        {/* 梭 */}
        <g
          className="shuttle-boat"
          style={{
            transform: `translate(${x}px, ${TRACK_Y}px)`,
            transition: completed
              ? 'transform 0.75s cubic-bezier(0.2, 0.8, 0.2, 1)'
              : dragging
                ? 'none'
                : 'transform 0.3s ease',
          }}
        >
          <path d="M-30 0 C-16 -8 14 -8 30 0 C14 8 -16 8 -30 0 Z" className="shuttle-boat__body" />
          <rect x="-12" y="-3.6" width="24" height="7.2" rx="3.6" fill="#D2A857" />
          <rect x="-12" y="-1" width="24" height="1.2" fill="#9C7A37" opacity="0.5" />
          <rect x="-12" y="1.2" width="24" height="1.2" fill="#9C7A37" opacity="0.5" />
        </g>

        {!completed && !dragging && (
          <g className="shuttle-hint" aria-hidden="true">
            <path d={`M${START_X + 42} ${TRACK_Y - 8} l8 8 l-8 8`} />
            <path d={`M${START_X + 58} ${TRACK_Y - 6} l6 6 l-6 6`} opacity="0.5" />
          </g>
        )}
      </svg>
      <p className="task__caption" aria-live="polite">
        {caption}
      </p>
    </div>
  )
}
