'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

export function Contents({ children }: { children: ReactNode }) {
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    const root = nav.current
    if (!root) return
    const entries = Array.from(root.querySelectorAll('a')).flatMap(link => {
      const target = document.getElementById(decodeURIComponent(link.hash.slice(1)))
      return target ? [{ link, target }] : []
    })
    if (!entries.length) return
    let active: HTMLAnchorElement | undefined
    let frame = 0
    const refresh = () => {
      frame = 0
      let index = 0
      // Headings follow document order. Limit layout reads on long pages.
      let end = entries.length
      while (index + 1 < end) {
        const mid = Math.floor((index + end) / 2)
        if (entries[mid].target.getBoundingClientRect().top <= 64) index = mid
        else end = mid
      }
      if (scrollY > 0 && scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
        index = entries.length - 1
      }
      const link = entries[index].link
      if (active === link) return
      active?.removeAttribute('aria-current')
      active = link
      active.setAttribute('aria-current', 'location')
      if (link.offsetTop < root.scrollTop || link.offsetTop + link.offsetHeight > root.scrollTop + root.clientHeight) {
        root.scrollTop = link.offsetTop - root.clientHeight / 2
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(refresh)
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(root.closest('.prose') || root)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    refresh()
    return () => {
      active?.removeAttribute('aria-current')
      observer.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [children])

  return <details className="contents" open>
    <summary>文章目录</summary>
    <nav aria-label="文章目录" ref={nav}>{children}</nav>
  </details>
}

export function CodeBlock({ children, language }: { children: ReactNode, language: string }) {
  const pre = useRef<HTMLPreElement>(null)
  const [status, setStatus] = useState('复制')
  const timer = useRef<number>()
  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    if (!pre.current) return
    try {
      await navigator.clipboard.writeText(pre.current.textContent || '')
      if (!pre.current) return
      setStatus('已复制')
    } catch {
      if (!pre.current) return
      window.getSelection()?.selectAllChildren(pre.current)
      setStatus('请手动复制')
    }
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setStatus('复制'), 2200)
  }

  return <div className="codeBlock">
    <div><span>{language}</span><button onClick={copy} aria-live="polite">{status}</button></div>
    <pre ref={pre} tabIndex={0} aria-label={language + ' 代码'}>{children}</pre>
  </div>
}
