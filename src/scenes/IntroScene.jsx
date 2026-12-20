import { useCallback, useEffect, useRef, useState } from 'react'
import SealMark from '../components/system/SealMark.jsx'
import ShuttleGlyph from '../components/system/ShuttleGlyph.jsx'
import { buildDiyArtwork } from '../data/motifs.js'
import { hexToRgb, renderSilkCanvas } from '../engine/silkTexture.js'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'
import '../components/intro/intro.css'

const TITLE_CHARS = ['经', '纬', '之', '间']
const CAPTIONS = ['一缕丝线', '经纬交织', '纹样显现', '落款']

// 时间轴（毫秒）
const FULL = {
  threadEnd: 1500,
  warpStart: 1550,
  weaveStart: 2000,
  weaveSlowEnd: 3900,
  weaveEnd: 6900,
  brand: 6900,
  btn: 8400,
}
const SHORT = { autoEnter: 1700, btn: 0 }

const easeInOut = (p) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2)
const easeOut = (p) => 1 - Math.pow(1 - p, 3)
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v)

function cubic(p0, p1, p2, p3, t) {
  const mt = 1 - t
  return mt * mt * mt * p0 + 3 * mt * mt * t * p1 + 3 * mt * t * t * p2 + t * t * t * p3
}

// 预渲染：暗场底 + 整幅缂丝纹样（莲塘游鲤 · 玄金套色）
function buildLayers() {
  const bg = document.createElement('canvas')
  bg.width = 960
  bg.height = 540
  const b = bg.getContext('2d')
  const g = b.createRadialGradient(380, 180, 40, 480, 270, 720)
  g.addColorStop(0, '#1a2d2a')
  g.addColorStop(0.5, '#101d1b')
  g.addColorStop(1, '#0a1312')
  b.fillStyle = g
  b.fillRect(0, 0, 960, 540)
  // 极淡竖向经线纹
  for (let x = 0; x < 960; x += 22) {
    b.fillStyle = `rgba(239,233,219,${0.018 + 0.014 * Math.sin(x * 0.37)})`
    b.fillRect(x, 0, 1, 540)
  }
  // 细微丝纤维噪点
  b.globalAlpha = 0.05
  for (let i = 0; i < 1400; i++) {
    const x = (i * 197.3) % 960
    const y = (i * 331.7) % 540
    b.fillStyle = i % 2 ? '#e8c98e' : '#6f9a8c'
    b.fillRect(x, y, 1.2, 1.2)
  }
  b.globalAlpha = 1

  const art = buildDiyArtwork('lotus', 'single', 240, 285)
  const palette = ['#132320', '#d7ac5a', '#79a693', '#c9482f'].map(hexToRgb)
  const patch = renderSilkCanvas({
    width: 480,
    height: 570,
    cols: 240,
    rows: 285,
    idGrid: art.ids,
    shade: art.shade,
    palette,
    sheen: 0.5,
    seam: 0.32,
    warpMix: 1,
    shadeLift: 1,
    relief: 1.15,
    glow: 0.34,
    sheenBand: 0.32,
    vignette: 0.12,
  })
  return { bg, patch }
}

function drawShuttle(ctx, x, y, dir, scale) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(dir * scale, scale)
  // 身后 4 缕纬丝
  ctx.lineCap = 'round'
  for (let i = 0; i < 4; i++) {
    const k = [-3.6, -1.2, 1.2, 3.6][i]
    ctx.strokeStyle = i % 2 ? 'rgba(243,230,196,0.5)' : 'rgba(233,190,119,0.58)'
    ctx.lineWidth = 1.4
    ctx.beginPath()
    ctx.moveTo(-26, k)
    ctx.quadraticCurveTo(-56, k * 1.5, -92 - Math.abs(k) * 6, k * 0.5)
    ctx.stroke()
  }
  // 落影
  ctx.fillStyle = 'rgba(0,0,0,0.4)'
  ctx.beginPath()
  ctx.ellipse(0, 6, 26, 4, 0, 0, Math.PI * 2)
  ctx.fill()
  const wood = ctx.createLinearGradient(0, -8, 0, 8)
  wood.addColorStop(0, '#b07a4c')
  wood.addColorStop(0.45, '#74492a')
  wood.addColorStop(1, '#3d2314')
  ctx.fillStyle = wood
  ctx.beginPath()
  ctx.moveTo(-28, 0)
  ctx.bezierCurveTo(-14, -8, 14, -8, 28, 0)
  ctx.bezierCurveTo(14, 8, -14, 8, -28, 0)
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,224,178,0.42)'
  ctx.lineWidth = 1
  ctx.stroke()
  const tg = ctx.createLinearGradient(0, -4, 0, 4)
  tg.addColorStop(0, '#f4e2ac')
  tg.addColorStop(0.5, '#d2a857')
  tg.addColorStop(1, '#8f6f32')
  ctx.fillStyle = tg
  ctx.beginPath()
  ctx.roundRect(-12, -3.6, 24, 7.2, 3.6)
  ctx.fill()
  ctx.restore()
}

export default function IntroScene({ short = false, onEnter }) {
  const canvasRef = useRef(null)
  const layersRef = useRef(null)
  const timersRef = useRef([])
  const doneRef = useRef(false)
  const reduced = usePrefersReducedMotion()
  const [act, setAct] = useState(short || reduced ? 3 : 0)
  const [ready, setReady] = useState(short || reduced)
  const [leaving, setLeaving] = useState(false)

  const finish = useCallback(() => {
    if (doneRef.current) return
    doneRef.current = true
    setLeaving(true)
    const id = window.setTimeout(() => onEnter?.(), reduced ? 60 : 480)
    timersRef.current.push(id)
  }, [onEnter, reduced])

  // 主绘制循环
  useEffect(() => {
    const cv = canvasRef.current
    if (!cv) return undefined
    const ctx = cv.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
    let W = 0
    let H = 0
    const resize = () => {
      W = window.innerWidth
      H = window.innerHeight
      cv.width = Math.round(W * dpr)
      cv.height = Math.round(H * dpr)
      cv.style.width = `${W}px`
      cv.style.height = `${H}px`
    }
    resize()
    window.addEventListener('resize', resize)

    if (!layersRef.current) layersRef.current = buildLayers()
    const { bg, patch } = layersRef.current

    const T = FULL
    const t0 = performance.now()

    const draw = (t) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      // 1. 底
      ctx.drawImage(bg, 0, 0, W, H)

      const ph = Math.min(H * 0.58, 520)
      const pw = (ph * 240) / 285
      const px = (W - pw) / 2
      const py = (H - ph) / 2 - H * 0.035

      // 2. 第一幕：一缕丝线
      if (t < T.threadEnd + 520) {
        const prog = easeInOut(clamp01(t / T.threadEnd))
        const fade = 1 - clamp01((t - T.threadEnd - 60) / 420)
        const P = [
          [-0.04 * W, 0.66 * H],
          [0.26 * W, 0.95 * H],
          [0.5 * W, 0.2 * H],
          [1.05 * W, 0.42 * H],
        ]
        const pts = []
        const N = 70
        for (let i = 0; i <= N * prog; i++) {
          const s = i / N
          const wob = Math.sin(s * 17 + t * 0.004) * 3 * Math.sin(Math.PI * s)
          pts.push([cubic(P[0][0], P[1][0], P[2][0], P[3][0], s), cubic(P[0][1], P[1][1], P[2][1], P[3][1], s) + wob])
        }
        if (pts.length > 1) {
          const stroke = (width, color, blur = 0) => {
            ctx.save()
            ctx.globalAlpha = fade
            ctx.lineCap = 'round'
            ctx.lineJoin = 'round'
            ctx.strokeStyle = color
            ctx.lineWidth = width
            if (blur) {
              ctx.shadowColor = color
              ctx.shadowBlur = blur
            }
            ctx.beginPath()
            ctx.moveTo(pts[0][0], pts[0][1])
            for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1])
            ctx.stroke()
            ctx.restore()
          }
          stroke(18, 'rgba(200,160,86,0.07)', 0)
          stroke(7, 'rgba(214,176,104,0.2)', 0)
          stroke(2.6, 'rgba(232,201,142,0.85)', 12)
          stroke(1.1, 'rgba(255,244,220,0.95)', 0)
          const tip = pts[pts.length - 1]
          const tg = ctx.createRadialGradient(tip[0], tip[1], 0, tip[0], tip[1], 26)
          tg.addColorStop(0, `rgba(255,240,210,${0.75 * fade})`)
          tg.addColorStop(0.35, `rgba(232,201,142,${0.28 * fade})`)
          tg.addColorStop(1, 'rgba(232,201,142,0)')
          ctx.fillStyle = tg
          ctx.fillRect(tip[0] - 26, tip[1] - 26, 52, 52)
        }
      }

      // 3. 第二、三幕：绷经 → 逐行织出纹样
      if (t >= T.warpStart) {
        // 经线逐根绷开
        const colsN = 34
        ctx.save()
        ctx.lineWidth = 1
        for (let i = 0; i < colsN; i++) {
          const st = T.warpStart + i * 20
          const p = easeOut(clamp01((t - st) / 480))
          if (p <= 0) continue
          const x = px + ((i + 0.5) / colsN) * pw
          const len = ph * p
          ctx.strokeStyle = `rgba(232,217,184,${0.12 + 0.1 * Math.sin(i * 1.3) ** 2})`
          ctx.beginPath()
          ctx.moveTo(x, py + ph)
          ctx.lineTo(x + Math.sin(i * 2.1) * 0.8, py + ph - len)
          ctx.stroke()
        }
        ctx.restore()

        // 织造进度 f
        let f = 0
        if (t >= T.weaveStart) {
          if (t < T.weaveSlowEnd) {
            f = 0.13 * clamp01((t - T.weaveStart) / (T.weaveSlowEnd - T.weaveStart))
          } else {
            f = 0.13 + 0.87 * clamp01((t - T.weaveSlowEnd) / (T.weaveEnd - T.weaveSlowEnd))
          }
        }
        if (f > 0) {
          const PHc = patch.height
          const PWc = patch.width
          const sh = PHc * Math.min(1, f)
          const dh = ph * Math.min(1, f)
          ctx.drawImage(patch, 0, PHc - sh, PWc, sh, px, py + ph - dh, pw, dh)
        }

        // 织口金线 + 梭
        if (t >= T.weaveStart && t < T.weaveEnd + 260) {
          const yF = py + ph * (1 - Math.min(1, f))
          const dimAfter = 1 - clamp01((t - T.weaveEnd) / 260)
          ctx.save()
          ctx.globalAlpha = dimAfter
          // 织口柔光
          const fg = ctx.createLinearGradient(0, yF - 26, 0, yF + 6)
          fg.addColorStop(0, 'rgba(232,201,142,0)')
          fg.addColorStop(0.8, 'rgba(232,201,142,0.22)')
          fg.addColorStop(1, 'rgba(255,236,200,0)')
          ctx.fillStyle = fg
          ctx.fillRect(px - 8, yF - 26, pw + 16, 32)
          ctx.strokeStyle = 'rgba(246,220,164,0.95)'
          ctx.lineWidth = 1.8
          ctx.shadowColor = 'rgba(232,201,142,0.9)'
          ctx.shadowBlur = 10
          ctx.beginPath()
          ctx.moveTo(px, yF)
          ctx.lineTo(px + pw, yF)
          ctx.stroke()
          ctx.restore()

          // 梭：按趟左右往返
          const P = 900
          const k = Math.floor((t - T.weaveStart) / P)
          const pr = clamp01(((t - T.weaveStart) % P) / P)
          const dir = k % 2 === 0 ? 1 : -1
          const sx = dir > 0 ? px - 26 + (pw + 52) * pr : px + pw + 26 - (pw + 52) * pr
          ctx.save()
          ctx.globalAlpha = dimAfter
          drawShuttle(ctx, sx, yF + 0.5, dir, Math.max(0.72, Math.min(1.05, pw / 420)))
          ctx.restore()
        }
      }

      // 4. 第四幕：纹样退为暗纹底
      if (t >= T.brand) {
        const dim = easeOut(clamp01((t - T.brand) / 950))
        const g2 = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, Math.max(W, H) * 0.72)
        g2.addColorStop(0, `rgba(11,21,19,${0.66 + 0.2 * dim})`)
        g2.addColorStop(1, `rgba(8,15,14,${0.74 + 0.22 * dim})`)
        ctx.fillStyle = g2
        ctx.fillRect(0, 0, W, H)
      }
    }

    let raf = 0
    let stopped = false
    const END_T = T.brand + 1250
    if (reduced) {
      draw(END_T)
      return () => window.removeEventListener('resize', resize)
    }
    if (short) {
      // 短版：直接从落款画面起，缓缓收暗
      draw(END_T - 600)
      return () => window.removeEventListener('resize', resize)
    }
    const tick = (now) => {
      if (stopped) return
      const t = now - t0
      draw(t)
      if (t >= END_T) {
        stopped = true
        return
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      stopped = true
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [reduced, short])

  // 各幕推进（DOM 落款与按钮）
  useEffect(() => {
    if (reduced) {
      setAct(3)
      setReady(true)
      return undefined
    }
    const ids = []
    if (short) {
      setAct(3)
      setReady(true)
      ids.push(window.setTimeout(() => finish(), SHORT.autoEnter))
      return () => ids.forEach((i) => window.clearTimeout(i))
    }
    ids.push(window.setTimeout(() => setAct(1), FULL.warpStart))
    ids.push(window.setTimeout(() => setAct(2), FULL.weaveStart))
    ids.push(window.setTimeout(() => setAct(3), FULL.brand))
    ids.push(window.setTimeout(() => setReady(true), FULL.btn))
    return () => ids.forEach((i) => window.clearTimeout(i))
  }, [reduced, short, finish])

  // 跳过 / 键盘
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') finish()
      if (e.key === 'Enter' && ready) finish()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      timersRef.current.forEach((i) => window.clearTimeout(i))
    }
  }, [finish, ready])

  return (
    <main
      className={`intro${leaving ? ' is-leaving' : ''}${short ? ' intro--short' : ''}`}
      data-act={act}
      aria-label="开场动画：一缕丝线，织出千年"
    >
      <canvas ref={canvasRef} className="intro__canvas" aria-hidden="true" />
      <div className="intro__vignette" aria-hidden="true" />

      <div className={`intro__caption${act < 3 ? ' is-on' : ''}`} aria-hidden="true">
        <i />
        <span>{CAPTIONS[Math.min(act, 2)]}</span>
      </div>

      <div className={`intro__brand${act >= 3 ? ' is-on' : ''}`}>
        <p className="intro__kicker">一场跨越千年的缂丝数字文化展览</p>
        <h1 className="intro__title" aria-label="经纬之间">
          {TITLE_CHARS.map((ch, i) => (
            <span className="intro__char" key={ch} style={{ '--i': i }} aria-hidden="true">
              <span>{ch}</span>
            </span>
          ))}
        </h1>
        <div className="intro__seal">
          <SealMark size={52} />
        </div>
        <p className="intro__en" lang="en">
          Between Warp &amp; Weft
        </p>
        <p className="intro__tagline">一梭一线，织就千年。</p>
        <div className={`intro__actions${ready ? ' is-on' : ''}`}>
          <button type="button" className="btn-line intro__enter" onClick={finish} disabled={!ready || leaving} tabIndex={ready ? 0 : -1}>
            <ShuttleGlyph className="btn-line__glyph" />
            <span className="btn-line__label">进入展览</span>
          </button>
        </div>
      </div>

      {!ready && (
        <button type="button" className="intro__skip" onClick={finish}>
          跳过动画
        </button>
      )}
      <div className="intro__veil" aria-hidden="true" />
    </main>
  )
}
