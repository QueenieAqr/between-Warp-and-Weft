import { useEffect, useRef } from 'react'
import { EntryFabric } from '../../engine/fabricRenderer.js'

/**
 * 入口织物画布：只负责把 DOM 事件与尺寸变化转交给 EntryFabric。
 * 所有绘制逻辑在 engine/fabricRenderer.js。
 */
export default function EntryCanvas({ reduced, leaving, onLayout }) {
  const canvasRef = useRef(null)
  const fabricRef = useRef(null)
  const onLayoutRef = useRef(onLayout)
  onLayoutRef.current = onLayout

  useEffect(() => {
    const canvas = canvasRef.current
    const fabric = new EntryFabric(canvas)
    fabricRef.current = fabric

    const layoutNow = () => {
      const W = canvas.clientWidth || window.innerWidth
      const H = canvas.clientHeight || window.innerHeight
      const layout = fabric.resize(W, H, window.devicePixelRatio || 1)
      if (layout) {
        onLayoutRef.current?.({ slitX: layout.slitX, x0: layout.x0, pw: layout.pw })
      }
    }

    layoutNow()
    fabric.start()

    const onMove = (e) => fabric.pointer(e.clientX, e.clientY)
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })

    const ro = new ResizeObserver(layoutNow)
    ro.observe(canvas)

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      ro.disconnect()
      fabric.destroy()
      fabricRef.current = null
    }
  }, [])

  useEffect(() => {
    fabricRef.current?.setReduced(reduced)
  }, [reduced])

  useEffect(() => {
    fabricRef.current?.setLeaving(leaving)
  }, [leaving])

  return <canvas ref={canvasRef} className="entry__canvas" aria-hidden="true" />
}
