import {spawn} from 'node:child_process'
import {connect} from 'node:net'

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
}
const url='http://127.0.0.1:3102/'
const response=await fetch(url+'api/list',{signal:AbortSignal.timeout(5000)})
if(!response.ok || !Array.isArray(await response.json())) throw Error('无法读取写作室，请检查端口 3102')
console.log('写作室已就绪，使用期间请保持此窗口打开。')
spawn('explorer.exe',[url],{windowsHide:true})
