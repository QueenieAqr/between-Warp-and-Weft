import { useMemo, useState } from 'react'
import { makeKeys } from '../../engine/patternArt.js'
import { copyCanvas, renderSilkCanvas } from '../../engine/silkTexture.js'
import { FAN_PALETTE, FAN_PALETTE_HEX, buildFanArtwork } from '../../data/fanArt.js'
import ShuttleGlyph from '../system/ShuttleGlyph.jsx'

/*
 * 第二课 · 正反面：一柄装裱好的团扇。
 * 扇面按 240×240 根丝线逐像素织出（原创工笔「莲塘游鲤」：荷花、荷叶、双锦鲤、浮萍），
 * 以清代「透缂」为准：正反花纹一致、无线头。正面暖光斜照、背面光向反转并偏冷；扇框、扇柄、流苏与投影一起构成 3D 观感。不是实物照片。
 */

const FAN_COLS = 240
const FAN_ROWS = 240
const TEX = 960
const FAN_KEYS = makeKeys(FAN_PALETTE_HEX.length)

let _fanArt = null
let _fanTex = null

function getFanTextures() {
  if (_fanTex) return _fanTex
  if (!_fanArt) _fanArt = buildFanArtwork(FAN_COLS, FAN_ROWS, FAN_KEYS)
  const art = _fanArt
  const front = renderSilkCanvas({
    width: TEX,
    height: TEX,
    cols: FAN_COLS,
    rows: FAN_ROWS,
    idGrid: art.ids,
    shade: art.shade,
    palette: FAN_PALETTE,
    sheen: 0.5,
    seam: 0.34,
    warpMix: 1,
    shadeLift: 1,
    relief: 1.05,
    light: [-0.62, -0.72, 0.5],
    glow: 0.3,
    sheenBand: 0.32,
    vignette: 0.24,
  })
  const back = renderSilkCanvas({
    width: TEX,
    height: TEX,
    cols: FAN_COLS,
    rows: FAN_ROWS,
    idGrid: art.ids,
    shade: art.shade,
    palette: FAN_PALETTE,
    sheen: -0.55,
    seam: 0.26,
    warpMix: 0.8,
    warp: [232, 224, 204],
    rough: 0.06,
    shadeLift: 0.82,
    relief: 0.8,
    light: [0.55, -0.62, 0.5],
    glow: 0.22,
    sheenBand: 0.14,
    vignette: 0.26,
    cool: 0.9,
  })
  _fanTex = { front, back }
  return _fanTex
}

function FanSide({ side, tex }) {
  return (
    <div className={`fan__side fan__side--${side}`}>
      {/* 扇柄与流苏（衬在扇面之后） */}
      <svg className="fan__handle" viewBox="0 0 120 200" aria-hidden="true">
        <defs>
          <linearGradient id={`fan-wood-${side}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#2e1c0e" />
            <stop offset="0.35" stopColor="#6e4a29" />
            <stop offset="0.55" stopColor="#9a6d3e" />
            <stop offset="0.8" stopColor="#5a3a20" />
            <stop offset="1" stopColor="#26160b" />
          </linearGradient>
        </defs>
        <path
          d="M46 6 L74 6 L70 118 C70 128 62 134 60 134 C58 134 50 128 50 118 Z"
          fill={`url(#fan-wood-${side})`}
        />
        <rect x="52" y="14" width="4" height="96" rx="2" fill="rgba(255,226,180,.18)" />
        <rect x="44" y="112" width="32" height="7" rx="3.5" fill="#3a2414" />
        <g className="fan__tassel">
          <path d="M60 134 C60 146 58 152 56 158" stroke="#b4533f" strokeWidth="2" fill="none" />
          <circle cx="60" cy="136" r="3.4" fill="#c8a056" />
          <path d="M56 158 C46 172 44 188 46 200 L76 200 C78 188 76 172 66 158 Z" fill="#a83a2a" />
          <path
            d="M58 160 L54 198 M62 160 L62 200 M66 160 L70 198"
            stroke="rgba(40,10,6,.35)"
            strokeWidth="1.2"
            fill="none"
          />
          <rect x="52" y="154" width="17" height="6" rx="2" fill="#c8a056" />
        </g>
      </svg>

      {/* 扇面 */}
      <div className="fan__disc">
        <canvas
          className="fan__silk"
          width={TEX}
          height={TEX}
          ref={(el) => {
            if (el) copyCanvas(el, tex)
          }}
          aria-hidden="true"
        />
        <svg className="fan__frame" viewBox="0 0 320 320" aria-hidden="true">
          <defs>
            <linearGradient id={`fan-ring-${side}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#9a6d3e" />
              <stop offset="0.35" stopColor="#5a3a20" />
              <stop offset="0.7" stopColor="#7a5230" />
              <stop offset="1" stopColor="#2a180b" />
            </linearGradient>
          </defs>
          <circle cx="160" cy="160" r="153" fill="none" stroke={`url(#fan-ring-${side})`} strokeWidth="16" />
          <circle cx="160" cy="160" r="159.4" fill="none" stroke="rgba(255,224,178,.3)" strokeWidth="1" />
          <circle cx="160" cy="160" r="146" fill="none" stroke="rgba(0,0,0,.55)" strokeWidth="1.6" />
        </svg>
        <span className="fan__gloss" aria-hidden="true" />
      </div>
    </div>
  )
}

export default function LessonSides({ onNext, embedded = false }) {
  const [flipped, setFlipped] = useState(false)
  const [seenBack, setSeenBack] = useState(false)
  const tex = useMemo(() => getFanTextures(), [])

  const toggle = () => {
    setFlipped((f) => {
      const next = !f
      if (next) setSeenBack(true)
      return next
    })
  }

  return (
    <div className="lesson lesson-sides">
      <aside className="lesson__side">
        <p className="lesson__kicker">{embedded ? '探索织造原理' : '第二课'}</p>
        <h2 className="lesson__title">正反面</h2>
        <div className="lesson__copy">
          <h3>花纹织在里头</h3>
          <p>
            通经回纬，每一梭纬线都织进经纬之间。花纹不是绣在表面上，而是织在织物里头——所以翻到背面，花纹仍在。
          </p>
          <h3>清代的「透缂」</h3>
          <p>
            双面缂，也叫透缂，创制于清代：换梭时把线头藏好，正反两面花纹一致、平整干净，看不出痕迹。眼前这柄团扇，便是仿透缂的规矩装裱的。
          </p>
        </div>
        <div className="lesson__actions">
          <button type="button" className="btn-line btn-line--wb" onClick={toggle}>
            <ShuttleGlyph className="btn-line__glyph" />
            <span>{flipped ? '翻回正面' : '翻过来看背面'}</span>
          </button>
          {!embedded && (
            <button
              type="button"
              className="btn-line btn-line--wb btn-line--ghost"
              onClick={onNext}
              disabled={!seenBack}
              title={seenBack ? undefined : '先翻到背面看看'}
            >
              <ShuttleGlyph className="btn-line__glyph" />
              <span>下一课 · 自定纹样</span>
            </button>
          )}
        </div>
      </aside>

      <div className="lesson__stage sides">
        <div className="sides__spot" aria-hidden="true" />
        <div className="fan">
          <div className={`fan__flip${flipped ? ' is-flipped' : ''}`}>
            <FanSide side="front" tex={tex.front} />
            <FanSide side="back" tex={tex.back} />
          </div>
          <span className="fan__shadow" aria-hidden="true" />
        </div>
        <p className="sides__label" aria-live="polite">
          眼前是<b>{flipped ? '背面' : '正面'}</b>
          <span>{flipped ? ' — 花纹仍在，不见线头' : ' — 经纬隐现，丝光泛动'}</span>
        </p>
      </div>
    </div>
  )
}
