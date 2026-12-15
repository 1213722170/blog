'use client'
import {createContext,useContext,useEffect,useRef,useState} from 'react'
import Link from 'next/link'
import {useRouter} from 'next/navigation'
import {asset,type Track} from './model'

const Playback = createContext({
  active:'', playing:false, error:false, position:0, duration:0,
  start:(_id:string)=>{}, toggle:(_id:string)=>{}, seek:(_time:number)=>{},
  step:(_id:string,_by:number)=>{}, visible:(_id:string)=>{}
})

export function SongLink({track,children,className}:{track:Track,children:React.ReactNode,className?:string}) {
  const {start}=useContext(Playback)
  return <Link href={'/music/'+track.id} className={className} onClick={e=>{
    if(!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button===0) start(track.id)
  }}>{children}</Link>
}

export function PlayIcon({pause=false}:{pause?:boolean}) {
  return <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
    <path d={pause?'M4 3h4v14H4zM12 3h4v14h-4z':'M5 3L17 10L5 17Z'}/>
  </svg>
}
function clock(time:number) {
  return Math.floor(time/60)+':'+String(Math.floor(time%60)).padStart(2,'0')
}
function Buttons({id}:{id:string}) {
  const {active,playing,toggle,step}=useContext(Playback)
  const pause=active===id && playing
  return <>
    <button onClick={()=>step(id,-1)} aria-label="上一首">⏮</button>
    <button className="play" aria-label={pause?'暂停':'播放'} onClick={()=>toggle(id)}><PlayIcon pause={pause}/></button>
    <button onClick={()=>step(id,1)} aria-label="下一首">⏭</button>
  </>
}
function Timeline() {
  const {position,duration,seek}=useContext(Playback)
  return <>
    <input type="range" aria-label="播放进度" value={position} max={duration} step=".1" disabled={!duration}
      onChange={e=>seek(Number(e.target.value))}/>
    <small>{clock(position)} / {clock(duration)}</small>
  </>
}
export function Listening({track:t}:{track:Track}) {
  const {active,playing,error,visible}=useContext(Playback)
  const controls=useRef<HTMLDivElement>(null)
  const current=active===t.id
  useEffect(()=>{
    const observer=new IntersectionObserver(([entry])=>visible(entry.isIntersecting?t.id:''))
    observer.observe(controls.current!)
    return ()=>{observer.disconnect();visible('')}
  },[visible,t.id])
  return <div className="work">
    <div className={'vinyl'+(current && playing?' spinning':'')}>
      <img src={asset(t.cover)} alt={t.title+' 封面'}/>
    </div>
    <div className="trackInfo">
      <small>{[t.collection?'收藏':'我的创作',t.album,t.date,...t.genre].filter(Boolean).join('　·　')}</small>
      <h1>{t.title}</h1><p>{t.artist}</p>
      <div ref={controls} className="transport"><Buttons id={t.id}/></div>
      {current && error ? <small role="alert">播放失败，请点击播放重试</small> :
        current ? <div className="timeline"><Timeline/></div> : <small>点击播放，边听边读</small>}
    </div>
  </div>
}

export default function Player({tracks,children}:{tracks:Track[],children:React.ReactNode}) {
  const router=useRouter()
  const ref=useRef<HTMLAudioElement>(null)
  const [active,setActive]=useState('')
  const [shown,visible]=useState('')
  const [playing,setPlaying]=useState(false)
  const [position,setPosition]=useState(0)
  const [duration,setDuration]=useState(0)
  const [error,setError]=useState(false)
  const song=tracks.find(t=>t.id===active)
  function start(id:string) {
    const audio=ref.current!
    if(id!==active || audio.error) {
      audio.src=asset(tracks.find(t=>t.id===id)!.audio)
      setActive(id)
      setPosition(0)
      setDuration(0)
    }
    setError(false)
    audio.play().catch(e=>{if(e.name!=='AbortError') setError(true)})
  }
  function toggle(id:string) {
    if(active===id && !ref.current!.paused) ref.current!.pause()
    else start(id)
  }
  function seek(time:number) {
    ref.current!.currentTime=time
    setPosition(time)
  }
  function step(id:string,by:number) {
    const index=tracks.findIndex(t=>t.id===id)
    const next=tracks[(index+by+tracks.length)%tracks.length]
    start(next.id)
    router.push('/music/'+next.id)
  }
  return <Playback.Provider value={{active,playing,error,position,duration,start,toggle,seek,step,visible}}>
    {children}
    <audio ref={ref} loop onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)}
      onTimeUpdate={e=>setPosition(e.currentTarget.currentTime)}
      onDurationChange={e=>setDuration(Number.isFinite(e.currentTarget.duration)?e.currentTarget.duration:0)}
      onError={()=>{setPlaying(false);setError(true)}}/>
    {song && shown!==active && <aside className="dock" aria-label="音乐播放器">
      <img src={asset(song.cover)} alt=""/>
      <Link href={'/music/'+active}>{song.title}<small>{error?'播放失败，请重试':song.artist}</small></Link>
      <Buttons id={active}/>
      <Timeline/>
      <button aria-label="关闭播放器" onClick={()=>{ref.current!.pause();setActive('')}}>×</button>
    </aside>}
  </Playback.Provider>
}
