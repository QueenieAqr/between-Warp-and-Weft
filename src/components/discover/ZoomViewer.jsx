import { useCallback, useEffect, useRef, useState } from 'react'

// 看纹理：全屏放大层。滚轮/按钮缩放（1×–4×，按原图分辨率自适应）、拖动平移、双击切换、ESC 关闭。
export default function ZoomViewer({ src, title, meta, credit, onClose }) {
  const [scale, setScale] = useState(1)
  const [tx, setTx] = useState(0)
  const [ty, setTy] = useState(0)
  const [nat, setNat] = useState({ w: 0, h: 0 })
  const drag = useRef(null)
  const closeRef = useRef(null)
  const stageRef = useRef(null)

  const maxScale = nat.w && nat.w < 700 ? 3.4 : 4.2

  useEffect(() => {
    const prev = document.activeElement
    closeRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
      if (e.key === '+' || e.key === '=') setScale((s) => Math.min(maxScale, +(s * 1.25).toFixed(2)))
      if (e.key === '-') setScale((s) => Math.max(1, +(s / 1.25).toFixed(2)))
      if (e.key.startsWith('Arrow')) {
        e.preventDefault()
        const d = 36
        setTx((v) => v + (e.key === 'ArrowLeft' ? d : e.key === 'ArrowRight' ? -d : 0))
        setTy((v) => v + (e.key === 'ArrowUp' ? d : e.key === 'ArrowDown' ? -d : 0))
      }
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      if (prev && prev.focus) prev.focus()
    }
  }, [onClose, maxScale])

  useEffect(() => {
    setScale(1)
    setTx(0)
    setTy(0)
    setNat({ w: 0, h: 0 })
  }, [src])

  const zoomAt = useCallback(
    (next) => {
      const s = Math.max(1, Math.min(maxScale, next))
      // 缩放时把平移量按比例收回，避免放大后画面丢失
      const k = s / scale
      setScale(s)
      setTx((v) => (s === 1 ? 0 : v * k))
      setTy((v) => (s === 1 ? 0 : v * k))
    },
    [scale, maxScale]
  )

  const onWheel = (e) => {
    e.preventDefault()
    zoomAt(scale * (e.deltaY < 0 ? 1.14 : 1 / 1.14))
  }

  const onPointerDown = (e) => {
    if (e.button !== 0) return
    drag.current = { x: e.clientX, y: e.clientY, tx, ty }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const onPointerMove = (e) => {
    if (!drag.current) return
    const d = drag.current
    setTx(d.tx + (e.clientX - d.x))
    setTy(d.ty + (e.clientY - d.y))
  }
  const onPointerUp = (e) => {
    drag.current = null
    e.currentTarget.releasePointerCapture?.(e.pointerId)
  }

  const onDoubleClick = () => {
    if (scale > 1.05) {
      setScale(1)
      setTx(0)
      setTy(0)
    } else {
      zoomAt(2)
    }
  }

  return (
    <div className="zoom" role="dialog" aria-modal="true" aria-label={`放大查看：${title || '作品'}`}>
      <header className="zoom__bar">
        <div className="zoom__info">
          {title && <b>{title}</b>}
          {meta && <span>{meta}</span>}
        </div>
        <div className="zoom__tools">
          <button type="button" onClick={() => zoomAt(scale / 1.25)} disabled={scale <= 1} aria-label="缩小">
            −
          </button>
          <span className="zoom__pct" aria-live="polite">
            {Math.round(scale * 100)}%
          </span>
          <button type="button" onClick={() => zoomAt(scale * 1.25)} disabled={scale >= maxScale - 0.01} aria-label="放大">
            +
          </button>
          <button
            type="button"
            className="zoom__reset"
            onClick={() => {
              setScale(1)
              setTx(0)
              setTy(0)
            }}
            disabled={scale <= 1}
          >
            还原
          </button>
          <button ref={closeRef} type="button" className="zoom__close" onClick={onClose}>
            关闭
          </button>
        </div>
      </header>

      <div
        className={`zoom__stage${scale > 1 ? ' is-zoomed' : ''}`}
        ref={stageRef}
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={onDoubleClick}
        onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}
      >
        <img
          src={src}
          alt={title || '作品放大图'}
          draggable={false}
          onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
          style={{ transform: `translate(${tx}px, ${ty}px) scale(${scale})` }}
        />
      </div>

      <footer className="zoom__foot">
        <span>{credit || '图片为所提供参考图，仅作展览展示'}</span>
        <span className="zoom__hint">滚轮 / ± 缩放 · 拖动平移 · 双击还原 · ESC 关闭</span>
      </footer>
    </div>
  )
}
