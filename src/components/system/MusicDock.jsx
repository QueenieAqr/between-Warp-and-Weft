import { useEffect, useRef, useState } from 'react'
import './music.css'

// 配乐：Otomusu《蓮池に舟を浮かべて》（免费商用、可加工、署名任意；见 docs/assets-needed.md）。
// 浏览器不允许未经交互自动出声：首次点击 / 按键时淡入起播；右下角一枚小开关可随时关 / 开。
const SRC = `${import.meta.env.BASE_URL}music/lotus-pond.mp3`
const PREF_KEY = 'jw-music'
const TARGET_VOL = 0.36

export default function MusicDock() {
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)
  const intentRef = useRef(true)
  const fadeRef = useRef(0)

  const fadeTo = (to, ms, done) => {
    const a = audioRef.current
    if (!a) return
    cancelAnimationFrame(fadeRef.current)
    const from = a.volume
    const t0 = performance.now()
    const step = (now) => {
      const p = Math.min(1, (now - t0) / ms)
      a.volume = Math.max(0, Math.min(1, from + (to - from) * p))
      if (p < 1) fadeRef.current = requestAnimationFrame(step)
      else if (done) done()
    }
    fadeRef.current = requestAnimationFrame(step)
  }

  const start = () => {
    const a = audioRef.current
    if (!a || !intentRef.current) return
    a.volume = 0
    const p = a.play()
    if (p && typeof p.then === 'function') {
      p.then(() => {
        setPlaying(true)
        fadeTo(TARGET_VOL, 2400)
      }).catch(() => {
        setPlaying(false)
      })
    }
  }

  const stop = (remember) => {
    const a = audioRef.current
    if (!a) return
    if (remember) {
      intentRef.current = false
      try {
        localStorage.setItem(PREF_KEY, 'off')
      } catch {
        /* 忽略 */
      }
    }
    fadeTo(0, 420, () => {
      a.pause()
      setPlaying(false)
    })
  }

  // 首次用户手势时起播
  useEffect(() => {
    let pref = 'on'
    try {
      pref = localStorage.getItem(PREF_KEY) || 'on'
    } catch {
      pref = 'on'
    }
    if (pref === 'off') {
      intentRef.current = false
      return undefined
    }
    // 如果此前已有过交互（例如从别的场景回来），直接尝试续播
    start()
    const onGesture = () => {
      const el = audioRef.current
      if (el && el.paused && intentRef.current && el.dataset.mediaPause !== '1') start()
    }
    window.addEventListener('pointerdown', onGesture, { passive: true })
    window.addEventListener('keydown', onGesture)
    return () => {
      window.removeEventListener('pointerdown', onGesture)
      window.removeEventListener('keydown', onGesture)
      cancelAnimationFrame(fadeRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 纪录片等视频播放时压下配乐，关闭后恢复（全局自定义事件 jw:media）
  useEffect(() => {
    const onMedia = (e) => {
      const a = audioRef.current
      if (!a) return
      if (e.detail && e.detail.playing) {
        if (!a.paused) {
          a.dataset.mediaPause = '1'
          cancelAnimationFrame(fadeRef.current)
          a.pause()
          setPlaying(false)
        }
      } else if (a.dataset.mediaPause === '1') {
        delete a.dataset.mediaPause
        if (intentRef.current) start()
      }
    }
    window.addEventListener('jw:media', onMedia)
    return () => window.removeEventListener('jw:media', onMedia)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 标签页切到后台时暂停，回来再续上
  useEffect(() => {
    const onVis = () => {
      const a = audioRef.current
      if (!a || !intentRef.current) return
      if (document.hidden) {
        if (!a.paused) {
          a.dataset.resume = '1'
          cancelAnimationFrame(fadeRef.current)
          a.pause()
          setPlaying(false)
        }
      } else if (a.dataset.resume === '1') {
        delete a.dataset.resume
        start()
      }
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const toggle = () => {
    const a = audioRef.current
    if (!a) return
    // 以 audio 的实际状态为准：正在响（或刚起播）就关，否则开
    if (!a.paused) {
      stop(true)
    } else {
      intentRef.current = true
      try {
        localStorage.setItem(PREF_KEY, 'on')
      } catch {
        /* 忽略 */
      }
      start()
    }
  }

  return (
    <>
      <audio ref={audioRef} src={SRC} loop preload="auto" />
      <button
        type="button"
        className={`music-dock${playing ? ' is-playing' : ''}`}
        onClick={toggle}
        aria-pressed={playing}
        aria-label={playing ? '关闭配乐' : '开启配乐'}
        title="配乐《莲池浮舟》（蓮池に舟を浮かべて）· Otomusu · https://otomusu.com"
      >
        <span className="music-dock__bars" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className="music-dock__label">{playing ? '配乐 · 开' : '配乐 · 关'}</span>
      </button>
    </>
  )
}
