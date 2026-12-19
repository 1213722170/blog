import Link from 'next/link'
import Theme from './theme'
import { SongLink, PlayIcon } from './player'
import { asset, type Track, type Entry } from './model'

type ShellProps = { night?: boolean, friends?: boolean }

export function Shell({ night = false, friends = false, children }: React.PropsWithChildren<ShellProps>) {
  return <div className={night ? 'sheet night' : 'sheet journal'}>
    <header className="siteHeader">
      <Link href="/" className="brand" aria-label="刘澈 · 首页"><i/> 刘澈</Link>
      <nav aria-label="主导航">
        <Link href="/archives" aria-current={!friends && !night?'page':undefined}>博文</Link>
        <Link href="/music" aria-current={!friends && night?'page':undefined}>音乐</Link>
        <Link href={night?'/friends/music':'/friends'} aria-current={friends?'page':undefined}>友链</Link>
        {!night && <Theme />}
      </nav>
    </header>
    <main>{children}</main>
  </div>
}

export function Heading({ night = false, friends = false }: ShellProps) {
  return <div className="mast">
    <div><small>{friends?'03　/　FRIENDS':night?'02　/　MUSIC':'01　/　JOURNAL'}</small><h1>{friends?'友链':night?'音乐':'博文'}</h1></div>
    {night ? <svg viewBox="0 0 320 96" aria-hidden="true">
      {Array.from({length:15},(_,i)=><path key={i} d={'M0 '+(66-i*2)+' Q80 '+(8+i*6)+' 160 52 T320 '+(50-i*3)} fill="none" stroke="currentColor" strokeWidth=".65"/>)}
      <circle cx="224" cy="25" r="18" fill="currentColor"/>
    </svg> : <span className="bookArt" aria-hidden="true"/>}
  </div>
}
export function Rows({items}:{items:Entry[]}) {
  return <div>{items.map(p=><Link className="row" href={'/posts/'+p.id} key={p.id}>
    <time dateTime={p.date || undefined}>{p.date.replaceAll('-','.')}</time>
    <div><strong>{p.title}</strong>{p.description && <p>{p.description}</p>}</div>
    <span>{p.category}</span><b aria-hidden="true">↗</b>
  </Link>)}</div>
}
export function TrackLink({track:t}:{track:Track}) {
  return <SongLink track={t} className="inlineSong">
    <img src={asset(t.cover)} alt=""/>
    <span>{t.title} ↗<small>{t.artist}</small></span>
    <span className="play"><PlayIcon/></span></SongLink>
}
