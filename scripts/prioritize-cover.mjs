import {readFile, writeFile} from 'node:fs/promises'

// Next exports page-level preloads after the framework scripts. Keep the
// generated URL (including basePath) and give the cover an earlier request slot.
const file = process.env.PREVIEW_BUILD ? 'out-preview/index.html' : 'out/index.html'
const html = await readFile(file, 'utf8')
const head = html.slice(0, html.indexOf('</head>'))
const cover = head.match(/<link\b[^>]*rel="preload"[^>]*as="image"[^>]*home-cover\.[^>]*>/)?.[0]
if (!cover) {
  console.warn('Home cover preload missing. Leaving exported HTML unchanged.')
} else {
  // The exported links work without hydration. Let the browser finish the
  // picture first, but cap the delay if a slow image holds up window.load.
  const chunks = []
  const updated = head.replace(cover, '').replace('<link ', cover + '<link ')
    .replace(/<script src="([^"]*\/_next\/static\/chunks\/[^"]+\.js)" async=""><\/script>/g,
      (_, src) => { chunks.push(src); return '' })
    .concat(`<script>
      (() => {
        const load = () => {
          clearTimeout(timer)
          window.removeEventListener('load', load)
          for (const src of ${JSON.stringify(chunks)}) {
            const script = document.createElement('script')
            script.src = src
            document.head.appendChild(script)
          }
        }
        const timer = setTimeout(load, 900)
        window.addEventListener('load', load)
      })()
    </script>`)
  if (chunks.length) await writeFile(file, updated + html.slice(head.length))
}
