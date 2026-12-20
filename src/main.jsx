import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// 自托管字体：主字 汇文明朝体（Web 子集）/ 重字 思源宋体 / 叙事字 霞鹜文楷 / 西文 Cormorant
import './styles/fonts.css'
import '@fontsource-variable/noto-serif-sc/index.css'
import 'lxgw-wenkai-webfont/lxgwwenkai-regular.css'
import '@fontsource/cormorant-garamond/500.css'
import '@fontsource/cormorant-garamond/600.css'

import './styles/tokens.css'
import './styles/base.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
