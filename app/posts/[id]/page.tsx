import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { posts, getTrack, body } from '../../library'
import type { Entry } from '../../model'
import { postNavigation } from '../../post-utils'
import { siteUrl } from '../../site'
import { Shell, TrackLink, Rows } from '../../ui'
import MarkdownBody from '../../markdown'

type Props = { params: { id: string } }

export const generateStaticParams = () => posts.map(({ id }) => ({ id }))

function getPost(id: string) {
  return posts.find(post => post.id === id) ?? notFound()
}

export function generateMetadata({ params }: Props): Metadata {
  const { title, description, category, tags, date } = getPost(params.id)
  const url = siteUrl('/posts/' + params.id + '/')
  return {
    title, description, keywords: [category, ...tags], authors: [{ name: '刘澈' }],
    alternates: { canonical: url },
    openGraph: {
      type: 'article', title, description, url, locale: 'zh_CN', siteName: '刘澈的博客',
      publishedTime: date || undefined, section: category, tags
    },
    twitter: { card: 'summary', title, description }
  }
}

function PostHeading({ post }: { post: Entry }) {
  return <header className="postHeading">
    <Link className="back" href="/archives">← 全部博文</Link>
    <h1>{post.title}</h1>
    <small>
      {post.date && <time dateTime={post.date}>{post.date.replaceAll('-', '.')}</time>}
      <Link href={{ pathname: '/archives', query: { category: post.category } }}>{post.category}</Link>
      {post.tags.map(tag => <Link key={tag} href={{ pathname: '/archives', query: { tag } }}>#{tag}</Link>)}
    </small>
  </header>
}

export default function Post({ params }: Props) {
  const post = getPost(params.id)
  const { series, previous, next, related } = postNavigation(posts, post)
  const schema = {
    '@context': 'https://schema.org', '@type': 'BlogPosting',
    headline: post.title, description: post.description, datePublished: post.date || undefined,
    author: { '@type': 'Person', name: '刘澈' }, articleSection: post.category,
    keywords: post.tags, mainEntityOfPage: siteUrl('/posts/' + post.id + '/')
  }
  return <Shell><article>
    <script type="application/ld+json" dangerouslySetInnerHTML={{
      __html: JSON.stringify(schema).replace(/</g, '\\u003c')
    }} />
    <PostHeading post={post} />
    {series.length > 0 && <details className="series">
      <summary>系列目录 · {series.length} 篇</summary>
      {series.map(item => <Link key={item.id} href={'/posts/' + item.id}
        aria-current={post.id === item.id ? 'page' : undefined}>{item.title}</Link>)}
    </details>}
    {post.music.map(id => <TrackLink key={id} track={getTrack(id)} />)}
    <MarkdownBody source={body('posts', post.id)} />
    <nav className="neighbors" aria-label="按发布日期阅读">
      {previous && <Link rel="prev" href={'/posts/' + previous.id}><small>← 上一篇</small>{previous.title}</Link>}
      {next && <Link rel="next" href={'/posts/' + next.id}><small>下一篇 →</small>{next.title}</Link>}
    </nav>
    {related.length > 0 && <section><h2>相关文章</h2><Rows items={related} /></section>}
    <Link className="back" href="/archives">← 返回博文</Link>
  </article></Shell>
}
