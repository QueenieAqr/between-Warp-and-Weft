import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { TAB_IDS } from '../../data/tabs.js'
import TopNav from './TopNav.jsx'
import AboutDialog from './AboutDialog.jsx'
import './site.css'

const DiscoverScene = lazy(() => import('../../scenes/DiscoverScene.jsx'))
const HistoryScene = lazy(() => import('../../scenes/HistoryScene.jsx'))
const TodayScene = lazy(() => import('../../scenes/TodayScene.jsx'))
const WorkshopFlow = lazy(() => import('../workshop/WorkshopFlow.jsx'))

// 主站外壳：顶部固定导航 + 四个常驻 Tab 面板（首次访问时挂载，之后只隐藏，保留各自浏览状态）。
export default function SiteShell({ tab, onTab, onReplayIntro }) {
  const [visited, setVisited] = useState(() => ({ [tab]: true }))
  const [about, setAbout] = useState(false)

  useEffect(() => {
    setVisited((v) => (v[tab] ? v : { ...v, [tab]: true }))
  }, [tab])

  useEffect(() => {
    try {
      const q = new URLSearchParams(window.location.search)
      q.set('tab', tab)
      // 开发直达参数（?scene=&period=&lesson=）只在工坊面板内保留，离开工坊后再清掉
      if (tab !== 'workshop') {
        q.delete('scene')
        q.delete('lesson')
        q.delete('period')
      }
      const qs = q.toString()
      window.history.replaceState(null, '', `${window.location.pathname}${qs ? `?${qs}` : ''}`)
    } catch {
      /* 忽略 */
    }
  }, [tab])

  const closeAbout = useCallback(() => setAbout(false), [])
  const replay = useCallback(() => {
    setAbout(false)
    onReplayIntro?.()
  }, [onReplayIntro])

  const panelProps = (id) => ({
    id: `panel-${id}`,
    role: 'tabpanel',
    'aria-labelledby': `tab-${id}`,
    hidden: tab !== id,
    className: `tab-panel tab-panel--${id}${tab === id ? ' is-active' : ''}`,
  })

  return (
    <div className="site">
      <TopNav tab={tab} onTab={onTab} onAbout={() => setAbout(true)} />
      <div className="site__panels">
        <Suspense fallback={<div className="site__loading">经纬正在上机…</div>}>
          {visited.discover && (
            <section {...panelProps('discover')}>
              <DiscoverScene onGoWorkshop={() => onTab('workshop')} />
            </section>
          )}
          {visited.history && (
            <section {...panelProps('history')}>
              <HistoryScene onGoWorkshop={() => onTab('workshop')} />
            </section>
          )}
          {visited.today && (
            <section {...panelProps('today')}>
              <TodayScene onGoWorkshop={() => onTab('workshop')} />
            </section>
          )}
          {visited.workshop && (
            <section {...panelProps('workshop')}>
              <WorkshopFlow onExitToSite={() => onTab('discover')} />
            </section>
          )}
        </Suspense>
      </div>
      {about && <AboutDialog onClose={closeAbout} onReplayIntro={replay} />}
      {TAB_IDS.length === 0 && null}
    </div>
  )
}
