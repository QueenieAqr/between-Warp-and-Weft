import { useEffect, useRef, useState } from 'react'

const WARP_X = [46, 92, 138, 184, 230, 276, 322, 368, 414]
const WEFT_Y = [44, 82, 120, 156]

/**
 * 机上第一事 · 分经纬：先点一根经线，再点一根纬线。
 */
export default function TaskWarpWeft({ onDone }) {
  const [step, setStep] = useState(0) // 0 找经线 · 1 找纬线 · 2 完成
  const [picked, setPicked] = useState({ warp: null, weft: null })
  const [msg, setMsg] = useState('')
  const [shake, setShake] = useState(null)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  const bump = (type, idx) => setShake({ type, idx, n: Math.random() })

  const pickWarp = (i) => {
    if (step === 0) {
      setPicked((p) => ({ ...p, warp: i }))
      setStep(1)
      setMsg('对了。这根从上绷到下、贯着全幅，是经线。再找一根从左到右穿行的纬线。')
    } else if (step === 1) {
      setMsg('这根也是经线。纬线是横着穿行的，再找找。')
      bump('warp', i)
    }
  }

  const pickWeft = (i) => {
    if (step === 0) {
      setMsg('这根是横着的。经线是从上到下绷紧的那一组，再试试。')
      bump('weft', i)
    } else if (step === 1) {
      setPicked((p) => ({ ...p, weft: i }))
      setStep(2)
      setMsg('对了。经线贯着全幅，纬线只在要用色的地方来回——这就是「通经回纬」。')
    }
  }

  useEffect(() => {
    if (step !== 2) return undefined
    const id = window.setTimeout(() => doneRef.current?.(), 1800)
    return () => window.clearTimeout(id)
  }, [step])

  return (
    <div className="task task-warpweft">
      <svg viewBox="0 0 460 190" role="group" aria-label="机上的经线与纬线：先点一根经线，再点一根纬线">
        {WEFT_Y.map((y, i) => {
          const active = shake && shake.type === 'weft' && shake.idx === i
          return (
            <g
              key={`f${i}-${active ? shake.n : '0'}`}
              className={`loom-line loom-line--weft${picked.weft === i ? ' is-picked' : ''}${active ? ' is-shake' : ''}`}
              onClick={() => pickWeft(i)}
            >
              <line x1="16" y1={y} x2="444" y2={y} className="loom-line__hit" />
              <line x1="16" y1={y} x2="444" y2={y} className="loom-line__ink" />
            </g>
          )
        })}
        {WARP_X.map((x, i) => {
          const active = shake && shake.type === 'warp' && shake.idx === i
          return (
            <g
              key={`w${i}-${active ? shake.n : '0'}`}
              className={`loom-line loom-line--warp${picked.warp === i ? ' is-picked' : ''}${active ? ' is-shake' : ''}`}
              onClick={() => pickWarp(i)}
            >
              <line x1={x} y1="10" x2={x} y2="180" className="loom-line__hit" />
              <line x1={x} y1="10" x2={x} y2="180" className="loom-line__ink" />
            </g>
          )
        })}
      </svg>
      <p className="task__caption" aria-live="polite">
        {msg || (step === 0 ? '在机上点一根经线。' : '再点一根纬线。')}
      </p>
    </div>
  )
}
