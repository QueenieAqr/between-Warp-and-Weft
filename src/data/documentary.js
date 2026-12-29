// 纪录片《经纬流年》展示区数据。视频源集中在此，便于替换真实成片。
export const DOCUMENTARY = {
  title: '经纬流年',
  en: 'WARP & WEFT THROUGH TIME',
  tagline: '一梭一线，织见流年。',
  intro:
    '《经纬流年》是本项目拍摄制作的缂丝主题纪录片，记录缂丝非遗传承人、技艺实践者及当代创新者的故事。',
  cover: '/media/film-cover.jpg',
  // 转码后的网页版视频（720p）；如尚未放置文件，播放器会给出提示而不是假播放
  videoSrc: '/media/jingwei-liunian.mp4',
  videoNote: '网页压缩版 · 720p',
  videoDuration: '6:40',
  duration: '',
  // 预告版（1:29，1280×720 H.264，由资料包《预告版经纬流年.mp4》无损封装为 faststart MP4）
  trailerSrc: '/media/jingwei-liunian-trailer.mp4',
  trailerDuration: '1:29',
  trailerLabel: '预告片',
  people: [
    { name: '谈水娥', role: '非遗传承人', line: '守着织机与老规矩，也守着这门手艺的来路。' },
    { name: '刘修明', role: '非遗技师', line: '一梭一线，把日子织进经纬之间。' },
    { name: '刘子浩', role: '刘修明之子、学徒', line: '年轻人接过梭子，手艺便有了下一程。' },
    { name: '范炜焱', role: '缂丝创新品牌主理人', line: '让缂丝走出展柜，走进今天的生活。' },
  ],
  credit: '本项目拍摄制作',
  source: '本项目拍摄制作 · 素材出自《当代缂丝发展资料包》纪录片文件夹（正片 6:40、预告版 1:29）',
}
