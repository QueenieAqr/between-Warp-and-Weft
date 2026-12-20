// 印：朱砂只作印。印文 2×2，自右向左、自上而下读作「缂影传心」。
export default function SealMark({ chars = ['缂', '影', '传', '心'], size = 44, className = '' }) {
  return (
    <span
      className={`seal${className ? ` ${className}` : ''}`}
      style={{ '--seal-size': `${size}px` }}
      role="img"
      aria-label={`印：${chars.join('')}`}
    >
      <span className="seal__c1" aria-hidden="true">
        {chars[0]}
      </span>
      <span className="seal__c2" aria-hidden="true">
        {chars[1]}
      </span>
      <span className="seal__c3" aria-hidden="true">
        {chars[2]}
      </span>
      <span className="seal__c4" aria-hidden="true">
        {chars[3]}
      </span>
    </span>
  )
}
