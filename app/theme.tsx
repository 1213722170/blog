'use client'

import { useEffect, useState } from 'react'

const themes = ['system', 'light', 'dark'] as const
const labels = { system: '跟随系统', light: '浅色', dark: '深色' }

export default function Theme() {
  const [theme, setTheme] = useState<typeof themes[number]>('system')

  useEffect(() => {
    try {
      const saved = localStorage.getItem('journal-theme')
      if (saved === 'light' || saved === 'dark') setTheme(saved)
    } catch { /* Storage is optional in private browsing. */ }
  }, [])

  function cycle() {
    const next = themes[(themes.indexOf(theme) + 1) % themes.length]
    setTheme(next)
    try {
      localStorage.setItem('journal-theme', next)
    } catch { /* Keep this page usable without storage. */ }
  }

  return <button className="theme" data-theme={theme} onClick={cycle}
    aria-label={'切换阅读主题，当前' + labels[theme]}>{labels[theme]}</button>
}
