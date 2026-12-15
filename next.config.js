const basePath = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '')
module.exports = {
  output: 'export', trailingSlash: true, basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : process.env.PREVIEW_BUILD ? 'out-preview' : '.next'
}
