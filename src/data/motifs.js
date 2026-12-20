// DIY 原创数字纹样：非历史文物复原。纹样取意传统国画花鸟（牡丹、莲花游鲤、蝶、祥云、梨花栖禽）。
// 每幅纹样先在 engine/patternArt 里以矢量工笔画出「色格 + 明暗」画稿，
// 再按经线 × 纬线抽成栅格：色号 0 地 / 1 主色 / 2 副色 / 3 点色；明暗栅格交给 silkTexture 织出立体丝光。

import { makeKeys, rasterizeArt, sampleComposition } from '../engine/patternArt.js'
import { MOTIF_PAINTERS } from './motifArt.js'

export const MOTIFS = [
  { id: 'peony', name: '牡丹', poetic: '花信' },
  { id: 'lotus', name: '莲花', poetic: '清塘' },
  { id: 'butterfly', name: '蝴蝶', poetic: '栩栩' },
  { id: 'cloud', name: '祥云', poetic: '卿云' },
  { id: 'blossom', name: '折枝花卉', poetic: '疏影' },
]

export const COMPOSITIONS = [
  { id: 'single', name: '独幅', hint: '一纹居中' },
  { id: 'mirror', name: '对影', hint: '左右相照' },
  { id: 'cluster', name: '团簇', hint: '主纹带两枚小纹' },
]

// 单幅画稿的栅格分辨率（2 倍于织造经线数，保证抽样时边缘细腻）
const LAYER_COLS = 480
const LAYER_ROWS = 570
const KEYS = makeKeys(4)

const layerCache = new Map()
const artCache = new Map()

/** 取某纹样的单幅画稿（色格 + 明暗，360 × 428） */
export function getMotifLayer(motifId) {
  let layer = layerCache.get(motifId)
  if (!layer) {
    const painter = MOTIF_PAINTERS[motifId] || MOTIF_PAINTERS.peony
    layer = rasterizeArt((B, W, H) => painter(B, W, H), { cols: LAYER_COLS, rows: LAYER_ROWS, keys: KEYS })
    layerCache.set(motifId, layer)
  }
  return layer
}

/**
 * 生成 DIY 纹样：色格（0 地 / 1 主 / 2 副 / 3 点）+ 明暗（-1..1）。
 * @returns {{ids: Uint8Array, shade: Float32Array, cols: number, rows: number}}
 */
export function buildDiyArtwork(motifId, composition = 'single', cols = 240, rows = 285) {
  const id = MOTIF_PAINTERS[motifId] ? motifId : 'peony'
  const key = `${id}|${composition}|${cols}x${rows}`
  let art = artCache.get(key)
  if (!art) {
    art = sampleComposition(getMotifLayer(id), composition, cols, rows)
    if (artCache.size > 24) artCache.clear()
    artCache.set(key, art)
  }
  return art
}

/**
 * 生成 DIY 纹样色格（兼容旧接口：只返回色号栅格）。
 */
export function buildDiyGrid(motifId, composition = 'single', cols = 44, rows = 52) {
  return buildDiyArtwork(motifId, composition, cols, rows).ids
}
