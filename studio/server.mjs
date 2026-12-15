import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import {createHash,randomUUID} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import matter from 'gray-matter'
import React from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import Markdown from 'react-markdown'
import gfm from 'remark-gfm'
import math from 'remark-math'
import katex from 'rehype-katex'

const root=fileURLToPath(new URL('../',import.meta.url))
const port=3102
const host='127.0.0.1:'+port
const folders=['posts','music']
const fields={
  posts:['title','date','description','category','series','seriesOrder','tags','music'],
  music:['title','date','artist','album','genre','essay','cover','audio']
}
const imageTypes={jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',png:'image/png',gif:'image/gif',avif:'image/avif'}
const audioTypes={mp3:'audio/mpeg',m4a:'audio/mp4',wav:'audio/wav',ogg:'audio/ogg',flac:'audio/flac'}
function check(ok,message){if(!ok) throw new Error(message)}
function read(folder,id){
  const source=fs.readFileSync(path.join(root,folder,id+'.md'),'utf8')
  const {data,content}=matter(source)
  const version=createHash('sha256').update(source).digest('hex')
  return {folder,id,version,data:{...data},body:content.replace(/^\r?\n/,'')}
}
function list(){
  return folders.flatMap(folder=>fs.readdirSync(path.join(root,folder))
    .filter(name=>name.endsWith('.md')).map(name=>read(folder,name.slice(0,-3))))
}
function media(url){
  check(/^\/(images|music)\/(?:[^\\/:*?"<>|]+\x2f)*[^\\/:*?"<>|]+$/.test(url) && !url.split('/').includes('..'),'媒体路径无效')
  const file=path.join(root,'public',url)
  const relative=path.relative(fs.realpathSync(path.join(root,'public')),fs.realpathSync(file))
  check(!relative.startsWith('..') && !path.isAbsolute(relative),'文件不在媒体目录')
  return file
}
function array(value){return Array.isArray(value)?value:value?[value]:[]}
function save({folder,id,version,data:input,body,draft}){
  check(folders.includes(folder) && /^[a-z0-9][a-z0-9-]{0,99}$/.test(id) && !/^(con|prn|aux|nul|com\d|lpt\d)$/.test(id),'文件名请使用小写字母、数字和连字符')
  check(typeof body==='string' && typeof draft==='boolean','内容格式不正确')
  const file=path.join(root,folder,id+'.md')
  const old=fs.existsSync(file)?read(folder,id):null
  check(version?old?.version===version:!old,version?'磁盘文件已变化，请先复制你的修改再刷新':'文件名已存在，请换一个')
  const data={...old?.data}
  for(const key of fields[folder]){
    const value=String(input[key]??'').trim()
    if(!value){delete data[key];continue}
    if(['genre','music','tags'].includes(key)) data[key]=value.split(/[,，]/).map(t=>t.trim()).filter(Boolean)
    else if(key==='seriesOrder'){
      check(Number.isSafeInteger(Number(value)),'系列序号需要填写整数')
      data[key]=Number(value)
    }else data[key]=value
  }
  check(data.title,'请填写标题')
  if(draft) data.draft=true
  else delete data.draft
  const docs=list()
  if(folder==='music'){
    data.collection=input.collection==='yes'
    if(draft){
      const ref=docs.find(d=>d.folder==='posts'&&!d.data.draft&&array(d.data.music).includes(id))
      check(!ref,'请先解除博文《'+ref?.data.title+'》对这首歌的关联')
    }else{
      check(data.audio,'请上传音频')
      check(!data.collection||data.artist,'请填写收藏歌曲的艺人')
      for(const url of [data.audio,data.cover].filter(Boolean)){
        if(!/^https?:\/\//.test(url)) check(fs.statSync(media(url)).isFile(),'找不到媒体文件')
      }
    }
  }else if(!draft){
    for(const key of array(data.music)) check(docs.some(d=>d.folder==='music'&&d.id===key&&!d.data.draft),'找不到已发布的音乐 '+key)
  }
  const source=matter.stringify({content:'\n'+body},data)
  const tmp=file+'.'+randomUUID()+'.tmp'
  fs.writeFileSync(tmp,source,{flag:'wx'})
  try{
    if(old) fs.renameSync(tmp,file)
    else fs.linkSync(tmp,file)
  }finally{if(fs.existsSync(tmp)) fs.unlinkSync(tmp)}
  // Next dev watches imported modules, but not arbitrary files read via fs.
  const now=new Date()
  try{fs.utimesSync(path.join(root,'app/library.ts'),now,now)}catch{}
  return read(folder,id)
}
async function payload(req,max){
  const chunks=[]
  let size=0
  for await(const chunk of req){
    size+=chunk.length
    check(size<=max,'文件超过大小限制')
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}
function upload(kind,ext,bytes){
  const dirs={audio:'music',cover:'images',image:'images/posts'}
  check(Object.hasOwn(dirs,kind)&&Object.hasOwn(kind==='audio'?audioTypes:imageTypes,ext),'不支持这种文件类型')
  check(bytes.length,'空文件无法上传')
  const name=createHash('sha256').update(bytes).digest('hex')+'.'+ext
  const url='/'+dirs[kind]+'/'+name
  const file=path.join(root,'public',url)
  fs.mkdirSync(path.dirname(file),{recursive:true})
  if(!fs.existsSync(file)) fs.writeFileSync(file,bytes,{flag:'wx'})
  return {url}
}
const assets={
  '/':['studio/index.html','text/html'],'/studio.css':['studio/studio.css','text/css'],
  '/studio.js':['studio/studio.js','text/javascript'],'/katex.css':['node_modules/katex/dist/katex.min.css','text/css']
}
http.createServer(async(req,res)=>{
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' https: data:; media-src 'self' https:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'")
  function json(value){res.setHeader('Content-Type','application/json');res.end(JSON.stringify(value))}
  try{
    check(req.headers.host===host,'请使用 http://'+host)
    const {pathname:p,searchParams:q}=new URL(req.url,'http://'+host)
    if(req.method==='GET'){
      if(p==='/api/list') return json(list())
      let file,type
      if(Object.hasOwn(assets,p)){
        const [name,mime]=assets[p]
        file=path.join(root,name);type=mime+'; charset=utf-8'
      }else if(/^\/fonts\/KaTeX_[\w-]+\.woff2?$/.test(p)){
        file=path.join(root,'node_modules/katex/dist',p);type='font/woff2'
      }else{
        const ext=path.extname(p).slice(1).toLowerCase()
        const types={...imageTypes,...audioTypes,svg:'image/svg+xml'}
        check(Object.hasOwn(types,ext),'未找到文件')
        type=types[ext];file=media(decodeURIComponent(p))
      }
      res.setHeader('Content-Type',type)
      const size=fs.statSync(file).size
      res.setHeader('Content-Length',size)
      const stream=fs.createReadStream(file)
      res.on('close',()=>stream.destroy())
      stream.on('error',()=>res.destroy()).pipe(res)
      return
    }
    check(req.method==='POST' && req.headers.origin==='http://'+host && req.headers['x-studio']==='1','仅允许本地写作页面操作')
    if(p==='/api/upload'){
      const kind=q.get('kind')
      return json(upload(kind,q.get('ext'),await payload(req,(kind==='audio'?100:15)*1024*1024)))
    }
    const input=JSON.parse((await payload(req,5*1024*1024)).toString())
    if(p==='/api/save') return json(save(input))
    if(p==='/api/preview'){
      const html=renderToStaticMarkup(React.createElement(Markdown,{
        remarkPlugins:[gfm,math],rehypePlugins:[katex],skipHtml:true,
        components:{img:({src,alt})=>React.createElement('img',{alt,src:/^(https?:|\/)/.test(src)?src:'/images/posts/'+src})}
      },input.body))
      return json({html})
    }
    throw new Error('未知请求')
  }catch(e){res.statusCode=400;json({error:e.code==='ENOENT'?'找不到文件，请检查路径':e.message})}
}).listen(port,'127.0.0.1',()=>console.log('写作后台 http://'+host))
