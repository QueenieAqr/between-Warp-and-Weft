import { useEffect, useRef, useState } from 'react'
import SceneBackdrop from '../components/workshop/SceneBackdrop.jsx'
import TaskQuiz from '../components/workshop/TaskQuiz.jsx'
import TaskShuttle from '../components/workshop/TaskShuttle.jsx'
import TaskWarpWeft from '../components/workshop/TaskWarpWeft.jsx'
import WeaverFigure from '../components/workshop/WeaverFigure.jsx'
import ShuttleGlyph from '../components/system/ShuttleGlyph.jsx'
import WarpIndex from '../components/system/WarpIndex.jsx'
import { TASK_LABELS } from '../data/periods.js'
import { SITE_NAV } from '../data/siteNav.js'
import '../components/workshop/workshop.css'

const STEP_INDEX = { intro: -1, greet: -1, t1: 0, t2: 1, t3: 2, done: 3 }

// 历史工坊：随机落在一个时期。先交代穿越所至，再由织女开口求助；
// 做完三件机上小事后「上机」。入场时各元素依次柔焦、带光晕显现。
export default function WorkshopScene({ period, onExit, onEnterWorkbench }) {
  const [step, setStep] = useState('intro') // intro | greet | t1 | t2 | t3 | done
  const [greetIdx, setGreetIdx] = useState(0)
  const [ready, setReady] = useState(false)
  const timers = useRef([])
  const taskRef = useRef(null)

  useEffect(() => {
    const list = timers.current
    const id = window.setTimeout(() => setReady(true), 140)
    return () => {
      window.clearTimeout(id)
      list.forEach((t) => window.clearTimeout(t))
    }
  }, [])

  // 窄屏下进入下一件机上事时，把任务区滚到视口中部，免得上一步的按钮停在屏外
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia?.('(max-width: 1024px)').matches) return
    const el = taskRef.current
    if (!el) return
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const t = window.setTimeout(() => el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }), 120)
    return () => window.clearTimeout(t)
  }, [step, greetIdx])

  const stepIndex = STEP_INDEX[step] ?? -1
  const isGreet = step === 'greet'
  const speech =
    step === 'intro'
      ? period.intro
      : isGreet
        ? period.ask[greetIdx]
        : period.dialogue[step]
  const speaker = step === 'intro' ? '入坊所见' : period.guide
  const speechKey = `${period.id}-${step}-${isGreet ? greetIdx : 0}`
  const isLastAsk = greetIdx >= period.ask.length - 1

  const advance = () => {
    if (step === 'intro') {
      setStep('greet')
      setGreetIdx(0)
    } else if (isGreet) {
      if (isLastAsk) setStep('t1')
      else setGreetIdx((i) => i + 1)
    }
  }

  return (
    <main className={`workshop workshop--${period.theme}`} data-ready={ready}>
      <SceneBackdrop theme={period.theme} />

      <figure className="workshop__figure ws-reveal">
        <WeaverFigure theme={period.theme} />
      </figure>

      <section className="workshop__panel" aria-label="工坊对话与机上任务">
        <header className="workshop__head ws-reveal">
          <h1 className="workshop__title">{period.title}</h1>
        </header>

        <div className="workshop__talk ws-reveal">
          <p className="workshop__speaker">
            <span className="workshop__name">{speaker}</span>
          </p>
          <p className="workshop__speech" key={speechKey} aria-live="polite">
            {speech}
          </p>
        </div>

        <div className="workshop__taskarea ws-reveal" ref={taskRef}>
          {(step === 'intro' || isGreet) && (
            <div className="workshop__start">
              <button type="button" className="btn-line btn-line--ink" onClick={advance}>
                <ShuttleGlyph className="btn-line__glyph" />
                <span>{step === 'intro' ? '上前一步' : isLastAsk ? '应下这桩事' : '继续听'}</span>
              </button>
            </div>
          )}

          {step === 't1' && <TaskWarpWeft onDone={() => setStep('t2')} />}

          {step === 't2' && <TaskShuttle onDone={() => setStep('t3')} />}

          {step === 't3' && (
            <TaskQuiz key={period.id} quiz={period.quiz} onDone={() => setStep('done')} />
          )}

          {step === 'done' && (
            <div className="workshop__start">
              <button type="button" className="btn-line btn-line--ink" onClick={onEnterWorkbench}>
                <ShuttleGlyph className="btn-line__glyph" />
                <span>上机</span>
              </button>
            </div>
          )}
        </div>

        <footer className="workshop__foot ws-reveal">
          <ol className="workshop__steps" aria-label="进度">
            {TASK_LABELS.map((label, i) => (
              <li
                key={label}
                className={i < stepIndex ? 'is-done' : i === stepIndex ? 'is-current' : ''}
                aria-current={i === stepIndex ? 'step' : undefined}
              >
                <i aria-hidden="true" />
                <span>{label}</span>
              </li>
            ))}
          </ol>
        </footer>
      </section>

      <WarpIndex
        items={SITE_NAV}
        current="workshop"
        tone="light"
        onNavigate={(id) => {
          if (id === 'entry') onExit()
          else if (id === 'workbench') onEnterWorkbench()
        }}
      />
    </main>
  )
}
