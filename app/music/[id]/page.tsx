import Link from 'next/link'
import {tracks,posts,body} from '../../library'
import {asset} from '../../model'
import {Shell,Rows,TrackLink} from '../../ui'
import {Listening} from '../../player'
import Text from '../../markdown'

type Props={params:{id:string}}
export const generateStaticParams=()=>tracks.map(({id})=>({id}))
export const generateMetadata=({params}:Props)=>({title:tracks.find(t=>t.id===params.id)?.title})
export default function Work({params}:Props) {
  const t=tracks.find(t=>t.id===params.id)!
  const related=posts.filter(p=>p.music.includes(t.id))
  const intro=body('music',t.id)
  const siblings=tracks.filter(other=>t.album && other.album===t.album && other.id!==t.id)
  return <Shell night><article className="listeningPage">
    <Link className="back" href="/music">← 全部音乐</Link>
    <div className="artGlow" style={{backgroundImage:"url("+asset(t.cover)+")"}}/><Listening track={t}/>
    {intro.trim() && <><div className="essayTitle"><small>音乐随笔</small>{t.essay && <h2>{t.essay}</h2>}</div><Text source={intro}/></>}
    {related.length>0 && <><h2>相关手记</h2><Rows items={related}/></>}
    {siblings.length>0 && <><h2>同一专辑</h2>{siblings.map(s=><TrackLink key={s.id} track={s}/>)}</>}
  </article></Shell>
}

