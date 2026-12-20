// 工坊背景：三个时期的原创线描场景（数字场景，艺术想象，非历史复原）。
// 布景只放在左侧（织女身后）与中缝，不压右栏的对话文字；底线只留一条地平线。

export default function SceneBackdrop({ theme }) {
  return (
    <svg
      className="workshop__backdrop"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {theme === 'ming' ? <MingBackdrop /> : theme === 'qing' ? <QingBackdrop /> : <SongBackdrop />}
    </svg>
  )
}

function SongBackdrop() {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.5">
      {/* 竖棂窗（织女身后） */}
      <g opacity="0.22">
        <rect x="56" y="64" width="300" height="440" />
        <path d="M100 64V504M144 64V504M188 64V504M232 64V504M276 64V504M320 64V504" opacity="0.7" />
        <path d="M56 150H356M56 176H356" opacity="0.7" />
        <path d="M40 506H372" strokeWidth="3" />
      </g>

      {/* 中缝：一轮淡月里的竹影 */}
      <g opacity="0.09">
        <circle cx="604" cy="268" r="118" />
        <path d="M520 268H688" opacity="0.6" />
      </g>
      <g opacity="0.2" strokeLinecap="round">
        <path d="M556 -10 C580 90 610 190 640 290 C660 360 676 420 690 470" strokeWidth="4" />
        <path d="M630 -10 C646 70 664 140 678 210" strokeWidth="3" />
        <path d="M618 150 C660 140 692 120 714 92 C680 100 644 118 618 150 Z" fill="currentColor" opacity="0.7" stroke="none" />
        <path d="M604 70 C570 66 546 52 530 30 C558 34 584 48 604 70 Z" fill="currentColor" opacity="0.65" stroke="none" />
        <path d="M650 240 C610 238 580 222 560 196 C594 200 626 214 650 240 Z" fill="currentColor" opacity="0.7" stroke="none" />
        <path d="M676 330 C704 332 718 320 728 300 C704 304 688 314 676 330 Z" fill="currentColor" opacity="0.65" stroke="none" />
        <path d="M688 420 C654 426 626 418 604 398 C634 396 664 404 688 420 Z" fill="currentColor" opacity="0.6" stroke="none" />
      </g>

      {/* 地平线 */}
      <path d="M0 868 H1440" opacity="0.14" />
    </g>
  )
}

function MingBackdrop() {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.5">
      {/* 月洞窗与窗格（织女身后） */}
      <g opacity="0.2">
        <circle cx="250" cy="290" r="215" />
        <circle cx="250" cy="290" r="196" opacity="0.5" />
      </g>
      <g opacity="0.11">
        <path d="M250 75V505M35 290H465" />
        <path d="M98 120 L402 460 M402 120 L98 460" opacity="0.8" />
        <rect x="180" y="220" width="140" height="140" transform="rotate(45 250 290)" />
      </g>

      {/* 中缝：一轴挂着的画稿 */}
      <g opacity="0.22">
        <path d="M520 62 H696 M516 72 H700" strokeWidth="3" />
        <rect x="534" y="80" width="148" height="378" />
        <path d="M520 452 H696" strokeWidth="3" />
        <path d="M542 448V482M674 448V482" strokeWidth="2" />
        <path d="M628 40V56" strokeWidth="1.6" opacity="0.7" />
      </g>
      <g opacity="0.16" strokeLinecap="round">
        <circle cx="626" cy="164" r="18" />
        <path d="M554 404 C578 352 598 370 616 332 C632 298 650 312 662 346" />
        <path d="M560 426 C598 418 640 430 666 422" />
      </g>

      {/* 地平线 */}
      <path d="M0 868 H1440" opacity="0.14" />
    </g>
  )
}

function QingBackdrop() {
  return (
    <g fill="none" stroke="currentColor" strokeWidth="1.5">
      {/* 屏风两扇（织女身后） */}
      <g opacity="0.22">
        <path d="M44 868 V260 C44 190 88 150 142 150 C196 150 240 190 240 260 V868" />
        <path d="M248 868 V260 C248 190 292 150 346 150 C400 150 444 190 444 260 V868" />
      </g>
      <g opacity="0.12">
        <path d="M70 868 V268 C70 212 102 176 142 176 C182 176 214 212 214 268 V868" />
        <path d="M274 868 V268 C274 212 306 176 346 176 C386 176 418 212 418 268 V868" />
        <circle cx="142" cy="470" r="46" />
        <circle cx="346" cy="470" r="46" />
        <circle cx="142" cy="470" r="26" />
        <circle cx="346" cy="470" r="26" />
        <path d="M142 690 C116 672 100 646 104 620 C128 628 142 654 142 690Z" />
        <path d="M346 690 C372 672 388 646 384 620 C360 628 346 654 346 690Z" />
        <path d="M142 300 C128 288 122 272 126 256 C138 262 144 278 142 300Z" />
        <path d="M346 300 C360 288 366 272 362 256 C350 262 344 278 346 300Z" />
      </g>

      {/* 中缝：圆窗一角 */}
      <g opacity="0.14">
        <circle cx="604" cy="272" r="126" />
        <path d="M604 146V398 M478 272H730" opacity="0.65" />
        <path d="M516 184 L692 360 M692 184 L516 360" opacity="0.45" />
      </g>

      {/* 地平线与砖缝 */}
      <g opacity="0.12">
        <path d="M0 868 H1440" />
        <path d="M0 900 L260 868 M480 900 L620 868 M900 900 L960 868 M1260 900 L1300 868" />
      </g>
    </g>
  )
}
