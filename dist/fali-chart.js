const faliTimeScale=new Intl.DateTimeFormat('pt-BR',{hour:'2-digit',minute:'2-digit',second:'2-digit'})
const faliDefaultCandles=canvas=>Math.max(18,Math.min(50,Math.round((canvas.clientWidth-62)/9)))
let faliChartCache={key:'',candles:[]}
function paintFaliChart(canvas,coin,ms,count,offset,op,results){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 const dpr=Math.min(devicePixelRatio||1,2)
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
  canvas.width=Math.round(w*dpr)
  canvas.height=Math.round(h*dpr)
 }
 const ctx=canvas.getContext('2d')
 ctx.setTransform(dpr,0,0,dpr,0,0)
 ctx.clearRect(0,0,w,h)
 const last=faliClockTick(ms), start=Math.floor(last/faliCandleTicks)*faliCandleTicks
 const right=start-offset*faliCandleTicks
 const first=right-(count-1)*faliCandleTicks
 const end=offset?right+faliCandleTicks-1:last
 const key=coin+':'+first+':'+end
 if(faliChartCache.key!==key)faliChartCache={key,candles:faliCandles(coin,first,end)}
 const candles=faliChartCache.candles.slice()
 const compact=w<380
 const plot=w-(compact?50:62), top=12, bottom=h-24
 const step=plot/count
 const lastCandle={...candles[candles.length-1]}
 candles[candles.length-1]=lastCandle
 if(!offset&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  const blend=Math.min(1,(ms%faliTickMs)/170)
  lastCandle.close=faliPrice(coin,last-1)*(1-blend)+lastCandle.close*blend
 }
 const entry=op?.coin===coin&&!offset?op.entry:null
 const high=Math.max(...candles.map(c=>c.high),entry??0)
 const low=Math.min(...candles.map(c=>c.low),entry??Infinity)
 const padding=Math.max((high-low)*.1,2)
 const y=p=>top+(high+padding-p)/(high-low+2*padding)*(bottom-top)
 ctx.font='11px system-ui'
 ctx.lineWidth=1
 ctx.fillStyle='#a0b2c5'
 const guides=h<160?3:5
 for(let i=0;i<guides;i++){
  const fraction=i/(guides-1)
  const yy=top+(bottom-top)*fraction
  const val=high+padding-(high-low+2*padding)*fraction
  ctx.strokeStyle='#233348'
  ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(plot,yy);ctx.stroke()
  ctx.fillText((val/100).toFixed(2).replace('.',','),plot+6,yy+4)
 }
 const labelStep=Math.ceil(count/Math.max(1,Math.floor(plot/70)))
 candles.forEach((c,i)=>{
  const x=(i+.5)*step, tone=c.close>=c.open?'#00d084':'#ff4057'
  ctx.strokeStyle=ctx.fillStyle=tone
  ctx.beginPath();ctx.moveTo(x,y(c.high));ctx.lineTo(x,y(c.low));ctx.stroke()
  const width=Math.max(1,step*.57)
  ctx.fillRect(x-width/2,Math.min(y(c.open),y(c.close)),width,Math.max(1,Math.abs(y(c.open)-y(c.close))))
  if(i%labelStep===0){
   ctx.fillStyle='#a0b2c5'
   const time=faliTimeScale.format(c.t*faliTickMs)
   const labelWidth=ctx.measureText(time).width
   ctx.fillText(time,Math.max(3,Math.min(plot-labelWidth,x-labelWidth/2)),h-7)
  }
 })
 function line(price,color,label){
  const yy=y(price)
  ctx.strokeStyle=ctx.fillStyle=color
  ctx.setLineDash([4,4])
  ctx.beginPath();ctx.moveTo(0,yy);ctx.lineTo(plot,yy);ctx.stroke()
  ctx.setLineDash([])
  if(label)ctx.fillText(label,plot+4,Math.min(bottom+9,Math.max(10,yy-4)))
 }
 if(!offset)line(lastCandle.close,'#79aaf6',(lastCandle.close/100).toFixed(2).replace('.',','))
 if(entry!==null)line(entry,'#e1c365','Entrada')
 for(const r of results){
  if(r.coin!==coin||r.end<first||r.end>last)continue
  const index=Math.floor((r.end-first)/faliCandleTicks)
  if(index>=count)continue
  ctx.fillStyle=r.outcome==='win'?'#00d084':r.outcome==='loss'?'#ff4057':'#e1c365'
  ctx.beginPath();ctx.arc((index+.5)*step,y(r.closing),3.7,0,2*Math.PI);ctx.fill()
 }
}
