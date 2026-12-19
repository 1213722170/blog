'use client'
import { useEffect, useRef } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import {fitArt,lightArt} from './cover-light'

const tau = Math.PI * 2
const clamp = (x:number) => Math.max(0, Math.min(1,x))
const smooth = (x:number) => clamp(x)**2 * (3-2*clamp(x))
type Brush = CanvasRenderingContext2D

function star(c:Brush,x:number,y:number,r:number) {
  c.beginPath()
  c.moveTo(x,y-r)
  for(const [a,b] of [[.74,0],[0,1],[-.74,0],[0,-1]]) c.quadraticCurveTo(x,y,x+a*r,y+b*r)
  c.fill()
}

// All geometry uses CSS pixels. A shared clock keeps the grooves and glints
// moving at the same phase during hover, expansion and route commit.
function ornament(c:Brush, music:boolean, r:number, t:number, power:number, open:number, contrast?:string, richness=1) {
  const ink=contrast || (music?'#ffdcab':'#675184')
  const scale=Math.min(2.2,r/180)
  c.lineWidth=Math.max(.85,scale)
  c.fillStyle=c.strokeStyle=ink
  if(music) {
    r*=1+.09*(1-richness)
    for(let i=0;i<5;i++){
      if(i && !richness) break
      c.globalAlpha=power*(i===0?.4+.16*richness:.2*richness)
      c.beginPath()
      const a=t*(i%2?-.18:.22)+i*1.8
      c.arc(0,0,r*(1+i*.045),a,a+tau*(.25+.68*power))
      c.stroke()
    }
    for(let i=0;i<156;i++){
      const a=tau*i/156+t*.085
      const pulse=(.5+.5*Math.cos(a*19-t*3))*(.6+.4*Math.sin(7*a+t*2))
      const h=(.018+(.057+.078*richness)*pulse)*power
      const x=Math.cos(a)*r,y=Math.sin(a)*r
      c.globalAlpha=(.27+pulse*.58)*power*(i%2?richness:1)
      c.beginPath()
      c.moveTo(x*1.07,y*1.07)
      c.lineTo(x*(1.07+h),y*(1.07+h))
      c.stroke()
    }
  } else {
    // Two sheaves of fine lines, hinged at the spine under the title.
    for(const side of [-1,1]){
      c.save()
      c.scale(side,1)
      for(let i=0;i<10;i++){
        const k=i/9
        const lift=(.16+(.39+.16*richness)*k+.05*Math.sin(t*1.6+k*3))*power
        const weight=i%3===0 ? .38+.12*k : 0
        c.globalAlpha=power*(weight*(1-richness)+richness*(i===9?.62:.13+.13*k))
        c.beginPath()
        c.moveTo(0,r*.92)
        c.bezierCurveTo(.28*r,(.78-lift*.1)*r,.78*r,(.99-lift*.5)*r,(1.12+.13*k)*r,(.84-lift)*r)
        c.stroke()
      }
      c.restore()
    }
    for(let i=0;i<3;i++){
      c.globalAlpha=power*(.36-i*.09)*(i?richness:.72+.28*richness)
      c.beginPath()
      c.ellipse(0,0,r*(1.14+i*.045),r*(1.02+i*.03),-.16,.92*Math.PI,(.92+power)*Math.PI)
      c.stroke()
    }
  }
  if(!richness) return
  for(let i=0;i<28;i++){
    const a=i*2.4+(music?1:-1)*t*.12
    const d=r*(1.08+.29*(.5+.5*Math.sin(i*71+t*.54))+.75*open)
    const pulse=.5+.5*Math.sin(t*2.1+i*42)
    c.globalAlpha=power*richness*(.24+.73*pulse)
    const x=Math.cos(a)*d,y=Math.sin(a)*d
    if(i%4===0) star(c,x,y,scale*(5+8*pulse))
    else {c.beginPath();c.arc(x,y,scale*(.8+pulse),0,tau);c.fill()}
  }
}

function unfold(c:Brush,music:boolean,w:number,h:number,x:number,y:number,r:number,p:number){
  const reach=Math.hypot(Math.max(x,w-x),Math.max(y,h-y))
  const layers=music?['#e9be93','#72618c','#373456','#18192f']:['#aa98bf','#d1c3db','#eee1df','#faf7f3']
  for(let i=0;i<4;i++){
    const q=smooth((p-i*.055)/.835)
    if(!q) continue
    c.globalAlpha=smooth(q*7)
    c.fillStyle=layers[i]
    c.beginPath()
    if(music) {
      const edge=r*.96+q*reach
      const glow=c.createRadialGradient(0,0,edge*.42,0,0,edge)
      glow.addColorStop(0,layers[i])
      glow.addColorStop(.88,['#bb855e','#4a3f66','#2a263e','#22203d'][i])
      glow.addColorStop(1,layers[i])
      c.fillStyle=glow
      c.arc(0,0,edge,0,tau)
    } else {
      // Sheets unfurl from the same lower spine as the idle drawing.
      const dx=(1.3*r+w*q)
      const top=.92*r-q*(h+2*r)
      const bend=r*(1-q)*(.36+i*.12)
      const paper=c.createLinearGradient(-dx,0,dx,0)
      paper.addColorStop(0,layers[i])
      paper.addColorStop(.46,layers[i])
      paper.addColorStop(.5,['#9e8bb8','#c1b2ce','#dbcdcd','#efe8e6'][i])
      paper.addColorStop(.55,layers[i])
      paper.addColorStop(.92,layers[i])
      paper.addColorStop(1,['#c4b1d4','#e3d3e2','#fbf2ee','#fffdf9'][i])
      c.fillStyle=paper
      c.moveTo(-dx,top-bend)
      c.bezierCurveTo(-dx*.58,top+bend,-dx*.3,top-bend,0,top)
      c.bezierCurveTo(dx*.36,top-bend,dx*.72,top+bend,dx,top-bend)
      const base=.92*r+h*q
      c.quadraticCurveTo(dx*.86,(base+top)/2,dx,base-bend)
      c.quadraticCurveTo(dx*.62,base-2*bend,0,base)
      c.quadraticCurveTo(-dx*.62,base-2*bend,-dx,base-bend)
      c.quadraticCurveTo(-dx*.86,(base+top)/2,-dx,top-bend)
      c.closePath()
    }
    c.fill()
    c.strokeStyle=music?'#ffdeb5cc':'#fff9eab0'
    c.lineWidth=1.2
    c.stroke()
    if(music && i===3){
      c.strokeStyle='#ffdb9d44'
      c.lineWidth=.75
      for(let j=1;j<=7;j++){
        c.beginPath()
        c.arc(0,0,r*.96+q*reach-j*r*.026,0,tau)
        c.stroke()
      }
    }
  }
  c.globalAlpha=1
}

export default function CoverMotion(){
  const ref=useRef<HTMLCanvasElement>(null)
  const path=usePathname()
  const router=useRouter()
  const arrived=useRef<()=>void>(()=>{})
  useEffect(()=>{arrived.current()},[path])
  useEffect(()=>{
    const canvas=ref.current!
    const c=canvas.getContext('2d')
    if(!c) return
    const ctx=c
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    let target:HTMLAnchorElement|null=null
    let hovered:HTMLAnchorElement|null=null
    let frame=0, last=0, power=0, start=0, reveal=0, timeout=0
    let x=0,y=0,r=0,w=0,h=0
    let pushed=false, music=false
    let destination='', cover=false
    let art:ReturnType<typeof fitArt>|undefined
    const route=(a:HTMLAnchorElement)=>a.pathname.slice((process.env.NEXT_PUBLIC_BASE_PATH||'').length)
    function measure(){
      w=innerWidth; h=innerHeight
      const d=Math.min(devicePixelRatio,2,Math.sqrt(8500000/(w*h)))
      canvas.width=Math.round(w*d); canvas.height=Math.round(h*d)
      ctx.setTransform(d,0,0,d,0,0)
      if(!target?.isConnected) return
      const box=target.getBoundingClientRect()
      const image=target.parentElement?.querySelector('img')
      art=cover && image ? fitArt(image) : undefined
      x=box.left+box.width/2
      y=box.top+box.height*.47
      r=cover ? box.width*(w/h>1.59?.514:.36) : Math.min(36,box.width*.78)
    }
    function reset(){
      cancelAnimationFrame(frame)
      clearTimeout(timeout)
      target?.removeAttribute('data-opening')
      target?.removeAttribute('data-lit')
      target=hovered=null
      frame=start=reveal=last=power=0
      pushed=false
      canvas.style.cssText=''
      canvas.width=canvas.height=1
    }
    function draw(now:number){
      const dt=Math.min(64,Math.max(0,now-last))
      last=now
      const elapsed=start?Math.max(0,now-start):0
      const open=clamp((elapsed-(cover?175:0))/(cover?765:560))
      const fade=reveal?smooth((now-reveal)/(cover?480:340)):0
      power+=((hovered||start?1:0)-power)*(1-Math.exp(-dt/(start?65:145)))
      if(fade>=1 || (!hovered&&!start&&power<.004)){reset();return}
      ctx.clearRect(0,0,w,h)
      const charge=cover?smooth(elapsed/285):0
      const origin=art && open<1 ? lightArt(ctx,art,music,now/1000,power,charge) : null
      const ox=origin?.x??x, oy=origin?.y??y
      const radius=r*(.87+.13*power)
      const seed=art?Math.min(radius*.38,art.scale*(music?35:54)):radius
      if(open===1){
        ctx.fillStyle=music?'#18192f':'#faf7f3'
        ctx.fillRect(0,0,w,h)
      } else if(open){
        ctx.save()
        ctx.translate(ox,oy)
        unfold(ctx,music,w,h,ox,oy,seed,open)
        ctx.restore()
      }
      ctx.save()
      const transit=smooth(elapsed/300)
      const base=radius+(seed-radius)*transit
      ctx.translate(x+(ox-x)*transit,y+(oy-y)*transit)
      const orbit=music ? base+smooth(open/.835)*Math.hypot(Math.max(ox,w-ox),Math.max(oy,h-oy)) : base*(1+smooth(open)*1.35)
      const contrast=!cover && !open ? (music?'#88612b':'#d8c5ed') : undefined
      const richness=cover ? smooth(elapsed/170) : 1
      if(power) ornament(ctx,music,orbit,now/1000,power*(1-smooth((open-.42)/.58)),open,contrast,richness)
      ctx.restore()
      if(open===1&&!pushed){
        pushed=true
        router.push(destination)
        timeout=window.setTimeout(reset,4500)
      }
      if(reveal) canvas.style.opacity=String(1-fade)
      frame=requestAnimationFrame(draw)
    }
    function wake(){
      if(!frame){last=performance.now();frame=requestAnimationFrame(draw)}
    }
    const isNight=(a:HTMLAnchorElement)=>/^\/(friends\/)?music(\/|$)/.test(route(a))
    function light(a:HTMLAnchorElement|null){
      if(start||reduced.matches||hovered===a) return
      hovered?.removeAttribute('data-lit')
      hovered=a
      if(!a){wake();return}
      a.dataset.lit=''
      if(a!==target) power=0
      target=a
      cover=a.matches('.scene a')
      destination=route(a)+a.search+a.hash
      if(cover) router.prefetch(destination)
      music=isNight(a)
      measure()
      wake()
    }
    function link(e:Event){
      return e.target instanceof Element?e.target.closest<HTMLAnchorElement>('.scene a, .siteHeader nav a:not([aria-current])'):null
    }
    function move(e:PointerEvent){
      if(start||e.pointerType==='touch') return
      light(link(e))
    }
    function click(e:MouseEvent){
      const a=link(e) || (e.target instanceof Element ? e.target.closest<HTMLAnchorElement>('.inlineSong a,.dock a,.night a.row') : null)
      if(!a||a.target||e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||reduced.matches||e.defaultPrevented) return
      if(!a.matches('.scene a')){
        const sheet=document.querySelector('.sheet')
        if(!sheet || sheet.matches('.night')===isNight(a)) return
      }
      if(reveal) reset()
      e.preventDefault()
      if(start) return
      light(a)
      a.dataset.opening=''
      start=performance.now()
      wake()
      canvas.style.pointerEvents='auto'
    }
    function leave(){light(null)}
    function focus(e:FocusEvent){if(link(e)?.matches(':focus-visible')) light(link(e))}
    function resize(){if(target){measure();wake()}}
    arrived.current=()=>{
      if(!pushed){reset();return}
      reveal=performance.now()
      canvas.style.pointerEvents='none'
      if(!reduced.matches){
        document.querySelectorAll('.siteHeader,.mast,.tools,.row,.record,section h2,article>.back,article>h1,.work').forEach((el,i)=>{
          if(i>12)return
          el.animate([{opacity:0,transform:'translateY(22px)'},{opacity:1,transform:'none'}],
            {duration:600,delay:Math.min(i,7)*48,fill:'backwards',easing:'cubic-bezier(.16,1,.3,1)'})
        })
      }
    }
    const listeners=new AbortController()
    const signal=listeners.signal
    document.addEventListener('pointermove',move,{signal})
    document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')light(link(e))},{signal})
    document.addEventListener('pointercancel',leave,{signal})
    document.addEventListener('pointerup',e=>{if(e.pointerType==='touch')leave()},{signal})
    document.addEventListener('pointerleave',leave,{signal})
    window.addEventListener('scroll',()=>{if(!start&&hovered)reset()},{signal})
    document.addEventListener('focusin',focus,{signal})
    document.addEventListener('focusout',leave,{signal})
    document.addEventListener('click',click,{capture:true,signal})
    window.addEventListener('resize',resize,{signal})
    window.addEventListener('blur',leave,{signal})
    window.addEventListener('popstate',reset,{signal})
    reduced.addEventListener('change',()=>{if(!start)reset()},{signal})
    return ()=>{listeners.abort();reset()}
  },[router])
  return <canvas ref={ref} aria-hidden="true" width="1" height="1" className="motion"/>
}
