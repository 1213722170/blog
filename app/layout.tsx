import './style.css'
import 'katex/dist/katex.min.css'
import 'highlight.js/styles/github.css'
import { tracks } from './library'
import Player from './player'
import CoverMotion from './cover-motion'

export const metadata = { title: {default:'刘澈的博客',template:'%s · 刘澈'}, description:'刘澈的笔记、音乐与创作手记' }
export default function Root({children}:{children:React.ReactNode}) {
  return <html lang="zh-CN"><body><Player tracks={tracks}>{children}</Player><CoverMotion/></body></html>
}
