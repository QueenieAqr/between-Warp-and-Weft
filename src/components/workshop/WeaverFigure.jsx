// 织女剪影：原创矢量绘制（非照描任何参考图）。
// 三位都是虚构引导角色，服饰按时期做艺术化区分：
//   南宋 · 蘅娘：窄袖褙子（直领对襟）、长裙、高髻簪钗、朱红飘带
//   明   · 阿绫：比甲（无袖长马甲）罩袄、马面裙、䯼髻、宫绦
//   清   · 阿锦：大襟宽袖袄、长裙、脑后低髻、汗巾
// 服饰细部为艺术想象，界面统一标注。

const INK = '#141C1A'
const INK_BACK = '#0E1614'
const CREASE = 'rgba(236, 228, 212, 0.34)'
const GOLD = '#B08A45'
const RED = '#AE3B2B'
const RED_DEEP = '#8A2D20'
const PEARL = '#F3ECDC'

const FACE =
  'M286 78 C298 86 305 97 305 107 C305 113 301 117 302 122 L312 135 C309 139 303 140 300 142 C303 147 303 152 298 154 C301 159 300 166 294 171 C287 176 277 175 268 169 L262 170 L264 206 L236 206 L244 160 L250 120 C258 100 270 86 286 78 Z'

function Threads({ d1, d2 }) {
  return (
    <g className="weaver__thread" fill="none" stroke={GOLD} strokeWidth="1.3" strokeLinecap="round" opacity="0.9">
      <path d={d1} />
      <path d={d2} />
    </g>
  )
}

function SongWeaver() {
  return (
    <>
      {/* 高髻与簪 */}
      <path
        d="M286 78 C280 58 256 50 234 56 C212 62 202 82 206 102 C194 110 190 130 202 146 C210 156 224 162 240 160 L250 120 C258 100 270 86 286 78 Z"
        fill={INK}
      />
      <circle cx="206" cy="54" r="22" fill={INK} />
      <g stroke={GOLD} strokeLinecap="round" fill="none">
        <path d="M197 45 L169 25" strokeWidth="2.6" />
        <path d="M167 26 L163 40" strokeWidth="1.4" />
      </g>
      <circle cx="166" cy="23" r="2.8" fill={RED} />
      <circle cx="163" cy="41" r="1.9" fill={RED} />
      <path d={FACE} fill={INK} />

      {/* 远侧手臂 */}
      <path
        d="M252 236 C266 272 274 302 284 328 C296 334 316 326 330 314 L338 326 C322 342 296 352 278 344 C264 312 250 274 242 248 Z"
        fill={INK_BACK}
      />
      <path d="M328 310 C338 304 350 306 354 314 C350 323 338 326 330 322 Z" fill={INK_BACK} />

      {/* 褙子与长裙 */}
      <path
        d="M264 198 C290 206 304 228 306 262 C310 320 308 380 302 428 C296 540 300 700 326 866 C280 878 222 878 176 866 C190 700 202 540 206 430 C204 360 202 280 220 224 C228 208 246 200 264 198 Z"
        fill={INK}
      />
      {/* 直领对襟与衣褶 */}
      <g fill="none" stroke={CREASE} strokeLinecap="round">
        <path d="M286 204 C291 232 293 252 293 272" strokeWidth="1.6" opacity="0.8" />
        <path d="M262 202 C268 228 276 252 280 272" strokeWidth="1.6" opacity="0.8" />
        <path d="M287 274 C291 420 296 620 317 858" strokeWidth="1.5" opacity="0.6" />
        <path d="M214 300 C210 480 198 680 182 840" strokeWidth="1.2" opacity="0.4" />
        <path d="M206 806 C238 818 274 818 304 808" strokeWidth="1.2" opacity="0.4" />
      </g>

      {/* 朱红腰带与飘带 */}
      <g className="weaver__ribbon">
        <path
          d="M210 434 C184 472 158 522 134 582 C122 614 110 652 94 702 C102 706 110 702 116 692 C130 652 148 612 166 574 C184 534 200 482 216 446 Z"
          fill={RED}
        />
        <path
          d="M216 440 C200 500 190 560 176 640 C172 680 170 720 160 760 C166 760 172 752 176 740 C190 690 200 620 214 550 C220 510 222 470 224 446 Z"
          fill={RED}
          opacity="0.86"
        />
        <path d="M296 436 C304 470 310 510 312 552 C308 556 303 552 300 544 C298 508 294 472 288 444 Z" fill={RED} />
      </g>
      <path d="M206 418 C236 430 276 432 302 424 L304 442 C276 450 236 448 206 436 Z" fill={RED_DEEP} />

      {/* 近侧窄袖与手 */}
      <path
        d="M268 214 C290 222 304 244 310 270 C326 280 344 272 356 258 L366 272 C352 292 328 306 306 318 C286 306 268 286 252 250 Z"
        fill={INK}
      />
      <path d="M262 246 C282 270 300 292 322 300" fill="none" stroke={CREASE} strokeWidth="1.2" opacity="0.45" />
      <path d="M354 254 C364 246 376 248 380 258 C378 267 366 270 358 266 Z" fill={INK} />
      <Threads d1="M380 254 C396 262 404 296 432 322" d2="M354 314 C378 322 398 344 432 372" />
    </>
  )
}

function MingWeaver() {
  return (
    <>
      {/* 䯼髻与顶髻 */}
      <path
        d="M286 78 C280 58 256 50 234 56 C212 62 202 82 206 102 C196 112 196 132 208 146 C218 158 234 162 246 158 L250 120 C258 100 270 86 286 78 Z"
        fill={INK}
      />
      <ellipse cx="204" cy="84" rx="28" ry="26" fill={INK} />
      <circle cx="228" cy="50" r="14" fill={INK} />
      <g fill="none" stroke={GOLD} strokeLinecap="round">
        <path d="M181 90 C184 68 214 62 231 80" strokeWidth="3" />
        <path d="M182 58 L246 50" strokeWidth="2.4" />
      </g>
      <circle cx="248" cy="50" r="2.6" fill={GOLD} />
      <path d={FACE} fill={INK} />

      {/* 远侧手臂 */}
      <path
        d="M250 238 C264 276 272 306 282 332 C296 340 318 332 332 318 L340 330 C322 346 294 358 276 348 C262 316 248 276 240 250 Z"
        fill={INK_BACK}
      />
      <path d="M330 314 C340 308 352 310 356 318 C352 327 340 330 332 326 Z" fill={INK_BACK} />

      {/* 马面裙 */}
      <path
        d="M212 428 C204 560 186 720 150 872 C196 884 262 884 314 872 C300 720 296 560 298 428 Z"
        fill={INK}
      />
      <g fill="none" stroke={CREASE} strokeLinecap="round">
        <path d="M270 440 C266 560 260 700 252 874" strokeWidth="1.5" opacity="0.6" />
        <path d="M296 438 C296 560 294 700 296 874" strokeWidth="1.5" opacity="0.6" />
        <path d="M236 446 C228 580 214 720 196 868" strokeWidth="1.1" opacity="0.34" />
        <path d="M222 446 C212 580 198 720 180 868" strokeWidth="1.1" opacity="0.28" />
        <path d="M310 440 C312 570 314 700 322 866" strokeWidth="1.1" opacity="0.34" />
      </g>

      {/* 比甲罩袄 */}
      <path
        d="M262 198 C292 206 308 230 310 266 C314 330 312 420 310 520 L322 648 C282 660 226 660 186 646 C196 540 200 420 204 330 C204 270 208 226 228 208 C238 200 250 198 262 198 Z"
        fill={INK}
      />
      <g fill="none" stroke={CREASE} strokeLinecap="round">
        <path d="M262 252 C262 380 258 520 248 644" strokeWidth="1.7" opacity="0.7" />
        <path d="M288 250 C290 380 286 520 282 644" strokeWidth="1.7" opacity="0.7" />
        <path d="M276 202 C270 216 264 228 260 240" strokeWidth="1.5" opacity="0.75" />
        <path d="M256 202 C266 218 278 232 286 242" strokeWidth="1.5" opacity="0.75" />
        <path d="M190 642 C226 652 282 652 318 644" strokeWidth="1.1" opacity="0.35" />
      </g>

      {/* 宫绦 */}
      <path d="M206 430 C236 440 274 440 298 432 L300 446 C274 454 236 454 206 444 Z" fill={RED_DEEP} />
      <g className="weaver__ribbon">
        <path d="M294 458 C286 506 280 556 274 616" fill="none" stroke={RED} strokeWidth="5" strokeLinecap="round" />
        <path d="M298 458 C304 506 310 552 318 596" fill="none" stroke={RED} strokeWidth="4" strokeLinecap="round" opacity="0.88" />
        <path d="M269 614 L279 614 L281 634 L267 634 Z" fill={RED} />
        <path d="M314 594 L322 592 L327 612 L317 614 Z" fill={RED} opacity="0.88" />
      </g>
      <circle cx="294" cy="452" r="7" fill={RED} />

      {/* 近侧宽袖与手 */}
      <path
        d="M268 214 C294 220 312 244 318 272 C334 288 350 286 360 270 L374 288 C362 320 338 338 310 342 C286 328 264 296 250 254 Z"
        fill={INK}
      />
      <g fill="none" stroke={CREASE} strokeLinecap="round">
        <path d="M357 277 L365 293" strokeWidth="1.4" opacity="0.55" />
        <path d="M270 258 C288 284 306 304 328 314" strokeWidth="1.2" opacity="0.42" />
      </g>
      <path d="M358 262 C368 254 380 256 384 266 C382 275 370 278 362 274 Z" fill={INK} />
      <Threads d1="M384 262 C400 270 408 300 432 326" d2="M356 318 C380 326 400 348 432 376" />
    </>
  )
}

function QingWeaver() {
  return (
    <>
      {/* 脑后低髻与珠簪 */}
      <path
        d="M286 78 C280 58 256 50 234 56 C212 62 202 82 206 102 C198 116 200 136 212 150 C220 158 234 162 246 158 L250 120 C258 100 270 86 286 78 Z"
        fill={INK}
      />
      <circle cx="204" cy="128" r="24" fill={INK} />
      <path d="M196 126 L158 106" stroke={GOLD} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      <circle cx="156" cy="105" r="3.4" fill={PEARL} stroke={GOLD} strokeWidth="1" />
      <path d="M156 109 L154 124" stroke={GOLD} strokeWidth="1.4" strokeLinecap="round" fill="none" />
      <circle cx="154" cy="126" r="2.2" fill={RED} />
      <path d={FACE} fill={INK} />

      {/* 远侧手臂 */}
      <path
        d="M248 238 C262 278 270 310 280 336 C296 344 320 336 334 320 L342 334 C324 350 294 362 274 352 C260 318 246 278 238 252 Z"
        fill={INK_BACK}
      />
      <path d="M332 316 C342 310 354 312 358 320 C354 329 342 332 334 328 Z" fill={INK_BACK} />

      {/* 长裙 */}
      <path
        d="M214 438 C204 570 188 720 156 872 C200 884 262 884 312 872 C300 720 296 570 298 438 Z"
        fill={INK}
      />
      <g fill="none" stroke={CREASE} strokeLinecap="round">
        <path d="M268 446 C264 570 258 710 250 876" strokeWidth="1.5" opacity="0.6" />
        <path d="M296 444 C296 570 294 710 296 876" strokeWidth="1.5" opacity="0.6" />
        <path d="M234 452 C226 590 212 724 194 870" strokeWidth="1.1" opacity="0.3" />
        <path d="M312 446 C314 580 316 704 324 868" strokeWidth="1.1" opacity="0.34" />
      </g>

      {/* 大襟宽袖袄 */}
      <path
        d="M262 198 C292 206 308 230 310 266 C314 330 314 430 312 520 C314 560 318 590 324 606 C282 618 226 618 184 604 C192 540 198 430 202 330 C202 270 208 226 228 208 C238 200 250 198 262 198 Z"
        fill={INK}
      />
      <g fill="none" stroke={CREASE} strokeLinecap="round">
        {/* 立领 */}
        <path d="M240 200 C250 214 272 214 286 201" strokeWidth="3" opacity="0.7" />
        <path d="M245 207 C254 217 270 217 281 207" strokeWidth="1.2" opacity="0.4" />
        {/* 大襟 */}
        <path d="M282 210 C294 216 304 230 306 250 C304 282 300 302 312 338 C318 420 320 520 324 600" strokeWidth="1.9" opacity="0.72" />
        {/* 下摆褶 */}
        <path d="M190 600 C228 611 282 611 320 601" strokeWidth="1.1" opacity="0.32" />
      </g>
      {/* 盘扣 */}
      <g stroke={CREASE} strokeWidth="1.6" fill={CREASE}>
        <path d="M290 258 H306" />
        <circle cx="298" cy="258" r="3" stroke="none" />
        <path d="M297 334 H313" />
        <circle cx="305" cy="334" r="3" stroke="none" />
        <path d="M310 470 H328" />
        <circle cx="319" cy="470" r="3" stroke="none" />
        <path d="M314 560 H332" />
        <circle cx="323" cy="560" r="3" stroke="none" />
      </g>

      {/* 汗巾 */}
      <g className="weaver__ribbon">
        <path
          d="M310 450 C322 510 328 590 334 690 C336 730 334 766 322 800 C314 796 310 786 310 772 C314 730 312 680 306 610 C302 550 296 500 290 456 Z"
          fill={RED}
        />
        <path
          d="M302 456 C306 520 304 590 296 668 C292 700 286 726 272 754 C266 750 265 742 268 732 C280 700 284 650 286 590 C288 540 286 496 282 458 Z"
          fill={RED}
          opacity="0.85"
        />
      </g>
      <path d="M206 440 C236 450 274 450 312 442 L314 454 C276 462 236 462 206 450 Z" fill={RED_DEEP} />

      {/* 近侧宽袖与手 */}
      <path
        d="M266 214 C294 220 314 244 320 274 C336 290 352 286 362 268 L378 294 C366 332 340 352 306 354 C282 338 260 298 248 254 Z"
        fill={INK}
      />
      <g fill="none" stroke={CREASE} strokeLinecap="round">
        <path d="M367 281 L373 307" strokeWidth="1.4" opacity="0.55" />
        <path d="M272 262 C290 290 308 312 330 322" strokeWidth="1.2" opacity="0.42" />
      </g>
      <path d="M360 262 C370 254 382 256 386 266 C384 276 372 279 364 275 Z" fill={INK} />
      <Threads d1="M386 264 C402 272 410 302 432 328" d2="M358 320 C382 328 402 350 432 378" />
    </>
  )
}

export default function WeaverFigure({ theme = 'song', className = '' }) {
  return (
    <svg
      className={`weaver${className ? ` ${className}` : ''}`}
      viewBox="0 0 420 900"
      role="img"
      aria-label="织女剪影：虚构引导角色，服饰为艺术想象"
    >
      {/* 脚下淡影 */}
      <ellipse cx="240" cy="878" rx="172" ry="15" fill={INK} opacity="0.16" />
      {theme === 'ming' ? <MingWeaver /> : theme === 'qing' ? <QingWeaver /> : <SongWeaver />}
    </svg>
  )
}
