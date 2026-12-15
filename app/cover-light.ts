// Positions are in the original illustration's 1672 x 941 coordinate space.
const arc=[940,936,927,915,900,882,861,836,807,775,739,695,646,589,525,454,382,315,257,205,161,124,92,66,43,25,12,3,0]
const tau=2*Math.PI
type C=CanvasRenderingContext2D
function glint(c:C,x:number,y:number,r:number){
  c.beginPath()
  c.moveTo(x,y-r)
  for(const [i,j] of [[.68,0],[0,1],[-.68,0],[0,-1]]) c.quadraticCurveTo(x,y,x+r*i,y+r*j)
  c.fill()
}
function bloom(c:C,x:number,y:number,r:number,color:string){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color+'ff')
  g.addColorStop(.28,color+'7a')
  g.addColorStop(1,color+'00')
  c.fillStyle=g
  c.fillRect(x-r,y-r,2*r,2*r)
}
function arcY(x:number){
  const i=Math.floor(x/60),u=x/60-i
  return arc[i]+u*(arc[i+1]-arc[i])
}
function cable(c:C,t:number,p:number){
  c.save()
  c.beginPath()
  c.moveTo(870,272)
  c.bezierCurveTo(876,289,865,331,860,370)
  c.bezierCurveTo(853,424,836,451,821,489)
  const pulse=c.createLinearGradient(0,272,0,489)
  const head=(t*.48)%1
  for(let i=0;i<=48;i++){
    const u=i/48
    const d=(head-u+1)%1
    const alpha=(.3+.7*Math.exp(-d*9))*Math.min(1,(1-u)*4)
    pulse.addColorStop(u,'rgba(255,222,164,'+alpha+')')
  }
  c.strokeStyle=pulse
  c.globalAlpha=p*.36
  c.lineWidth=6
  c.stroke()
  c.globalAlpha=p
  c.lineWidth=1.6
  c.stroke()
  c.restore()
}
export function fitArt(img:HTMLImageElement){
  const box=img.getBoundingClientRect()
  const scale=Math.max(box.width/1672,box.height/941)
  return {scale,left:box.left+(box.width-1672*scale)*.5,top:box.top+(box.height-941*scale)*.14}
}
export function lightArt(c:C,fit:ReturnType<typeof fitArt>,music:boolean,t:number,p:number,charge:number){
  const {scale,left,top}=fit
  const x=music?865:573,y=music?235:487
  const beat=.5+.5*Math.sin(t*4.2)
  c.save()
  c.translate(left,top)
  c.scale(scale,scale)
  const origin={x:left+x*scale,y:top+y*scale}
  // Keep both ends of the tint visible even when the artwork is cropped.
  const visibleLeft=Math.max(0,-left/scale)
  const visibleRight=Math.min(1672,(window.innerWidth-left)/scale)
  const shade=c.createLinearGradient(visibleLeft,0,visibleRight,0)
  shade.addColorStop(0,music?'#21184068':'#ffc87922')
  shade.addColorStop(.52,music?'#29205f24':'#fff4bd0d')
  shade.addColorStop(1,music?'#49258121':'#100c31a8')
  c.globalAlpha=p*(.8+.2*charge)
  c.fillStyle=shade
  c.fillRect(0,0,1672,941)
  c.globalCompositeOperation='screen'
  filament(c,music,t,p,charge)
  c.save()
  c.globalAlpha=p*(1-charge)*.54
  bloom(c,x,y,music?63:78,music?'#bba5ff':'#ffc376')
  c.restore()
  const local=p*(.83+.17*charge)
  p*=charge
  c.globalAlpha=p*(.36+beat*.12)
  bloom(c,x,y,245+charge*130,music?'#966dff':'#ffb95a')
  if(music){
    cable(c,t,local)
    c.save()
    c.translate(x,y)
    c.rotate(-.39)
    for(let i=0;i<4;i++){
      const u=i===0?0:(t*.39+i/3)%1
      c.globalAlpha=local*(i===0?.97:.62*(1-u)**2)
      c.lineWidth=i===0?2:1.4
      c.strokeStyle=i===0?'#ffdfa4':'#cebcff'
      c.beginPath()
      c.ellipse(0,0,29+u*98,35+u*106,0,0,tau)
      c.stroke()
    }
    c.globalAlpha=local*(.55+beat*.45)
    bloom(c,0,0,48,'#9b6eff')
    c.fillStyle='#fff3ce'
    for(let i=-4;i<=4;i++){
      const h=4+(1+Math.cos(i*1.7+t*6))*7*(1-Math.abs(i)*.15)
      c.fillRect(i*4-1,-h/2,2,h)
    }
    c.restore()
    if(!charge){c.restore();return origin}
    // The five strands converge at the cup and sweep above the title.
    for(let i=-2;i<=2;i++){
      c.globalAlpha=p*(i===0?.68:.32)
      c.strokeStyle=i===0?'#ffdeb1':'#dbbaff'
      c.lineWidth=1.2
      c.beginPath()
      c.moveTo(893,231)
      c.bezierCurveTo(1030,163+i*9,1100,356+i*21+Math.sin(t*2)*32,1270,232+i*9)
      c.bezierCurveTo(1420,122+i*7,1510,205+i*22+Math.sin(t)*40,1690,120+i*5)
      c.stroke()
    }
    c.globalAlpha=p*(.55+beat*.4)
    bloom(c,1589,854,86,'#efae66')
    c.fillStyle='#fff4cf'
    glint(c,1589,854,32+beat*16)
  }else{
    c.globalAlpha=local*.88
    bloom(c,580,461,86,'#ffb653')
    c.strokeStyle='#fff6bf'
    c.lineWidth=2
    c.beginPath()
    c.moveTo(506,450)
    c.quadraticCurveTo(540,457,573,490)
    c.quadraticCurveTo(604,457,660,453)
    c.stroke()
    for(let i=0;i<6;i++){
      const u=(t*.19+i/6)%1
      c.globalAlpha=local*Math.sin(u*Math.PI)*.76
      c.lineWidth=1.15
      c.beginPath()
      c.moveTo(573,488)
      c.quadraticCurveTo(552-u*38,435-u*40,515-u*69,430-u*135)
      c.moveTo(573,488)
      c.quadraticCurveTo(590+u*20,423-u*62,666-u*45,430-u*153)
      c.stroke()
    }
    c.globalAlpha=local
    bloom(c,573,483,27,'#fff1be')
    c.fillStyle='#fffbe9'
    glint(c,573,483,13+beat*6)
    if(!charge){c.restore();return origin}
    c.globalCompositeOperation='source-over'
    for(let i=0;i<5;i++){
      c.globalAlpha=p*(.5+.45*Math.cos(t*2-i))
      bloom(c,66+i*56,66,43,'#f6c474')
    }
    c.globalCompositeOperation='screen'
  }
  for(let i=0;i<65;i++){
    const u=(t*(.12+.085*(i%5)/5)+i*.61803)%1
    const dx=Math.sin(i*357)*u
    const a=x+(music?u*430:0)+dx*(music?148:190)+28*Math.sin(t+i)*u
    const b=y-u*(music?170:310)+Math.sin(i*59)*u*108
    c.globalAlpha=p*Math.sin(Math.PI*u)*(.72+.26*Math.sin(i+t*3))
    c.fillStyle=i%3?'#fff2bd':'#fffaff'
    glint(c,a,b,i%7===0?9:2+i%3)
  }
  c.globalAlpha=charge
  bloom(c,x,y,85+290*charge,music?'#bc9bff':'#ffdf99')
  c.restore()
  return origin
}

function filament(c:C,music:boolean,t:number,p:number,charge:number){
  c.save()
  for(let i=0;i<3;i++){
    const u=(t*.12+i/3+charge*.14)%1
    const a=music?u*1670:(1-u)*1670
    const b=arcY(a)
    c.globalAlpha=p*(.72+.15*charge)*Math.min(1,u*32,(1-u)*32)
    bloom(c,a,b,35+7*charge,'#ffb652')
    c.fillStyle='#fffbdd'
    glint(c,a,b,10+2*charge)
    const dir=music?-1:1
    const trail=c.createLinearGradient(a,b,a+dir*110,b)
    trail.addColorStop(0,'#fff5c4')
    trail.addColorStop(1,'#ffd78c00')
    c.beginPath()
    for(let j=0;j<=110;j+=2){
      const pos=Math.max(0,Math.min(1670,a+dir*j))
      c.lineTo(pos,arcY(pos))
    }
    c.lineWidth=2.1
    c.strokeStyle=trail
    c.stroke()
  }
  c.restore()
}
