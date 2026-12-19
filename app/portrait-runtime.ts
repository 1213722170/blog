// Bind the illustration to a regular mesh in source pixels. Masks overlap at
// the neck, elbow and hair roots so the joints can move without opening seams.
const vertex = `
attribute vec2 point;
varying vec2 uv;
uniform float time;
uniform vec2 look;
uniform float music;
uniform float reading;
const vec2 size=vec2(1672.,941.);
float ramp(float a,float b,float v){return smoothstep(a,b,v);}
vec2 turn(vec2 p){return vec2(-p.y,p.x);}
void main(){
  uv=point;
  float x=point.x, y=point.y, t=time;
  float breath=sin(1.52*t-.4)+.16*sin(3.04*t-.6);
  float sway=sin(.83*t)+.28*sin(1.36*t);
  float nod=sin(1.52*t-.95);
  // Keep the entire skull, chin and ear cup inside the rigid part of the mesh.
  // Blend into the collar below the jaw and into the loose hair behind the ear.
  float jaw=370.-67.*ramp(815.,917.,x);
  float head=ramp(553.,632.,x)*(1.-ramp(942.,1046.,x))
             *ramp(0.,66.,y)*(1.-ramp(jaw,jaw+96.,y));
  float chest=ramp(663.,753.,x)*(1.-ramp(940.,1000.,x))
              *ramp(226.,407.,y)*(1.-ramp(456.,710.,y));
  float book=ramp(460.,504.,x)*(1.-ramp(708.,840.,x))
             *ramp(365.,439.,y)*(1.-ramp(559.,700.,y));
  float tilt=.004*nod+.004*sway+.022*music-.016*reading+.009*look.x-.008*look.y;
  vec2 offset=point-vec2(831.,367.);
  vec2 pose=vec2(1.5*sway+1.6*look.x,-2.5*breath+1.4*look.y-2.5*music)
            +(cos(tilt)-1.)*offset+sin(tilt)*turn(offset);
  vec2 motion=chest*vec2(-1.3*breath+.9*sway,-3.6*breath);
  motion+=book*(vec2(.9*sway,-1.6*nod-2.8*reading)
                +(.008*breath+.009*reading)*turn(point-vec2(687.,567.)));

  // The ends of the locks trail the crown. Move the outer loops more
  // than the dense hair behind the jacket, keeping the lettering fixed.
  float root=mix(867.,960.,ramp(260.,474.,y))-65.*ramp(610.,795.,y);
  float lengthMask=ramp(244.,740.,y);
  float hair=ramp(root,root+86.,x)*ramp(240.,386.,y)*(1.-ramp(1219.,1304.,x));
  float phase=y*.0075-x*.003;
  float wind=sin(1.07*t-phase)+.43*sin(1.81*t-phase*1.72)+.19*sin(2.65*t-.026*x-.009*y);
  motion+=hair*vec2((4.+9.*lengthMask+3.*music)*wind+4.*look.x*lengthMask,
                     (3.8*cos(1.07*t-phase)+2.*sin(.029*x-1.5*t))*lengthMask);
  float front=ramp(318.,435.,y)*(1.-ramp(460.,522.,y));
  motion.x+=front*(2.7*sin(1.69*t-y*.01)*exp(-pow(abs(x-817.)/18.,2.))
                  +2.*sin(1.45*t-y*.01)*exp(-pow(abs(x-716.)/23.,2.)));

  // Pin the diagonal gold thread along its original curve.
  float dx=(x-900.)/240.;
  float arc=454.-289.*dx-4.*dx*dx+44.*dx*dx*dx;
  motion*=.04+.96*ramp(8.,69.,abs(y-arc));
  // Replace competing displacements instead of adding chest motion to the face.
  motion=mix(motion,pose,head);
  float ribbon=ramp(905.,932.,x)*(1.-ramp(968.,1005.,x))*ramp(205.,302.,y)*(1.-ramp(310.,370.,y));
  motion+=ribbon*vec2(3.1*sin(2.1*t-y*.011),1.7*cos(2.1*t-y*.011));
  motion.y*=1.-ramp(881.,941.,y);
  gl_Position=vec4((point+motion)/size*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`

const fragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D art;
uniform float blink;
uniform float time;
uniform vec2 gaze;
uniform float music;
const vec2 size=vec2(1672.,941.);
vec3 paint(vec2 p){return texture2D(art,p/size).rgb;}
float spot(vec2 p,float r){return 1.-smoothstep(0.,r,length(p));}
vec3 eye(vec2 p){
  // Work in the slanted local frame of the near eyelash. The lid covers
  // the iris while the lash keeps its thickness and follows the lower arc.
  float u=clamp((p.x-750.)/41.,0.,1.);
  float arch=4.*u*(1.-u);
  float top=276.-22.8*u-1.6*arch;
  float d=p.y-top;
  float lower=13.7*arch+1.2*(1.-u);
  float mask=smoothstep(749.,755.,p.x)*(1.-smoothstep(786.,792.,p.x));
  vec2 iris=p-vec2(770.,271.);
  float inside=smoothstep(1.,5.,d)*(1.-smoothstep(11.,15.,length(iris)));
  vec3 col=paint(p-gaze*inside);
  col+=vec3(.95,.83,.60)*spot(iris-gaze-vec2(4.6,-.7),1.65)*.64*inside;
  col+=vec3(.28,.15,.04)*spot(iris-gaze-vec2(-1.,5.),4.)*.38*inside;
  float lid=blink*lower;
  float edge=d-lid;
  vec3 skin=mix(vec3(.939,.864,.867),vec3(.963,.892,.885),u);
  skin-=vec3(.066,.085,.071)*smoothstep(-6.,0.,edge);
  float cover=smoothstep(-7.3,-4.9,d)*(1.-smoothstep(lower+3.,lower+5.5,d));
  float shut=smoothstep(.72,1.,blink);
  col=mix(col,skin,mask*cover*max(shut,1.-smoothstep(-1.,1.,edge))*smoothstep(0.,.19,blink));
  float lash=(1.-smoothstep(.68,2.45,abs(edge)))*mask;
  vec3 ink=paint(vec2(p.x,top));
  return mix(col,min(ink,vec3(.32,.25,.32)),lash*smoothstep(0.,.34,blink));
}
void main(){
  vec2 p=uv;
  vec3 col=paint(p);
  if(p.x>748. && p.x<793. && p.y>247. && p.y<286.) col=eye(p);
  if(p.x>714. && p.x<735. && p.y>286. && p.y<307.){
    float u=clamp((p.x-715.)/16.,0.,1.);
    float d=p.y-(294.-3.*sin(3.14*u));
    float edge=d-blink*(2.+10.*u);
    float mask=smoothstep(715.,721.,p.x)*(1.-smoothstep(729.,733.,p.x));
    float lid=smoothstep(-5.3,-3.,d)*(1.-smoothstep(0.,3.,edge));
    col=mix(col,vec3(.94,.866,.865),mask*lid*smoothstep(0.,.45,blink));
    col=mix(col,vec3(.29,.23,.30),mask*(1.-smoothstep(.8,2.4,abs(edge)))*smoothstep(0.,.38,blink));
  }
  // A grazing reflection runs over the gold trim and the cool edge light.
  if(p.x>640. && p.x<1240.){
    float lum=dot(col,vec3(.3,.55,.15));
    float shine=spot(p-vec2(834.+7.*sin(time*1.52),165.),18.)
               +spot(p-vec2(833.,222.+20.*sin(time*1.52)),14.);
    col+=vec3(1.,.75,.39)*shine*smoothstep(.52,.89,lum)*.34;
    float gloss=spot(p-vec2(865.,235.),33.);
    col+=vec3(.19,.13,.39)*gloss*(.14+.1*sin(time*2.)+.28*music);
    float wave=sin(.018*p.y-.012*p.x-time*1.24);
    col+=vec3(.11,.10,.17)*smoothstep(640.,697.,p.x)*(1.-smoothstep(1170.,1240.,p.x))*smoothstep(.49,.85,lum)*smoothstep(.04,.14,col.b-col.r)
         *smoothstep(.54,1.,wave);
  }
  gl_FragColor=vec4(col,1.);
}`

function rig(gl:WebGLRenderingContext) {
  const program=gl.createProgram()!
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]] as const){
    const shader=gl.createShader(type)!
    gl.shaderSource(shader,source)
    gl.compileShader(shader)
    gl.attachShader(program,shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS)){
    console.warn(gl.getProgramInfoLog(program))
    gl.deleteProgram(program)
    return
  }
  gl.useProgram(program)
  const rows=120, cols=210
  const points=new Float32Array(rows*(cols+1)*4)
  let index=0
  for(let j=0;j<rows;j++){
    for(let i=0;i<=cols;i++){
      const x=(j%2?cols-i:i)*1672/cols
      points[index++]=x
      points[index++]=j*941/rows
      points[index++]=x
      points[index++]=(j+1)*941/rows
    }
  }
  const buffer=gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer)
  gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW)
  const attr=gl.getAttribLocation(program,'point')
  gl.enableVertexAttribArray(attr)
  gl.vertexAttribPointer(attr,2,gl.FLOAT,false,0,0)
  const tex=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D,tex)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  const uniform=(name:string)=>gl.getUniformLocation(program,name)
  const [time,blink,look,gaze,music,reading]=['time','blink','look','gaze','music','reading'].map(uniform)
  return {
    upload(image:HTMLImageElement){
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
    },
    draw(t:number,lid:number,x:number,y:number,m:number,r:number){
      gl.uniform1f(time,t)
      gl.uniform1f(blink,lid)
      gl.uniform2f(look,x,y)
      gl.uniform2f(gaze,1.65*x+.42*Math.sin(t*1.37),1.05*y+.5*r-.85*m)
      gl.uniform1f(music,m)
      gl.uniform1f(reading,r)
      gl.drawArrays(gl.TRIANGLE_STRIP,0,points.length/2)
    },
    dispose(){
      gl.deleteBuffer(buffer)
      gl.deleteTexture(tex)
      gl.deleteProgram(program)
    }
  }
}

// The static export runs this module before hydration. React adopts the same
// cleanup function, including when the image is still downloading.
const active=new WeakMap<HTMLCanvasElement,()=>void>()

export default function startPortrait(canvas:HTMLCanvasElement){
  const running=active.get(canvas)
  if(running) return running
  const scene=canvas.parentElement!
  const image=scene.querySelector('img')!
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const events=new AbortController()
  const {signal}=events
  let model:ReturnType<typeof rig>
  let uploaded=false
  let frame=0,last=0,t=0,next=2.4,second=false
  let tx=0,ty=0,x=0,y=0,m=0,r=0
  const ease=(v:number)=>v*v*(3-2*v)
  function animate(now:number){
    frame=requestAnimationFrame(animate)
    if(now-last<1000/65) return
    const dt=Math.min(.07,(now-last)/1000)
    last=now
    t+=dt
    const follow=1-Math.exp(-dt*4)
    x+=(tx-x)*follow
    y+=(ty-y)*follow
    m+=(Number(!!scene.querySelector('a:last-child[data-lit]'))-m)*follow
    r+=(Number(!!scene.querySelector('a:first-of-type[data-lit]'))-r)*follow
    const age=t-next
    const lid=age<0?0:age<.095?ease(age/.095):1-ease(Math.min(1,Math.max(0,(age-.145)/.165)))
    if(age>.31){
      second=!second && Math.random()<.16
      next=t+(second ? .14 : 2.8+Math.random()*3.5)
    }
    model!.draw(t,lid,x,y,m,r)
    if(canvas.style.visibility!=='visible') canvas.style.visibility='visible'
  }
  function sync(){
    cancelAnimationFrame(frame)
    if(document.hidden || reduced.matches){
      canvas.style.visibility='hidden'
      return
    }
    // Compile shaders and build the mesh while the browser fetches the cover.
    if(!model){
      const gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false})
      if(!gl || gl.isContextLost()) return
      model=rig(gl)
    }
    if(!model || !image.complete || !image.naturalWidth) return
    if(!uploaded){
      model.upload(image)
      uploaded=true
    }
    animate(performance.now())
  }
  function release(){tx=ty=0}
  window.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch') return
    tx=2*e.clientX/innerWidth-1
    ty=2*e.clientY/innerHeight-1
  },{signal})
  document.addEventListener('pointerleave',release,{signal})
  window.addEventListener('blur',release,{signal})
  canvas.addEventListener('webglcontextlost',e=>{
    e.preventDefault()
    cancelAnimationFrame(frame)
    canvas.style.visibility='hidden'
    model=undefined
    uploaded=false
  },{signal})
  canvas.addEventListener('webglcontextrestored',sync,{signal})
  image.addEventListener('load',sync,{signal})
  document.addEventListener('visibilitychange',sync,{signal})
  reduced.addEventListener('change',sync,{signal})
  function stop(){
    active.delete(canvas)
    events.abort()
    cancelAnimationFrame(frame)
    model?.dispose()
  }
  active.set(canvas,stop)
  sync()
  return stop
}
