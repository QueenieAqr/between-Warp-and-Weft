import { useCallback, useMemo, useState } from 'react'
import { asset } from '../engine/asset.js'
import Reveal from '../components/site/Reveal.jsx'
import CineModal from '../components/site/CineModal.jsx'
import ShuttleGlyph from '../components/system/ShuttleGlyph.jsx'
import { CHINA_BOUNDARY_LINES, CHINA_PROVINCES } from '../data/chinaGeo.js'
import { MAP_REVIEW_NUMBER, MAP_SOURCE } from '../data/mapSource.js'
import { CONTEMPORARY_SITES, SITE_META, SITE_TYPES, TYPE_TO_ID } from '../data/contemporarySites.js'
import { DOCUMENTARY } from '../data/documentary.js'
import '../components/today/today.css'

const TYPE_MAP = Object.fromEntries(SITE_TYPES.map((t) => [t.id, t]))
const GEO = { lon0: 73, lat0: 54.5, scale: 10 }
const px = (lon) => (lon - GEO.lon0) * GEO.scale
const py = (lat) => (GEO.lat0 - lat) * GEO.scale

// 密集城市（长三角、北京多点位）的标注偏移与文字位置（展示用，不改变真实经纬坐标）
const MARKER_STYLE = {
  苏州: { off: [-6, -8], label: 'middle', lx: 0, ly: -12 },
  上海: { off: [19, 6], label: 'start', lx: 10, ly: 3 },
  杭州: { off: [-2, 13], label: 'middle', lx: 0, ly: 15 },
  德清: { off: [-20, -9], label: 'end', lx: -9, ly: 3 },
  南通: { off: [9, -21], label: 'start', lx: 9, ly: 3 },
  北京: { off: [0, 0], label: 'start', lx: 12, ly: 4 },
  定州: { off: [0, 0], label: 'end', lx: -11, ly: 4 },
  深圳: { off: [0, 0], label: 'start', lx: 12, ly: 4 },
  乌鲁木齐: { off: [0, 0], label: 'start', lx: 12, ly: 4 },
}

const CITIES = (() => {
  const map = new Map()
  for (const s of CONTEMPORARY_SITES) {
    if (!map.has(s.city)) map.set(s.city, { city: s.city, province: s.province, coords: s.coords, sites: [] })
    map.get(s.city).sites.push(s)
  }
  return [...map.values()]
})()

const FUTURE = [
  { n: '一', title: '非遗数字化保护', text: '让纹样、技法与作品在数字世界里被准确记录、长久保存。' },
  { n: '二', title: '传统工艺与当代设计结合', text: '从家具面料、女鞋手包到首饰与墙面材料，缂丝正在走进今天的生活。' },
  { n: '三', title: '新一代传承人与创新实践', text: '年轻的手接过梭子，师徒、父子、父女之间，老手艺有了下一程。' },
  { n: '四', title: '缂丝文化的国际传播', text: '从苏州工坊到海外秀场与展览，一线丝把缂丝带向更远的地方。' },
]

/* ============ ① 当代缂丝发展地图 ============ */

function MapSection() {
  const [typeFilter, setTypeFilter] = useState('all')
  const [activeId, setActiveId] = useState(1)

  const counts = useMemo(() => {
    const c = { all: CONTEMPORARY_SITES.length, research: 0, heritage: 0, brand: 0 }
    for (const s of CONTEMPORARY_SITES) c[TYPE_TO_ID[s.type]]++
    return c
  }, [])

  const activeSite = CONTEMPORARY_SITES.find((s) => s.id === activeId) || CONTEMPORARY_SITES[0]
  const activeCity = CITIES.find((c) => c.city === activeSite.city)
  const citySites = activeCity ? activeCity.sites.filter((s) => typeFilter === 'all' || TYPE_TO_ID[s.type] === typeFilter) : []
  const visibleCitySites = citySites.length ? citySites : activeCity ? activeCity.sites : []

  const pickCity = useCallback(
    (city) => {
      const list = CONTEMPORARY_SITES.filter((s) => s.city === city && (typeFilter === 'all' || TYPE_TO_ID[s.type] === typeFilter))
      const target = list[0] || CONTEMPORARY_SITES.find((s) => s.city === city)
      if (target) setActiveId(target.id)
    },
    [typeFilter]
  )

  const totalSources = useMemo(() => CONTEMPORARY_SITES.reduce((n, s) => n + s.sources.length, 0), [])
  const isDim = (s) => typeFilter !== 'all' && TYPE_TO_ID[s.type] !== typeFilter

  return (
    <section className="map" aria-labelledby="map-title">
      <Reveal as="header" className="today__head">
        <p className="today__kicker">
          <span>03</span> 当代新生 <i lang="en">KESI TODAY</i>
        </p>
        <h1 className="today__title" id="map-title">
          当代缂丝发展地图
        </h1>
        <p className="today__stats">
          <b>{SITE_META.cities}</b> 座城市 · <b>{SITE_META.sites}</b> 处核实点位 · <b>{totalSources}</b> 条资料来源
          <span>资料检索与核实截至 {SITE_META.verifiedAt}</span>
        </p>
      </Reveal>

      <Reveal className="map__filters" role="group" aria-label="按实践类型筛选" delay={90}>
        <button type="button" className={`map__filter${typeFilter === 'all' ? ' is-active' : ''}`} onClick={() => setTypeFilter('all')} aria-pressed={typeFilter === 'all'}>
          全部 <i>{counts.all}</i>
        </button>
        {SITE_TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`map__filter${typeFilter === t.id ? ' is-active' : ''}`}
            onClick={() => setTypeFilter(t.id)}
            aria-pressed={typeFilter === t.id}
          >
            <b style={{ background: t.color }} aria-hidden="true" />
            {t.name} <i>{counts[t.id]}</i>
          </button>
        ))}
      </Reveal>

      <div className="map__layout">
        <Reveal className="map__map" delay={60}>
          <div className="map__stage">
            <svg className="map__svg" viewBox="0 0 625 375" role="img" aria-label="当代缂丝实践点位示意地图（中国），底图审图号 GS（2024）0650号">
              <defs>
                <radialGradient id="map-bg" cx="0.45" cy="0.38" r="0.75">
                  <stop offset="0" stopColor="#faf5e9" />
                  <stop offset="0.6" stopColor="#f1e9d7" />
                  <stop offset="1" stopColor="#e6dcc6" />
                </radialGradient>
              </defs>
              <rect x="0" y="0" width="625" height="375" fill="url(#map-bg)" />
              <g className="map__land">
                {CHINA_PROVINCES.map((p) => (
                  <path
                    key={p.gb}
                    d={p.d}
                    fillRule="evenodd"
                    fill={p.adcode === '710000' ? '#e7dcc5' : '#ece3cf'}
                    stroke="rgba(27,36,33,0.24)"
                    strokeWidth="0.7"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
                {CHINA_BOUNDARY_LINES.map((l) => (
                  <path key={l.gb} d={l.d} fill="none" stroke="rgba(27,36,33,0.56)" strokeWidth="0.75" vectorEffect="non-scaling-stroke" />
                ))}
              </g>

              {CITIES.map((c) => {
                const st = MARKER_STYLE[c.city] || { off: [0, 0], label: 'middle', lx: 0, ly: -12 }
                const tx = px(c.coords[0])
                const ty = py(c.coords[1])
                const mx = tx + st.off[0]
                const my = ty + st.off[1]
                const dim = typeFilter !== 'all' && !c.sites.some((s) => TYPE_TO_ID[s.type] === typeFilter)
                const isActive = activeSite.city === c.city
                const isCluster = c.sites.length > 1
                const color = isCluster ? '#1b2522' : TYPE_MAP[TYPE_TO_ID[c.sites[0].type]].color
                const label = isCluster ? `${c.city} · ${c.sites.length}` : c.city
                return (
                  <g
                    key={c.city}
                    className={`map__site${isActive ? ' is-active' : ''}${dim ? ' is-dim' : ''}`}
                    transform={`translate(${mx.toFixed(1)} ${my.toFixed(1)})`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${c.city}：${c.sites.length} 处点位`}
                    onClick={() => pickCity(c.city)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        pickCity(c.city)
                      }
                    }}
                  >
                    {/* 扩大触控热区（透明），方便在手机上点选 */}
                    <circle className="map__hit" r="15" fill="transparent" />
                    {st.off[0] !== 0 || st.off[1] !== 0 ? (
                      <line x1={-st.off[0]} y1={-st.off[1]} x2="0" y2="0" stroke="rgba(27,36,33,0.4)" strokeWidth="0.7" strokeDasharray="1.5 1.5" />
                    ) : null}
                    <circle className="map__pulse" r={isCluster ? 12 : 10} fill="none" stroke={color} strokeWidth="0.8" />
                    <circle className="map__dot" r={isCluster ? 7.4 : 5.8} fill={color} stroke="#f7f2e6" strokeWidth="1.4" />
                    {isCluster && (
                      <text className="map__count" y="2.6" textAnchor="middle" fontSize="7.5" fill="#f7f2e6" fontFamily="Cormorant Garamond, serif" fontWeight="600">
                        {c.sites.length}
                      </text>
                    )}
                    <text className="map__label" x={st.lx} y={st.ly} textAnchor={st.label} fontSize="9.6" fill="rgba(27,36,33,0.86)" fontFamily="'Huiwen Mincho', 'Noto Serif SC', serif" letterSpacing="1">
                      {label}
                    </text>
                  </g>
                )
              })}
            </svg>

            {/* 南海诸岛小图 */}
            <div className="map__inset" aria-hidden="true">
              <svg viewBox="326 300 190 226">
                <rect x="326" y="300" width="190" height="226" fill="#f4eddd" stroke="rgba(27,36,33,0.3)" strokeWidth="1" />
                {CHINA_PROVINCES.map((p) => (
                  <path key={p.gb} d={p.d} fillRule="evenodd" fill="#e7dcc5" stroke="rgba(27,36,33,0.26)" strokeWidth="0.8" vectorEffect="non-scaling-stroke" />
                ))}
                {CHINA_BOUNDARY_LINES.map((l) => (
                  <path key={l.gb} d={l.d} fill="none" stroke="#1b2522" strokeWidth="0.9" vectorEffect="non-scaling-stroke" />
                ))}
                <text x="336" y="518" fontSize="9" fill="rgba(27,36,33,0.66)" fontFamily="'Huiwen Mincho', serif" letterSpacing="1.4">
                  南海诸岛
                </text>
              </svg>
            </div>

            <span className="map__approval">审图号：{MAP_REVIEW_NUMBER}</span>
          </div>

          <p className="map__note">
            底图：{MAP_SOURCE.name}省级数据（审图号：{MAP_REVIEW_NUMBER}，数据更新 {MAP_SOURCE.updated}），仅作投影绘制；点位与文字为叠加标注，仅供展览示意，公开正式发布前须按《地图管理条例》送审。
            <a href={MAP_SOURCE.url} target="_blank" rel="noreferrer">
              数据来源 ↗
            </a>
          </p>
        </Reveal>

        <Reveal as="aside" className="map__detail" aria-live="polite" delay={170}>
          {activeCity && activeCity.sites.length > 1 && (
            <div className="map__cityTabs" role="tablist" aria-label={`${activeCity.city}的点位`}>
              {visibleCitySites.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={s.id === activeSite.id}
                  className={s.id === activeSite.id ? 'is-active' : ''}
                  onClick={() => setActiveId(s.id)}
                >
                  {s.org.split('·')[0].trim().slice(0, 10)}
                </button>
              ))}
            </div>
          )}

          <div className="map__detailHead">
            <p className="map__place">
              <b>{activeSite.city}</b>
              <span>{activeSite.province} · {activeSite.place}</span>
            </p>
            <span className="map__type" style={{ '--tc': TYPE_MAP[TYPE_TO_ID[activeSite.type]].color }}>
              <i aria-hidden="true" />
              {activeSite.type}
            </span>
            <h2 className="map__org">{activeSite.org}</h2>
            <p className="map__people">
              <em>代表人物</em>
              {activeSite.people}
            </p>
          </div>

          <figure className="map__fig">
            <img src={asset(activeSite.image)} alt={activeSite.imageCaption} draggable={false} />
            <figcaption>
              <span>{activeSite.imageCaption}</span>
              <a href={activeSite.imageUrl} target="_blank" rel="noreferrer">
                原始出处：{activeSite.imageCredit} · 原文 ↗
              </a>
            </figcaption>
          </figure>

          <div className="map__block">
            <h3>当代创新实践</h3>
            <p className="map__innov">{activeSite.innovation}</p>
          </div>
          <div className="map__block">
            <h3>详细介绍</h3>
            <p>{activeSite.detail}</p>
          </div>
          <div className="map__block">
            <h3>资料来源 · {activeSite.sources.length} 条</h3>
            <ol className="map__sources">
              {activeSite.sources.map((src, i) => (
                <li key={src.url + i}>
                  <a href={src.url} target="_blank" rel="noreferrer">
                    {src.title}
                  </a>
                  <span>
                    {src.publisher}
                    {src.date && src.date !== '—' ? ` · ${src.date}` : ''}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>
      </div>

      <div className="map__foot">
        <Reveal className="map__clues">
          <h3>四条空间线索</h3>
          <ol>
            {SITE_META.clues.map((c, i) => (
              <li key={c}>
                <b>{['一', '二', '三', '四'][i]}</b>
                <span>{c}</span>
              </li>
            ))}
          </ol>
        </Reveal>
        <Reveal className="map__cityList" delay={100}>
          <h3>按城市浏览</h3>
          <div>
            {CITIES.map((c) => (
              <button key={c.city} type="button" className={activeSite.city === c.city ? 'is-active' : ''} onClick={() => pickCity(c.city)}>
                {c.city}
                <i>{c.sites.length}</i>
              </button>
            ))}
          </div>
          <details className="map__notes">
            <summary>资料说明与边界</summary>
            <ul>
              {SITE_META.boundaries.map((b) => (
                <li key={b}>{b}</li>
              ))}
              <li>图片版权归原作者、媒体或机构所有；本页用于研究性整理与索引，点击来源可回到原文核对。</li>
            </ul>
          </details>
        </Reveal>
      </div>
    </section>
  )
}

/* ============ ② 纪录片《经纬流年》 ============ */

function FilmSection({ onPlayTrailer }) {
  const [open, setOpen] = useState(false)
  const close = useCallback(() => setOpen(false), [])

  return (
    <section className="film" aria-labelledby="film-title">
      <Reveal className="film__poster">
        <img src={asset(DOCUMENTARY.cover)} alt="纪录片《经纬流年》封面：织机上的经线与木梭" draggable={false} />
        <div className="film__shade" aria-hidden="true" />
        <button type="button" className="film__play" onClick={() => setOpen(true)} aria-label="播放纪录片《经纬流年》正片">
          <i aria-hidden="true" />
          <span>播放影片 · {DOCUMENTARY.videoDuration}</span>
        </button>
        <p className="film__posterNote">纪录片 · {DOCUMENTARY.credit}</p>
      </Reveal>

      <Reveal className="film__body" delay={140}>
        <p className="film__kicker">
          纪录片 <i lang="en">DOCUMENTARY</i>
        </p>
        <h2 className="film__title" id="film-title">
          {DOCUMENTARY.title}
        </h2>
        <p className="film__tagline">{DOCUMENTARY.tagline}</p>
        <p className="film__intro">{DOCUMENTARY.intro}</p>

        <div className="film__actions">
          <button type="button" className="btn-line film__btn" onClick={() => setOpen(true)}>
            <i className="film__tri" aria-hidden="true" />
            <span>播放正片 · {DOCUMENTARY.videoDuration}</span>
          </button>
          <button type="button" className="film__trailerBtn" onClick={onPlayTrailer}>
            <i className="film__tri" aria-hidden="true" />
            <span>先看预告片 · {DOCUMENTARY.trailerDuration}</span>
          </button>
        </div>

        <div className="film__people">
          <h3>受访人物</h3>
          <ul>
            {DOCUMENTARY.people.map((p) => (
              <li key={p.name}>
                <b>{p.name}</b>
                <span>{p.role}</span>
                <p>{p.line}</p>
              </li>
            ))}
          </ul>
        </div>
        <p className="film__source">出处：{DOCUMENTARY.source}</p>
      </Reveal>

      {open && (
        <CineModal
          src={asset(DOCUMENTARY.videoSrc)}
          poster={asset(DOCUMENTARY.cover)}
          title={`纪录片《${DOCUMENTARY.title}》`}
          credit={DOCUMENTARY.credit}
          errText="视频文件尚未就位：请将成片放到 public/media/jingwei-liunian.mp4。"
          onClose={close}
        />
      )}
    </section>
  )
}

/* ============ ③ 未来展望 ============ */

function FutureSection({ onGoWorkshop }) {
  return (
    <section className="future" aria-labelledby="future-title">
      <Reveal as="p" className="today__kicker">
        <span>◎</span> 未来展望 <i lang="en">THE THREAD GOES ON</i>
      </Reveal>
      <Reveal as="h2" className="future__title" id="future-title" delay={80}>
        这根线，还在往前织
      </Reveal>
      <ul className="future__list">
        {FUTURE.map((f, i) => (
          <Reveal as="li" key={f.n} delay={i * 90}>
            <b>{f.n}</b>
            <div>
              <h3>{f.title}</h3>
              <p>{f.text}</p>
            </div>
          </Reveal>
        ))}
      </ul>
      <Reveal className="future__close" delay={120}>
        <p className="future__line">千年前，一梭一线织成寸锦；今天，这根线交到你手里。</p>
        <button type="button" className="btn-paper future__cta" onClick={onGoWorkshop}>
          <ShuttleGlyph className="btn-line__glyph" />
          <span>走进时空工坊</span>
        </button>
        <p className="future__hint">在最后一个板块里，亲手织一幅自己的缂丝小样。</p>
      </Reveal>
    </section>
  )
}

// 板块 03 · 当代新生：发展地图 → 纪录片 → 未来展望
export default function TodayScene({ onGoWorkshop }) {
  const [trailer, setTrailer] = useState(false)
  const closeTrailer = useCallback(() => setTrailer(false), [])

  return (
    <div className="today">
      <MapSection />
      <FilmSection onPlayTrailer={() => setTrailer(true)} />
      <FutureSection onGoWorkshop={onGoWorkshop} />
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
