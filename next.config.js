const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '')
module.exports = {
  output: 'export', trailingSlash: true, basePath,
  ...(process.env.NODE_ENV === 'development' && {
    async headers() {
      return [{
        source: '/images/home-cover.:hash([a-f0-9]{12}).:format(avif|webp)',
        headers: [{key:'Cache-Control', value:'public, max-age=31536000, immutable'}]
      }]
    }
  }),
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : process.env.PREVIEW_BUILD ? 'out-preview' : '.next'
}
