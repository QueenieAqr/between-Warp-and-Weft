import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import ZoomViewer from '../components/discover/ZoomViewer.jsx'
import { asset } from '../engine/asset.js'
import { DPM_TOPIC_NAME, DPM_TOPIC_URL, ERAS } from '../data/historyEras.js'
import { getEraEmblem } from '../engine/eraEmblem.js'
import '../components/history/history.css'

const N = ERAS.length
const STEP_DEG = 30 // 五期沿前方圆弧每格 30°（-60° … +60°）
const TILT = (62 * Math.PI) / 180 // 轮面相对正面的倾角（越大越「平躺」）
const FOCAL = 1100 // 透视焦距
const RADIUS = 500 // 轮半径（逻辑坐标，宽 1000）
const CX = 500
const CY = 262 // 轮心贴近底部，露出上半弧
const V_H = 292 // 逻辑画布高

const COS_T = Math.cos(TILT)
const SIN_T = Math.sin(TILT)

// 把轮面上的点（角度 a、半径 r）按「面向正面的 3D 透视」投到 1000×V_H 的平面坐标
function projectPoint(a, r) {
  const X = r * Math.sin(a)
  const Y = -r * Math.cos(a) // 负值 = 远（弧顶）
  const z = Y * SIN_T
  const k = FOCAL / (FOCAL - z)
  return { x: CX + X * k, y: CY + Y * COS_T * k, k }
}

function project(u) {
  const a = (u * STEP_DEG * Math.PI) / 180
  const p = projectPoint(a, RADIUS)
  return { ...p, a }
}

function ringPath(r) {
  let d = ''
  for (let i = 0; i <= 90; i++) {
    const a = (i / 90) * Math.PI * 2 - Math.PI
    const p = projectPoint(a, r)
    d += `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)} ${p.y.toFixed(1)} `
  }
  return d
}
const RING_MAIN = ringPath(RADIUS)
const RING_INNER = ringPath(RADIUS - 18)
const RING_OUTER = ringPath(RADIUS + 14)

const TICKS = (() => {
  let d = ''
  for (let deg = -80; deg <= 80; deg += 4) {
    const a = (deg * Math.PI) / 180
    const p1 = projectPoint(a, RADIUS + 16)
    const p2 = projectPoint(a, RADIUS + (deg % 16 === 0 ? 32 : 25))
    d += `M${p1.x.toFixed(1)} ${p1.y.toFixed(1)} L${p2.x.toFixed(1)} ${p2.y.toFixed(1)} `
  }
  return d
})()

const GEMS = (() => {
  const arr = []
  for (let i = 0; i < 29; i++) {
    const a = ((-84 + i * 6) * Math.PI) / 180
    const p = projectPoint(a, RADIUS - 4)
    const a2 = a + 0.02
    const q = projectPoint(a2, RADIUS - 4)
    const rot = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + 45
    const k = p.k
    arr.push({ x: p.x, y: p.y, rot, s: 5.4 * k })
  }
  return arr
})()

function wrapHalf(u) {
  let x = (((u + N / 2) % N) + N) % N
  return x - N / 2
}
function mod(v) {
  return ((v % N) + N) % N
}

function EmblemDisc({ era, size = 220 }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const src = getEraEmblem(era.emblem.pattern, 320)
    el.width = size
    el.height = size
    const ctx = el.getContext('2d')
    ctx.clearRect(0, 0, size, size)
    ctx.drawImage(src, 0, 0, size, size)
  }, [era.emblem.pattern, size])
  return (
    <span className="hs-node__disc">
      <canvas ref={ref} width={size} height={size} aria-hidden="true" />
      <b style={{ color: era.emblem.fg }}>{era.name}</b>
    </span>
  )
}

// 板块 02 · 千年织造：上方知识面板 + 下方面向正面的 3D 透视环形时间轴（唐 → 宋 → 元 → 明 → 清）
export default function HistoryScene() {
  const rootRef = useRef(null)
  const [active, setActive] = useState(0)
  const [rot, setRot] = useState(0)
  const [workIdx, setWorkIdx] = useState(0)
  const [viewer, setViewer] = useState(null)
  const rotRef = useRef(0)
  const targetRef = useRef(0)
  const rafRef = useRef(0)
  const dragRef = useRef(null)
  const movedRef = useRef(0)

  const isVisible = () => {
    const el = rootRef.current
    return !!el && !el.closest('[hidden]')
  }

  const animateTo = useCallback((target) => {
    targetRef.current = target
    cancelAnimationFrame(rafRef.current)
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      rotRef.current = target
      setRot(target)
      return
    }
    const tick = () => {
      const cur = rotRef.current
      const d = targetRef.current - cur
      if (Math.abs(d) < 0.002) {
        rotRef.current = targetRef.current
        setRot(targetRef.current)
        return
      }
      rotRef.current = cur + d * 0.16
      setRot(rotRef.current)
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [])

  const selectIndex = useCallback(
    (i) => {
      const idx = mod(i)
      const delta = wrapHalf(idx - rotRef.current)
      setActive(idx)
      setWorkIdx(0)
      animateTo(rotRef.current + delta)
    },
    [animateTo]
  )

  const stepBy = useCallback(
    (dir) => {
      const nextRot = Math.round(rotRef.current) + dir
      const idx = mod(Math.round(nextRot))
      setActive(idx)
      setWorkIdx(0)
      animateTo(nextRot)
    },
    [animateTo]
  )

  useEffect(() => () => cancelAnimationFrame(rafRef.current), [])

  useEffect(() => {
    const onKey = (e) => {
      if (viewer || !isVisible()) return
      const tag = (e.target && e.target.tagName) || ''
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        stepBy(-1)
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        stepBy(1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [stepBy, viewer])

  const onPointerDown = (e) => {
    if (e.button !== 0) return
    if (e.target.closest('button')) return
    dragRef.current = { x: e.clientX, rot: rotRef.current }
    movedRef.current = 0
    cancelAnimationFrame(rafRef.current)
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e) => {
    const d = dragRef.current
    if (!d) return
    const dx = e.clientX - d.x
    movedRef.current = Math.max(movedRef.current, Math.abs(dx))
    const next = d.rot - dx * 0.0085
    rotRef.current = next
    setRot(next)
    const idx = mod(Math.round(next))
    setActive((prev) => (prev === idx ? prev : idx))
  }
  const onPointerUp = (e) => {
    if (!dragRef.current) return
    dragRef.current = null
    e.currentTarget.releasePointerCapture?.(e.pointerId)
    animateTo(Math.round(rotRef.current))
  }

  const era = ERAS[active]

  const nodes = useMemo(
    () =>
      ERAS.map((e, i) => {
        const u = wrapHalf(i - rot)
        const p = project(u)
        const isActive = i === active && Math.abs(u) < 0.5
        // 透视深度 t：弧顶最远 0 → 两侧最近 1
        const t = Math.max(0, Math.min(1, (p.k - 0.70) / 0.24))
        const scale = isActive ? 1.32 : 0.6 + 0.42 * t
        const opacity = isActive ? 1 : 0.4 + 0.6 * t
        const blur = isActive ? 0 : (1 - t) * 1.2
        return { e, i, x: p.x, y: p.y, k: p.k, t, isActive, scale, opacity, blur }
      }),
    [rot, active]
  )

  useEffect(() => {
    setWorkIdx(0)
  }, [active])

  const works = era.works || []
  const extra = era.moreWorks || []
  const currentWork = works[Math.min(workIdx, Math.max(0, works.length - 1))]

  return (
    <div className="hs" ref={rootRef}>
      <header className="hs__head">
        <div className="hs__headTitle">
          <p className="hs__kicker">
            <span>02</span> 千年织造 <i lang="en">HISTORY OF KESI</i>
          </p>
          <h1 className="hs__title">千年织造</h1>
        </div>
        <div className="hs__headRight">
          <div className="hs__dots" role="tablist" aria-label="历史时期">
            {ERAS.map((e, i) => (
              <button
                key={e.id}
                type="button"
                role="tab"
                aria-selected={i === active}
                className={i === active ? 'is-active' : ''}
                onClick={() => selectIndex(i)}
              >
                <i aria-hidden="true" />
                {e.name}
              </button>
            ))}
          </div>
          <p className="hs__count">
            <b>{String(active + 1).padStart(2, '0')}</b> / {String(N).padStart(2, '0')}
          </p>
        </div>
      </header>

      <div className="hs__panel" key={era.id}>
        <div className="hs__text">
          <p className="hs__eraLine">
            <b>{era.name}</b>
            <i lang="en">{era.en}</i>
            <span>{era.years}</span>
          </p>
          <h2 className="hs__kickerTitle">{era.kicker}</h2>
          <p className="hs__summary">{era.summary}</p>
          <dl className="hs__facts">
            <div>
              <dt>历史背景</dt>
              <dd>{era.background}</dd>
            </div>
            <div>
              <dt>发展情况</dt>
              <dd>{era.development}</dd>
            </div>
            <div>
              <dt>工艺与风格</dt>
              <dd>{era.style}</dd>
            </div>
          </dl>
          <ul className="hs__tags" aria-label="关键词">
            {era.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>

        <div className="hs__visual">
          {currentWork ? (
            <>
              <figure className="hs__work">
                <button
                  type="button"
                  className="hs__workImg"
                  onClick={() =>
                    setViewer({
                      src: asset(currentWork.src),
                      title: currentWork.title,
                      meta: currentWork.meta,
                      credit: [currentWork.note, currentWork.credit].filter(Boolean).join('　'),
                    })
                  }
                  aria-label={`放大查看《${currentWork.title}》`}
                >
                  <img src={asset(currentWork.src)} alt={`${currentWork.title}（${currentWork.meta}）`} draggable={false} />
                  <span>放大看纹理</span>
                </button>
                <figcaption>
                  <b>{currentWork.title}</b>
                  <span>{currentWork.meta}</span>
                  {currentWork.note && <em>{currentWork.note}</em>}
                  {currentWork.credit && <em className="hs__credit">{currentWork.credit}</em>}
                </figcaption>
              </figure>
              {works.length + extra.length > 1 && (
                <div className="hs__thumbs" aria-label="本期其他图像">
                  {[...works, ...extra].map((w, i) => (
                    <button
                      key={w.src}
                      type="button"
                      className={`hs__thumb${w === currentWork ? ' is-active' : ''}`}
                      onClick={() => {
                        if (i < works.length) setWorkIdx(i)
                        else {
                          setWorkIdx(0)
                          setViewer({ src: asset(w.src), title: w.title, meta: w.meta, credit: w.credit || '图片据项目所提供参考图，仅作延伸观看' })
                        }
                      }}
                      title={`${w.title} · ${w.meta}`}
                    >
                      <img src={asset(w.src)} alt={w.title} draggable={false} />
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : (
            <div className="hs__gap">
              <div className="hs__gapDisc">
                <EmblemDisc era={era} size={320} />
              </div>
              <p>{era.imageGap || '本期暂无授权作品图，以时代团花与文献呈现。'}</p>
            </div>
          )}

          {era.plates && era.plates.length > 0 && (
            <div className="hs__plates">
              <h3>代表作品</h3>
              <ul>
                {era.plates.map((p) => (
                  <li key={p.name}>
                    <b>{p.name}</b>
                    <span>{p.meta}</span>
                    {p.note && <p>{p.note}</p>}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="hs__source">
            资料出处：{era.source}（
            <a href={DPM_TOPIC_URL} target="_blank" rel="noreferrer">
              {DPM_TOPIC_NAME} · 原文 ↗
            </a>
            ）。作品图下方逐幅注明原始出处，原始版权归各收藏机构所有。
          </p>
        </div>
      </div>

      {/* 下方：面向正面的 3D 透视环形时间轴 */}
      <div
        className="hs__ring"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <svg className="hs__arc" viewBox={`0 0 1000 ${V_H}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="hs-arc-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor="rgba(165,127,53,0.14)" />
              <stop offset="0.5" stopColor="rgba(165,127,53,0.62)" />
              <stop offset="1" stopColor="rgba(165,127,53,0.14)" />
            </linearGradient>
            <radialGradient id="hs-pool" cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor="rgba(255,245,220,0.95)" />
              <stop offset="0.55" stopColor="rgba(255,242,212,0.32)" />
              <stop offset="1" stopColor="rgba(255,242,212,0)" />
            </radialGradient>
          </defs>
          <ellipse cx={CX} cy={150} rx="290" ry="150" fill="url(#hs-pool)" opacity="0.75" />
          <path d={RING_OUTER} fill="none" stroke="rgba(43,79,76,0.22)" strokeWidth="1" strokeDasharray="2 7" vectorEffect="non-scaling-stroke" />
          <path d={RING_MAIN} fill="none" stroke="rgba(165,127,53,0.16)" strokeWidth="11" vectorEffect="non-scaling-stroke" />
          <path d={RING_MAIN} fill="none" stroke="url(#hs-arc-grad)" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
          <path d={RING_INNER} fill="none" stroke="rgba(165,127,53,0.3)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          <path d={TICKS} fill="none" stroke="rgba(165,127,53,0.4)" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          {GEMS.map((g, i) => (
            <rect
              key={i}
              x={-g.s / 2}
              y={-g.s / 2}
              width={g.s}
              height={g.s}
              transform={`translate(${g.x.toFixed(1)} ${g.y.toFixed(1)}) rotate(${g.rot.toFixed(1)})`}
              fill="none"
              stroke="rgba(165,127,53,0.34)"
              strokeWidth="1"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>

        {nodes.map(({ e, i, x, y, k, t, isActive, scale, opacity, blur }) => (
          <button
            key={e.id}
            type="button"
            className={`hs-node${isActive ? ' is-active' : ''}`}
            style={{
              left: `${(x / 1000) * 100}%`,
              top: `${(y / V_H) * 100}%`,
              opacity,
              zIndex: Math.round(k * 40) + (isActive ? 60 : 5),
              filter: blur > 0.12 ? `blur(${blur.toFixed(2)}px)` : undefined,
              transform: `translate(-50%, -50%) scale(${scale.toFixed(3)})`,
            }}
            onClick={(ev) => {
              ev.stopPropagation()
              if (movedRef.current > 6) return
              if (i !== active) selectIndex(i)
            }}
            aria-label={`${e.name}：${e.years}，${e.kicker}`}
            aria-current={isActive ? 'true' : undefined}
            data-depth={t.toFixed(2)}
          >
            <EmblemDisc era={e} size={isActive ? 320 : 240} />
            <span className="hs-node__name">{e.name}</span>
            <span className="hs-node__years">{e.years}</span>
          </button>
        ))}

        <button type="button" className="hs__arrow hs__arrow--prev" onClick={() => stepBy(-1)} aria-label="上一时期">
          ←
        </button>
        <button type="button" className="hs__arrow hs__arrow--next" onClick={() => stepBy(1)} aria-label="下一时期">
          →
        </button>
        <p className="hs__hint">点击时期切换 · 左右拖动圆环 · ← → 键</p>
      </div>

      {viewer && <ZoomViewer {...viewer} onClose={() => setViewer(null)} />}
    </div>
  )
}
