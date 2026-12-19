const site = (process.env.NEXT_PUBLIC_SITE_URL || 'https://1213722170.github.io/blog').replace(/\/+$/, '')

export function siteUrl(path: string) {
  return site + path
}
