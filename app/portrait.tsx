'use client'

import {useEffect, useRef} from 'react'
import type startPortrait from './portrait-runtime'

declare global {
  interface Window {
    startCoverPortrait?:typeof startPortrait
  }
}

export default function Portrait(){
  const ref=useRef<HTMLCanvasElement>(null)
  useEffect(()=>{
    const canvas=ref.current!
    // Reuse the inline module on hydration and on subsequent visits.
    if(window.startCoverPortrait) return window.startCoverPortrait(canvas)
    // Development and visits starting on an inner page have no inline script.
    let cancelled=false
    let stop:(()=>void)|undefined
    import('./portrait-runtime').then(({default:start})=>{
      if(!cancelled) stop=start(canvas)
    })
    return ()=>{
      cancelled=true
      stop?.()
    }
  },[])
  // The first frame may already have set inline visibility before hydration.
  return <canvas className="portrait" width="1672" height="941" aria-hidden="true" suppressHydrationWarning ref={ref}/>
}
