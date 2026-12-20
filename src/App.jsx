import { useCallback, useState } from 'react'
import MusicDock from './components/system/MusicDock.jsx'
import SiteShell from './components/site/SiteShell.jsx'
import IntroScene from './scenes/IntroScene.jsx'
import { TAB_IDS } from './data/tabs.js'

const INTRO_KEY = 'jw-intro-seen'

function readBoot() {
  let q = null
  try {
    q = new URLSearchParams(window.location.search)
  } catch {
    q = null
  }
  const tabQ = q?.get('tab')
  const sceneQ = q?.get('scene')
  const forced = q?.get('intro') // '1' 强制完整开场；'0' 跳过
  let seen = false
  try {
    seen = window.localStorage.getItem(INTRO_KEY) === '1'
  } catch {
    seen = false
  }
  // 直接带 ?scene= / ?tab= 进入某个板块（开发与自检）时不播开场；
  // 首次访问（未见标记）完整播放；再次访问播短版后自动进站；?intro=1 强制完整，?intro=0 跳过。
  const bypass = forced === '0' || sceneQ || (tabQ && tabQ !== 'discover')
  const showIntro = forced === '1' ? true : !bypass
  const shortMode = seen && forced !== '1'
  const tab = tabQ && TAB_IDS.includes(tabQ) ? tabQ : sceneQ ? 'workshop' : 'discover'
  return { showIntro, shortMode, tab }
}

// 顶层：品牌开场动画 → 主站（顶部导航 + 四 Tab）；右下角常驻配乐开关。
export default function App() {
  const [boot] = useState(readBoot)
  const [stage, setStage] = useState(boot.showIntro ? 'intro' : 'site')
  const [introShort, setIntroShort] = useState(boot.shortMode)
  const [tab, setTab] = useState(boot.tab)
  const [introKey, setIntroKey] = useState(0)

  const markSeen = useCallback(() => {
    try {
      window.localStorage.setItem(INTRO_KEY, '1')
    } catch {
      /* 忽略 */
    }
  }, [])

  const handleIntroEnter = useCallback(() => {
    markSeen()
    setStage('site')
  }, [markSeen])

  const handleReplayIntro = useCallback(() => {
    setIntroShort(false)
    setIntroKey((k) => k + 1)
    setStage('intro')
  }, [])

  return (
    <>
      {stage === 'intro' ? (
        <IntroScene key={introKey} short={introShort} onEnter={handleIntroEnter} />
      ) : (
        <SiteShell tab={tab} onTab={setTab} onReplayIntro={handleReplayIntro} />
      )}
      <MusicDock />
    </>
  )
}
