import type { Entry } from './model'

export const PAGE_SIZE = 10

export function selectPosts(posts: Entry[], params: URLSearchParams) {
  const terms = (params.get('q') || '').trim().toLowerCase().split(/\s+/).filter(Boolean)
  const category = params.get('category')
  const tag = params.get('tag')
  const year = params.get('year')
  const matches = posts.filter(post => {
    if (category && category !== post.category) return false
    if (tag && !post.tags.includes(tag)) return false
    if (year && post.date.slice(0, 4) !== year) return false
    if (!terms.length) return true
    const text = [post.title, post.description, post.category, ...post.tags].join(' ').toLowerCase()
    return terms.every(term => text.includes(term))
  })
  const pages = Math.max(1, Math.ceil(matches.length / PAGE_SIZE))
  const requested = Number(params.get('page'))
  const page = Number.isSafeInteger(requested) ? Math.max(1, Math.min(requested, pages)) : 1
  const start = (page - 1) * PAGE_SIZE
  return { items: matches.slice(start, start + PAGE_SIZE), total: matches.length, page, pages }
}

export function postNavigation(posts: Entry[], current: Entry) {
  const series = current.series ? posts.filter(post => post.series === current.series)
    .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity) || a.date.localeCompare(b.date)) : []
  const index = posts.findIndex(post => post.id === current.id)
  const previous = posts[index + 1]
  const next = posts[index - 1]
  const excluded = new Set([current.id, previous?.id, next?.id])
  const related = posts.filter(post => !excluded.has(post.id))
    .map(post => ({
      post,
      score: (current.series && post.series === current.series ? 5 : 0)
        + post.tags.filter(tag => current.tags.includes(tag)).length * 2
        + Number(post.category === current.category)
    }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3).map(item => item.post)
  return { series, previous, next, related }
}
