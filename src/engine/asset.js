// 公共静态资源路径解析：把 public/ 下的绝对路径（/images/…、/media/…）转成相对 Vite base 的地址。
// 这样同一份构建既能部署在域名根目录，也能部署在 GitHub Pages 的项目子路径（/仓库名/）下。
const BASE = import.meta.env.BASE_URL || '/'

export function asset(path) {
  if (!path) return path
  if (/^(https?:|data:|blob:)/i.test(path)) return path
  return `${BASE}${String(path).replace(/^\//, '')}`
}
