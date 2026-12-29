import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { TECHNIQUES, TECH_FAMILIES, FAMILY_MAP, TECH_MAP } from '../../data/techniques.js'
import { asset } from '../../engine/asset.js'
import { getTechniqueSwatch } from '../../engine/techniqueSwatch.js'
import ZoomViewer from './ZoomViewer.jsx'

const N = TECHNIQUES.length
const STEP = (Math.PI * 2) / N

function wrapHalf(u) {
  let x = ((u + N / 2) % N + N) % N
  return x - N / 2
}

function SwatchCanvas({ swatchKey, size = 520, className }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const src = getTechniqueSwatch(swatchKey, size)
    el.width = src.width
    el.height = src.height
    const ctx = el.getContext('2d')
    ctx.clearRect(0, 0, el.width, el.height)
    ctx.drawImage(src, 0, 0)
  }, [swatchKey, size])
  return <canvas ref={ref} className={className} aria-hidden="true" />
}

// 赛博画廊：倾斜透视的丝线圆环上排列十七类技法；当前技法在环的正前上方，其余沿环形成纵深。
export default function TechniqueGallery({ onOpenPrinciple }) {
  const [active, setActive] = useState(0)
  const [rot, setRot] = useState(0)
  const [family, setFamily] = useState(null)
  const [viewer, setViewer] = useState(null)
  const openFigure = (img) => {
    setViewer({
      src: asset(img.src),
      title: img.caption,
      meta: img.kind === 'real' ? '真实作品图 · 图片仅供展览展示' : '参照图',
      credit: img.credit,
    })
  }
  const rotRef = useRef(0)
  const targetRef = useRef(0)
  const rafRef = useRef(0)
  const dragRef = useRef(null)
  const movedRef = useRef(0)
  const rootRef = useRef(null)

  // 平滑旋转（指数趋近；减少动态效果时直接跳转）
  const animateTo = useCallback((target, instant = false) => {
    targetRef.current = target
    cancelAnimationFrame(rafRef.current)
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (instant || reduced) {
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
      rotRef.current = cur + d * 0.17
      setRot(rotRef.current)
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [])

  const selectIndex = useCallback(
    (i, { instant = false } = {}) => {
      const idx = ((i % N) + N) % N
      setActive(idx)
      const cur = rotRef.current
      const delta = wrapHalf(idx - cur)
      animateTo(cur + delta, instant)
    },
    [animateTo]
  )

  useEffect(() => () => cancelAnimationFrame(rafRef.current), [])

  const stepBy = useCallback(
    (dir) => {
      const cur = rotRef.current
      const nextRot = Math.round(cur) + dir
      const nextIdx = ((Math.round(nextRot) % N) + N) % N
      setActive(nextIdx)
      animateTo(nextRot)
    },
    [animateTo]
  )

  // 键盘 ← →
  useEffect(() => {
    const onKey = (e) => {
      if (viewer) return
      const root = rootRef.current
      if (!root || root.closest('[hidden]')) return
      if (document.querySelector('.principle')) return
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

  // 拖动轮盘
  const onPointerDown = (e) => {
    if (e.button !== 0) return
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
    const next = d.rot - dx * 0.011 * (N / 17) * 1.6
    rotRef.current = next
    setRot(next)
    const idx = ((Math.round(next) % N) + N) % N
    setActive((prev) => (prev === idx ? prev : idx))
  }
  const onPointerUp = (e) => {
    if (!dragRef.current) return
    dragRef.current = null
    e.currentTarget.releasePointerCapture?.(e.pointerId)
    animateTo(Math.round(rotRef.current))
  }

  const t = TECHNIQUES[active]
  const fam = FAMILY_MAP[t.family]
  const imgSrc = t.image ? asset(t.image.src) : ''

  const nodes = useMemo(() => {
    return TECHNIQUES.map((tech, i) => {
      const u = wrapHalf(i - rot)
      const a = u * STEP
      const depth = (Math.cos(a) + 1) / 2 // 1 正前 · 0 正后
      const x = 50 + 40 * Math.sin(a)
      const y = 54 - 27 * Math.cos(a)
      const isFront = Math.abs(u) < 0.5
      const scale = isFront ? 1.16 : 0.55 + 0.42 * Math.pow(depth, 1.15)
      const opacity = (isFront ? 1 : 0.16 + 0.8 * Math.pow(depth, 1.5)) * (family && tech.family !== family && !isFront ? 0.34 : 1)
      const blur = isFront ? 0 : (1 - depth) * 1.6
      return { tech, i, x, y, depth, scale, opacity, blur, isFront }
    })
  }, [rot, family])

  return (
    <div className="tg" ref={rootRef}>
      <div className="tg__stage" onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}>
        {/* 丝线圆环轨迹 */}
        <svg className="tg__ring" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <ellipse cx="50" cy="54" rx="40" ry="27" fill="none" stroke="rgba(200,160,86,0.34)" strokeWidth="0.22" />
          <ellipse cx="50" cy="54" rx="37.6" ry="24.8" fill="none" stroke="rgba(239,233,219,0.14)" strokeWidth="0.18" strokeDasharray="0.8 1.2" />
          <ellipse cx="50" cy="54" rx="42.4" ry="29.2" fill="none" stroke="rgba(111,154,140,0.22)" strokeWidth="0.18" />
        </svg>

        {nodes.map(({ tech, i, x, y, depth, scale, opacity, blur, isFront }) => {
          const isActive = i === active
          const f = FAMILY_MAP[tech.family]
          return (
            <button
              key={tech.id}
              type="button"
              className={`tg__node${isActive ? ' is-active' : ''}${isFront && !isActive ? ' is-near' : ''}`}
              style={{
                left: `${x}%`,
                top: `${y}%`,
                opacity,
                zIndex: Math.round(depth * 60) + (isActive ? 80 : 10),
                filter: blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : undefined,
                transform: `translate(-50%, -50%) scale(${scale.toFixed(3)})`,
              }}
              aria-label={`${tech.name}${tech.alias ? `（${tech.alias}）` : ''} · ${f.name}`}
              aria-current={isActive ? 'true' : undefined}
              onClick={(e) => {
                e.stopPropagation()
                if (movedRef.current > 6) return
                if (isActive) return
                selectIndex(i)
              }}
            >
              <i className="tg__dot" style={{ '--fc': f.color }} aria-hidden="true" />
              <span className="tg__label">{tech.name}</span>
            </button>
          )
        })}

        {/* 环心：当前技法的织片视窗 */}
        <div className={`tg__lens tg__lens--${t.family}`} aria-live="polite">
          <div className="tg__lensFrame">
            {t.image ? (
              <img src={imgSrc} alt={`${t.image.caption}`} draggable={false} />
            ) : (
              <SwatchCanvas swatchKey={t.swatch} size={520} className="tg__swatch" />
            )}
          </div>
          <p className="tg__lensTag">
            <i style={{ background: fam.color }} aria-hidden="true" />
            {fam.name} · {t.name}
          </p>
        </div>

        <div className="tg__controls" onPointerDown={(e) => e.stopPropagation()}>
          <button type="button" onClick={() => stepBy(-1)} aria-label="上一技法">
            ←
          </button>
          <span className="tg__count">
            {String(active + 1).padStart(2, '0')} <i>/ {N}</i>
          </span>
          <button type="button" onClick={() => stepBy(1)} aria-label="下一技法">
            →
          </button>
          <span className="tg__dragHint">拖动轮盘 · 点击技法名 · ← → 键</span>
        </div>
      </div>

      <aside className="tg__detail" aria-live="polite">
        <div className="tg__detailHead">
          <p className="tg__family" style={{ color: fam.color }}>
            <i style={{ background: fam.color }} aria-hidden="true" />
            {fam.name}
          </p>
          <h3 className="tg__name">{t.name}</h3>
          {t.alias && <p className="tg__alias">{t.alias}</p>}
          <p className="tg__oneLine">{t.oneLine}</p>
        </div>

        <dl className="tg__text">
          <div>
            <dt>工艺原理</dt>
            <dd>{t.principle}</dd>
          </div>
          <div>
            <dt>工艺特点</dt>
            <dd>{t.features}</dd>
          </div>
          <div>
            <dt>辨识要点</dt>
            <dd>{t.identify}</dd>
          </div>
        </dl>

        <div className="tg__figure">
          {t.image ? (
            <>
              <button
                type="button"
                className="tg__imgBtn"
                onClick={() => openFigure(t.image)}
                aria-label="放大查看图片与织物质感"
              >
                <img src={imgSrc} alt={t.image.caption} draggable={false} />
                <span className="tg__imgHint">放大看纹理</span>
              </button>
              <p className="tg__cap">
                {t.image.kind === 'related' && <em>参照图 · </em>}
                {t.image.caption}
              </p>
              <p className="tg__credit">
                {t.image.credit}
                {t.image.url && (
                  <>
                    {' · '}
                    <a href={t.image.url} target="_blank" rel="noreferrer">
                      原文 ↗
                    </a>
                  </>
                )}
              </p>
            </>
          ) : (
            <>
              <p className="tg__cap tg__cap--demo">
                <em>技法原理示意 · 程序生成，非文物照片</em>
              </p>
              <p className="tg__credit">由本项目丝织纹理引擎按技法特征织出的小样，用于理解色界与走向。</p>
            </>
          )}
        </div>

        {t.works.length > 0 && (
          <div className="tg__works">
            <h4>{t.image ? '关联作品' : '专题所记代表作品'}</h4>
            <ul>
              {t.works.map((w) => (
                <li key={w.name}>
                  <b>{w.name}</b>
                  <span>
                    {w.era} · {w.museum}
                  </span>
                  <p>{w.note}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {t.note && <p className="tg__note">{t.note}</p>}

        {t.demo === 'sides' && (
          <button type="button" className="btn-line btn-line--wb tg__demoBtn" onClick={() => onOpenPrinciple?.('sides')}>
            去看「正反面」交互演示
          </button>
        )}

        <p className="tg__source">
          资料出处：技法释义据
          <a href="https://www.dpm.org.cn/topic/onegold.html" target="_blank" rel="noreferrer">
            故宫博物院「一寸缂丝一寸金」专题
          </a>
          ，辨识要点为据词条与图版归纳的可观察特征；真迹配图据项目所提供参考图，原始版权归各收藏机构所有，当代参照图见上方图源链接。其余未配图的技法均为本项目程序生成的原理示意，非文物照片。
        </p>
      </aside>

      {/* 技法谱系索引 */}
      <div className="tg__index" aria-label="技法谱系">
        {TECH_FAMILIES.map((f) => (
          <div key={f.id} className="tg__indexGroup">
            <button
              type="button"
              className={`tg__familyBtn${family === f.id ? ' is-active' : ''}`}
              style={{ '--fc': f.color }}
              onClick={() => setFamily((v) => (v === f.id ? null : f.id))}
              aria-pressed={family === f.id}
            >
              {f.name}
            </button>
            {TECHNIQUES.map((tech, i) =>
              tech.family === f.id ? (
                <button
                  key={tech.id}
                  type="button"
                  className={`tg__indexItem${i === active ? ' is-active' : ''}`}
                  onClick={() => selectIndex(i)}
                >
                  {tech.name}
                </button>
              ) : null
            )}
          </div>
        ))}
      </div>

      {viewer && <ZoomViewer {...viewer} onClose={() => setViewer(null)} />}
    </div>
  )
}

export { TECH_MAP }
