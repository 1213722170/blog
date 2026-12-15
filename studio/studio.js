const $=selector=>document.querySelector(selector)
const form=$('form')
const field=name=>form.querySelector('[name='+name+']')
const body=field('body')
const picker=$('#picker')
let docs=[],current,dirty=false,filter=0,busy=false,pickKind
const label=d=>d.folder==='posts'?'博文':d.data.collection?'收藏':'我的创作'
const key=d=>d.folder+'/'+d.id
const date=d=>String(d.data.date||'').slice(0,10)
const today=()=>new Date().toLocaleDateString('sv-SE')
function status(msg,error=false){
  $('#status').textContent=msg
  $('#status').classList.toggle('error',error)
}
async function api(url,data){
  const response=await fetch('/api/'+url,data===undefined?{}:{
    method:'POST',headers:{'X-Studio':'1'},body:data instanceof File?data:JSON.stringify(data)
  })
  const result=await response.json()
  if(!response.ok) throw new Error(result.error)
  return result
}
function count(){$('#count').textContent=body.value.replace(/\s/g,'').length+' 字'}
function changed(){
  dirty=true
  status('有未保存的修改')
  count()
}
function render(){
  const query=$('#search').value.toLowerCase()
  const list=$('#library')
  list.replaceChildren()
  docs.sort((a,b)=>date(b).localeCompare(date(a)))
  for(const d of docs){
    if(filter && !(filter===4?d.data.draft:label(d)===['','博文','我的创作','收藏'][filter])) continue
    if(![d.data.title,d.id,d.data.artist].join(' ').toLowerCase().includes(query)) continue
    const button=document.createElement('button')
    button.textContent=d.data.title||d.id
    button.title=button.textContent
    const sub=document.createElement('small')
    sub.textContent=[d.data.draft?'草稿':'',label(d),date(d)].filter(Boolean).join(' · ')
    button.append(sub)
    if(key(current)===key(d)) button.className='on'
    button.onclick=()=>openDoc(d)
    list.append(button)
  }
  if(!list.children.length) list.textContent='暂无内容'
}
function choices(){
  const holder=$('#choices')
  holder.replaceChildren()
  const ids=field('music').value.split(/[,，]/).map(v=>v.trim()).filter(Boolean)
  for(const d of docs.filter(d=>d.folder==='music'&&!d.data.draft)){
    const btn=document.createElement('button')
    btn.type='button'
    const selected=ids.includes(d.id)
    btn.textContent=(selected?'✓ ':'＋ ')+d.data.title
    btn.onclick=()=>{
      field('music').value=(selected?ids.filter(id=>id!==d.id):[...ids,d.id]).join(', ')
      choices()
      changed()
    }
    holder.append(btn)
  }
}
function media(){
  for(const [name,selector] of [['cover','#art'],['audio','#listen']]){
    const el=$(selector),url=field(name).value.trim()
    el.hidden=!url
    if(!url) el.removeAttribute('src')
    else if(el.getAttribute('src')!==url) el.src=url
  }
}
function openDoc(d,force=false){
  if(busy&&!force) return
  if(!force && dirty&&!confirm('有未保存的修改，确定放弃并切换吗？')) return
  current=d
  form.reset()
  $('audio').pause()
  document.querySelectorAll('details').forEach(el=>el.open=false)
  for(const folder of ['music','posts']){
    $('#'+folder).disabled=$('#'+folder).hidden=folder!==d.folder
  }
  for(const [name,v] of Object.entries(d.data)){
    if(field(name)) field(name).value=Array.isArray(v)?v.join(', '):v
  }
  field('collection').value=d.data.collection?'yes':'no'
  field('collection').onchange()
  field('date').value=date(d)
  field('id').value=d.id
  field('id').readOnly=!!d.version
  body.value=d.body
  $('#title').placeholder=d.folder==='posts'?'写下文章标题':'歌曲名称'
  $('#kind').textContent=(d.version?'编辑':'新建')+(d.folder==='posts'?'博文':'音乐')
  $('#draft').textContent=d.version&&!d.data.draft?'转为草稿':'存为草稿'
  dirty=false
  status(d.version?(d.data.draft?'草稿':'已保存到本地'):'')
  media();choices();render();count();preview(false)
  if(!force && document.activeElement!==document.body) window.scrollTo(0,window.innerWidth<=850?$('main').offsetTop:0)
}
function create(folder){
  openDoc({folder,id:'',body:'',data:{date:today(),collection:folder==='music'&&filter===3}})
}
function lock(value){
  busy=value
  form.inert=value
  $('#draft').disabled=$('#save').disabled=value
}
async function save(draft){
  if(busy||!current) return
  if(draft&&current.version&&!current.data.draft&&!confirm('转为草稿后，这篇内容会从下次生成的博客中隐藏。继续吗？')) return
  const data=Object.fromEntries(new FormData(form))
  const id=data.id.trim()||(current.folder==='music'?'song':'post')+'-'+Date.now()
  lock(true)
  status('正在保存…')
  try{
    const doc=await api('save',{folder:current.folder,id,version:current.version,data,body:data.body,draft})
    docs=docs.filter(d=>key(d)!==key(doc))
    docs.push(doc)
    openDoc(doc,true)
    status(draft?'草稿已保存':'已保存到本地博客')
  }catch(e){status(e.message,true)}
  finally{lock(false)}
}
let request=0
async function preview(show){
  const ticket=++request
  const article=$('article')
  if(show){
    try{
      const result=await api('preview',{body:body.value})
      if(ticket!==request) return
      article.innerHTML=result.html||'<p>还没有正文。</p>'
      const heading=document.createElement('h2')
      heading.textContent=field('essay').value||field('title').value
      article.prepend(heading)
    }catch(e){status(e.message,true);return}
  }
  article.hidden=!show
  body.hidden=show
  $('#write').classList.toggle('on',!show)
  $('#preview').classList.toggle('on',show)
  document.querySelectorAll('.bar button:not(#write,#preview)').forEach(el=>el.hidden=show)
}
function insert(text){
  body.setRangeText(text,body.selectionStart,body.selectionEnd,'end')
  changed()
}
document.querySelectorAll('form button').forEach(btn=>btn.type='button')
$('#indent').onclick=()=>{
  const text=body.value, start=body.selectionStart, end=body.selectionEnd
  const indent='\u3000\u3000'
  const lines=text.split('\n')
  const targets=[]
  let offset=0, fence=''
  for(const [i,line] of lines.entries()){
    const pos=offset
    offset+=line.length+1
    if(pos>=(start===end?end+1:end)) break
    if(fence){
      if(line.trim().startsWith(fence) && !line.trim().slice(fence.length).replaceAll(fence[0],'')) fence=''
      continue
    }
    const marker=line.match(/^ {0,3}(\x60{3,}|~{3,}|\${2}\s*$)/)
    if(marker){fence=marker[1].trim();continue}
    if(offset<=start || (!line.trim() && start!==end)) continue
    if(/^(?: {4}|\t| {0,3}(?:#{1,6}(?:\s|$)|>|!\[|\||(?:[-+*]|\d+[.)])\s|[-*_]{3,}\s*$))/.test(line)) continue
    targets.push({i,pos})
  }
  body.focus({preventScroll:true})
  if(!targets.length) return
  const remove=targets.every(({i})=>lines[i].startsWith(indent))
  let from=start,to=end
  for(const {i,pos} of targets){
    const prefix=lines[i].match(/^[ \u3000]*/)[0]
    const replacement=remove?prefix.slice(2):indent
    lines[i]=replacement+lines[i].slice(prefix.length)
    const shift=point=>replacement.length-Math.min(prefix.length,point-pos)
    if(pos<=start) from+=shift(start)
    to+=shift(end)
  }
  body.setRangeText(lines.join('\n'),0,text.length)
  body.setSelectionRange(from,to)
  changed()
}
document.querySelectorAll('[data-mark]').forEach(btn=>btn.onclick=()=>{
  const mark=btn.dataset.mark
  const text=body.value.slice(body.selectionStart,body.selectionEnd)
  insert(mark+text+(mark==='**'?'**':''))
  body.focus()
})
document.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>{
  pickKind=btn.dataset.pick
  picker.accept=pickKind==='audio'?'.mp3,.m4a,.wav,.ogg,.flac':'.png,.jpg,.jpeg,.webp,.gif,.avif'
  picker.value=''
  picker.click()
})
picker.onchange=async()=>{
  const file=picker.files[0]
  if(!file||busy) return
  lock(true)
  status('正在上传…')
  try{
    const ext=file.name.split('.').pop().toLowerCase()
    const {url}=await api('upload?kind='+pickKind+'&ext='+encodeURIComponent(ext),file)
    if(pickKind==='image') insert('\n![]('+url+')\n')
    else{field(pickKind).value=url;media();changed()}
    status('已上传，记得保存内容')
  }catch(e){status(e.message,true)}
  finally{lock(false)}
}
form.onsubmit=e=>e.preventDefault()
form.oninput=e=>{
  changed()
  if(e.target.name==='music') choices()
}
field('collection').onchange=()=>{field('artist').placeholder=field('collection').value==='yes'?'请填写原艺人':'刘澈'}
field('audio').onchange=field('cover').onchange=media
$('#post').onclick=()=>create('posts')
$('#song').onclick=()=>create('music')
$('#save').onclick=()=>save(false)
$('#draft').onclick=()=>save(true)
$('#write').onclick=()=>preview(false)
$('#preview').onclick=()=>preview(true)
$('#search').oninput=render
document.querySelectorAll('#filters button').forEach((btn,i)=>btn.onclick=()=>{
  $('#filters .on').classList.remove('on')
  btn.classList.add('on')
  filter=i
  render()
})
window.onbeforeunload=e=>{if(dirty||busy){e.preventDefault();e.returnValue=true}}
window.onkeydown=e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='s'){
    e.preventDefault()
    if(current) save(!current.version||!!current.data.draft)
  }
}
lock(true)
api('list').then(items=>{docs=items;lock(false);create('posts')}).catch(e=>status(e.message,true))
