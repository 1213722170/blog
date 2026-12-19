import type { MetadataRoute } from 'next'
import { posts, tracks } from './library'
import { siteUrl } from './site'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ['/', '/archives/', '/music/', '/friends/', '/friends/music/',
    ...posts.map(post => '/posts/' + post.id + '/'),
    ...tracks.map(track => '/music/' + track.id + '/')]
  return paths.map(path => ({ url: siteUrl(path) }))
}
