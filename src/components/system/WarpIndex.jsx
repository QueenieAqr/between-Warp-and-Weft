// 经线索引：右缘竖排的场景名，一道细线穿过，当前场景由一枚梭形标记点亮。
// tone="light" 用于丝地亮场（工坊）。
export default function WarpIndex({ items, current, tone = 'dark', onNavigate }) {
  const cls = `warp-index${tone === 'light' ? ' warp-index--light' : ''}`
  return (
    <nav className={cls} aria-label="场景索引">
      <ol>
        {items.map((it) => {
          const isCurrent = it.id === current
          const liCls = isCurrent ? 'is-current' : it.ready ? '' : 'is-locked'
          return (
            <li key={it.id} className={liCls} aria-current={isCurrent ? 'step' : undefined}>
              {isCurrent && <i className="warp-index__shuttle" aria-hidden="true" />}
              {it.ready && !isCurrent ? (
                <button type="button" className="warp-index__link" onClick={() => onNavigate?.(it.id)}>
                  {it.label}
                </button>
              ) : (
                <span title={it.ready ? undefined : '尚未抵达'}>{it.label}</span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
