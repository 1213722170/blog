'use client'

import { useEffect, useRef, useState } from 'react'
import type { Entry } from '../model'
import { selectPosts } from '../post-utils'
import { Rows } from '../ui'

export default function ArchiveSearch({ posts }: { posts: Entry[] }) {
  // Static export renders page one. Restore shared filters and browser history after hydration.
  const [params, setParams] = useState(() => new URLSearchParams())
  const results = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const restore = () => setParams(new URLSearchParams(location.search))
    restore()
    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [])

  const { items, total, page, pages } = selectPosts(posts, params)
  const categories = new Set(posts.map(post => post.category))
  const tags = new Set(posts.flatMap(post => post.tags))
  const years = new Set(posts.map(post => post.date.slice(0, 4)).filter(Boolean))

  function update(key?: string, value = '') {
    const next = new URLSearchParams(params)
    next.delete('page')
    if (key) {
      if (value) next.set(key, value)
      else next.delete(key)
    } else {
      for (const field of ['category', 'tag', 'year', 'q']) next.delete(field)
    }
    const url = new URL(location.href)
    url.search = next.toString()
    if (key === 'q') history.replaceState(null, '', url)
    else history.pushState(null, '', url)
    setParams(next)
    if (key === 'page') {
      results.current?.focus({ preventScroll: true })
      results.current?.scrollIntoView()
    }
  }

  function filter(field: string, label: string, options: Set<string>) {
    return <select aria-label={label} value={params.get(field) || ''}
      onChange={event => update(field, event.target.value)}>
      <option value="">全部{label}</option>
      {[...options].map(option => <option key={option}>{option}</option>)}
    </select>
  }

  return <>
    <div className="tools" role="search" aria-label="博文筛选">
      <div role="group" aria-label="分类">
        {['', ...categories].map(category => <button key={category}
          aria-pressed={(params.get('category') || '') === category}
          onClick={() => update('category', category)}>{category || '全部'}</button>)}
      </div>
      <input type="search" placeholder="搜索标题、摘要或标签" aria-label="搜索博文"
        value={params.get('q') || ''} onChange={event => update('q', event.target.value)} />
      <div className="filters">
        {filter('tag', '标签', tags)}
        {filter('year', '年份', years)}
        <span role="status">共 {total} 篇 · {page} / {pages} 页</span>
        {['tag', 'year', 'category', 'q'].some(key => params.get(key)) &&
          <button onClick={() => update()}>清除筛选</button>}
      </div>
    </div>
    <div ref={results} tabIndex={-1} className="results">
      {total ? <Rows items={items} /> : <p>没有找到匹配的博文，请调整关键词或筛选条件。</p>}
    </div>
    {pages > 1 && <nav className="pagination" aria-label="博文分页">
      <button disabled={page === 1} onClick={() => update('page', String(page - 1))}>← 上一页</button>
      <span>{page} / {pages}</span>
      <button disabled={page === pages} onClick={() => update('page', String(page + 1))}>下一页 →</button>
    </nav>}
  </>
}
