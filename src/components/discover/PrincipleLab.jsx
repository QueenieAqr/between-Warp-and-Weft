import { useEffect, useRef, useState } from 'react'
import LessonSides from '../workbench/LessonSides.jsx'
import LessonWeave from '../workbench/LessonWeave.jsx'
import '../workbench/workbench.css'

// 「探索织造原理」：原地展开的全屏原理台，直接复用工作台的「通经断纬」与「正反面」交互组件（embedded 模式）。
export default function PrincipleLab({ initial = 'weave', onClose }) {
  const [which, setWhich] = useState(initial)
  const closeRef = useRef(null)

  useEffect(() => {
    const prev = document.activeElement
    closeRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (prev && prev.focus) prev.focus()
    }
  }, [onClose])

  return (
    <div className="principle" role="dialog" aria-modal="true" aria-labelledby="principle-title">
      <header className="principle__bar">
        <div className="principle__title">
          <p>探索织造原理</p>
          <h2 id="principle-title">{which === 'weave' ? '通经断纬' : '正反面'}</h2>
        </div>
        <div className="principle__tabs" role="tablist" aria-label="原理演示">
          <button
            type="button"
            role="tab"
            aria-selected={which === 'weave'}
            className={which === 'weave' ? 'is-active' : ''}
            onClick={() => setWhich('weave')}
          >
            一 · 通经断纬
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={which === 'sides'}
            className={which === 'sides' ? 'is-active' : ''}
            onClick={() => setWhich('sides')}
          >
            二 · 正反面
          </button>
        </div>
        <p className="principle__note">与「时空工坊 · 数字织造工作台」同一套交互演示</p>
        <button ref={closeRef} type="button" className="principle__close" onClick={onClose}>
          收起原理台
        </button>
      </header>
      <div className="principle__body" key={which}>
        {which === 'weave' ? <LessonWeave embedded /> : <LessonSides embedded />}
      </div>
    </div>
  )
}
