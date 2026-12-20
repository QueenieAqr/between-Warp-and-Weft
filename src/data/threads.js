// 十色线盘与预设套色（传统色名参考；染色来源说明待核实，界面不展开讲）。
// 角色：0 地色 · 1 主色 · 2 副色 · 3 点色

export const ROLES = [
  { key: 0, name: '地色', hint: '铺底的那一色' },
  { key: 1, name: '主色', hint: '花纹的主干' },
  { key: 2, name: '副色', hint: '衬在主色旁' },
  { key: 3, name: '点色', hint: '只点几处' },
]

export const THREADS = [
  { id: 'benbai', name: '本白', hex: '#EFE9DB' },
  { id: 'xiangjin', name: '缃金', hex: '#D0A052' },
  { id: 'zhusha', name: '朱砂', hex: '#BD3B2A' },
  { id: 'yanzhi', name: '胭脂', hex: '#A64B5A' },
  { id: 'ouhe', name: '藕荷', hex: '#C99AA6' },
  { id: 'shilv', name: '石绿', hex: '#6F9A8C' },
  { id: 'daiqing', name: '黛青', hex: '#2B4F4C' },
  { id: 'huaqing', name: '花青', hex: '#35506E' },
  { id: 'zicao', name: '紫草', hex: '#5C4370' },
  { id: 'mo', name: '墨', hex: '#1B2422' },
]

export const SCHEMES = [
  { id: 'xuanjin', name: '玄金', colors: ['#182624', '#D0A65A', '#6F9A8C', '#C4432D'] },
  { id: 'yuebai', name: '月白', colors: ['#D5DEDA', '#2B4F4C', '#6F9A8C', '#BD3B2A'] },
  { id: 'qiuxiang', name: '秋香', colors: ['#E6DFCD', '#C8953F', '#2F5A56', '#A64B5A'] },
  { id: 'ouhe', name: '藕荷', colors: ['#5C4370', '#D9AAB6', '#EFE9DB', '#D0A052'] },
  { id: 'dianqing', name: '靛青', colors: ['#35506E', '#EFE9DB', '#6F9A8C', '#D0A052'] },
  { id: 'zhumo', name: '朱墨', colors: ['#1B2422', '#BD3B2A', '#EFE9DB', '#D0A052'] },
]
