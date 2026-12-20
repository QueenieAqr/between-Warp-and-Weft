// 技法肌理示意（程序生成，非文物照片）：用现有工笔栅格 + 丝织引擎，为 17 类缂丝技法各织一张「小样」。
// 供「赛博画廊」在缺少对应真迹图时使用，并在界面明确标注「原理示意」。

import { makeKeys, rasterizeArt, bladePath, place, circlePath, ellipsePath, ribbonPath } from './patternArt.js'
import { hexToRgb, renderSilkCanvas } from './silkTexture.js'

const KEYS = makeKeys(4)
const cache = new Map()

function rg(x, y, r, stops) {
  return { radial: [x, y, 0, x, y, Math.max(0.01, r)], stops }
}
function lg(x0, y0, x1, y1, stops) {
  return { linear: [x0, y0, x1, y1], stops }
}

// 每个画师在 100×100 美术坐标里作画：0 地 · 1 主 · 2 副 · 3 点
const PAINTERS = {
  ping(B) {
    B.fill(rect(0, 0, 100, 100), 0, lg(0, 0, 100, 100, [[0, 0.24], [1, -0.2]]))
    // 上下两道边饰
    for (const y of [10, 90]) {
      B.fill(rect(6, y - 2.2, 88, 4.4), 3, lg(6, y, 94, y, [[0, 0.1], [0.5, 0.28], [1, -0.05]]))
      B.fill(rect(6, y - 3.6, 88, 0.9), 2, -0.2)
      B.fill(rect(6, y + 2.7, 88, 0.9), 2, -0.2)
    }
    // 菱形几何纹带：平缂的块面
    const n = 5
    const cw = 88 / n
    for (let i = 0; i < n; i++) {
      const cx = 6 + cw * (i + 0.5)
      B.fill(place(diamond(11.5, 15), cx, 50, 0), 1, rg(cx - 3, 47, 26, [[0, 0.34], [0.6, 0.02], [1, -0.28]]))
      B.fill(place(diamond(7.2, 9.5), cx, 50, 0), i % 2 ? 2 : 3, rg(cx - 2, 48, 15, [[0, 0.3], [1, -0.22]]))
      B.fill(place(diamond(3.4, 4.4), cx, 50, 0), i % 2 ? 1 : 1, 0.28)
      // 水路：块面之间留一道细缝
      if (i > 0) B.fill(rect(6 + cw * i - 0.55, 22, 1.1, 56), 0, -0.62)
    }
  },

  changduan(B) {
    B.fill(rect(0, 0, 100, 100), 0, lg(0, 0, 0, 100, [[0, 0.2], [1, -0.24]]))
    // 一片叶形：自上而下 3→2→1 三段色，色界以长短交插的纬线咬合
    const leaf = place(bladePath(78, 36, { bulge: 0.66 }), 50, 90, 0)
    B.clip('both', leaf, () => {
      const rows = 54
      const y0 = 12
      const h = 78 / rows
      // 底色（最浅色 3 在下方）
      B.fillId(rect(0, y0, 100, 80), 1)
      // 两处色界：x 位置随 y 变化，逐行咬合（长短交替）
      const bounds = [
        { base: 44, cLeft: 1, cRight: 2, amp: 4.2 },
        { base: 44, cLeft: 2, cRight: 3, amp: 4.2, off: 0.5 },
      ]
      // 上半深色 1，中段 2，下段 3
      for (let r = 0; r < rows; r++) {
        const y = y0 + r * h
        const t = r / (rows - 1) // 0 顶 → 1 底
        // 深色 1 的“下缘”与 2 的“上缘”互相插入
        const long1 = r % 2 === 0 ? 5.6 : 2.2
        const yb1 = y0 + 78 * 0.34 + (r % 2 === 0 ? long1 : -long1) * 0.9
        const yb2 = y0 + 78 * 0.68 + (r % 2 === 0 ? -long1 : long1) * 0.9
        const tooth = 3.1
        B.fillId(rect(0, y, 100, h + 0.12), 2)
        // 上方深色 1 以“长短不齐的齿”向下插入
        for (let x = 6; x < 96; x += tooth) {
          const k = (Math.round(x / tooth) + r * 3) % 5
          if (k < 3) {
            const ext = k === 0 ? long1 : k === 1 ? 4.0 : 2.0
            B.fillId(rect(x, y - 0.1, tooth * 0.92, yb1 - y + ext * 0.35), 1)
          } else {
            B.fillId(rect(x, y - 0.1, tooth * 0.92, yb1 - y), 1)
          }
        }
        // 下方浅色 3 向上插入
        for (let x = 6; x < 96; x += tooth) {
          const k = (Math.round(x / tooth) + r * 2 + 1) % 5
          if (k < 3) {
            const ext = k === 0 ? long1 : k === 1 ? 4.0 : 2.0
            B.fillId(rect(x, yb2 - ext * 0.35, tooth * 0.92, 96 - yb2 + ext * 0.35 + h), 3)
          } else {
            B.fillId(rect(x, yb2, tooth * 0.92, 96 - yb2 + h), 3)
          }
        }
        void t
      }
    })
    B.stroke(leaf, -0.55, 0.8, 0.75)
  },

  baoxin(B) {
    B.fill(rect(0, 0, 100, 100), 0, lg(0, 0, 100, 100, [[0, 0.16], [1, -0.22]]))
    // 一块山石：从四周向中心层层收拢的同心受光面
    const cx = 50
    const cy = 54
    const shape = (s) => irregularBlob(cx, cy, 34 * s, 29 * s, 0.12)
    B.fill(shape(1), 1, rg(cx - 8, cy - 10, 46, [[0, 0.4], [0.5, 0.05], [1, -0.42]]))
    B.fill(shape(0.8), 2, rg(cx - 6, cy - 8, 38, [[0, 0.44], [0.55, 0.08], [1, -0.34]]))
    B.fill(shape(0.58), 1, rg(cx - 4, cy - 6, 28, [[0, 0.56], [0.5, 0.2], [1, -0.16]]))
    B.fill(shape(0.38), 2, rg(cx - 3, cy - 4, 18, [[0, 0.62], [1, 0.08]]))
    B.fill(shape(0.19), 3, rg(cx - 2, cy - 3, 10, [[0, 0.7], [1, 0.18]]))
    for (const s of [1, 0.8, 0.58, 0.38]) B.stroke(shape(s), -0.52, 0.55, 0.6)
  },

  mushu(B) {
    B.fill(rect(0, 0, 100, 100), 0, lg(0, 0, 0, 100, [[0, 0.18], [1, -0.22]]))
    // 横向由深到浅：等距梳齿状色界
    const x0 = 12
    const y0 = 16
    const w = 76
    const h = 68
    const cols = 24
    const rows = 22
    const cw = w / cols
    const rh = h / rows
    for (let c = 0; c < cols; c++) {
      const zone = c < 8 ? 0 : c < 16 ? 1 : 2
      for (let r = 0; r < rows; r++) {
        let role
        if (zone === 0) role = (c + r) % 2 ? 1 : 2
        else if (zone === 1) role = (c + r) % 2 ? 2 : (r % 4 < 2 ? 1 : 3)
        else role = (c + r) % 2 ? 3 : 2
        if ((c === 8 || c === 16) && r % 2 === 0) role = zone === 0 ? 2 : 2
        B.fillId(rect(x0 + c * cw, y0 + r * rh, cw + 0.08, rh + 0.08), role)
      }
    }
    // 让整体有起伏
    B.fillSh(rect(x0, y0, w, h), lg(x0, y0, x0, y0 + h, [[0, 0.3, 0.36], [1, -0.3, 0.36]]))
    B.stroke(rect(x0, y0, w, h), -0.5, 0.6, 0.7)
  },

  canhe(B) {
    B.fill(rect(0, 0, 100, 100), 0, lg(0, 0, 0, 100, [[0, 0.18], [1, -0.2]]))
    // 纵向色带：深浅交替、宽窄不一，逐段错落
    const cols = [1, 2, 3, 2, 1, 3, 2, 1, 2, 3, 1, 2]
    const widths = [7, 9.5, 6, 11, 8, 7.5, 10, 6.5, 9, 7, 8.5, 6]
    let x = 10
    for (let i = 0; i < cols.length; i++) {
      const w = widths[i] * 0.9
      const role = cols[i]
      // 每一竖带由若干错落的小段咬合而成
      let y = 12 + (i % 3) * 3
      while (y < 88) {
        const seg = 9 + ((i * 7 + y) % 11)
        const y1 = Math.min(88, y + seg)
        const sway = ((i + Math.round(y)) % 3) - 1
        B.fillId(rect(x + sway * 0.8, y, w, y1 - y + 0.1), role)
        y = y1
      }
      B.strokeId(line(x + w + 0.4, 12, x + w + 0.4, 88), 0, 0.6, 0.55)
      x += w
    }
    B.fillSh(rect(10, 12, 80, 76), lg(10, 12, 10, 88, [[0, 0.32, 0.4], [1, -0.3, 0.4]]))
    B.stroke(rect(10, 12, 80, 76), -0.52, 0.6, 0.7)
  },

  fengwei(B) {
    B.fill(rect(0, 0, 100, 100), 0, lg(0, 0, 100, 100, [[0, 0.16], [1, -0.2]]))
    // 三排凤尾戗：一排钝头短、一排尖头长，交替相间
    const rowsY = [26, 52, 78]
    for (let ri = 0; ri < 3; ri++) {
      const y = rowsY[ri]
      const dir = ri % 2 ? -1 : 1
      for (let i = -1; i < 12; i++) {
        const x = 8 + i * 7.6 + (dir > 0 ? 0 : 1.5)
        if (i % 2 === 0) {
          // 尖细而长
          const p = place(bladePath(21, 2.4, { bulge: 0.42 }), x, y + 7, dir > 0 ? 0 : 8)
          B.fill(p, 2, lg(x, y + 8, x, y - 14, [[0, -0.34], [0.5, 0.05], [1, 0.4]]))
          B.stroke(p, -0.45, 0.36, 0.6)
        } else {
          // 粗钝而短
          const p = place(bladePath(12.5, 3.6, { bulge: 0.8, tipW: 2.6 }), x, y + 8, dir > 0 ? 0 : 8)
          B.fill(p, 1, lg(x - 2, y, x + 2, y + 8, [[0, 0.36], [0.5, 0.05], [1, -0.3]]))
          B.stroke(p, -0.45, 0.36, 0.6)
        }
      }
    }
    B.fill(rect(8, 36, 84, 1.1), 3, 0.1)
    B.fill(rect(8, 62, 84, 1.1), 3, 0.1)
  },

  jie(B) {
    B.fill(rect(0, 0, 100, 100), 0, lg(0, 0, 100, 100, [[0, 0.18], [1, -0.22]]))
    // 如意云头：相近三色按退晕色阶一层套一层
    const sc = [0.98, 0.8, 0.62, 0.44, 0.27]
    const roles = [1, 2, 1, 3, 2]
    for (let i = 0; i < sc.length; i++) {
      B.fill(cloudBlob(50, 52, 36 * sc[i]), roles[i], rg(50 - 10 * sc[i], 52 - 12 * sc[i], 50 * sc[i], [[0, 0.5 - i * 0.06], [0.6, 0.1], [1, -0.34 + i * 0.04]]))
      B.stroke(cloudBlob(50, 52, 36 * sc[i]), -0.55, 0.55, 0.65)
    }
  },

  guan(B) {
    B.fill(rect(0, 0, 100, 100), 0, lg(0, 0, 0, 100, [[0, 0.16], [1, -0.22]]))
    // 海水纹：相邻色带顺轮廓平行排布
    const roles = [3, 2, 1, 2, 3, 1, 2]
    for (let k = 0; k < 7; k++) {
      const baseY = 24 + k * 8.4
      for (let row = 0; row < 2; row++) {
        const y = baseY + row * 1.2
        let d = ``
        for (let i = 0; i <= 60; i++) {
          const x = 5 + i * 1.55
          const yy = y + Math.sin((x + k * 7) * 0.11) * 3.0 + Math.sin(x * 0.05 + k) * 1.2
          d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${yy.toFixed(1)} `
        }
        const p = new Path2D(d)
        B.stroke(p, -0.5, 6.4, 0.5)
        B.strokeId(p, roles[k], 4.8)
        B.stroke(p, 0.3, 1.0, 0.55)
      }
    }
  },

  gou(B) {
    B.fill(rect(0, 0, 100, 100), 0, lg(0, 0, 100, 100, [[0, 0.18], [1, -0.2]]))
    // 两片叶：异色线勾出轮廓与叶脉（线状勾缂），边缘留一点齿状起伏
    const specs = [
      { x: 36, y: 82, rot: -26, L: 62, W: 20, bend: 0.18 },
      { x: 66, y: 80, rot: 30, L: 54, W: 17, bend: -0.2 },
    ]
    for (const s of specs) {
      const p = place(bladePath(s.L, s.W, { bulge: 0.68, bend: s.bend }), s.x, s.y, s.rot)
      B.fill(p, 1, lg(s.x, s.y, s.x + (s.rot < 0 ? -20 : 20), s.y - s.L, [[0, -0.3], [0.5, 0.06], [1, 0.34]]))
      B.stroke(p, -0.5, 4.6, 0.72)
      B.strokeId(p, 3, 3.2)
      B.stroke(p, 0.42, 0.9, 0.75)
      const rib = new Path2D()
      rib.moveTo(0, -s.L * 0.08)
      rib.quadraticCurveTo(s.bend * s.W * 0.5, -s.L * 0.5, s.bend * s.W * 0.95, -s.L * 0.88)
      const rp = place(rib, s.x, s.y, s.rot)
      B.stroke(rp, 0.45, 2.0, 0.85)
      B.strokeId(rp, 3, 1.5, 0.95)
      for (const d of [-1, 1]) {
        for (let k = 1; k <= 3; k++) {
          const t = 0.2 + k * 0.19
          const v = new Path2D()
          v.moveTo(s.bend * s.W * t * t, -s.L * t)
          v.quadraticCurveTo(d * s.W * 0.42, -s.L * (t + 0.04), d * s.W * 0.62, -s.L * (t + 0.12))
          const vp = place(v, s.x, s.y, s.rot)
          B.stroke(vp, 0.42, 1.1, 0.8)
          B.strokeId(vp, 3, 0.9, 0.85)
        }
      }
    }
  },

  dasuo(B) {
    B.fill(rect(0, 0, 100, 100), 0, lg(0, 0, 100, 100, [[0, 0.16], [1, -0.2]]))
    // 两块色区在中央形成一条长垂直接缝；等距横桥把两色搭牢
    B.fill(rect(8, 12, 42, 76), 1, lg(8, 12, 50, 88, [[0, 0.34], [0.5, 0.06], [1, -0.28]]))
    B.fill(rect(50, 12, 42, 76), 2, lg(50, 12, 92, 88, [[0, 0.32], [0.5, 0.04], [1, -0.26]]))
    B.fill(rect(49.3, 12, 1.4, 76), 0, -0.6)
    for (let y = 19; y < 86; y += 9.5) {
      const bridge = rect(42, y - 1.7, 16, 3.4)
      B.fill(bridge, 3, lg(42, y, 58, y, [[0, 0.34], [0.5, 0.08], [1, -0.2]]))
      B.fillId(rect(49.2, y - 2.1, 1.6, 4.2), 1)
      B.fillId(rect(49.2, y - 1.3, 1.6, 2.6), 2)
      B.stroke(rect(42, y - 1.9, 16, 3.8), -0.5, 0.5, 0.7)
    }
    B.stroke(rect(8, 12, 84, 76), -0.5, 0.6, 0.7)
  },

  zimu(B) {
    B.fill(rect(0, 0, 100, 100), 0, lg(0, 0, 100, 100, [[0, 0.16], [1, -0.2]]))
    // 一根纬线在两根经线上缠绕：竖向的“经肋”疏密粗细随意图变化
    const cx = 50
    const lotus = new Path2D()
    for (let i = 0; i < 9; i++) {
      const a = i * 40
      lotus.addPath(place(bladePath(34, 9.2, { bulge: 0.66 }), cx, 52, a), new DOMMatrix())
    }
    B.clip('both', lotus, () => {
      let x = 8
      let i = 0
      while (x < 94) {
        const w = 2.4 + 2.6 * Math.abs(Math.sin(i * 1.7)) + (i % 3 === 0 ? 1.8 : 0)
        const role = i % 2 ? 2 : 1
        B.fillId(rect(x, 8, w + 0.04, 86), role)
        B.fillId(rect(x, 8, Math.max(0.6, w * 0.28), 86), i % 2 ? 1 : 3)
        const bead = (Math.round(Math.sin(i * 2.3) * 2) + 2) * 0.0
        void bead
        x += w
        i++
      }
      B.fillSh(rect(8, 8, 86, 86), lg(8, 8, 94, 94, [[0, 0.34, 0.5], [0.5, 0, 0], [1, -0.34, 0.5]]))
    })
    B.fill(circlePath(cx, 52, 7.6), 3, rg(cx - 2, 50, 11, [[0, 0.42], [1, -0.32]]))
    B.fill(circlePath(cx, 52, 3.2), 1, rg(cx - 1, 51, 5, [[0, 0.5], [1, 0.0]]))
    B.stroke(lotus, -0.52, 0.7, 0.75)
  },

  tou(B) {
    B.fill(rect(0, 0, 100, 100), 0, lg(0, 0, 100, 100, [[0, 0.18], [1, -0.2]]))
    // 透缂（双面缂）：以中轴为线，两侧纹样与色彩完全一致，无线头
    for (const side of [-1, 1]) {
      const S = (p) => place(p, 50, 50, 0, side, 1)
      B.fill(S(ellipsePath(0, 0, 36, 36, 0)), 2, rg(50, 50, 40, [[0, -0.3], [0.6, 0.04], [0.85, 0.26], [1, 0.1]]))
      B.stroke(S(circlePath(0, 0, 36)), -0.5, 0.6, 0.75)
      for (let i = 0; i < 4; i++) {
        const a = -72 + i * 36
        const p = S(place(bladePath(24, 6.2, { bulge: 0.62 }), 6, 0, a + 180))
        B.fill(p, 1, rg(50, 50, 40, [[0, -0.36], [0.5, 0.04], [1, 0.36]]))
        B.stroke(p, -0.5, 0.5, 0.7)
      }
      const dp = S(circlePath(12, 0, 3.4))
      B.fill(dp, 3, rg(50 + side * 12 - 1, 49, 5, [[0, 0.5], [1, -0.1]]))
    }
    B.fill(circlePath(50, 50, 6.4), 3, rg(48, 48, 9, [[0, 0.5], [1, -0.16]]))
    B.stroke(circlePath(50, 50, 6.4), -0.45, 0.5, 0.7)
  },

  sanlan(B) {
    B.fill(rect(0, 0, 100, 100), 0, rg(40, 34, 80, [[0, 0.24], [1, -0.14]]))
    // 浅地蓝调：深蓝、品蓝、月白三色退晕
    for (let i = 0; i < 8; i++) {
      B.fill(place(bladePath(34, 9.5, { bulge: 0.7 }), 50, 56, i * 45), 3, rg(50, 52, 36, [[0, -0.16], [1, 0.26]]))
    }
    for (let i = 0; i < 8; i++) {
      B.fill(place(bladePath(25, 6.6, { bulge: 0.66 }), 50, 56, i * 45 + 12), 2, rg(50, 52, 26, [[0, -0.28], [1, 0.2]]))
    }
    for (let i = 0; i < 8; i++) {
      B.fill(place(bladePath(14, 4.4, { bulge: 0.66 }), 50, 56, i * 45 + 24), 1, rg(50, 54, 15, [[0, -0.34], [1, 0.16]]))
    }
    B.fill(circlePath(50, 54, 5.4), 1, rg(49, 52, 7, [[0, 0.3], [1, -0.3]]))
  },

  shuimo(B) {
    B.fill(rect(0, 0, 100, 100), 0, rg(40, 34, 80, [[0, 0.22], [1, -0.14]]))
    // 浅地墨调：黑、深灰、浅灰三晕
    for (let i = 0; i < 9; i++) {
      const a = i * 40
      B.fill(place(bladePath(33, 8.6, { bulge: 0.6, bend: 0.1 }), 50 + Math.sin(i * 1.9) * 4, 56, a), 3, rg(50, 52, 36, [[0, -0.1], [1, 0.22]]))
    }
    for (let i = 0; i < 7; i++) {
      const a = i * 52 + 16
      B.fill(place(bladePath(23, 5.8, { bulge: 0.58, bend: 0.1 }), 50, 56, a), 2, rg(50, 52, 26, [[0, -0.3], [1, 0.12]]))
    }
    for (let i = 0; i < 5; i++) {
      B.fill(place(bladePath(12, 3.8, { bulge: 0.6 }), 50, 56, i * 72 + 30), 1, rg(50, 54, 13, [[0, -0.36], [1, 0.08]]))
    }
    B.fill(circlePath(50, 54, 4.6), 1, rg(49, 52, 6, [[0, 0.22], [1, -0.3]]))
  },

  sansejin(B) {
    B.fill(rect(0, 0, 100, 100), 0, rg(40, 34, 85, [[0, 0.18], [1, -0.3]]))
    // 深地闪亮：赤圆金、淡圆金、银三色退晕花纹
    for (let i = 0; i < 10; i++) {
      B.fill(place(bladePath(36, 8.4, { bulge: 0.56 }), 50, 54, i * 36), 1, rg(50, 52, 36, [[0, -0.2], [1, 0.34]]))
    }
    for (let i = 0; i < 10; i++) {
      B.fill(place(bladePath(27, 6.0, { bulge: 0.54 }), 50, 54, i * 36 + 10), 2, rg(50, 52, 27, [[0, -0.32], [1, 0.26]]))
    }
    for (let i = 0; i < 10; i++) {
      B.fill(place(bladePath(18, 4.0, { bulge: 0.54 }), 50, 54, i * 36 + 20), 3, rg(50, 52, 18, [[0, -0.4], [1, 0.2]]))
    }
    B.fill(circlePath(50, 54, 5.6), 2, rg(49, 52, 8, [[0, 0.56], [1, -0.2]]))
    B.stroke(circlePath(50, 54, 5.8), -0.45, 0.5, 0.7)
  },

  kesimao(B) {
    B.fill(rect(0, 0, 100, 100), 0, lg(0, 0, 100, 100, [[0, 0.24], [1, -0.2]]))
    // 丝线缂地、毛线缂花：一团毛绒绒的花（毛线粒粒凸起）
    const cx = 50
    const cy = 52
    for (let layer = 0; layer < 3; layer++) {
      const r = 34 - layer * 7
      const role = layer === 0 ? 2 : layer === 1 ? 1 : 2
      B.fill(irregularBlob(cx, cy, r, r * 0.86, 0.33), role, rg(cx - 8, cy - 10, r * 1.5, [[0, 0.42], [0.6, 0.04], [1, -0.4]]))
    }
    // 卷毛小圈与凸起颗粒
    for (let i = 0; i < 130; i++) {
      const a = i * 2.399
      const rr = 34 * Math.sqrt((i + 0.5) / 130)
      const x = cx + Math.cos(a) * rr
      const y = cy + Math.sin(a) * rr * 0.86
      const big = i % 3 === 0
      const p = circlePath(x, y, big ? 2.6 : 1.7)
      B.fill(p, i % 4 === 0 ? 2 : i % 4 === 1 ? 1 : 3, rg(x - 0.8, y - 0.8, 3.4, [[0, 0.55], [0.55, 0.08], [1, -0.42]]))
    }
    B.stroke(irregularBlob(cx, cy, 34, 29, 0.33), -0.55, 0.8, 0.7)
  },

  mix(B) {
    B.fill(rect(0, 0, 100, 100), 0, lg(0, 0, 100, 100, [[0, 0.16], [1, -0.2]]))
    // 缂 · 绣 · 画 三段并置
    // 左：缂（几何小块面）
    B.clip('both', rect(8, 12, 27, 76), () => {
      for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) {
        B.fillId(rect(8 + c * 9, 12 + r * 12.7, 9, 12.7), (r + c) % 2 ? 1 : 3)
        B.fillId(place(diamond(5.6, 3.6), 12.5 + c * 9, 18.3 + r * 12.7, 0), r % 2 ? 2 : 0)
      }
      B.fillSh(rect(8, 12, 27, 76), lg(8, 12, 35, 88, [[0, 0.3, 0.4], [1, -0.3, 0.4]]))
    })
    // 中：绣（斜向针脚）
    B.clip('both', rect(37, 12, 26, 76), () => {
      B.fillId(rect(37, 12, 26, 76), 2)
      for (let i = -8; i < 40; i++) {
        const p = line(37 + i * 3.2, 14, 37 + i * 3.2 + 12, 86)
        B.strokeId(p, i % 2 ? 3 : 1, 2.6, 0.95)
        B.stroke(p, i % 2 ? 0.2 : -0.2, 2.6, 0.4)
      }
      B.fillSh(rect(37, 12, 26, 76), lg(37, 12, 63, 88, [[0, 0.34, 0.4], [1, -0.34, 0.4]]))
    })
    // 右：画（笔墨晕染）
    B.clip('both', rect(65, 12, 27, 76), () => {
      B.fillId(rect(65, 12, 27, 76), 0)
      B.fillSh(rect(65, 12, 27, 76), 0.5)
      for (let i = 0; i < 5; i++) {
        const p = ellipsePath(78 + Math.sin(i * 1.7) * 6, 28 + i * 12, 11 - i * 1.5, 7.5, i * 24)
        B.fillId(p, i % 2 ? 1 : 2, 0)
        B.fillSh(p, rg(76, 26 + i * 12, 16, [[0, 0.3], [1, -0.4]]))
      }
    })
    for (const x of [8, 37, 65]) B.stroke(rect(x, 12, x === 8 ? 27 : x === 37 ? 26 : 27, 76), -0.55, 0.7, 0.75)
  },
}

/* —— 小路径工具 —— */
function rect(x, y, w, h) {
  const p = new Path2D()
  p.rect(x, y, w, h)
  return p
}
function line(x0, y0, x1, y1) {
  const p = new Path2D()
  p.moveTo(x0, y0)
  p.lineTo(x1, y1)
  return p
}
function diamond(w, h) {
  const p = new Path2D()
  p.moveTo(0, -h)
  p.lineTo(w, 0)
  p.lineTo(0, h)
  p.lineTo(-w, 0)
  p.closePath()
  return p
}
function irregularBlob(cx, cy, rx, ry, k = 0.1) {
  const p = new Path2D()
  const N = 48
  for (let i = 0; i <= N; i++) {
    const a = (i / N) * Math.PI * 2
    const r = 1 + k * Math.cos(5 * a + 0.6) + k * 0.6 * Math.cos(3 * a - 0.4) + k * 0.3 * Math.sin(7 * a)
    const x = cx + Math.cos(a) * rx * r
    const y = cy + Math.sin(a) * ry * r
    if (i === 0) p.moveTo(x, y)
    else p.lineTo(x, y)
  }
  p.closePath()
  return p
}
// 如意云头形（层叠圆瓣）
function cloudBlob(cx, cy, r) {
  const p = new Path2D()
  const lobes = [
    [0, -0.42, 0.52],
    [-0.56, 0.02, 0.4],
    [0.56, 0.02, 0.4],
    [-0.24, 0.24, 0.36],
    [0.24, 0.24, 0.36],
    [0, 0.1, 0.42],
  ]
  for (const [dx, dy, lr] of lobes) {
    p.moveTo(cx + dx * r + lr * r, cy + dy * r)
    p.arc(cx + dx * r, cy + dy * r, lr * r, 0, Math.PI * 2)
  }
  return p
}

const PALETTES = {
  ping: ['#7c3426', '#ecdcb6', '#2f4a63', '#c9a056'],
  changduan: ['#16201f', '#2c5a52', '#7ea994', '#e3dcc2'],
  baoxin: ['#1a2321', '#4a3f33', '#8a7554', '#e6d29a'],
  mushu: ['#17221f', '#31574f', '#7fa793', '#e8dfc4'],
  canhe: ['#181f22', '#35506e', '#7d9fbe', '#e6dcc6'],
  fengwei: ['#1a2321', '#a64b5a', '#e0a0a8', '#f0d9a0'],
  jie: ['#1a2321', '#8a3242', '#d0a052', '#efe2bd'],
  guan: ['#15211f', '#2b4f4c', '#6f9a8c', '#e9e0c6'],
  gou: ['#1a2321', '#d0a65a', '#6f9a8c', '#c4432d'],
  dasuo: ['#17211f', '#d0a65a', '#6f9a8c', '#f0e6cc'],
  zimu: ['#17211f', '#c9a056', '#7ea994', '#efe4c8'],
  tou: ['#17211f', '#d0a65a', '#6f9a8c', '#c4432d'],
  sanlan: ['#e9e3d2', '#1f3a5f', '#4d7aa6', '#b9d0e2'],
  shuimo: ['#ece6d6', '#1e1e1c', '#6d6b66', '#cfc9ba'],
  sansejin: ['#16211f', '#b8863e', '#e6b95f', '#d5d9db'],
  kesimao: ['#1d3b37', '#e8dcc0', '#c98f4a', '#f3e3b5'],
  mix: ['#1a2321', '#d0a65a', '#c4432d', '#6f9a8c'],
}

/**
 * 生成（或取缓存的）技法肌理示意画布。
 * @param {string} key 技法 swatch 键（与 TECHNIQUES[].swatch 对应）
 * @param {number} size 画布边长（像素）
 */
export function getTechniqueSwatch(key, size = 440) {
  const cached = cache.get(key)
  if (cached) return cached
  const painter = PAINTERS[key] || PAINTERS.ping
  const cols = 88
  const rows = 88
  const layer = rasterizeArt((B, W, H) => painter(B, W, H), { cols, rows, keys: KEYS })
  const palette = (PALETTES[key] || PALETTES.ping).map(hexToRgb)
  const cv = renderSilkCanvas({
    width: size,
    height: size,
    cols,
    rows,
    idGrid: layer.ids,
    shade: layer.shade,
    palette,
    sheen: 0.42,
    seam: 0.34,
    warpMix: 1,
    shadeLift: 1,
    relief: 1.15,
    glow: 0.26,
    sheenBand: 0.22,
    vignette: 0.18,
  })
  cache.set(key, cv)
  return cv
}
