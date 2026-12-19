import {readFile, writeFile} from 'node:fs/promises'
import ts from 'typescript'

// Inline only the standalone WebGL module. Keep the source shared with the
// client-side navigation fallback, without waiting for the Next.js bundles.
const source = await readFile(new URL('../app/portrait-runtime.ts', import.meta.url), 'utf8')
const {outputText} = ts.transpileModule(source, {
  compilerOptions: {target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, removeComments: true}
})
const portrait = `<script>
  (function(exports){
    document.currentScript.remove()
    ${outputText.replace(/<\/script/gi, '<\\/script')}
    window.startCoverPortrait = exports.default
    const canvas = document.querySelector('canvas.portrait')
    if (canvas) window.startCoverPortrait(canvas)
  })({})
</script>`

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
  const earlyHead = head.replace(cover, '').replace('<link ', cover + '<link ')
  const updated = earlyHead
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
  // Keep the portrait independent of the framework's script tag format.
  const body = html.slice(head.length).replace('</main>', () => '</main>' + portrait)
  await writeFile(file, (chunks.length ? updated : earlyHead) + body)
}
