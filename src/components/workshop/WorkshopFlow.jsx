import { useState } from 'react'
import { PERIODS } from '../../data/periods.js'
import CardScene from '../../scenes/CardScene.jsx'
import EntryScene from '../../scenes/EntryScene.jsx'
import WorkbenchScene from '../../scenes/WorkbenchScene.jsx'
import WorkshopScene from '../../scenes/WorkshopScene.jsx'

const LAST_KEY = 'jw-last-period'

// 开发校对用：?period=southern-song|ming|qing 可指定时期；默认随机且尽量不与上次重复。
function pickPeriodId() {
  let forced = null
  try {
    forced = new URLSearchParams(window.location.search).get('period')
  } catch {
    forced = null
  }
  if (forced && PERIODS.some((p) => p.id === forced)) return forced
  let last = null
  try {
    last = window.sessionStorage.getItem(LAST_KEY)
  } catch {
    last = null
  }
  const pool = PERIODS.filter((p) => p.id !== last)
  const chosen = pool[Math.floor(Math.random() * pool.length)]
  try {
    window.sessionStorage.setItem(LAST_KEY, chosen.id)
  } catch {
    /* 隐私模式下忽略 */
  }
  return chosen.id
}

// 开发校对用：?scene=workbench&period=ming 可直接进入工作台 / 工坊。
function readDevStart() {
  try {
    const q = new URLSearchParams(window.location.search)
    const s = q.get('scene')
    const p = PERIODS.find((x) => x.id === q.get('period')) || null
    if ((s === 'workbench' || s === 'workshop') && p) return { scene: s, period: p }
  } catch {
    /* 忽略 */
  }
  return { scene: 'entry', period: null }
}

// 时空工坊：完整保留旧流程（门厅入口 → 历史工坊 → 数字工作台 → 作品卡），只包进新站的最后一个 Tab。
export default function WorkshopFlow() {
  const [start] = useState(readDevStart)
  const [scene, setScene] = useState(start.scene)
  const [period, setPeriod] = useState(start.period)
  const [diyWork, setDiyWork] = useState(null)

  const enterWorkshop = () => {
    const id = pickPeriodId()
    setPeriod(PERIODS.find((p) => p.id === id) || PERIODS[0])
    setScene('workshop')
  }

  if (scene === 'workshop' && period) {
    return (
      <WorkshopScene
        period={period}
        onExit={() => setScene('entry')}
        onEnterWorkbench={() => setScene('workbench')}
      />
    )
  }
  if (scene === 'workbench' && period) {
    return (
      <WorkbenchScene
        onExitToWorkshop={() => setScene('workshop')}
        onExitToEntry={() => setScene('entry')}
        onFinishDiy={(work) => {
          setDiyWork({ ...work, serial: String(1000 + Math.floor(Math.random() * 9000)) })
          setScene('card')
        }}
      />
    )
  }
  if (scene === 'card' && diyWork) {
    return (
      <CardScene
        work={diyWork}
        period={period}
        onBackToWorkbench={() => setScene('workbench')}
        onExitEntry={() => setScene('entry')}
        onExitWorkshop={() => setScene('workshop')}
      />
    )
  }
  return <EntryScene onEntered={enterWorkshop} />
}
