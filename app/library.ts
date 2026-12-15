import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import type { Entry, Track } from './model'

function read(folder: string) {
  return fs.readdirSync(folder).filter(file => file.endsWith('.md')).map(file => {
    const id = file.slice(0,-3)
    const { data, content } = matter(fs.readFileSync(path.join(folder,file),'utf8'))
    const date = data.date instanceof Date ? data.date.toISOString().slice(0,10) : String(data.date || '')
    return { id, data, content, date }
  }).filter(item => !item.data.draft).sort((a,b) => b.date.localeCompare(a.date))
}
function list(value: unknown): string[] {
  return Array.isArray(value) ? value.map(String) : value ? [String(value)] : []
}
const works = read('music')
const notes = read('posts')
export const tracks: Track[] = works.map(({id, data, date}) => {
  if (!data.audio) throw Error('缺少音频 music/' + id)
  for (const file of [data.audio, data.cover]) {
    if (file?.startsWith('/') && !fs.existsSync(path.join('public', file))) throw Error('找不到文件 ' + file)
  }
  return {id, title: data.title || id, date, artist: data.artist || '刘澈',
    essay: data.essay, audio: data.audio, cover: data.cover || '/images/eclipse.svg', album: data.album,
    genre: list(data.genre), collection: Boolean(data.collection)}
})
export const posts: Entry[] = notes.map(({id, data, date}) => {
  const tags = list(data.tags)
  const music = list(data.music)
  for (const key of music) if (!tracks.some(t => t.id === key)) throw Error(id + ' 引用了不存在的作品 ' + key)
  const category = data.category || (music.length ? '音乐随笔' : tags.includes('笔记') ? '学习笔记' : '生活杂记')
  return {id, title: data.title || id, date, tags, music, category,
    description: data.description || '', series: data.series, order: data.seriesOrder}
})
export function body(folder: 'posts'|'music', id: string) {
  return (folder === 'posts' ? notes : works).find(item => item.id === id)!.content
}
