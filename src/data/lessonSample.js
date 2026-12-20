// 第一课「通经断纬」的示范小样：24 列 × 14 行。
// 色名：G 黛青（地）· S 本白 · O 缂金 · C 朱砂 · E 石绿
// 最下一行（r13）是「通纬」示范行；倒数第二行（r12）是「回纬」示范行（中段 8 格金）；
// 其上是九行叠成的一枚团花（r2–r10），供「成纹」一步自动织完。

export const L1_COLS = 24
export const L1_ROWS = 14

export const L1_COLORS = {
  G: '#2B4F4C',
  S: '#EFE9DB',
  O: '#D0A65A',
  C: '#C4432D',
  E: '#6F9A8C',
}

export const L1_PLAIN_ROW = 13
export const L1_TURN_ROW = 12
export const L1_TURN_C0 = 8
export const L1_TURN_C1 = 15

export function buildLessonGrid() {
  const g = new Array(L1_COLS * L1_ROWS).fill('G')
  const set = (r, c0, c1, col) => {
    for (let c = c0; c <= c1; c++) g[r * L1_COLS + c] = col
  }
  // 通纬示范行：整行本白
  set(L1_PLAIN_ROW, 0, L1_COLS - 1, 'S')
  // 回纬示范行：中段 8 格金
  set(L1_TURN_ROW, L1_TURN_C0, L1_TURN_C1, 'O')

  // 团花（r2–r10）
  set(2, 11, 12, 'E')
  set(3, 10, 13, 'E')
  set(4, 9, 14, 'O')
  set(5, 8, 9, 'O')
  set(5, 10, 13, 'C')
  set(5, 14, 15, 'O')
  set(6, 7, 8, 'E')
  set(6, 9, 10, 'O')
  set(6, 11, 12, 'C')
  set(6, 13, 14, 'O')
  set(6, 15, 16, 'E')
  set(7, 8, 9, 'O')
  set(7, 10, 13, 'C')
  set(7, 14, 15, 'O')
  set(8, 9, 14, 'O')
  set(9, 10, 13, 'E')
  set(10, 11, 12, 'E')

  return g
}
