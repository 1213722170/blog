export type Entry = {
  id: string
  title: string
  date: string
  description: string
  tags: string[]
  category: string
  music: string[]
  series?: string
  order?: number
}
export type Track = {
  id: string
  title: string
  artist: string
  audio: string
  cover: string
  essay?: string
  album?: string
  date: string
  collection: boolean
  genre: string[]
}
export function asset(path: string) {
  return path.startsWith('/') && !path.startsWith('//') ? (process.env.NEXT_PUBLIC_BASE_PATH || '') + path : path
}
