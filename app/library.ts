import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import type { Entry, Track } from './model'

type Folder = 'posts' | 'music'

function text(value: unknown) {
  return typeof value === 'string' || typeof value === 'number' ? String(value).trim() : ''
}

function list(value: unknown): string[] {
  const values = Array.isArray(value) ? value : [value]
  return [...new Set(values.map(text).filter(Boolean))]
}

function read(folder: Folder) {
  return fs.readdirSync(folder).filter(file => file.endsWith('.md')).flatMap(file => {
    const filename = path.join(folder, file)
    try {
      const { data, content } = matter(fs.readFileSync(filename, 'utf8'))
      if (data.draft) return []
      const id = file.slice(0, -3)
      const date = data.date instanceof Date ? data.date.toISOString().slice(0, 10) : text(data.date).split('T')[0]
      if (date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date)) {
        throw new Error('日期应为有效的 YYYY-MM-DD')
      }
      return [{ id, title: text(data.title) || id, data, content, date }]
    } catch (error) {
      throw new Error(filename + ' 读取失败：' + String(error))
    }
  }).sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id))
}

function excerpt(content: string) {
  return content.replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>|[#*_\x60>]/g, '')
    .replace(/\s+/g, ' ').trim().slice(0, 110)
}

const works = read('music')
const notes = read('posts')

export const tracks: Track[] = works.map(({ id, title, data, date }) => {
  const audio = text(data.audio)
  const cover = text(data.cover) || '/images/eclipse.svg'
  if (!audio) throw new Error('缺少音频 music/' + id)
  for (const file of [audio, cover]) {
    if (file.startsWith('/') && !file.startsWith('//') && !fs.existsSync(path.join('public', file))) {
      throw new Error('music/' + id + ' 找不到文件 ' + file)
    }
  }
  return {
    id, title, date, audio, cover, artist: text(data.artist) || '刘澈',
    essay: text(data.essay), album: text(data.album), genre: list(data.genre),
    collection: Boolean(data.collection)
  }
})

const tracksById = new Map(tracks.map(track => [track.id, track]))

export function getTrack(id: string) {
  const track = tracksById.get(id)
  if (!track) throw new Error('找不到音乐作品 ' + id)
  return track
}

export const posts: Entry[] = notes.map(({ id, title, data, date, content }) => {
  const tags = list(data.tags)
  const music = list(data.music)
  for (const key of music) {
    if (!tracksById.has(key)) throw new Error(id + ' 引用了不存在的作品 ' + key)
  }
  const category = text(data.category) || (music.length ? '音乐随笔' : tags.includes('笔记') ? '学习笔记' : '生活杂记')
  const order = text(data.seriesOrder)
  return {
    id, title, date, tags, music, category,
    description: text(data.description) || excerpt(content) || title,
    series: text(data.series) || undefined,
    order: order && Number.isSafeInteger(Number(order)) ? Number(order) : undefined
  }
})

export function body(folder: Folder, id: string) {
  const item = (folder === 'posts' ? notes : works).find(item => item.id === id)
  if (!item) throw new Error('找不到内容 ' + folder + '/' + id)
  return item.content
}
