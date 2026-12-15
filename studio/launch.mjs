import {spawn} from 'node:child_process'
import {connect} from 'node:net'
import {setTimeout as delay} from 'node:timers/promises'

// Compile the landing page while the writer opens, before the first visit.
async function warmHome(){
  for(let i=0;i<40;i++){
    if(await listening(3101)){
      const response=await fetch('http://127.0.0.1:3101/',{signal:AbortSignal.timeout(60000)})
      await response.arrayBuffer()
      return
    }
    await delay(250)
  }
}

function listening(port){
  return new Promise(resolve=>{
    const socket=connect(port,'127.0.0.1')
    socket.once('connect',()=>{socket.end();resolve(true)})
    socket.once('error',()=>resolve(false))
  })
}
if(!await listening(3102)) await import('./server.mjs')
if(!await listening(3101)){
  spawn(process.execPath,['node_modules/next/dist/bin/next','dev','-p','3101','--hostname','127.0.0.1'],{stdio:'inherit'})
  warmHome().catch(()=>console.warn('首页预加载未完成，首次访问时将编译。'))
}
const url='http://127.0.0.1:3102/'
const response=await fetch(url+'api/list',{signal:AbortSignal.timeout(5000)})
if(!response.ok || !Array.isArray(await response.json())) throw Error('无法读取写作室，请检查端口 3102')
console.log('写作室已就绪，使用期间请保持此窗口打开。')
spawn('explorer.exe',[url],{windowsHide:true})
