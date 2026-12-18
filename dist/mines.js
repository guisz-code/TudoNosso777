// Show the saved bomb layout only after the round ends, whether by cash-out or mine.
// Never reveal unopened cells during a round, and never mutate the result.
function mineCellView(round, previous, index){
 const selected=!!(round||previous)?.safe.includes(index)
 if(selected)return {kind:'safe',selected:true,preview:false}
 if(round)return {kind:'closed',selected:false,preview:false}
 if(previous?.bomb===index)return {kind:'trap',selected:true,preview:false}
 if(previous&&Array.isArray(previous.bombs)&&previous.bombs.length===previous.traps){
  return {kind:previous.bombs.includes(index)?'trap':'safe',selected:false,preview:true}
 }
 return {kind:'closed',selected:false,preview:false}
}
const serasaMines=(()=>{
 const operations=['Lava Jegue','CPF de Vidro','Planilha Final','Boleto Fantasma','CNPJ de Papelão','Maleta Voadora','Patrimônio Incompatível','Contador Sumido']
 const price=n=>money(n/100)
 const times=n=>n.toLocaleString('pt-BR',{minimumFractionDigits:2})+'×'
 const byId=id=>$('#mine-'+id)
 let cells=[],dialogue
 const art='<img src="assets/mines/jegue.webp" alt="Jegue das InfoCC de terno e óculos escuros" width="640" height="640">'
 const card='<button class="card mine-card" id="open-mines" aria-label="CPF Minado">'+art+'<small>NOVO</small><b>CPF Minado</b></button>'
 const safeIcon='<img class="mine-symbol" src="assets/mines/maleta.webp" alt="" width="256" height="256" draggable="false" aria-hidden="true">'
 const riskIcon='<img class="mine-symbol" src="assets/mines/boleto-bomba.webp" alt="" width="256" height="256" draggable="false" aria-hidden="true">'

 function update(){
  const session=state.mines
  const round=session?.active
  const previous=session?.last
  const display=round||previous
  const index=session?.history.length||0
  const hits=display?.safe.length||0
  const factor=display?minesMultiplier(display.traps,hits):1
  byId('factor').textContent=times(factor)
  byId('return').textContent=price(round&&hits?Math.round(round.stake*factor):previous?.prize||0)
  byId('stake').textContent=price(display?.stake||0)
  byId('count').textContent=round?hits+' de '+(minesSize-round.traps)+' seguras · '+minesDifficulties[minesCounts.indexOf(round.traps)]+' ('+round.traps+(round.traps===1?' armadilha)':' armadilhas)'):previous?(previous.bomb!==null?'Rodada encerrada · Bloqueio':'Patrimônio salvo · '+hits+(hits===1?' escolhida':' escolhidas')):'25 quadrados • 5 × 5'
  const finished=state.over&&state.balance===0
  const page=byId('page')
  page.classList.toggle('bankrupt',finished)
  page.classList.toggle('is-round-active',!!round)
  byId('field').disabled=!!round||state.over
  byId('amount').max=state.balance
  byId('start').hidden=!!round||state.over
  byId('cash').hidden=!round
  byId('cash').disabled=!hits
  for(const [i,cell] of cells.entries()){
   const {kind,selected,preview}=mineCellView(round,previous,i)
   const ended=!round&&!!previous
   const caption=kind==='safe'?'Maleta da InfoCC · casa segura':kind==='trap'?'Boleto bomba vencido · mina':''
   cell.disabled=!round||selected
   cell.className=[kind==='safe'?'found':kind==='trap'?'trap':'',preview?'mine-unselected':'',ended&&selected?'mine-selected':''].filter(Boolean).join(' ')
   cell.innerHTML=kind==='safe'?safeIcon:kind==='trap'?riskIcon:'<span aria-hidden="true">+</span>'
   cell.setAttribute('aria-label','Quadrado '+(i+1)+(caption?' · '+caption:' · fechado')+(ended&&selected?' · selecionada':preview?' · não selecionada, revelada após a rodada':''))
  }
  const result=byId('result')
  result.className=previous?.bomb!=null?'mine-report blocked':'mine-report'
  result.hidden=!previous&&!state.over
  if(finished){
   result.innerHTML='<small>FALÊNCIA FICTÍCIA</small><h2>Parabéns! Você conseguiu falir até no dinheiro de mentira.</h2><strong>CLIENTE VITALÍCIO DO SERASA</strong><p>'+lesson+'</p><p>Para recomeçar, use Reiniciar site na barra superior.</p>'
  }else if(previous?.bomb!=null){
   result.innerHTML='<small>OPERAÇÃO FICTÍCIA</small><h2>Operação '+operations[(index-1)%operations.length]+'</h2><strong>PATRIMÔNIO BLOQUEADO</strong><p>Perda de '+price(previous.stake)+' · Multiplicador final '+times(previous.factor)+'</p><p>Planilha comprometedora localizada. O contador visualizou a mensagem e não respondeu.</p>'
  }else if(previous){
   result.innerHTML='<h2>Patrimônio salvo</h2><p>Você resgatou '+price(previous.prize)+' a '+times(previous.factor)+'.</p>'
  }else if(state.over)result.textContent='Sessão encerrada. Use Reiniciar site na barra superior.'
  byId('history').innerHTML=(session?.history||[]).slice(0,8).map(row=>'<li><span>'+(row.bomb===null?'Resgate':'Bloqueio')+' · '+times(row.factor)+'</span><b>'+price(row.bomb===null?row.prize:row.stake)+'</b></li>').join('')||'<li>Sem rodadas registradas.</li>'
  byId('awards').textContent=session?.awards.join(' · ')||'Nenhuma conquista ainda.'
  header()
 }

 function changeRound(action){
  const gamePage=byId('page')
  const sessionId=state.walletSession?.startedAt
  const previous=JSON.stringify(state.mines?.active||null)
  const apply=()=>{
   if(byId('page')!==gamePage)return
   const latest=read()
   if(latest.walletSession?.startedAt!==sessionId || JSON.stringify(latest.mines?.active||null)!==previous){
    state=latest
    open()
    return
   }
   state=latest
   action()
  }
  withWalletLock(apply)
 }

 function feedback(result,automatic=false){
  let cashStreak=0
  for(const row of state.mines.history){
   if(row.bomb!==null)break
   cashStreak++
  }
  dialogue.say('result',{hits:result.safe.length,factor:result.factor,balance:state.balance,
   stake:result.stake,bomb:result.bomb,automatic,cashStreak})
  if(result.bomb===null)audioBank.play('mines-cash')
  else{
   audioBank.play('mines-stamp')
   audioBank.play('mines-radio',{delay:.18})
   audioBank.play('mines-siren',{delay:.38})
  }
  if(state.over){
   audioBank.exit()
   audioBank.play('mines-end')
  }
  update()
  byId('result').focus({preventScroll:true})
 }

 function open(){
  unlock()
  if(!state.over&&!state.welcome)return bonus(false,open)
  if(state.airline?.active){
   lossAirlines.watch()
   if(state.airline.active){
    const dialog=$('#pending-flight')
    dialog.querySelector('#take-switch').textContent='Retirar e abrir CPF Minado'
    dialog.querySelector('#take-switch').onclick=async()=>{await lossAirlines.checkFlight(true);dialog.close();open()}
    dialog.querySelector('#resume-flight').onclick=()=>{dialog.close();lossAirlines.open()}
    dialog.showModal()
    return
   }
  }
  document.body.className='mines-game'
  document.title='CPF Minado • TudoNosso777'
  main.inert=false
  main.innerHTML=`<section class="mine-page" id="mine-page"><nav><button id="mine-back" aria-label="Voltar aos jogos" title="Voltar aos jogos">‹ Jogos</button><button id="mine-info" aria-label="Como jogar" title="Como jogar">Como jogar</button></nav>
  <div class="mine-intro"><small>PARÓDIA • ESCRITÓRIO DO JEGUE</small><h1>CPF <em>Minado</em></h1><p>Clique com cuidado. Seu nome já não ajuda.</p></div>
  <div class="mine-layout"><div class="mine-desk">
   <div class="mine-stats"><div>Multiplicador<b id="mine-factor"></b></div><div>Retorno bruto<b id="mine-return"></b></div><div>Em risco<b id="mine-stake"></b></div></div>
   <p id="mine-count"></p><div id="mine-grid" role="group" aria-label="CPF Minado, grade de 25 quadrados"></div>
  </div><aside class="mine-aside"><div class="mine-portrait">${art}<div class="mine-dialogue">
   <div class="mine-dialogue-head"><b>Jegue das InfoCC</b><button id="mine-dialogue-open" type="button" title="Falas anteriores" aria-label="Histórico das falas do Jegue">${icon('M21 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 15-4ZM9 11h.1m3 0h.1m3 0h.1')}</button></div>
   <div class="mine-dialogue-role"><span>Autointitulado Diretor de Operações Confidenciais</span><span id="mine-mood"></span></div>
   <p id="mine-quote" aria-live="polite" aria-atomic="true"></p></div></div>
  <div class="mine-controls"><form id="mine-form"><fieldset id="mine-field"><label>Valor da rodada (R$)<input id="mine-amount" inputmode="decimal" type="number" min="0.01" step="0.01" required value="${Math.min(state.balance,(state.mines?.active?.stake??500)/100).toFixed(2)}"></label>
  <label>Dificuldade<select id="mine-level">${minesDifficulties.map((label,i)=>'<option value="'+minesCounts[i]+'">'+label+' · '+minesCounts[i]+'</option>').join('')}</select></label></fieldset>
  <button class="mine-action" id="mine-start">Iniciar rodada</button></form>
  <button class="mine-action" id="mine-cash">Resgatar patrimônio</button></div></aside></div>
  <section id="mine-result" tabindex="-1" aria-live="polite"></section>
  <div class="mine-record"><section><h2>Histórico da sessão</h2><ul id="mine-history"></ul></section><section><h2>Conquistas</h2><p id="mine-awards"></p></section></div>
  <footer>Paródia. Créditos fictícios. Sem vínculo com a Serasa ou a Polícia Federal.</footer>
  <dialog id="mine-dialogue-history" aria-labelledby="mine-dialogue-title"><div class="mine-dialogue-history-head"><h2 id="mine-dialogue-title">Falas do Jegue</h2><form method="dialog"><button aria-label="Fechar histórico">×</button></form></div><p>Últimas 10 falas anteriores.</p><ol></ol></dialog>
  <dialog id="mine-rules" class="pending-game"><h2>Como jogar</h2><p>Escolha o valor e o número de armadilhas. Encontre uma maleta para liberar o resgate. Se achar uma armadilha, perde o valor da rodada. Ao descobrir todos os quadrados seguros, o resgate é automático.</p><p>O embaralhamento ocorre no início. O multiplicador é 98% do inverso da chance de sobreviver aos cliques, arredondado para baixo a duas casas e limitado a 1.000×. O retorno inclui o valor da rodada.</p><p>A rodada fica salva ao sair. Termine-a antes de jogar outro jogo.</p><form method="dialog"><button class="mine-action">Entendi</button></form></dialog></section>`
  dialogue=mountJegueDialogue(byId('page'),state.walletSession?.startedAt??null)
  const active=state.mines?.active
  if(state.over&&state.balance===0)dialogue.say('result',{balance:0})
  else if(active)dialogue.say('resume',{hits:active.safe.length,factor:minesMultiplier(active.traps,active.safe.length)})
  else dialogue.say('entry')
  const grid=byId('grid')
  cells=Array.from({length:minesSize},(_,i)=>{
   const cell=document.createElement('button')
   cell.onclick=()=>changeRound(()=>{
    const outcome=revealMines(i)
    if(!outcome)return
    if(outcome.result)return feedback(outcome.result,outcome.result.bomb===null)
    audioBank.play('mines-case')
    const active=state.mines.active
    dialogue.say('safe',{hits:active.safe.length,factor:minesMultiplier(active.traps,active.safe.length)})
    update()
   })
   grid.append(cell)
   return cell
  })
  byId('level').value=state.mines?.active?.traps||state.mines?.last?.traps||1
  byId('back').onclick=lobby
  byId('info').onclick=()=>byId('rules').showModal()
  byId('form').onsubmit=event=>{
   event.preventDefault()
   const stake=cents(byId('amount').valueAsNumber)
   const traps=Number(byId('level').value)
   changeRound(()=>{
    if(!startMines(stake,traps))return update()
    audioBank.play('mines-paper')
    dialogue.say('start')
    update()
    cells[0].focus({preventScroll:true})
   })
  }
  byId('cash').onclick=()=>changeRound(()=>{
   const result=finishMines()
   if(result)feedback(result)
  })
  if(!state.over)audioBank.minesMusic()
  update()
  window.scrollTo(0,0)
 }
 return {open,card}
})()
