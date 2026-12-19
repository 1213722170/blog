import Markdown, { defaultUrlTransform, type Components } from 'react-markdown'
import 'katex/dist/katex.min.css'
import gfm from 'remark-gfm'
import math from 'remark-math'
import katex from 'rehype-katex'
import highlight from 'rehype-highlight'
import raw from 'rehype-raw'
import { asset } from './model'
import outline from './outline'
import { CodeBlock, Contents } from './reading'
import './reading.css'

const components: Components = {
  nav: ({ node, className, children, ...props }) => className === 'outline'
    ? <Contents>{children}</Contents>
    : <nav {...props} className={className}>{children}</nav>,
  pre: ({ node, children }) => {
    const code = node?.children[0]
    const classes = code?.type === 'element' ? String(code.properties.className || '') : ''
    const language = classes.match(/language-([^\s,]+)/)?.[1] || 'text'
    return <CodeBlock language={language}>{children}</CodeBlock>
  },
  img: ({ node, src, alt = '', ...props }) => {
    if (!src) return alt
    const path = /^(https?:|\/)/i.test(src) ? src : '/images/posts/' + src.replace(/^\.\//, '')
    return <img {...props} loading="lazy" decoding="async" alt={alt} src={asset(path)} />
  },
  table: ({ node, ...props }) => <div className="scroll" tabIndex={0} role="region" aria-label="表格">
    <table {...props} />
  </div>
}

export default function MarkdownBody({ source }: { source: string }) {
  return <div className="prose">
    <Markdown remarkPlugins={[gfm, math]}
      rehypePlugins={[raw, outline, katex, [highlight, { plainText: ['text', 'plaintext'] }]]}
      urlTransform={(url, key) => {
        const safe = defaultUrlTransform(url)
        return key === 'href' ? asset(safe) : safe
      }}
      components={components}>{source}</Markdown>
  </div>
}
