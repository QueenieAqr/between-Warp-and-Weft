// 梭形图标：木梭的一叶轮廓，中间是绕线的纡子。
export default function ShuttleGlyph({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 28 10" fill="none" aria-hidden="true" focusable="false">
      <path d="M1 5C7 1.6 20 1.6 27 5 20 8.4 7 8.4 1 5Z" fill="currentColor" opacity="0.92" />
      <rect x="9.4" y="3.6" width="9.2" height="2.8" rx="1.4" fill="#3a2414" />
    </svg>
  )
}
