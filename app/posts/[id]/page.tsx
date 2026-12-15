import Link from 'next/link'
import {posts,tracks,body} from '../../library'
import {Shell,TrackLink} from '../../ui'
import Text from '../../markdown'

type Props = {params:{id:string}}
export const generateStaticParams=()=>posts.map(({id})=>({id}))
export const generateMetadata=({params}:Props)=>({title:posts.find(p=>p.id===params.id)?.title})
export default function Post({params}:Props) {
  const post=posts.find(p=>p.id===params.id)!
  const series=post.series ? posts.filter(p=>p.series===post.series).sort((a,b)=>(a.order??0)-(b.order??0)) : []
  return <Shell><article>
    <div className="postHeading">
      <Link className="back" href="/archives">← 全部博文</Link>
      <h1>{post.title}</h1>
      <small><time dateTime={post.date}>{post.date.replaceAll('-','.')}</time>
        <span>{post.category}</span>{post.tags.map(tag=><span key={tag}>{tag}</span>)}
      </small>
    </div>
    {series.length>0 && <details><summary>系列目录 · {series.length} 篇</summary>
      {series.map(p=><Link key={p.id} href={'/posts/'+p.id}>{p.title}</Link>)}</details>}
    {post.music.map(id=><TrackLink key={id} track={tracks.find(t=>t.id===id)!}/>)}
    <Text source={body('posts',post.id)}/>
    <Link className="back" href="/archives">← 返回博文</Link>
  </article></Shell>
}
