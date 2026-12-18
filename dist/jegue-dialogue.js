// Dialogue observes actual transitions. It does not mutate the wallet or mines engine.
const jegueMoods={
 cordial:{label:'Cordial',category:'Atendimento'},
 confiante:{label:'Confiante',category:'Operação'},
 desconfiado:{label:'Desconfiado',category:'Análise interna'},
 irritado:{label:'Irritado',category:'Diretoria alterada'},
 constrangido:{label:'Constrangido',category:'Incidente'},
 crise:{label:'Em crise',category:'Encerramento'}
}
function jegueEvent(event,context={}){
 const {hits=0,factor=1,balance=0,stake=0,cashStreak=0,automatic=false,bomb=null}=context
 if(event==='entry')return ['entry','cordial']
 if(event==='resume')return ['resume',hits>=8||factor>=5?'irritado':hits>=4?'desconfiado':'cordial']
 if(event==='start')return ['start','confiante']
 if(event==='safe'){
  if(hits>=8||factor>=5)return ['angry','irritado']
  if(hits>=4||factor>=2)return ['tense','desconfiado']
  return ['safe','confiante']
 }
 if(event==='result'){
  if(balance===0)return ['zero','crise']
  if(bomb!==null){
   if(balance<=50&&balance+stake/100>50)return ['low','constrangido']
   return hits===0?['firstTrap','constrangido']:['blocked','constrangido']
  }
  if(automatic)return ['auto','irritado']
  if(factor>=5||hits>=8||cashStreak>=2)return ['cashAngry','irritado']
  return ['cash','desconfiado']
 }
 return ['entry','cordial']
}
function createJegueDialogue({recent=[],random=Math.random,onShow=()=>{}}={}){
 const used={}
 let current=null
 function say(event,context={}){
  const [category,mood]=jegueEvent(event,context)
  const bank=jeguePhrases[category],last=recent.slice(-5).map(item=>item.text)
  const seen=used[category]??=[]
  let pool=bank.filter(text=>!seen.includes(text)&&!last.includes(text))
  if(!pool.length){seen.length=0;pool=bank.filter(text=>!last.includes(text))}
  if(!pool.length)pool=bank.filter(text=>text!==last.at(-1))
  // Introduce each official catchphrase on its first relevant encounter.
  const catchphrase=pool.find(text=>jegueBordoes.includes(text)&&!recent.some(item=>item.text===text))
  const text=catchphrase??pool[Math.floor(random()*pool.length)]??bank[0]
  seen.push(text)
  current={text,category,mood,bordao:jegueBordoes.includes(text)}
  recent.push({...current})
  if(recent.length>11)recent.splice(0,recent.length-11)
  onShow(current)
  return current
 }
 return {say,getCurrent:()=>current,getHistory:()=>recent.slice(0,-1).reverse().map(item=>({...item}))}
}
let jegueHistorySession,jegueHistory=[]
function mountJegueDialogue(page,sessionId){
 if(jegueHistorySession!==sessionId){jegueHistorySession=sessionId;jegueHistory=[]}
 const panel=page.querySelector('.mine-portrait')
 const quote=page.querySelector('#mine-quote'),mood=page.querySelector('#mine-mood')
 const dialog=page.querySelector('#mine-dialogue-history'),opener=page.querySelector('#mine-dialogue-open')
 const controller=createJegueDialogue({recent:jegueHistory,onShow(item){
  // Keep the official text exact, emphasizing its existing capitalization and keywords.
  quote.replaceChildren()
  const words=/\b(SENHOR|PREZADO CLIENTE|CLIENTE VIP|INFOCC|DEPARTAMENTO|DIRETORIA|COMISSÃO|INCONSISTÊNCIA|REPUTAÇÃO|CARALHO|BLOQUEIO|RESGATE)\b/giu
  let from=0
  for(const match of item.text.matchAll(words)){
   quote.append(item.text.slice(from,match.index))
   const strong=document.createElement('strong');strong.textContent=match[0];quote.append(strong)
   from=match.index+match[0].length
  }
  quote.append(item.text.slice(from))
  mood.textContent=jegueMoods[item.mood].label
  panel.dataset.mood=item.mood
  panel.classList.toggle('mine-bordao',item.bordao)
  panel.classList.remove('mine-speech-in');void panel.offsetWidth;panel.classList.add('mine-speech-in')
 }})
 opener.onclick=()=>{
  const list=dialog.querySelector('ol');list.replaceChildren()
  const history=controller.getHistory()
  if(!history.length){
   const li=document.createElement('li');li.textContent='Ainda não há falas anteriores.';list.append(li)
  }
  for(const item of history){
   const li=document.createElement('li'),small=document.createElement('small'),p=document.createElement('p')
   small.textContent=jegueMoods[item.mood].label;p.textContent=item.text;li.append(small,p);list.append(li)
  }
  dialog.showModal()
 }
 return controller
}
