import { useCallback, useState } from 'react'
import PrincipleLab from '../components/discover/PrincipleLab.jsx'
import TechniqueGallery from '../components/discover/TechniqueGallery.jsx'
import ZoomViewer from '../components/discover/ZoomViewer.jsx'
import CineModal from '../components/site/CineModal.jsx'
import { asset } from '../engine/asset.js'
import Reveal from '../components/site/Reveal.jsx'
import ShuttleGlyph from '../components/system/ShuttleGlyph.jsx'
import { DOCUMENTARY } from '../data/documentary.js'
import {
  COMPARE_AXES,
  CRAFT_COMPARE,
  DISCOVER_FACTS,
  DISCOVER_HERO,
  DPM_TOPIC,
  HERITAGE_NOTE,
  PACKAGE_SOURCE,
  VALUE_REASONS,
} from '../data/discover.js'
import '../components/discover/discover.css'

const PARTS = [
  { id: 'what', num: '壹', name: '缂丝是什么' },
  { id: 'gallery', num: '贰', name: '技法 · 赛博画廊', en: 'THE ART OF WEAVING' },
]

// 三种丝织工艺的经纬剖面小示意（原创 SVG）
function WeaveGlyph({ type }) {
  const warp = [8, 16, 24, 32]
  if (type === 'kesi') {
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        {warp.map((x) => (
          <line key={x} x1={x} y1="4" x2={x} y2="36" stroke="currentColor" strokeWidth="1" opacity=".45" />
        ))}
        {[10, 15, 20, 25, 30].map((y, i) => (
          <g key={y}>
            <rect x="5" y={y - 1.6} width={i % 2 ? 16 : 12} height="3.2" fill="#c8a056" />
            <rect x={i % 2 ? 21 : 17} y={y - 1.6} width={i % 2 ? 14 : 18} height="3.2" fill="#6f9a8c" />
          </g>
        ))}
      </svg>
    )
  }
  if (type === 'zhicheng') {
    return (
      <svg viewBox="0 0 40 40" aria-hidden="true">
        {warp.map((x) => (
          <line key={x} x1={x} y1="4" x2={x} y2="36" stroke="currentColor" strokeWidth="1" opacity=".45" />
        ))}
        {[8, 12, 16, 20, 24, 28, 32].map((y) => (
          <line key={y} x1="3" y1={y} x2="37" y2={y} stroke="#2b4f4c" strokeWidth="1.8" />
        ))}
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      {warp.map((x) => (
        <line key={x} x1={x} y1="8" x2={x} y2="36" stroke="currentColor" strokeWidth="1" opacity=".3" />
      ))}
      {[14, 21, 28].map((y) => (
        <line key={y} x1="4" y1={y} x2="36" y2={y} stroke="currentColor" strokeWidth="1" opacity=".3" />
      ))}
      <path d="M5 30 L14 12 L21 24 L30 8 L35 16" fill="none" stroke="#bd3b2a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// 小图标：小缂丝机（经线 + 梭）
function LoomIcon() {
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true">
      <line x1="7" y1="6" x2="7" y2="38" stroke="currentColor" strokeWidth="1.6" />
      <line x1="13" y1="4" x2="13" y2="40" stroke="currentColor" strokeWidth="1.6" />
      <line x1="19" y1="4" x2="19" y2="40" stroke="currentColor" strokeWidth="1.6" />
      <line x1="25" y1="4" x2="25" y2="40" stroke="currentColor" strokeWidth="1.6" />
      <line x1="31" y1="6" x2="31" y2="38" stroke="currentColor" strokeWidth="1.6" />
      <line x1="37" y1="9" x2="37" y2="35" stroke="currentColor" strokeWidth="1.6" opacity=".6" />
      <line x1="4" y1="26" x2="34" y2="26" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M23 21.4 C28 19 37 19.4 41 22.4 C37 26 28 26.4 23 24.4 Z" fill="currentColor" />
      <circle cx="4" cy="26" r="2" fill="currentColor" />
    </svg>
  )
}

// 小图标：团扇正反面（圆扇 + 翻转弧箭）
function FanIcon() {
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true">
      <circle cx="20" cy="19" r="13" fill="none" stroke="currentColor" strokeWidth="1.8" />
      <path d="M20 19 L20 6 A13 13 0 0 1 31.3 25.5 Z" fill="currentColor" opacity=".3" />
      <line x1="20" y1="32" x2="20" y2="41" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M31 12 C37 15 39 22 36 28" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M36.6 24.4 L36 28.8 L32.2 26.4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

// 首页纪录片入口：醒目的一条玄黛影院带 + 首屏按钮，播放 1:29 预告版《经纬流年》
function HomeFilm({ onPlay }) {
  return (
    <Reveal as="section" className="dw-film" aria-labelledby="dw-film-title">
      <div className="dw-film__poster">
        <img src={asset(DOCUMENTARY.cover)} alt="纪录片《经纬流年》封面：织机上的经线与木梭" draggable={false} />
        <div className="dw-film__shade" aria-hidden="true" />
        <button
          type="button"
          className="dw-film__playBig"
          onClick={onPlay}
          aria-label={`播放纪录片《${DOCUMENTARY.title}》预告片，时长 ${DOCUMENTARY.trailerDuration}`}
        >
          <i className="dw-film__playIcon" aria-hidden="true" />
          <span>
            <b>播放预告片</b>
            <em>{DOCUMENTARY.trailerDuration} · 先睹为快</em>
          </span>
        </button>
      </div>
      <div className="dw-film__body">
        <p className="dw-film__kicker">
          纪录片 · 预告 <i lang="en">DOCUMENTARY TRAILER</i>
        </p>
        <h2 className="dw-film__title" id="dw-film-title">
          {DOCUMENTARY.title}
        </h2>
        <p className="dw-film__tagline">{DOCUMENTARY.tagline}</p>
        <p className="dw-film__intro">{DOCUMENTARY.intro}</p>
        <div className="dw-film__actions">
          <button type="button" className="dw-film__cta" onClick={onPlay}>
            <i className="dw-film__tri" aria-hidden="true" />
            <span>播放预告片 · {DOCUMENTARY.trailerDuration}</span>
          </button>
          <span className="dw-film__meta">正片 {DOCUMENTARY.videoDuration} · 可在「当代新生」观看全片</span>
        </div>
        <p className="dw-film__source">出处：{DOCUMENTARY.source}</p>
      </div>
    </Reveal>
  )
}

function WhatIsKesi({ onOpenPrinciple, onGoGallery }) {
  const [viewer, setViewer] = useState(null)
  const [trailer, setTrailer] = useState(false)
  const openTrailer = useCallback(() => setTrailer(true), [])
  const closeTrailer = useCallback(() => setTrailer(false), [])

  return (
    <div className="disc-what">
      {/* —— 首屏 —— */}
      <section className="dw-hero">
        <Reveal className="dw-hero__text">
          <p className="dw-kicker">
            <span>01</span> 认识缂丝 <i lang="en">DISCOVER KESI</i>
          </p>
          <h1 className="dw-hero__title">认识缂丝</h1>
          <p className="dw-hero__lead">{DISCOVER_HERO.lead}</p>
          <div className="dw-hero__actions">
            <button type="button" className="btn-paper" onClick={() => onOpenPrinciple('weave')}>
              <ShuttleGlyph className="btn-line__glyph" />
              <span>探索织造原理</span>
            </button>
            <button type="button" className="btn-paper btn-paper--ghost" onClick={onGoGallery}>
              <span>去看十七类技法</span>
            </button>
            <button type="button" className="btn-paper btn-paper--film" onClick={openTrailer}>
              <i className="dw-hero__play" aria-hidden="true" />
              <span>纪录片预告 · {DOCUMENTARY.trailerDuration}</span>
            </button>
          </div>
          <p className="dw-hero__mini">通经回纬 · 至迟 7 世纪 · 只露纬丝不露经丝</p>
        </Reveal>
        <Reveal as="figure" className="dw-hero__fig" delay={140}>
          <button
            type="button"
            className="dw-hero__img"
            onClick={() =>
              setViewer({
                src: asset(DISCOVER_HERO.heroImage),
                title: DISCOVER_HERO.heroCaption.title,
                meta: DISCOVER_HERO.heroCaption.meta,
                credit: DISCOVER_HERO.heroCaption.source,
              })
            }
            aria-label="放大查看《莲塘乳鸭图》"
          >
            <img src={asset(DISCOVER_HERO.heroImage)} alt={`${DISCOVER_HERO.heroCaption.title}，${DISCOVER_HERO.heroCaption.meta}`} draggable={false} />
            <span className="dw-hero__zoom">放大看纹理</span>
          </button>
          <figcaption>
            <b>{DISCOVER_HERO.heroCaption.title}</b>
            <span>{DISCOVER_HERO.heroCaption.meta}</span>
            <em>{DISCOVER_HERO.heroCaption.source}</em>
          </figcaption>
        </Reveal>
      </section>

      {/* —— 纪录片《经纬流年》预告入口 —— */}
      <HomeFilm onPlay={openTrailer} />

      {/* —— 四则 —— */}
      <section className="dw-facts">
        {DISCOVER_FACTS.map((f, i) => (
          <Reveal as="article" key={f.k} className="dw-fact" delay={i * 90}>
            <p className="dw-fact__k">{f.k}</p>
            <p className="dw-fact__v">{f.v}</p>
            <p className="dw-fact__t">{f.text}</p>
          </Reveal>
        ))}
      </section>

      {/* —— 一寸缂丝一寸金 —— */}
      <section className="dw-value">
        <Reveal className="dw-value__quote">
          <p className="dw-kicker dw-kicker--ink">为什么贵比金玉</p>
          <h2 className="dw-value__big">
            一寸缂丝
            <br />
            一寸金
          </h2>
          <p className="dw-value__note">加之多为皇家宝藏，故贵比金玉。</p>
        </Reveal>
        <div className="dw-value__reasons">
          {VALUE_REASONS.map((r, i) => (
            <Reveal as="article" key={r.n} delay={i * 140}>
              <span className="dw-value__n">{r.n}</span>
              <h3>{r.title}</h3>
              <p>{r.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* —— 三种丝织，三条路 —— */}
      <section className="dw-compare">
        <Reveal className="dw-compare__head">
          <p className="dw-kicker dw-kicker--ink">辨一辨</p>
          <h2>缂丝、织锦与刺绣，不是一回事</h2>
          <p className="dw-compare__lead">
            正名「缂丝」；刻丝、克丝、剋丝是历史上的假借与俗写，不作正名。「织成」泛指按服饰或用品的形制规格整体设计织造的纺织品，与缂丝不可互代。
          </p>
        </Reveal>
        <div className="dw-table" role="table" aria-label="缂丝、织锦织成与刺绣对比">
          <Reveal className="dw-table__row dw-table__row--head" role="row">
            <div role="columnheader" className="dw-table__axis" />
            {CRAFT_COMPARE.map((c) => (
              <div role="columnheader" key={c.id} className={`dw-table__craft${c.id === 'kesi' ? ' is-kesi' : ''}`}>
                <span className="dw-table__glyph">
                  <WeaveGlyph type={c.id} />
                </span>
                <b>{c.name}</b>
                <i lang="en">{c.en}</i>
              </div>
            ))}
          </Reveal>
          {COMPARE_AXES.map((ax, ri) => (
            <Reveal role="row" key={ax.key} className="dw-table__row" delay={80 + ri * 90}>
              <div role="rowheader" className="dw-table__axis">
                {ax.label}
              </div>
              {CRAFT_COMPARE.map((c) => (
                <div role="cell" key={c.id} className={`dw-table__cell${c.id === 'kesi' ? ' is-kesi' : ''}`}>
                  {c.rows[ax.key]}
                </div>
              ))}
            </Reveal>
          ))}
        </div>
        {/* 手机端：把四列对比表改为按工艺纵向分组，便于阅读 */}
        <div className="dw-compare__cards">
          {CRAFT_COMPARE.map((c) => (
            <article key={c.id} className={`dw-cc${c.id === 'kesi' ? ' is-kesi' : ''}`}>
              <header>
                <span className="dw-table__glyph" aria-hidden="true">
                  <WeaveGlyph type={c.id} />
                </span>
                <div>
                  <b>{c.name}</b>
                  <i lang="en">{c.en}</i>
                </div>
              </header>
              <dl>
                {COMPARE_AXES.map((ax) => (
                  <div key={ax.key}>
                    <dt>{ax.label}</dt>
                    <dd>{c.rows[ax.key]}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
        <p className="dw-src">
          依据：
          <a href={DPM_TOPIC.url} target="_blank" rel="noreferrer">
            {DPM_TOPIC.name}
          </a>
          （术语与技法）。缂丝不是在所有色界都留缝：水路指花与地交接处的明显缝隙，长垂直接缝以搭梭加固。
        </p>
      </section>

      {/* —— 探索织造原理 —— */}
      <section className="dw-lab">
        <Reveal className="dw-lab__text">
          <p className="dw-kicker dw-kicker--ink">动手看懂</p>
          <h2>探索织造原理</h2>
          <p>
            两段交互演示，与「时空工坊」里的数字织造工作台完全一致：先在绷好的小缂丝机上推一梭通纬、再试一梭回纬；再把团扇翻过来，看看织在里头的花纹为何翻到背面仍在。
          </p>
        </Reveal>
        <div className="dw-lab__entries">
          <Reveal as="button" type="button" className="dw-lab__entry" delay={80} onClick={() => onOpenPrinciple('weave')}>
            <span className="dw-lab__icon" aria-hidden="true">
              <LoomIcon />
            </span>
            <span className="dw-lab__entryText">
              <b>通经断纬</b>
              <i>绷经 · 通纬 · 回纬 · 成纹</i>
            </span>
            <span className="dw-lab__go" aria-hidden="true">
              展开演示 ↗
            </span>
          </Reveal>
          <Reveal as="button" type="button" className="dw-lab__entry" delay={180} onClick={() => onOpenPrinciple('sides')}>
            <span className="dw-lab__icon" aria-hidden="true">
              <FanIcon />
            </span>
            <span className="dw-lab__entryText">
              <b>正反面 · 透缂</b>
              <i>翻看团扇正反两面</i>
            </span>
            <span className="dw-lab__go" aria-hidden="true">
              展开演示 ↗
            </span>
          </Reveal>
        </div>
      </section>

      {/* —— 非遗保护与传承 —— */}
      <Reveal as="section" className="dw-heritage">
        <h2>{HERITAGE_NOTE.title}</h2>
        <ul>
          {HERITAGE_NOTE.items.map((it) => (
            <li key={it}>{it}</li>
          ))}
        </ul>
        <p className="dw-src">出处：{PACKAGE_SOURCE}</p>
      </Reveal>

      {viewer && <ZoomViewer {...viewer} onClose={() => setViewer(null)} />}
      {trailer && (
        <CineModal
          src={asset(DOCUMENTARY.trailerSrc)}
          poster={asset(DOCUMENTARY.cover)}
          title={`纪录片《${DOCUMENTARY.title}》· 预告片`}
          credit={DOCUMENTARY.credit}
          note={DOCUMENTARY.source}
          onClose={closeTrailer}
        />
      )}
    </div>
  )
}

// 板块 01 · 认识缂丝：壹 缂丝是什么（素绢米白）｜ 贰 技法 · 赛博画廊（玄黛暗场）
export default function DiscoverScene() {
  const [part, setPart] = useState('what')
  const [lab, setLab] = useState(null)

  const openLab = useCallback((which) => setLab(which), [])
  const closeLab = useCallback(() => setLab(null), [])

  return (
    <div className="disc" data-part={part}>
      <nav className="disc__subnav" aria-label="认识缂丝分卷">
        <div className="disc__subnavInner">
          {PARTS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`disc__partBtn${part === p.id ? ' is-active' : ''}`}
              onClick={() => setPart(p.id)}
              aria-pressed={part === p.id}
            >
              <i aria-hidden="true">{p.num}</i>
              <span>{p.name}</span>
              {p.en && <em lang="en">{p.en}</em>}
            </button>
          ))}
          <p className="disc__subnavHint">先懂是什么，再识十七类技法</p>
        </div>
      </nav>

      <div className="disc__views">
        <div className="disc__view disc__view--what" hidden={part !== 'what'}>
          <WhatIsKesi onOpenPrinciple={openLab} onGoGallery={() => setPart('gallery')} />
        </div>
        <div className="disc__view disc__view--gallery" hidden={part !== 'gallery'}>
          <div className="gal">
            <header className="gal__head">
              <p className="gal__kicker">
                <span>贰</span> 缂丝技法 <i lang="en">THE ART OF WEAVING</i>
              </p>
              <h1 className="gal__title">赛博画廊</h1>
              <p className="gal__lead">十七类技法沿丝线圆环排开：拖动轮盘，或直接点选，看每一类织法怎样在经纬之间造出晕色、轮廓与光泽。</p>
            </header>
            <TechniqueGallery onOpenPrinciple={openLab} />
          </div>
        </div>
      </div>

      {lab && <PrincipleLab initial={lab} onClose={closeLab} />}
    </div>
  )
}
