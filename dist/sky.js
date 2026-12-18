// All positions are measured in fractions of the visible sky. The clock and
// the outcome belong to the game. This renderer only receives elapsed time.
function createSky(canvas,plane){
 const ctx=canvas.getContext('2d')
 const clamp=n=>Math.max(0,Math.min(1,n))
 const smooth=n=>clamp(n)**2*(3-2*clamp(n))
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let width,height,lastTime=0,endingFrame,ending=false
 const clouds=Array.from({length:12},(_,i)=>({
  x:(i*.618)%1,y:(i*.371)%1,scale:.07+i%3*.029,speed:.4+i%3*.27
 }))
 function resize(){
  const ratio=Math.min(devicePixelRatio,1.75)
  width=canvas.clientWidth
  height=canvas.clientHeight
  canvas.width=Math.round(width*ratio)
  canvas.height=Math.round(height*ratio)
  ctx.setTransform(ratio,0,0,ratio,0,0)
  if(!ending)render(lastTime)
 }
 function altitude(x){
  const bend=Math.min(.57,x)
  return .19*x+.81*bend*bend+.9234*(x-bend)
 }
 function follow(distance,edge){
  const extra=Math.max(0,distance-edge)
  return extra-.085*(1-Math.exp(-extra/.085))
 }
 function position(ms){
  const t=Math.max(0,ms)/1000
  const x=.207*(t-.32*(1-Math.exp(-t/.32)))
  const up=altitude(x)
  const cameraX=follow(x,.52)
  const cameraY=follow(up,.395)
  const lift=reduced.matches?0:Math.sin(t*3.7)*.009*smooth(t)
  return {x,up,cameraX,cameraY,px:(.17+x-cameraX)*width,
   py:(.81-up+cameraY+lift)*height,angle:.28-.79*smooth(x/.65)+(reduced.matches?0:.045*Math.sin(t*4))}
 }
 function cloud(x,y,r){
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(r,r*.56)
  const tint=ctx.createLinearGradient(0,-1,0,.4)
  tint.addColorStop(0,'#fff9edbb')
  tint.addColorStop(1,'#ffb5b900')
  ctx.fillStyle=tint
  ctx.beginPath()
  ctx.moveTo(-1.6,.22)
  ctx.bezierCurveTo(-1.6,-.25,-1.15,-.5,-.81,-.34)
  ctx.bezierCurveTo(-.69,-1.22,.36,-1.18,.53,-.55)
  ctx.bezierCurveTo(1,-.72,1.15,-.23,1.16,-.14)
  ctx.quadraticCurveTo(1.54,-.2,1.74,.22)
  ctx.fill()
  ctx.restore()
 }
 function scenery(p,t){
  ctx.clearRect(0,0,width,height)
  const drift=reduced.matches ? 0.1 : 1
  const wrap=v=>((v%1)+1)%1
  for(const c of clouds){
   const x=wrap(c.x-(p.cameraX*.8+t*.043)*drift*c.speed)
   const y=wrap(c.y+(p.cameraY*.65+t*.029)*drift*c.speed)
   cloud((x*1.5-.25)*width,(y*1.32-.16)*height,c.scale*width)
  }
  ctx.save()
  ctx.beginPath()
  const start=Math.max(0,p.cameraX-.2)
  for(let step=0;step<=60;step++){
   const x=start+(p.x-start)*step/60
   ctx.lineTo((.17+x-p.cameraX)*width,(.81-altitude(x)+p.cameraY)*height)
  }
  ctx.strokeStyle='#ffffffd9'
  ctx.lineWidth=2.5
  ctx.setLineDash([7,6])
  ctx.stroke()
  ctx.restore()
 }
 function polygon(points,color){
  ctx.beginPath()
  points.forEach(([x,y])=>ctx.lineTo(x,y))
  ctx.closePath()
  ctx.fillStyle=color
  ctx.fill()
 }
 function bin(x,y,r,front){
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(r,r)
  if(front){
   polygon([[-1,0],[-.74,1.45],[.74,1.45],[1,0]],'#132b49')
   for(let i=-2;i<=2;i++){
    ctx.fillStyle='#396184'
    ctx.fillRect(i*.27-.05,.24,.1,1)
   }
   ctx.fillStyle='#ffba42'
   ctx.fillRect(-1.08,-.05,2.16,.2)
  }else{
   ctx.fillStyle='#07182d'
   ctx.beginPath()
   ctx.ellipse(0,0,1.05,.22,0,0,Math.PI*2)
   ctx.fill()
   ctx.strokeStyle='#ffd980'
   ctx.lineWidth=.09
   ctx.stroke()
  }
  ctx.restore()
 }
 function drawPaper(x,y,angle,fold=0){
  if(!plane.naturalWidth)return
  const w=Math.min(width*.31,height*.49)
  const h=w*plane.naturalHeight/plane.naturalWidth
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(angle)
  ctx.shadowColor='#16213b66'
  ctx.shadowBlur=3
  ctx.shadowOffsetY=5
  if(fold<1){
   ctx.globalAlpha=1-smooth((fold-.48)*2)
   const span=w*(1-fold*.82)
   ctx.drawImage(plane,-span/2,-h*.5,span,h*(1-.54*fold))
  }
  if(fold>0){
   ctx.globalAlpha=smooth(fold*2)
   ctx.scale(w*.105,w*.105)
   const points=[[-1,-.36],[-.52,-1],[.46,-.85],[1,-.34],[.78,.62],[0,1],[-.83,.67]]
   const colors=['#bec8dc','#fff7ed','#d8deef','#fffdf8','#a2acc9','#e0e3ed','#f5f4fa']
   polygon(points,'#e7e7ec')
   ctx.shadowColor='transparent'
   points.forEach((pt,i)=>polygon([pt,points[(i+1)%7],[.22,-.19]],colors[i]))
  }
  ctx.restore()
 }
 function render(ms){
  lastTime=ms
  const t=ms
  const p=position(t)
  scenery(p,t/1000)
  drawPaper(p.px,p.py,p.angle)
 }
 function finish(success){
  ending=true
  const p=position(lastTime)
  const started=performance.now()
  const x=Math.max(.32*width,Math.min(.84*width,p.px+.1*width))
  const y=height*.79
  const radius=Math.min(width*.094,height*.115)
  function fall(now){
   const u=clamp((now-started)/1180)
   scenery(p,lastTime/1000)
   if(success){
    drawPaper(p.px+width*u,p.py-height*u*u,p.angle-u*.7)
   }else{
    const rim=y+(1-smooth(u*3))*height*.4
    bin(x,rim,radius,false)
    const fold=smooth((u-.24)/.39)
    const descent=clamp((u-.17)/.77)
    drawPaper(p.px+(x-p.px)*smooth(u/.87),
     p.py+(y+radius*.83-p.py)*descent**2-Math.sin(Math.PI*u)*height*.105,
     p.angle+smooth(u/.4)*1.72+fold*(reduced.matches?0:3.5),fold)
    bin(x,rim,radius,true)
   }
   if(u<1)endingFrame=requestAnimationFrame(fall)
  }
  fall(started)
 }
 const observer=new ResizeObserver(resize)
 observer.observe(canvas)
 plane.onload=()=>{if(!ending)render(lastTime)}
 resize()
 return {render,finish,start(){cancelAnimationFrame(endingFrame);ending=false;render(0)},
  destroy(){cancelAnimationFrame(endingFrame);observer.disconnect();plane.onload=null}}
}
