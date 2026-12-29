import { useEffect, useRef, useState } from 'react'
import './cine.css'

// 影院层：全屏视频播放（纪录片正片 / 预告片共用）。
// 打开时派发 jw:media 让配乐压下；关闭时恢复。ESC 或「关闭」退出。
export function fmtTime(sec) {
  if (!sec || !isFinite(sec)) return ''
  const m = Math.floor(sec / 60)
  const s = Math.round(sec % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

export default function CineModal({ src, poster, title, credit, note, errText, onClose }) {
  const [duration, setDuration] = useState('')
  const [err, setErr] = useState(false)
  const videoRef = useRef(null)
  const closeRef = useRef(null)

  useEffect(() => {
    const prev = document.activeElement
    closeRef.current?.focus()
    try {
      window.dispatchEvent(new CustomEvent('jw:media', { detail: { playing: true } }))
    } catch {
      /* 忽略 */
    }
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      try {
        window.dispatchEvent(new CustomEvent('jw:media', { detail: { playing: false } }))
      } catch {
        /* 忽略 */
      }
      const v = videoRef.current
      if (v) v.pause()
      if (prev && prev.focus) prev.focus()
    }
  }, [onClose])

  return (
    <div className="cine" role="dialog" aria-modal="true" aria-labelledby="cine-title">
      <header className="cine__bar">
        <div>
          <b id="cine-title">{title}</b>
          <span>
            {credit}
            {duration ? ` · ${duration}` : ''}
          </span>
        </div>
        <button ref={closeRef} type="button" className="cine__close" onClick={onClose}>
          关闭
        </button>
      </header>
      <div className="cine__stage">
        {err ? (
          <p className="cine__err">{errText || '视频文件尚未就位，请稍后再试。'}</p>
        ) : (
          <video
            ref={videoRef}
            src={src}
            poster={poster}
            controls
            autoPlay
            playsInline
            onLoadedMetadata={(e) => setDuration(fmtTime(e.currentTarget.duration))}
            onError={() => setErr(true)}
          />
        )}
      </div>
      {note && <p className="cine__note">{note}</p>}
    </div>
  )
}
