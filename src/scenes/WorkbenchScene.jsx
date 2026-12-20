import { useState } from 'react'
import LessonDiy from '../components/workbench/LessonDiy.jsx'
import LessonSides from '../components/workbench/LessonSides.jsx'
import LessonWeave from '../components/workbench/LessonWeave.jsx'
import WarpIndex from '../components/system/WarpIndex.jsx'
import { SITE_NAV } from '../data/siteNav.js'
import '../components/workbench/workbench.css'

const LESSONS = [
  { id: 1, num: '一', name: '通经断纬' },
  { id: 2, num: '二', name: '正反面' },
  { id: 3, num: '三', name: '自定纹样' },
]

// 数字织造工作台：三课依次解锁——通经断纬 → 正反面 → 自定纹样。
// 开发直达：?scene=workbench&lesson=2|3 可跳过前置课程（自检截图用）。
function readDevLesson() {
  if (typeof window === 'undefined') return 1
  const q = new URLSearchParams(window.location.search)
  if (q.get('scene') !== 'workbench') return 1
  const n = Number(q.get('lesson'))
  return n === 2 || n === 3 ? n : 1
}

export default function WorkbenchScene({ onExitToWorkshop, onExitToEntry, onFinishDiy }) {
  const [lesson, setLesson] = useState(readDevLesson)
  const [done, setDone] = useState(() => {
    const l = readDevLesson()
    return { 1: l > 1, 2: l > 2 }
  })

  const unlocked = (id) => id === 1 || (id === 2 && done[1]) || (id === 3 && done[2])

  return (
    <main className="wb">
      <header className="wb__top">
        <h1 className="wb__brand">数字织造工作台</h1>
        <nav className="wb__tabs" aria-label="工作台课程">
          {LESSONS.map((l) => {
            const can = unlocked(l.id)
            const cls = [
              'wb-tab',
              l.id === lesson ? 'is-current' : '',
              done[l.id] ? 'is-done' : '',
              can ? '' : 'is-locked',
            ]
              .filter(Boolean)
              .join(' ')
            return (
              <button
                key={l.id}
                type="button"
                className={cls}
                onClick={() => can && setLesson(l.id)}
                disabled={!can}
                aria-current={l.id === lesson ? 'step' : undefined}
                title={can ? undefined : '先完成上一课'}
              >
                <span className="wb-tab__num" aria-hidden="true">
                  {l.num}
                </span>
                <span>{l.name}</span>
                <i className="wb-tab__dot" aria-hidden="true" />
              </button>
            )
          })}
        </nav>
      </header>

      <section className="wb__body" key={lesson}>
        {lesson === 1 && (
          <LessonWeave
            onNext={() => {
              setDone((d) => ({ ...d, 1: true }))
              setLesson(2)
            }}
          />
        )}
        {lesson === 2 && (
          <LessonSides
            onNext={() => {
              setDone((d) => ({ ...d, 2: true }))
              setLesson(3)
            }}
          />
        )}
        {lesson === 3 && <LessonDiy onFinish={onFinishDiy} />}
      </section>

      <WarpIndex
        items={SITE_NAV}
        current="workbench"
        onNavigate={(id) => {
          if (id === 'workshop') onExitToWorkshop()
          else if (id === 'entry') onExitToEntry()
        }}
      />
    </main>
  )
}
