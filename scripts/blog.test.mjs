import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Markdown from 'react-markdown'
import gfm from 'remark-gfm'
import math from 'remark-math'
import raw from 'rehype-raw'
import katex from 'rehype-katex'
import highlight from 'rehype-highlight'
import outline from '../app/outline.ts'
import { PAGE_SIZE, postNavigation, selectPosts } from '../app/post-utils.ts'

const posts = Array.from({ length: PAGE_SIZE + 2 }, (_, i) => ({
  id: String(i), title: 'Post ' + i, date: i === 0 ? '2026-01-01' : '2025-12-31',
  tags: i % 2 ? ['笔记'] : ['随笔'], description: '测试', category: '学习',
  series: 'example', order: PAGE_SIZE + 2 - i
}))

test('组合搜索忽略大小写和多余空格，分类、年份和标签取交集', () => {
  const params = new URLSearchParams({ q: ' POST   测试 ', year: '2026', category: '学习', tag: '随笔' })
  assert.deepEqual(selectPosts(posts, params).items, [posts[0]])
  params.set('tag', '笔记')
  assert.equal(selectPosts(posts, params).total, 0)
})

test('分页处理越界、非法页码与空列表', () => {
  const select = page => selectPosts(posts, new URLSearchParams({ page }))
  assert.deepEqual(select('999').items, posts.slice(PAGE_SIZE))
  for (const page of ['0', '-5', '2.5', 'NaN']) assert.equal(select(page).page, 1)
  assert.equal(selectPosts([], new URLSearchParams()).pages, 1)
})

test('翻篇按时间，系列按序号，相关推荐排除当前及相邻文章', () => {
  const { previous, next, related, series } = postNavigation(posts, posts[1])
  assert.equal(previous, posts[2])
  assert.equal(next, posts[0])
  assert.deepEqual(series, [...posts].reverse())
  assert.ok(related.every(post => ![posts[1], previous, next].includes(post)))
  assert.equal(postNavigation(posts, posts[0]).next, undefined)
  assert.equal(postNavigation(posts, posts.at(-1)).previous, undefined)
})

test('目录使用真实标题，兼容重复标题、行内格式、围栏代码、数学公式和表格', () => {
  const source = [
    '# 中文 **标题**', '', '## 中文 标题', '', '## 中文 标题-1', '',
    '~~~js', 'const answer = 42', '// # 不是标题', '~~~', '',
    '|a|b|', '|---|---|', '|1|2|', '', '$x^2$', '', '$$', 'a=b', '$$'
  ].join('\n')
  const html = renderToStaticMarkup(createElement(Markdown, {
    remarkPlugins: [gfm, math], rehypePlugins: [raw, outline, katex, highlight]
  }, source))
  assert.deepEqual([...html.matchAll(/<h\d id="([^"]+)"/g)].map(match => match[1]),
    ['中文-标题', '中文-标题-1', '中文-标题-1-1'])
  assert.equal((html.match(/<a href=/g) || []).length, 3)
  for (const text of ['<h2', 'hljs-keyword', '<table>', 'katex-display', '<math']) assert.ok(html.includes(text), text)
})
