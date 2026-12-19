import type { Element, Root, RootContent } from 'hast'

function headingText(node: RootContent): string {
  if (node.type === 'text') return node.value
  if (node.type !== 'element') return ''
  if (node.tagName === 'img') return String(node.properties.alt || '')
  return node.children.map(headingText).join('')
}

// Work on the parsed tree so fenced examples never become headings.
export default function outline() {
  return (tree: Root) => {
    const headings: Element[] = []
    const used = new Set<string>()
    function collect(node: RootContent) {
      if (node.type !== 'element') return
      if (/^h[1-6]$/.test(node.tagName) && node.properties.id !== 'footnote-label') {
        headings.push(node)
      } else if (node.properties.id) used.add(String(node.properties.id))
      node.children.forEach(collect)
    }
    tree.children.forEach(collect)
    const shift = headings.some(node => node.tagName === 'h1') ? 1 : 0
    const links: Element[] = []
    for (const heading of headings) {
      const level = Math.min(6, Number(heading.tagName[1]) + shift)
      heading.tagName = 'h' + level
      const title = headingText(heading).trim()
      if (!title) continue
      const slug = title.toLowerCase().replace(/[^\p{L}\p{N}\p{M}\s_-]/gu, '').trim().replace(/\s+/g, '-')
      const base = String(heading.properties.id || slug || 'section')
      let id = base
      let suffix = 1
      while (used.has(id)) id = base + '-' + suffix++
      used.add(id)
      heading.properties.id = id
      heading.properties.tabIndex = -1
      links.push({
        type: 'element', tagName: 'a',
        properties: { href: '#' + encodeURIComponent(id), className: ['level' + level] },
        children: [{ type: 'text', value: title }]
      })
    }
    if (links.length) tree.children.unshift({
      type: 'element', tagName: 'nav', properties: { className: ['outline'] }, children: links
    })
  }
}
