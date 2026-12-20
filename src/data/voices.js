// 三位织女对作品说的话（虚构角色，古风白话）。按工坊落点取人，按创作编号取其中一则；
// 文案里嵌进题名、主题、套色、梭数与构图，让评语对得上这一幅。

const COMP_CLAUSE = {
  single: '独幅居中，最见定力。',
  mirror: '对影相照，左右一处不偏。',
  cluster: '团簇大小相让，疏密得当。',
}

export const VOICES = {
  'southern-song': [
    ({ name, motifName, schemeName, composition, segments }) =>
      `《${name}》我细细看过了：${motifName}开得端正，${schemeName}套色也压得住，共 ${segments} 梭，一梭一回头，都是功夫。${COMP_CLAUSE[composition] || ''}云间的朱克柔若见了，大约也会点一点头。`,
    ({ name, motifName, schemeName, composition }) =>
      `这幅《${name}》，${COMP_CLAUSE[composition] || ''}${motifName}的色界一线不乱——想是记得「水路」的讲究。${schemeName}配得清雅，像窗下这半日天光。收好，莫辜负了这寸丝。`,
  ],
  ming: [
    ({ name, motifName, schemeName, composition, exchangeCount }) =>
      `哟，《${name}》织得利落！${motifName}的边口一条条收得齐整，${schemeName}配得也鲜亮。换梭 ${exchangeCount} 次，难为你有这个耐性。${COMP_CLAUSE[composition] || ''}茶凉了也值——拿去吧！`,
    ({ name, motifName, schemeName, composition }) =>
      `我瞧瞧——好一幅《${name}》！${COMP_CLAUSE[composition] || ''}${motifName}在${schemeName}地里头，像刚梳过头的花。往后坊里再来客，我就说这手艺是跟我学的。`,
  ],
  qing: [
    ({ name, motifName, schemeName, composition, segments }) =>
      `我细看过了：《${name}》正反都经得起看。${motifName}的色界收得干净，${schemeName}也不浮，共 ${segments} 梭，一处不见潦草。${COMP_CLAUSE[composition] || ''}照这功夫，再织一幅，就能挂上屏风了。`,
    ({ name, motifName, schemeName, composition, exchangeCount }) =>
      `《${name}》——嗯，${COMP_CLAUSE[composition] || ''}${motifName}的边口利落，${schemeName}沉着不跳，换梭 ${exchangeCount} 次也藏得匀净。透缂的规矩，你算是摸着门了。`,
  ],
}

export function weaveVoice(periodId, work, name) {
  const list = VOICES[periodId] || VOICES['southern-song']
  const idx = (parseInt(work?.serial, 10) || 0) % list.length
  return list[idx]({ ...work, name })
}
