import { useEffect, useRef, useState } from 'react'

// 滚动浮现：元素进入所在滚动区（.disc__view / .tab-panel）的视口时，加 is-in 一次性浮现。
// 减少动态效果或无 IntersectionObserver 时直接显示。
export default function Reveal({ as: Tag = 'div', className = '', delay = 0, style, children, ...rest }) {
  const ref = useRef(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || shown) return undefined
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced || typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return undefined
    }
    const root = el.closest('.disc__view') || el.closest('.tab-panel') || null
    const io = new IntersectionObserver(
      (entries) => {
        for (const en of entries) {
          // 进入视口即可见；若用户直接跳滚导致元素已越过视口上方，也立刻显示，避免「跳过未显」
          const rootTop = root ? root.getBoundingClientRect().top : 0
          if (en.isIntersecting || en.boundingClientRect.top < rootTop) {
            setShown(true)
            io.disconnect()
            break
          }
        }
      },
      { root, rootMargin: '0px 0px -6% 0px', threshold: 0.06 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [shown])

  return (
    <Tag
      ref={ref}
      className={`rv${shown ? ' is-in' : ''}${className ? ` ${className}` : ''}`}
      style={{ '--rv-delay': `${delay}ms`, ...(style || {}) }}
      {...rest}
    >
      {children}
    </Tag>
  )
}
