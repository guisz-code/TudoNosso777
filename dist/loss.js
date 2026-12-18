// Flight stakes are cents. The platform wallet is in reais.
const lossAirlines=(()=>{
 const maxFactor=3000
 let sky,dialogue
 const growthMs=5600
 const fresh=()=>({stake:500,count:0,history:[],active:null})
 const readSession=()=>state.airline??=fresh()
 const brl=value=>money(value/100)
 const factorText=value=>(value/100).toFixed(2).replace('.',',')+'×'
 const gross=(stake,factor)=>Math.round(stake*factor/100)
 let session,frame,view
 const priceAt=ms=>Math.floor(100*Math.exp(Math.max(0,ms)/growthMs))
 function drawLimit(){
  const random=crypto.getRandomValues(new Uint32Array(1))[0]/4294967296
  return Math.max(100,Math.floor(96/(1-random)))
 }
 function saveFlight(){
  save()
  header()
 }
 function exit(){
  if(!view)return
  cancelAnimationFrame(frame)
  sky.destroy()
  dialogue?.destroy()
  dialogue=null
  view=null
  document.title='TudoNosso777'
 }
 function showHistory(){
  const rows=session.history
  $('#loss-history').innerHTML=rows.length?rows.slice(0,5).map(r=>
   '<span class="'+(r.prize?'safe':'down')+'">'+(r.prize?'Retirou':'Caiu')+' <b>'+factorText(r.factor)+'</b></span>'
  ).join(''):'<span>Seu primeiro voo começa aqui.</span>'
  $('#loss-number').textContent='LA '+String((session.count||0)+1).padStart(3,'0')
 }
 function updateStake(){
  const amount=$('#loss-stake')
  const stake=Math.round(amount.valueAsNumber*100)
  const valid=amount.validity.valid && stake>0 && stake<=cents(state.balance)
  $('#loss-action').disabled=!valid
  $('#loss-feedback').textContent=valid?'Retire antes da queda.':'Escolha de R$ 0,01 até '+brl(cents(state.balance))+'.'
  if(valid)session.stake=stake
 }
 function ready(){
  const exhausted=state.over&&!session.active
  $('#loss-stake').max=cents(state.balance)/100
  $('#loss-stake').value=(Math.min(session.stake,cents(state.balance))/100).toFixed(2)
  $('#loss-fields').disabled=exhausted
  $('#loss-action').textContent=session.history.length?'Decolar de novo':'Decolar'
  $('#loss-action').hidden=exhausted
  $('#loss-action').disabled=exhausted
  $('#loss-feedback').textContent=exhausted?(state.balance?'Sessão encerrada.':lesson)+' Use Reiniciar site na barra superior.':'Retire antes da queda.'
  showHistory()
 }
 function settle(factor,success){
  const flight=session.active
  if(!flight)return
  cancelAnimationFrame(frame)
  const prize=success?gross(flight.stake,factor):0
  state.balance=(cents(state.balance)+prize)/100
  state.history.push({airline:true,stake:flight.stake/100,prize:prize/100,balance:state.balance,at:Date.now()})
  if(!state.balance&&state.flight&&state.flight.phase!=="done"&&state.flight.after==null)creditFlight()
  state.over=state.balance===0
  session.history.unshift({factor,stake:flight.stake,prize})
  session.history.length=Math.min(5,session.history.length)
  session.count=(session.count||0)+1
  session.active=null
  saveFlight()
  if(!view)return
  sky.finish(success)
  view.dataset.phase=success?'safe':'down'
  $('#loss-factor').textContent=factorText(factor)
  $('#loss-status').textContent=success?'Retirada confirmada':'O avião caiu!'
  dialogue.settle(factor,success,state.balance)
  $('#loss-receipt').textContent=success?'Retorno de '+brl(prize)+' · Lucro de '+brl(prize-flight.stake):'Perda de '+brl(flight.stake)
  audioBank.play(success?'loss-landing':'loss-fall')
  ready()
 }
 let pending
 function checkFlight(take=false){
  clearTimeout(pending)
  if(!state.airline?.active)return
  session=state.airline
  const flight=session.active
  const elapsed=Date.now()-flight.start
  const factor=priceAt(elapsed)
  const crashed=factor>=flight.limit && flight.limit<=maxFactor
  if(crashed||factor>=maxFactor||take){
   const end=crashed?flight.limit:Math.min(factor,maxFactor)
   const closing=withWalletLock(()=>{
    state=read()
    session=state.airline
    if(session?.active?.start!==flight.start)return
    settle(end,!crashed)
    if(!view)header()
   })
   return take?closing:undefined
  }
  return {factor,elapsed}
 }
 function watch(){
  const current=checkFlight()
  if(!current)return
  const end=growthMs*Math.log(Math.min(session.active.limit,maxFactor)/100)
  pending=setTimeout(()=>{if(!view){watch();if(!session.active)lobby()}},Math.max(10,end-current.elapsed+5))
 }
 function tick(take=false){
  if(!view)return
  const current=checkFlight(take)
  if(!current)return
  const {factor,elapsed}=current
  $('#loss-factor').textContent=factorText(factor)
  $('#loss-action').textContent='Retirar '+brl(gross(session.active.stake,factor))
  sky.render(elapsed)
  dialogue.airborne(factor,elapsed)
  frame=requestAnimationFrame(()=>tick())
 }
 function fly(){
  sky.start()
  view.dataset.phase='air'
  $('#loss-stake').value=(session.active.stake/100).toFixed(2)
  $('#loss-status').textContent='Em voo'
  $('#loss-fields').disabled=true
  $('#loss-receipt').textContent=''
  $('#loss-feedback').textContent='O voo continua se você sair.'
  dialogue.launch()
  audioBank.play('loss-launch')
  tick()
 }
 function action(){
  if(session.active){
   $('#loss-action').disabled=true
   return tick(true)
  }
  return withCurrentWallet(launch)
 }
 function launch(){
  if(state.roundUntil>Date.now()||state.over||!state.balance||state.airline?.active||state.mines?.active||state.fali?.active||!view)return
  updateStake()
  if($('#loss-action').disabled)return
  session.active={stake:session.stake,start:Date.now(),limit:drawLimit()}
  state.balance=(cents(state.balance)-session.stake)/100
  saveFlight()
  fly()
 }
 function open(){
  exit()
  session=readSession()
  layer.innerHTML=''
  main.inert=false
  document.body.className='loss-game'
  document.title='Avião do Loss • TudoNosso777'
  main.innerHTML=`
   <section class="loss">
    <div class="loss-nav">
     <button class="back">${icon('M14 6l-6 6 6 6')} Jogos</button>
     <button id="loss-rules">${icon('M12 11v6m0-10v1M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0')} Como jogar</button>
    </div>
    <div class="loss-brand">
     <h1>Avião do <em>Loss</em></h1>
     <p>Seu dinheiro voa. O avião a gente não garante.</p>
    </div>
    <div class="loss-layout">
     <div class="loss-flight-view">
     <section class="sky" aria-label="Voo da Loss Airlines">
      <div class="loss-sign">LOSS AIRLINES</div><span id="loss-number"></span>
      <div class="loss-board"><div id="loss-status">Na pista</div><b id="loss-factor">1,00×</b>
       <div id="loss-receipt" role="status"></div></div>
      <canvas id="loss-sky" aria-label="Avião de papel da Loss Airlines"></canvas>
      <img hidden id="loss-paper" src="assets/loss/aviao.webp" alt="">
     </section>
     <section class="urubaldo-dialogue" aria-label="Falas do comandante">
      <img src="assets/loss/urubaldo.webp" alt="Comandante Urubaldo com seu café">
      <div class="urubaldo-message">
       <div class="urubaldo-meta"><b>Comandante Urubaldo</b><span class="urubaldo-meta-actions"><small id="loss-dialogue-context"></small><button id="urubaldo-history-open" type="button" aria-label="Histórico das falas do Urubaldo" title="Histórico das falas do Urubaldo">${icon('M21 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 15-4ZM9 11h.1m3 0h.1m3 0h.1')}</button></span></div>
       <p id="loss-joke" aria-live="polite" aria-atomic="true"></p>
      </div>
     </section>
     </div>
     <div class="boarding">
      <div class="boarding-title">${icon(marks.plane)} Cartão de embarque</div>
      <fieldset id="loss-fields">
       <label for="loss-stake">Valor do voo</label>
       <div class="loss-input"><span>R$</span><input id="loss-stake" type="number" required min="0.01" step="0.01" inputmode="decimal"></div>
       <div class="loss-presets">${[5,10,20,50].map(v=>'<button data-price="'+v+'">R$ '+v+'</button>').join('')}</div>
      </fieldset>
      <div class="ticket-seam"></div>
      <button id="loss-action">Decolar</button><div id="loss-feedback"></div>
      <h2>Últimos voos</h2><div id="loss-history"></div>
     </div>
    </div>
    <dialog id="urubaldo-history" aria-labelledby="urubaldo-history-title"><div class="urubaldo-history-head"><h2 id="urubaldo-history-title">Falas do Urubaldo</h2><form method="dialog"><button aria-label="Fechar histórico">×</button></form></div><p>Últimas 10 falas anteriores.</p><ol></ol></dialog>
    <dialog id="loss-help" aria-label="Como jogar Avião do Loss">
     <h2>Como jogar</h2>
     <p>Escolha o valor e toque em <b>Decolar</b>. O valor sai do saldo quando o voo começa. Toque em <b>Retirar</b> antes da queda para receber o valor multiplicado. Se o avião cair primeiro, você perde o valor do voo.</p>
     <p>O ponto de queda é sorteado na decolagem, independentemente do saldo. A chance de ultrapassar 2× é cerca de 48% e a de ultrapassar 5× é cerca de 19%. Pode cair já em 1×. Ao ultrapassar 30×, a retirada é automática em 30×.</p>
     <p>O relógio continua mesmo fora da página. O saldo fictício é compartilhado com o Fortune Vulture.</p>
     <button class="cta">Entendi</button>
    </dialog>
   </section>`
  view=$('.loss')
  sky=createSky($('#loss-sky'),$('#loss-paper'))
  dialogue=mountUrubaldo($('.urubaldo-dialogue'),state.walletSession?.startedAt??null)
  dialogue.enter(state.balance,Boolean(session.active))
  $('.loss-nav .back').onclick=lobby
  $('#loss-rules').onclick=()=>$('#loss-help').showModal()
  $('#loss-help button').onclick=()=>$('#loss-help').close()
  $('#loss-action').onclick=action
  $('#loss-stake').oninput=updateStake
  view.querySelectorAll('[data-price]').forEach(button=>button.onclick=()=>{
   $('#loss-stake').value=(Math.min(cents(state.balance),100*Number(button.dataset.price))/100).toFixed(2)
   updateStake()
  })
  header()
  ready()
  if(session.active)fly()
  window.scrollTo(0,0)
 }
 return {open,exit,watch,checkFlight}
})()
