import { posts } from '../library'
import { Shell, Heading } from '../ui'
import ArchiveSearch from './search'
import { siteUrl } from '../site'

export const metadata = {
  title: '博文',
  description: '按年份、分类和标签浏览刘澈的学习笔记、技术研究与生活随笔。',
  alternates: { canonical: siteUrl('/archives/') }
}

export default function Archives() {
  return <Shell><Heading /><ArchiveSearch posts={posts} /></Shell>
}
