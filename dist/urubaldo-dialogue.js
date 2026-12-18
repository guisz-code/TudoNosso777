// Dialogue is an observer only; never controls timing, wallet or flight outcomes.
const urubaldoLabels={entry:'Boas-vindas',pre:'Na pista',air:'Em voo',cashout:'Resgate',crash:'Queda',instant:'Queda imediata',low:'Saldo baixo',zero:'Saldo zerado',random:'Comentário',extra:'Voo extraordinário',indecision:'Em voo'}
const urubaldoPriority={cashout:10,crash:10,instant:10,zero:9,low:8,extra:7,pre:6,entry:5,air:4,indecision:4,random:1}
const urubaldoReadMs=text=>Math.max(1500,Math.min(3600,700+text.split(/\s+/).length*180))
const urubaldoResult=(factor,success)=>success?'cashout':factor<=120?'instant':'crash'
function createUrubaldoQueue({clock=Date.now,random=Math.random,onShow=()=>{},onContext=()=>{},history=[]}={}){
 let round=0,phase='idle',current=null,queue=[],until=0,recent=history.slice(-5).map(item=>item.text),used={},lowAnnounced=false,zeroAnnounced=false,seen=new Set()
 function pick(category){
  const bank=urubaldoPhrases[category],history=used[category]??=[]
  let options=bank.filter(line=>!recent.includes(line)&&!history.includes(line))
  if(!options.length){used[category]=[];options=bank.filter(line=>!recent.includes(line))}
  if(!options.length)options=bank.filter(line=>line!==recent.at(-1))
  const text=options[Math.floor(random()*options.length)]??bank[0]
  used[category].push(text);recent.push(text);recent=recent.slice(-5)
  return text
 }
 function context(){
  if(!current)return
  const previous=current.round!==round||((['air','extra','indecision','pre'].includes(current.category))&&phase==='settled')
  onContext({previous,category:current.category})
 }
 function flush(immediate=false){
  if(!immediate&&clock()<until)return
  queue=queue.filter(item=>item.round===round)
  if(!queue.length)return
  queue.sort((a,b)=>urubaldoPriority[b.category]-urubaldoPriority[a.category]||a.order-b.order)
  current=queue.shift()
  current.text=pick(current.category)
  until=clock()+urubaldoReadMs(current.text)
  history.push({category:current.category,text:current.text})
  if(history.length>11)history.splice(0,history.length-11)
  onShow(current)
  context()
 }
 let order=0
 function enqueue(category,immediate=false){
  if(seen.has(category))return
  seen.add(category)
  queue.push({category,round,order:order++})
  flush(immediate)
 }
 function checkBalance(balance){
  if(balance>50){lowAnnounced=false;zeroAnnounced=false}
  else if(balance===0&&!zeroAnnounced){zeroAnnounced=true;enqueue('zero')}
  else if(balance>0&&!lowAnnounced){lowAnnounced=true;enqueue('low')}
 }
 function enter(balance,active=false){
  enqueue('entry')
  if(!active&&balance===0)checkBalance(balance)
 }
 function prepare(){if(phase==='idle')enqueue('pre')}
 function launch(){
  phase='air';round++;queue=[];seen=new Set()
  context()
  enqueue('pre',true)
 }
 function airborne(factor,elapsed){
  if(phase!=='air')return
  if(factor>=500){queue=queue.filter(item=>!['air','indecision','random','pre'].includes(item.category));enqueue('extra',true)}
  else if(elapsed>=6000){enqueue('indecision')}
  else if(elapsed>=1300){enqueue('air')}
  flush()
 }
 function settle(factor,success,balance){
  phase='settled'
  queue=[];seen=new Set()
  context()
  enqueue(urubaldoResult(factor,success),true)
  checkBalance(balance)
 }
 function idle(){if(phase!=='air'&&!queue.length&&clock()>=until+7500&&(!current||current.category!=='zero'))enqueue('random')}
 return {enter,prepare,launch,airborne,settle,flush,idle,getHistory:()=>history.slice(0,-1).reverse().map(item=>({...item})),getState:()=>({round,phase,current,queue:[...queue],until})}
}
let urubaldoHistorySession,urubaldoHistoryRows=[]
function mountUrubaldo(panel,sessionId){
 if(urubaldoHistorySession!==sessionId){urubaldoHistoryRows=[];urubaldoHistorySession=sessionId}
 const opener=panel.querySelector('#urubaldo-history-open'),modal=panel.closest('.loss').querySelector('#urubaldo-history')
 const line=panel.querySelector('#loss-joke'),caption=panel.querySelector('#loss-dialogue-context')
 const highlights=/\b(LOSS AIRLINES|PAPELARIA|FOLHA|AVIÃO|VENTO|CLT|CARALHO|PORRA|DESGRAÇA|SALDO|PILOTO|LUCRO)\b/giu
 const queue=createUrubaldoQueue({
  history:urubaldoHistoryRows,
  onShow({category,text}){
   line.replaceChildren()
   let from=0
   for(const match of text.matchAll(highlights)){
    line.append(text.slice(from,match.index));const strong=document.createElement('strong')
    strong.textContent=match[0];line.append(strong);from=match.index+match[0].length
   }
   line.append(text.slice(from));panel.dataset.category=category
   panel.classList.remove('urubaldo-arrive');void panel.offsetWidth;panel.classList.add('urubaldo-arrive')
  },
  onContext({previous,category}){caption.textContent=(previous?'Anterior · ':'')+urubaldoLabels[category]}
 })
 function showHistory(){
  const list=modal.querySelector('ol')
  list.replaceChildren()
  const rows=queue.getHistory()
  if(!rows.length){
   const empty=document.createElement('li')
   empty.textContent='Ainda não há falas anteriores.'
   list.append(empty)
  }
  for(const item of rows){
   const row=document.createElement('li'),tag=document.createElement('small'),quote=document.createElement('p')
   tag.textContent=urubaldoLabels[item.category]
   quote.textContent=item.text
   row.append(tag,quote);list.append(row)
  }
  modal.showModal()
 }
 opener.onclick=showHistory
 let prepTimer
 const timer=setInterval(()=>{if(!document.hidden&&!modal.open){queue.flush();queue.idle()}},100)
 return {
  enter(balance,active){queue.enter(balance,active);if(!active&&balance>0)prepTimer=setTimeout(()=>queue.prepare(),3000)},
  launch(){
   clearTimeout(prepTimer)
   if(modal.open)modal.close()
   opener.disabled=true
   queue.launch()
  },
  airborne:queue.airborne,
  settle(factor,success,balance){opener.disabled=false;queue.settle(factor,success,balance)},
  destroy(){clearInterval(timer);clearTimeout(prepTimer);if(modal.open)modal.close()}
 }
}
