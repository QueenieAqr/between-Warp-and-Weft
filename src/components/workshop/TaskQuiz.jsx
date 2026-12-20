import { useRef, useState } from 'react'

const NUMERALS = ['一', '二', '三', '四']

/**
 * 机上第三事 · 答一问：三选一，选错可重选，选对后给出史实解释。
 */
export default function TaskQuiz({ quiz, onDone }) {
  const [picked, setPicked] = useState(null)
  const [wrong, setWrong] = useState(null)
  const [solved, setSolved] = useState(false)
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  const choose = (i) => {
    if (solved) return
    if (i === quiz.answer) {
      setSolved(true)
      setPicked(i)
      window.setTimeout(() => doneRef.current?.(), 1600)
    } else {
      setWrong({ i, n: Math.random() })
    }
  }

  return (
    <div className="task task-quiz">
      <p className="task-quiz__prompt">{quiz.prompt}</p>
      <ul className="task-quiz__opts">
        {quiz.options.map((opt, i) => {
          const isWrong = wrong && wrong.i === i && !solved
          const isRight = solved && picked === i
          return (
            <li key={i}>
              <button
                key={isWrong ? `w${wrong.n}` : 'stable'}
                type="button"
                className={`quiz-opt${isRight ? ' is-right' : ''}${isWrong ? ' is-wrong' : ''}`}
                onClick={() => choose(i)}
                disabled={solved}
              >
                <span className="quiz-opt__idx" aria-hidden="true">
                  {NUMERALS[i]}
                </span>
                <span className="quiz-opt__text">{opt}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <p className="task__caption" aria-live="polite">
        {solved ? quiz.explain : wrong ? '不对，再想想。' : '选一个你觉得对的。'}
      </p>
    </div>
  )
}
