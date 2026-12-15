import {tracks} from '../library'
import {Shell,Heading} from '../ui'
import {asset,type Track} from '../model'
import {SongLink,PlayIcon} from '../player'
export const metadata={title:'音乐'}

function Records({items}:{items:Track[]}) {
  return <div className="records">
    {items.map(t=><div key={t.id} className="record">
      <SongLink track={t}>
        <div className="sleeve"><img src={asset(t.cover)} alt=""/></div>
        <strong>{t.title}</strong><small>{t.artist}　{t.date}</small>
        <span className="play"><PlayIcon/></span>
        {t.essay && <small className="essayName">{t.essay} ↗</small>}
      </SongLink>
    </div>)}
  </div>
}

export default function Music() {
  const originals=tracks.filter(t=>!t.collection)
  const favorites=tracks.filter(t=>t.collection)
  const albums=Array.from(new Set(originals.map(t=>t.album).filter(Boolean)))
  const singles=originals.filter(t=>!t.album)
  return <Shell night>
    <Heading night/>
    <p className="motto">有些记忆没有照片，却有一首歌。</p>
    <section aria-labelledby="originals">
      <h2 id="originals">我的创作</h2>
      {!originals.length && <p className="emptyShelf">暂未发布原创作品。</p>}
      {albums.map(album=><div key={album}>
        <h3>专辑 · {album}</h3>
        <Records items={originals.filter(t=>t.album===album)}/>
      </div>)}
      {singles.length>0 && <>
        {albums.length>0 && <h3>单曲</h3>}
        <Records items={singles}/>
      </>}
    </section>
    <section aria-labelledby="favorites">
      <h2 id="favorites">收藏</h2>
      {favorites.length ? <Records items={favorites}/> : <p className="emptyShelf">暂无收藏。</p>}
    </section>
  </Shell>
}
