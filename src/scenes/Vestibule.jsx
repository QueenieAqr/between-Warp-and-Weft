import SealMark from '../components/system/SealMark.jsx'
import ShuttleGlyph from '../components/system/ShuttleGlyph.jsx'
import './vestibule.css'

// 过场落脚点：下一场景尚未接入时，先在这里停一停。
export default function Vestibule({
  kicker = '下一站：历史工坊',
  title = '工坊正在织造中',
  text = '穿过光缝之后，你会随机落在一间旧时织坊里。织女已经候在机旁——这段相遇将在第三阶段接入。',
  buttonLabel = '回到入口',
  onBack,
}) {
  return (
    <main className="vestibule">
      <div className="vestibule__warp" aria-hidden="true" />
      <div className="vestibule__flash" aria-hidden="true" />
      <div className="vestibule__inner">
        <SealMark size={40} />
        <p className="vestibule__kicker">{kicker}</p>
        <h1 className="vestibule__title">{title}</h1>
        <p className="vestibule__text">{text}</p>
        <button type="button" className="btn-line" onClick={onBack}>
          <ShuttleGlyph className="btn-line__glyph" />
          <span>{buttonLabel}</span>
        </button>
      </div>
    </main>
  )
}
