// 时空转场：光缝从 slit-x 处横向张开，经线被拉长，最后白光收尾。
export default function TransitionVeil({ active, reduced }) {
  const cls = ['veil', active ? 'is-active' : '', reduced ? 'is-reduced' : ''].filter(Boolean).join(' ')
  return (
    <div className={cls} aria-hidden="true">
      <div className="veil__fill" />
      <div className="veil__threads" />
      <div className="veil__flush" />
    </div>
  )
}
