const $=s=>document.querySelector(s),main=$('main'),layer=$('#layer')
const icon=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'
const play=icon('M6 4v16l13-8z'),arrow=icon('M4 12h16m-7-7 7 7-7 7'),closeIcon=icon('M6 6l12 12M6 18 18 6')
let busy=false, game=false, timer
let stops=[]
const reelStopTimes={normal:[2000,2500,3000],turbo:[320,410,500]}
const flightStopTimes={normal:[2300,2800,3300],turbo:[440,570,700]}
let turbo=localStorage.getItem('confia-turbo')==='true'
const lightning=icon('M13 2 4 14h7l-1 8 10-12h-7z')
const unlock=audioBank.unlock
function header(){
 $('#restart-nav').hidden=!state.over
 $('#wallet').innerHTML=icon('M20 9V6H5a2 2 0 0 1 0-4h13v4M3 4v14q0 2 2 2h15v-5M22 9h-6a3 3 0 0 0 0 6h6z')+money(state.balance)
 $('#sound').innerHTML=icon('M3 9h4l5-4v14l-5-4H3z'+(state.audio?'M16 8q4 4 0 8M19 4q8 8 0 16':'M16 9l6 6m0-6-6 6'))
 $('#mute').textContent=state.audio?'Silenciar tudo':'Ativar som'
 audioBank.sync()
}
function mixer(open){
 $('#mixer').hidden=!open
 $('#sound').setAttribute('aria-expanded',String(open))
}
$('#sound').onclick=()=>mixer($('#mixer').hidden)
$('#close-mix').onclick=()=>mixer(false)
$('#mute').onclick=()=>{
 state.audio=!state.audio
 save()
 header()
 if(state.audio)audioBank.play('button-click')
}
for(const id of ['music','effects']){
 const slider=$('#'+id)
 slider.value=audioBank.levels[id]
 $('#'+id+'-value').textContent=slider.value+'%'
 slider.oninput=()=>{
  audioBank.levels[id]=slider.valueAsNumber
  $('#'+id+'-value').textContent=slider.value+'%'
  localStorage.setItem('confia-mix',JSON.stringify(audioBank.levels))
  audioBank.sync()
 }
 if(id==='effects')slider.onchange=()=>audioBank.play('button-click')
}
document.addEventListener('keydown',event=>{
 if(event.key==='Escape')mixer(false)
})
document.addEventListener('pointerdown',event=>{
 if(!event.target.closest('#sound,#mixer'))mixer(false)
})
document.addEventListener('click',event=>{
 unlock()
 const button=event.target.closest('button')
 if(button && !button.matches('#mute,#spin,#claim,#home,#open-atm,#atm button,.back,.return,.rv-scene')){
  audioBank.play('button-click',{level:.68})
 }
},true)
function celebrate(){
 for(let i=0;i<45;i++){
 const node=document.createElement('b')
 node.style.cssText='left:'+Math.random()*100+'%;background-color:'+['gold','#28ffad','#fb5991'][i%3]+';animation-delay:'+Math.random()*.55+'s'
 $('#fx').append(node);setTimeout(()=>node.remove(),2300)
 }
}
const logo='<div class="title">Fortune<br><strong>Vulture</strong></div>'
const marks={plane:'M2 10l20-7-7 19-4-9zM11 13 22 3'}
let activeSince=null
function pauseClock(){
 if(activeSince===null)return
 state.elapsed+=Math.max(0,Date.now()-activeSince)
 activeSince=null
 save()
}
function startClock(){
 if(!state.bird||state.over||!game||document.hidden||activeSince!==null)return
 if(state.elapsed==null){
  state.partialTime=state.history.length>0
  state.elapsed=0
 }
 activeSince=Date.now()
}
document.addEventListener('visibilitychange',()=>document.hidden?pauseClock():startClock())
window.addEventListener('pagehide',pauseClock)
window.addEventListener('pageshow',startClock)
const restartDialog=$('#restart-dialog')
function restartSite(){
 if(restartDialog.open)return
 restartDialog.showModal()
 unlock()
 audioBank.play('vulture-laugh')
}
$('#confirm-restart').onclick=()=>withCurrentWallet(()=>{
 if(!walletOccupied()&&!busy){
  resetSession()
  window.location.reload()
 }
})
function lobby(){
 birdDialogue.cancel()
 faliTrade.close()
 $('#pending-flight').close()
 $('#pending-mines').close()
 document.title='TudoNosso777'
 lossAirlines.exit()
 lossAirlines.watch()
 stopAuto()
 revoada.cancel()
 pauseClock()
 main.inert=false

 clearTimeout(timer)
 stops.forEach(clearTimeout)
 stops=[]
 audioBank.exit()
 busy=game=false;layer.innerHTML='';document.body.className='';header()
 main.innerHTML='<section class="brand-intro" aria-label="TudoNosso777"><h1 class="brand-wordmark">TudoNosso<span>777</span></h1><p>O que é nosso é nosso. O que é seu a gente toma.</p></section><section class="hero"><div class="art bird"></div><article><label>★ &nbsp; JOGO DO URUBUZINHO</label>'+logo+'<p>Sua sorte está nas asas certas.</p><button class="cta" id="start">'+play+(state.over?'Ver resultado':'Jogar agora')+'</button>'+'</article></section><h2>'+icon('M12 2q1 7-5 10l-1-4Q-2 22 12 22T12 2Z')+' Jogos em destaque</h2><div class="cards"><button class="card bird" id="open"><small>DESTAQUE</small><b>Fortune Vulture</b></button><button class="card plane" id="open-loss"><img src="assets/loss/aviao.webp" alt=""><small>NOVO</small><b>Avião do Loss</b></button>'+serasaMines.card+faliTrade.card+'</div>'
 function boardPlane(){
  if(faliTrade.blockOther()||resumePendingMines())return
  unlock()
  if(!state.over&&!state.welcome)return bonus(false,boardPlane)
  lossAirlines.open()
 }
 $('#open-loss').onclick=boardPlane
 $('#open-mines').onclick=()=>{if(!faliTrade.blockOther())serasaMines.open()}
 sac.mount()
 $('#open-fali').onclick=faliTrade.open
 $('#start').onclick=$('#open').onclick=()=>{unlock();state.welcome?enter():bonus(false,true)}
 if(!state.welcome)bonus(false)
}
$('#home').onclick=lobby
$('#restart-nav').onclick=restartSite
function bonus(bird,next=false){
 layer.innerHTML='<div class="shade"><section role="dialog" aria-modal="true" class="promo '+(bird?'purple':'')+'"><div class="art '+(bird?'bird':'gift')+'"></div><button class="close" aria-label="Fechar">'+closeIcon+'</button><article><h3>'+(bird?'PRESENTE DO PAI!':'BOAS-VINDAS À TUDONOSSO777!')+'</h3><h1>+ R$ 50,00</h1><p>'+(bird?'Toma mais 50. Tirei do dinheiro da pensão dos urubuzinhos.':'Toma 50 conto. A gente ia pagar o estagiário, mas ele pode esperar.')+'</p><button class="cta" id="claim">'+(bird?'VALEU, URUBU!':'RESGATAR BÔNUS')+arrow+'</button></article></section></div>'
 $('.close').onclick=()=>{if(bird)lobby();layer.innerHTML=''}
 $('#claim').onclick=()=>withCurrentWallet(()=>{unlock();audioBank.play(bird?'bonus-vulture':'bonus-confiabet');grant(bird?'bird':'welcome');header();layer.innerHTML='';celebrate();if(typeof next==='function')next();else if(next||bird)enter(bird)})
 $('#claim').focus({preventScroll:true})
}
const lineNames=['Horizontal superior','Horizontal central','Horizontal inferior','Diagonal descendente','Diagonal ascendente']
const symbolImage=({id,name})=>'<img src="symbols/'+id+'.webp" alt="'+name+'" draggable="false">'
function lineGraphic(index){
 const path=['M0 50H300','M0 150H300','M0 250H300','M0 0L300 300','M0 300L300 0'][index]
 return '<path d="'+path+'" vector-effect="non-scaling-stroke"/>'
}
function grid({board,wins,prize,stake}){
 const winningCells=new Set(wins.flatMap(win=>lines[win.index]))
 $('#grid').innerHTML=board.map((symbol,position)=>{
  const art=symbols[symbol]
  const win=prize>stake&&winningCells.has(position)
  return '<div class="reel '+(win?'win ':'')+art.id+'">'+symbolImage(art)+(win?'<span class="spark" aria-hidden="true"></span>':'')+'</div>'
 }).join('')+'<svg class="paylines" aria-hidden="true" viewBox="0 0 300 300" preserveAspectRatio="none">'+wins.map(win=>lineGraphic(win.index)).join('')+'</svg>'
 $('#grid').setAttribute('aria-label',wins.length?'Linhas premiadas: '+wins.map(win=>lineNames[win.index]).join(', '):'Grade de símbolos')
}
function payoutTable(stake){
 return '<p>Retorno bruto para uma rodada de <b>'+money(stake)+'</b> em créditos virtuais.</p>'+
 '<table><thead><tr><th>Símbolo</th><th>3 iguais</th><th>Retorno</th></tr></thead><tbody>'+
 symbols.map(symbol=>'<tr><th scope="row">'+symbolImage(symbol)+symbol.name+'</th><td>'+symbol.multiplier.toLocaleString('pt-BR')+'×</td><td>'+
 money(Math.round(cents(stake)*symbol.multiplier)/100)+'</td></tr>').join('')+'</tbody></table>'
}
function openPaytable(){
 const modal=$('#paytable')
 const stake=document.body.classList.contains('imperial')?reference:currentStake()
 modal.innerHTML='<header class="pay-heading"><h2>Tabela de pagamentos</h2><button aria-label="Fechar tabela">'+closeIcon+'</button></header>'+
 payoutTable(stake)+
 '<p>O <b>WILD</b> substitui qualquer símbolo comum na linha. Três WILD pagam <b>50×</b>. Cada linha premiada é contabilizada uma vez.</p>'+
 '<h3>Regras da simulação</h3><p>'+rulesText()+'</p>'+
 '<h3>5 linhas de pagamento</h3><ul>'+lineNames.map((name,index)=>
 '<li><svg aria-hidden="true" viewBox="0 0 300 300"><path class="mini-grid" d="M100 0V300M200 0V300M0 100H300M0 200H300"/>'+lineGraphic(index)+'</svg>'+name+'</li>').join('')+'</ul>'
 modal.querySelector('button').onclick=()=>modal.close()
 modal.showModal()
}
function rulesText(){
 if(state.flight && state.flight.phase!=='done'){
  return 'Sete giros grátis com referência de R$ 5. Os prêmios são somados ao concluir ou encerrar. Chances por posição independente: WILD 1%, coroa 2%, pena 4%, saco 12%, maço 47%, corrente 14%, coxa 20%.'
 }
 return 'A Revoada pode aparecer uma vez por sessão: 4% por acionamento manual ou 5% no automático. Se entrar, o acionamento é grátis. Nos giros pagos, a chance de lucro começa em 72% e cai 4 pontos por giro até 8%. Próximo giro pago: '+profitChance()+'%.'

}
let autoBatch=null,autoTimer
function stopAuto(){
 clearTimeout(autoTimer)
 autoBatch=null
 const button=$('#auto-spin')
 if(button)button.textContent='Auto'
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAuto()})
function nextAuto(){
 if(!autoBatch)return
 if(!autoBatch.left||state.over||document.hidden||state.balance<autoBatch.stake){stopAuto();return}
 state.bet=autoBatch.stake
 autoBatch.left--
 $('#auto-spin').textContent='Parar · '+autoBatch.left
 spin(true)
}
function setupAuto(){
 const button=$('#auto-spin'),dialog=$('#auto-settings'),form=dialog.querySelector('form')
 button.onclick=()=>{
  if(autoBatch){stopAuto();return}
  if(busy||state.over)return
  form.elements.amount.max=state.balance
  form.elements.amount.value=currentStake()
  dialog.showModal()
 }
 form.onsubmit=event=>{
  event.preventDefault()
  if(busy||state.over||!form.reportValidity())return
  autoBatch={left:Number(form.elements.quantity.value),stake:Number(form.elements.amount.value)}
  dialog.close()
  nextAuto()
 }
 dialog.querySelector('[data-close]').onclick=()=>dialog.close()
}
function controls(){
 const stake=currentStake()
 $('#stake').textContent=money(stake)
 $('#minus').disabled=busy||currentStake()<=1
 $('#minus-ten').disabled=$('#minus').disabled
 $('#plus').disabled=busy||currentStake()>=maxStake()
 $('#plus-ten').disabled=$('#plus').disabled
 $('#max-stake').disabled=$('#plus').disabled
 $('#auto-spin').disabled=!autoBatch&&(busy||state.over)
 $('#spin').disabled=busy||state.over
 $('#turbo').disabled=busy||state.over
 $('#pay-info').disabled=busy
}
const reactions = [
 ['stunned', 'sad', 'sympathetic'],
 ['laugh', 'bird', 'celebrating'],
 ['empty-purse', 'sympathetic', 'laugh']
]
function showReaction(result){
 const reaction = result
  ? reactions[result.group][(state.history.filter(round => round.group === result.group).length - 1) % 3]
  : 'bird'
 $('.stage .art').className = 'art ' + reaction
}
function motionButton(){
 const button=$('#motion')
 const paused=localStorage.getItem('confia-motion-paused')==='true'
 document.documentElement.classList.toggle('motion-paused',paused)
 button.textContent=paused?'Animar Urubu':'Pausar Urubu'
 button.onclick=()=>{
  localStorage.setItem('confia-motion-paused',String(!paused))
  motionButton()
 }
}
document.documentElement.classList.toggle('motion-paused',localStorage.getItem('confia-motion-paused')==='true')
function resumePendingMines(){
 if(!state.mines?.active)return false
 const modal=$('#pending-mines')
 modal.showModal()
 return true
}
$('#resume-fali').onclick=()=>{$('#fali-pending').close();faliTrade.open()}
$('#resume-mines').onclick=()=>{$('#pending-mines').close();serasaMines.open()}
function enter(afterBonus=false){
 if(faliTrade.blockOther()||resumePendingMines())return
 if(state.airline?.active){
  lossAirlines.watch()
  if(state.airline.active){
   const modal=$('#pending-flight')
   modal.querySelector('#take-switch').textContent='Retirar e abrir Fortune Vulture'
   modal.showModal()
   modal.querySelector('#take-switch').onclick=async()=>{await lossAirlines.checkFlight(true);modal.close();enter()}
   modal.querySelector('#resume-flight').onclick=()=>{modal.close();lossAirlines.open()}
   return
  }
 }
 document.title='Fortune Vulture • TudoNosso777'
 game=true;document.body.className='playing'
 if(state.over)return finish()
 const last=state.history.findLast(row=>!row.flight&&!row.airline&&!row.mines&&!row.fali)
 main.innerHTML='<section class="machine"><button class="back">‹ &nbsp; Voltar</button><button id="end-session">Encerrar sessão</button><button id="pay-info" aria-label="Tabela de pagamentos">i</button><dialog id="paytable" aria-label="Tabela de pagamentos"></dialog><div class="stage"><div class="art bird"></div>'+logo+'</div><div id="quote"><div class="bird-caption"><span>URUBU</span><span id="bird-outcome" role="status"></span><button id="bird-history-open" type="button" aria-label="Histórico das falas do Urubu" title="Histórico das falas do Urubu">'+icon('M21 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 15-4ZM9 11h.1m3 0h.1m3 0h.1')+'</button></div><p id="bird-line" aria-live="polite" aria-atomic="true"></p></div><div id="grid"></div><div class="bar"><div>Valor da rodada<div class="step"><button id="minus-ten" aria-label="Diminuir rodada em 10 créditos">−10</button><button id="minus" aria-label="Diminuir rodada em 5 créditos">−5</button><b id="stake"></b><button id="plus" aria-label="Aumentar rodada em 5 créditos">+5</button><button id="plus-ten" aria-label="Aumentar rodada em 10 créditos">+10</button><button id="max-stake" aria-label="Selecionar valor máximo da rodada">Máx.</button></div></div><div>Último retorno<b id="prize"></b></div></div><div class="spin-actions"><button class="cta" id="spin">'+icon('M4 10a8 8 0 1 1 1 7M4 4v6h6')+' <span>GIRAR</span></button><button id="turbo" aria-label="Modo turbo" title="Modo turbo">'+lightning+'</button></div><div class="extra-controls"><button id="auto-spin">Auto</button><button id="motion"></button></div><dialog id="auto-settings"><form><h3>Giros automáticos</h3><label>Quantidade (1 a 10)<input name="quantity" type="number" min="1" max="10" step="1" value="3" required></label><label>Valor por giro (R$)<input name="amount" type="number" min="0.01" step="0.01" required></label><p>A sequência para ao entrar na Revoada ou quando o saldo fica abaixo do valor escolhido.</p><button type="button" data-close>Cancelar</button><button class="cta">Iniciar</button></form></dialog></section>'
 motionButton()
 $('.back').onclick=lobby
 $('#end-session').onclick=()=>withCurrentWallet(()=>{
  stopAuto()
  if(!state.bird||state.over)return
  if(state.flight&&state.flight.phase!=='done')return revoada.end()
  stops.forEach(clearTimeout)
  if(busy){
   $('#grid').className=''
   grid(state.history.at(-1))
   busy=false
  }
  state.over=true
  pauseClock()
  save()
  audioBank.exit()
  header()
  finish()
 })
 startClock()
 $('#pay-info').onclick=openPaytable
 grid(last?.wins?last:{board:[0,2,3,4,1,6,2,5,4],wins:[]})
 showReaction(last)
 $('#bird-history-open').onclick=birdDialogue.history
 if(state.bird)birdDialogue.enter(Boolean(state.flight&&state.flight.phase!=='done'))
 else $('#bird-line').textContent=birdPhrases.welcome[0]
 $('#prize').textContent=money(last?.prize||0)
 function setStake(amount){
  state.bet=Math.max(1,Math.round(amount*100)/100)
  save()
  controls()

 }
 $('#minus').onclick=()=>setStake(currentStake()-5)
 $('#minus-ten').onclick=()=>setStake(currentStake()-10)
 $('#plus').onclick=()=>setStake(currentStake()+5)
 $('#plus-ten').onclick=()=>setStake(currentStake()+10)
 $('#max-stake').onclick=()=>setStake(maxStake())
 const turboButton=$('#turbo')
 turboButton.setAttribute('aria-pressed',String(turbo))
 turboButton.onclick=()=>{
  turbo=!turbo
  localStorage.setItem('confia-turbo',String(turbo))
  turboButton.setAttribute('aria-pressed',String(turbo))
 }
 setupAuto()
 $('#spin').onclick=()=>{if(!autoBatch)spin()}
 controls()
 if(state.flight&&state.flight.phase!=='done')return revoada.render()
 if(state.bird)audioBank.enter(afterBonus)
 if(!state.bird)bonus(true)
}
function showRoundResult(result){
 $('#grid').className=''
 grid(result)
 header()
 birdDialogue.settle(result)
 $('#prize').textContent=money(result.prize)
 showReaction(result)
 audioBank.result(result.prize,result.stake,state.over)
 if(result.prize>result.stake)celebrate()
 if(state.over){
  stopAuto()
  main.inert=true
  layer.innerHTML='<div class="shade blackout"><section role="status"><b>SALDO ZERADO!</b><h1>R$ 0,00</h1></section></div>'
  timer=setTimeout(()=>finish(true),1700)
 }
 else{
  busy=false
  controls()
  if(autoBatch)autoTimer=setTimeout(nextAuto,650)
 }
}
function spin(automatic=false){
 return withCurrentWallet(()=>spinOnCurrentWallet(automatic))
}
function spinOnCurrentWallet(automatic){
 if(busy||state.roundUntil>Date.now()||state.over||!state.bird||state.airline?.active||state.mines?.active||state.fali?.active)return
 unlock()
 if(state.flight&&state.flight.phase!=='done')return revoada.play()
 if(eligibleForFlight() && Math.random()*100<flightOdds[automatic?'auto':'manual']){
  stopAuto()
  beginFlight()
  revoada.reveal()
  return
 }
 busy=true
 controls()
 pauseClock()
 state.roundUntil=Date.now()+reelStopTimes[turbo?'turbo':'normal'].at(-1)
 const result=round()
 startClock()
 audioBank.spin(turbo)
 animateColumns(result,showRoundResult,false)
}
function animateColumns(result,complete,free){
 const gridElement=$('#grid')
 const cells=Array.from(gridElement.querySelectorAll('.reel'))
 const timings=free?flightStopTimes:reelStopTimes
 const durations=turbo?timings.turbo:timings.normal
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 birdDialogue.start()
 gridElement.querySelectorAll('.spark,.paylines,.drum').forEach(node=>node.remove())
 cells.forEach(cell=>cell.classList.remove('win','landed'))
 if(!free)$('.stage .art').className='art bird'
 const gap=parseFloat(getComputedStyle(gridElement).rowGap)
 gridElement.style.setProperty('--drum-gap',gap+'px')
 gridElement.className='drums-active'
 stops=durations.map((duration,column)=>{
  const positions=[column,column+3,column+6]
  const starting=positions.map(index=>cells[index].querySelector('img').outerHTML)
  const ending=result?positions.map(index=>symbolImage(symbols[result.board[index]])):starting
  const count=Math.max(3,Math.round(duration/(reduced?(turbo?120:240):(turbo?45:75))))
  const middle=Array.from({length:count-3},(_,i)=>symbolImage(symbols[(i+2*column)%symbols.length]))
  const drum=document.createElement('span')
  drum.className='drum'
  drum.style.gridArea='1 / '+(column+1)+' / 4 / '+(column+2)
  drum.setAttribute('aria-hidden','true')
  const belt=document.createElement('span')
  belt.className='drum-belt'
  const images=[...ending,...middle,...starting]
  belt.innerHTML=images.map(image=>'<span class="drum-slot">'+image+'</span>').join('')
  drum.append(belt)
  gridElement.append(drum)
  {
   const from='translate3d(0,calc(-'+(count*100/3)+'% - '+(count*gap/3)+'px),0)'
   belt.animate([{transform:from},{transform:'translate3d(0,0,0)'}],
    {duration,easing:'cubic-bezier(.35,0,.56,1)',fill:'both'})
   if(!reduced)drum.animate([{filter:'none'},{filter:'url(#drum-blur)',offset:.24},
    {filter:'url(#drum-blur)',offset:.75},{filter:'none'}],duration)
  }
  return setTimeout(()=>{
   positions.forEach((index,row)=>{cells[index].innerHTML=ending[row];cells[index].classList.add('landed')})
   drum.remove()
   audioBank.play(free?'gold-stop':'reel-stop',{rate:.91+.09*column,level:.84})
   if(column===2){
    gridElement.className=''
    stops=[]
    if(!free)audioBank.spinStop()
    complete(result)
   }
  },duration)
 })
}
const lesson='Aqui o dinheiro era fictício. Na vida real, o prejuízo poderia não ser.'
function balanceChart(stats){
 const values=stats.balances
 const last=values.length-1
 const peak=values.indexOf(stats.high)
 const x=i=>last?10+320*i/last:170
 const y=i=>125-110*values[i]/Math.max(stats.high,1)
 const points=values.map((v,i)=>x(i)+','+y(i)).join(' ')
 const plot=$('#evolution')
 plot.innerHTML=`<svg viewBox="0 0 340 138" aria-label="Saldo por rodada" role="img">
 <path stroke="#583864" d="M10 15H330M10 70H330M10 125H330"/>
 <polyline points="${points}" stroke="#c798fc" fill="none" stroke-width="3"/>
 <circle cx="${x(peak)}" cy="${y(peak)}" r="8" fill="#ffd75e"/>
 <circle cx="${x(last)}" cy="${y(last)}" r="5" fill="#69efbf"/>
 <circle id="cursor" r="9" fill="none" stroke="white" stroke-width="2"/></svg>
 <div class="row"><span>Pico · ${money(stats.high)}</span><span>Final · ${money(state.balance)}</span></div>
 <input type="range" aria-label="Explorar rodadas" min="0" max="${last}" value="${last}">
 <output></output>`
 const marker=state.history.findIndex(row=>row.flight)+1
 if(marker){
  plot.querySelector('svg').insertAdjacentHTML('beforeend','<path stroke="#ffbc40" stroke-dasharray="4 3" d="M'+x(marker)+' 5v128"/>')
  plot.insertAdjacentHTML('beforeend','<small style="color:#ffbc40">Linha dourada · Revoada do Milhão</small>')
 }
 const slider=plot.querySelector('input')
 function select(i){
  slider.value=i
  $('#cursor').setAttribute('cx',x(i))
  $('#cursor').setAttribute('cy',y(i))
  const row=state.history[i-1]
  plot.querySelector('output').textContent=row?.flight?'Revoada · '+money(row.prize)+' · Saldo '+money(row.balance):row?
   (row.airline?'Voo ':row.mines?'CPF Minado ':row.fali?'Operação FaliTrade ':'Rodada ')+(marker&&i>marker?i-1:i)+' · Saldo '+money(row.balance)+' · Usou '+money(row.stake)+' · Recebeu '+money(row.prize):
   'Início · '+money(stats.initial)
 }
 slider.oninput=()=>select(slider.valueAsNumber)
 plot.querySelector('svg').onpointerdown=event=>{
  const box=event.currentTarget.getBoundingClientRect()
  const fraction=((event.clientX-box.left)*340/box.width-10)/320
  select(Math.max(0,Math.min(last,Math.round(fraction*last))))
 }
 select(last)
}
function finish(reveal=false){
 birdDialogue.cancel()
 busy=false
 main.inert=true
 const stats=summary()
 const broke=state.balance===0
 const seconds=Math.floor(state.elapsed/1000)
 const duration=state.elapsed==null?'Indisponível':Math.floor(seconds/60)+' min '+seconds%60+' s'
 const count=state.history.filter(r=>!r.flight).length
 const highlights=[['Saldo inicial',money(stats.initial)],['Maior saldo',money(stats.high)],
 [stats.net<0?'Prejuízo líquido':stats.net>0?'Lucro líquido':'Resultado líquido',money(stats.net)],
 ['Rodadas pagas',count],[state.partialTime||state.airline?.count?'Tempo parcial':'Tempo de jogo',duration],['Menor saldo',money(stats.low)]]
 const details=[['Créditos utilizados',money(stats.used)],['Retornos brutos',money(stats.returned)],
 ['Maior retorno',money(stats.best)],['Vitórias',stats.wins],['Derrotas',stats.losses],['Empates',stats.ties],['Dinheiro real perdido',money(0)]]
 const f=state.flight
 details.unshift(['Giros grátis',f?.spins.length||0])
 if(f)details.unshift(['Antes da Revoada',money(f.before)],['Acumulado na Revoada',money(f.total)],['Após a Revoada',money(f.after)])
 const extraJoke=broke?birdDialogue.zero():''
 const joke=broke?`<div class="art laugh"></div><div class="bird-final"><strong>${birdFinalLine}</strong><p id="bird-final-extra"></p></div>
 <aside>🏆 CLT DO URUBU<small>Trabalhou de graça e ainda devolveu o salário.</small></aside>`:''
 layer.innerHTML=`<div class="shade"><section class="final report" role="dialog" aria-label="Resumo da sessão" tabindex="-1">
 <label>${broke?'SALDO ZERADO!':'SESSÃO ENCERRADA · SALDO FINAL'}</label><h1>${money(state.balance)}</h1>
 ${joke}<div id="numbers"><h2>Sua sessão</h2>
 <div class="metrics">${highlights.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')}</div>
 <h3>Evolução do saldo</h3><div id="evolution"></div>
 ${details.map(([k,v])=>'<div class="row">'+k+'<b>'+v+'</b></div>').join('')}
 <p>${broke?'Você começou querendo ganhar. Em algum momento, passou a querer recuperar?':'Você decidiu quando parar. Como se sentiria com esse resultado na vida real?'}</p>
 <section class="reflection"><h3>E se fosse dinheiro de verdade?</h3><p>${lesson}</p></section>
 <button class="cta" id="share">Compartilhar</button></div>
 <button class="return" id="result-bird-history">Histórico das falas</button><button class="return" id="result-home">Voltar ao início</button></section></div>`
 if(broke)birdDialogue.decorate($('#bird-final-extra'),extraJoke)
 $('#result-bird-history').onclick=birdDialogue.history
 balanceChart(stats)
 $('.report').focus({preventScroll:true})
 if(reveal){
  audioBank.finale()
  const award=$('.report aside')
  const numbers=$('#numbers')
  award.hidden=numbers.hidden=true
  timer=setTimeout(()=>{
   award.hidden=false
   timer=setTimeout(()=>{
    numbers.hidden=false
    $('.report').classList.add('serious')
    if(!document.hidden)numbers.scrollIntoView({block:'start'})
   },2100)
  },2100)
 }else $('.report').classList.add('serious')
 $('#result-home').onclick=lobby
 $('#share').onclick=share
}
async function share(){
 const c=document.createElement('canvas'),a=c.getContext('2d'),img=new Image()
 const brandIcon=new Image()
 c.width=800;c.height=1000
 img.src='art.png'
 brandIcon.src='assets/brand/icon-192.png'
 await Promise.all([img.decode(),brandIcon.decode()])
 a.fillStyle='#190935';a.fillRect(0,0,800,1000)
 const w=img.width/2
 a.drawImage(img,w,state.balance===0?w:0,w,w,140,20,520,520)
 a.textAlign='center'
 const broke=state.balance===0
 ;[broke?'CLT DO URUBU':'FORTUNE VULTURE',
 state.history.filter(r=>!r.flight).length+' rodadas • '+money(summary().initial)+' → '+money(state.balance),
 broke?'Trabalhei de graça e ainda devolvi o salário.':'Sessão encerrada por escolha do jogador.',
 'Aqui o dinheiro era fictício.','Na vida real, o prejuízo poderia não ser.'].forEach((s,i)=>{a.fillStyle=i===0?'gold':'white';a.font='bold '+(i?32:62)+'px Arial';a.fillText(s,400,600+i*69,755)})
 a.fillStyle='#0a1713'
 a.fillRect(0,920,800,80)
 a.drawImage(brandIcon,34,929,58,58)
 a.textAlign='left'
 a.font='bold 32px Arial'
 a.fillStyle='white'
 a.fillText('TudoNosso',108,969)
 const suffixX=108+a.measureText('TudoNosso').width
 a.fillStyle='#32ef98'
 a.fillText('777',suffixX,969)
 a.textAlign='right'
 a.font='bold 21px Arial'
 a.fillText('PARÓDIA',765,967)
 const file=new File([await new Promise(r=>c.toBlob(r))],broke?'CLT-do-Urubu.png':'Fortune-Vulture.png',{type:'image/png'})
 const preview=document.createElement('div')
 preview.className='shade'
 preview.innerHTML='<section class="preview"><img alt="Resultado da sessão"><a class="cta" download="CLT-do-Urubu.png">Salvar cartão</a><button class="return">Voltar ao resultado</button></section>'
 layer.append(preview)
 const url=URL.createObjectURL(file)
 preview.querySelector('a').download=file.name
 preview.querySelector('img').src=preview.querySelector('a').href=url
 preview.querySelector('.return').onclick=()=>{URL.revokeObjectURL(url);preview.remove()}
 try{if(navigator.canShare?.({files:[file]}))await navigator.share({files:[file]})}catch{}
}
window.onstorage=e=>{
 if(e.key!==key || localStorage.getItem(key)===walletRevision)return
 const previousSession=state.walletSession?.startedAt
 const openPage=document.body.className
 faliTrade.close(false)
 activeSince=null
 state=read()
 lobby()
 if(state.walletSession && state.walletSession.startedAt!==previousSession && !state.over){
  openGameAfterRecharge(openPage)
 }
}
function openGameAfterRecharge(page){
 if(page.includes('playing'))return enter()
 if(page==='loss-game')return lossAirlines.open()
 if(page==='mines-game')return serasaMines.open()
 if(page==='fali-game')return faliTrade.open()
}
lobby()
