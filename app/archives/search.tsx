'use client'
import {useState} from 'react'
import type {Entry} from '../model'
import {Rows} from '../ui'
export default function Index({posts}:{posts:Entry[]}) {
  const [query,setQuery]=useState('')
  const [category,select]=useState('全部')
  const categories=Array.from(new Set(['全部',...posts.map(p=>p.category)]))
  const results=posts.filter(p=>(category==='全部'||category===p.category) &&
    [p.title,p.description,...p.tags].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  return <>
    <div className="tools">
      <div>{categories.map(c=><button key={c} aria-pressed={category===c} onClick={()=>select(c)}>{c}</button>)}</div>
      <input type="search" placeholder="搜索标题、摘要或标签" aria-label="搜索博文" value={query} onChange={e=>setQuery(e.target.value)}/>
    </div>
    {results.length?<Rows items={results}/>:<p>没有找到匹配的博文。</p>}
  </>
}
