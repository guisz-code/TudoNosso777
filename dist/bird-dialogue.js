// The mascot comments on completed events. This module never chooses game results.
const birdHighlights = [
 'SEU.','CLIENTE?','PRIVATIZADO','RESPIRANDO POR APARELHOS','TOMA NO CU',
 'Porsche','Serasa','agiota','capitalismo','lucro','prejuízo','programador',
 'patrimônio','CLT','contador','ouro','Receita Federal','salário','Funcionário do mês'
]
function birdCategory(result){
 if(cents(result.prize)>cents(result.stake))return 'win'
 if(cents(result.prize)===cents(result.stake))return 'random'
 if(result.balance===0)return 'zero'
 return result.balance<=50?'low':'loss'
}
function chooseBirdPhrase(log,category,random=Math.random){
 const list=birdPhrases[category]
 const used=log.used[category]??=[]
 const last=log.recent.at(-1)?.text
 let available=list.filter(text=>!used.includes(text)&&text!==last)
 if(!available.length){
  used.length=0
  available=list.filter(text=>text!==last)
 }
 const chosen=available[Math.floor(random()*available.length)]??list[0]
 used.push(chosen)
 log.recent.push({category,text:chosen,at:Date.now()})
 if(log.recent.length>30)log.recent.shift()
 return chosen
}
const birdDialogue=(()=>{
 const labels={welcome:'Boas-vindas',win:'Vitória',loss:'Derrota',low:'Saldo baixo',random:'Comentário',flight:'Revoada',zero:'Saldo zerado'}
 const log=()=>state.birdDialogue??={used:{},recent:[],zero:null}
 let rolling=false, pending=null, timer=null, idleTimer=null, shownAt=0, lastSound=0, counter=0
 const readTime=1900
 const node=()=>document.querySelector('#bird-line')
 const quote=()=>document.querySelector('#quote')
 function decorate(el,line){
  el.replaceChildren()
  const special=birdHighlights.map(term=>({term,match:line.toLocaleLowerCase('pt-BR').indexOf(term.toLocaleLowerCase('pt-BR'))})).find(item=>item.match>=0)
  if(!special){el.textContent=line;return}
  const {term,match}=special
  const strong=document.createElement('strong')
  strong.textContent=line.slice(match,match+term.length).toLocaleUpperCase('pt-BR')
  el.append(line.slice(0,match),strong,line.slice(match+term.length))
 }
 function status(text,tone=''){
  const target=document.querySelector('#bird-outcome')
  if(!target)return
  target.textContent=text
  target.dataset.tone=tone
 }
 function display(line,category,animate=true){
  const target=node()
  if(!target)return
  decorate(target,line)
  quote().dataset.category=category
  delete quote().dataset.waiting
  quote().classList.remove('bird-enter')
  if(animate){
   void quote().offsetWidth
   quote().classList.add('bird-enter')
  }
  shownAt=Date.now()
 }
 function refreshHistory(dialog){
  const list=dialog.querySelector('ol')
  list.replaceChildren()
  const items=state.birdDialogue?.recent??[]
  if(!items.length){
   const empty=document.createElement('li')
   empty.textContent='Ainda não há falas registradas nesta sessão.'
   list.append(empty)
  }
  for(const item of items.slice().reverse()){
   const row=document.createElement('li'),label=document.createElement('small'),line=document.createElement('p')
   label.textContent=labels[item.category]
   decorate(line,item.text)
   row.append(label,line)
   list.append(row)
  }
 }
 function history(){
  const dialog=document.querySelector('#bird-history')
  refreshHistory(dialog)
  if(!dialog.open)dialog.showModal()
 }
 function flush(){
  clearTimeout(timer)
  if(rolling||!pending||!node())return
  const delay=Math.max(0,readTime-(Date.now()-shownAt))
  if(delay){timer=setTimeout(flush,delay);return}
  const category=pending
  pending=null
  const line=chooseBirdPhrase(log(),category)
  display(line,category)
  save()
  const dialog=document.querySelector('#bird-history')
  if(dialog.open)refreshHistory(dialog)
  if(++counter%3===1&&Date.now()-lastSound>10000&&category!=='zero'){
   lastSound=Date.now()
   audioBank.play('bird-dialogue',{level:.24,delay:.16})
  }
 }
 function offer(category,immediate=false){
  pending=category
  if(quote())quote().dataset.waiting='true'
  if(immediate)shownAt=0
  flush()
 }
 function cancel(){
  clearTimeout(timer)
  clearTimeout(idleTimer)
  rolling=false
  pending=null
  shownAt=0
  document.querySelector('#bird-history')?.close()
 }
 function enter(inFlight=false){
  cancel()
  const previous=state.birdDialogue?.recent.at(-1)
  if(inFlight&&previous?.category==='flight')display(previous.text,'flight',false)
  else if(inFlight)offer('flight',true)
  else offer('welcome',true)
  status(inFlight?'Revoada do Milhão':'Boas-vindas')
  if(!inFlight){
   idleTimer=setTimeout(()=>{
    if(!rolling&&!busy&&!state.over&&Date.now()-shownAt>=18000&&node())offer('random')
   },26000)
  }
 }
 function start(){
  clearTimeout(timer)
  clearTimeout(idleTimer)
  rolling=true
  if(quote())quote().dataset.waiting='true'
  status('Girando…')
 }
 function settle(result,free=false){
  rolling=false
  const difference=(cents(result.prize)-cents(result.stake))/100
  if(free){
   status('Giro grátis · '+money(result.prize),difference>0?'win':'neutral')
   offer('flight')
   return
  }
  status(difference>0?'Lucro · '+money(difference):difference<0?'Perda líquida · '+money(-difference):'Empate · saldo igual',difference>0?'win':difference<0?'loss':'neutral')
  if(result.balance===0){pending=null;clearTimeout(timer);return}
  offer(birdCategory(result))
 }
 function flightStart(){
  rolling=false
  status('Revoada do Milhão')
  offer('flight',true)
 }
 function flightEnd(total){
  rolling=false
  status('Revoada encerrada · '+money(total))
  flush()
 }
 function zero(){
  const session=log()
  if(!session.zero){
   session.zero=chooseBirdPhrase(session,'zero')
   session.recent.push({category:'zero',text:birdFinalLine,at:Date.now()})
   if(session.recent.length>30)session.recent.shift()
   save()
  }
  return session.zero
 }
 return {enter,start,settle,flightStart,flightEnd,cancel,history,zero,decorate}
})()
