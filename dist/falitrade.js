// Dialogue history is presentation-only, independent of the shared wallet and market.
function createFaliDialogueHistory(sessionId,storage){
 const key='tudonosso-fali-dialogue-v1'
 let entries=[]
 try{
  const saved=JSON.parse(storage?.getItem(key)??'null')
  if(saved?.sessionId===sessionId&&Array.isArray(saved.entries)){
   entries=saved.entries.filter(item=>typeof item?.text==='string'&&typeof item?.category==='string'&&Number.isFinite(item.at)).slice(-11)
  }
 }catch{}
 return {
  record(text,category,at=Date.now()){
   if(entries.at(-1)?.text===text&&entries.at(-1)?.category===category)return
   entries.push({text,category,at})
   entries=entries.slice(-11)
   try{storage?.setItem(key,JSON.stringify({sessionId,entries}))}catch{}
  },
  previous(){return entries.slice(0,-1).reverse().map(item=>({...item}))}
 }
}
const faliTrade=(()=>{
 const art='<img src="assets/falitrade/mico.webp?v=2" alt="Mico Trader de roupão preto estampado com bananas, óculos Juliete e copo de uísque de banana" width="800" height="800">'
 const mark='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m3 5 6 5 4-2 7 9m-6 0h6v-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
 const bankruptcyArt='<span class="fali-bankruptcy-portraits">'+art+'<img src="assets/falitrade/mico-falencia.webp?v=2" alt="Mico Trader de roupão de bananas dando risada"></span>'
 const card='<button class="card fali-card" id="open-fali">'+art+'<small>NOVO</small><b>FaliTrade</b></button>'
 const f=id=>document.getElementById('fali-'+id)
 const credits=n=>money(n/100)
 const fmtDate=ms=>new Date(ms).toLocaleTimeString('pt-BR')
 const pick=(list,n)=>list[n%list.length]
 const quoteCursor={}
 function sayNext(group){
  const list=faliLines[group]
  const index=quoteCursor[group]??0
  quoteCursor[group]=index+1
  say(pick(list,index),group)
 }
 const seconds=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
 const outcomeLabels={win:'Acerto',loss:'Erro',tie:'Empate'}
 let coin=0,frame=0,zoom=0,offset=0,baseTime=null,paintedAt=0,shownTick=null,story=-1,lastQuote=0
 let deadline
 let destroyed=true
 let dialogueHistory=null
 const dialogueLabels={welcome:"Entrada",win:"Acerto",loss:"Erro",tie:"Empate",coach:"Comentário",coin:"Ativo"}
 const pending=()=>!!state.fali?.active
 function mutate(action){
  const view=f('terminal')
  const sessionId=state.walletSession?.startedAt
  const expected=state.fali?.active?.start??null
  const run=()=>{
   if(view&&f('terminal')!==view)return
   state=read()
   if(state.walletSession?.startedAt!==sessionId || (state.fali?.active?.start??null)!==expected){refresh();return}
   action()
  }
  withWalletLock(run)
 }
 function watch(){
  clearTimeout(deadline)
  if(!pending())return
  const due=state.fali.active.end*faliTickMs
  if(Date.now()>=due){
   withWalletLock(()=>{state=read();faliSettle();header()})
   return
  }
  deadline=setTimeout(()=>{
   if(destroyed)withWalletLock(()=>{state=read();faliSettle();header()})
  },Math.max(0,due-Date.now())+8)
 }
 function blockOther(){
  watch()
  if(!pending())return false
  f('pending').showModal()
  return true
 }
 function recordTime(){
  if(baseTime!==null){
   state=read()
   faliSession().time+=Math.max(0,Date.now()-baseTime)
   save()
  }
  baseTime=null
 }
 window.addEventListener('pagehide',recordTime)
 window.addEventListener('pageshow',()=>{if(!destroyed&&baseTime===null)baseTime=Date.now()})
 function close(record=true){
  if(record)recordTime()
  else baseTime=null
  cancelAnimationFrame(frame)
  destroyed=true
  f('pending').close()
  f('dialogue-history')?.close()
  watch()
 }
 function renderDialogueHistory(){
  const list=f('dialogue-list')
  list.replaceChildren()
  const items=dialogueHistory?.previous()??[]
  if(!items.length){
   const li=document.createElement('li')
   li.textContent='Ainda não há falas anteriores.'
   list.append(li)
  }
  for(const item of items){
   const li=document.createElement('li'),label=document.createElement('small'),quote=document.createElement('p')
   label.textContent=(dialogueLabels[item.category]??'Mico Trader')+' · '+fmtDate(item.at)
   quote.textContent=item.text
   li.append(label,quote);list.append(li)
  }
 }
 function say(line,category='coach'){
  const quote=f('quote'),portrait=f('portrait')
  quote.textContent='“'+line+'”'
  dialogueHistory?.record(line,category)
  lastQuote=Date.now()
  portrait.classList.remove('fali-speech-in')
  void portrait.offsetWidth
  portrait.classList.add('fali-speech-in')
  portrait.dataset.reaction=category
  if(f('dialogue-history')?.open)renderDialogueHistory()
 }
 function refresh(){
  if(destroyed||!f('terminal'))return
  const s=state.fali, op=s?.active
  if(op)coin=op.coin
  f('coins').value=coin
  const unavailable=!!op||state.over||!state.welcome
  f('coins').disabled=!!op
  f('stake').disabled=unavailable
  f('duration').disabled=unavailable
  f('stake').max=state.balance
  const stake=cents(f('stake').valueAsNumber)
  const valid=f('stake').validity.valid&&stake>0
  f('up').disabled=f('down').disabled=unavailable||!valid
  f('up').setAttribute('aria-pressed',String(op?.direction==='up'))
  f('down').setAttribute('aria-pressed',String(op?.direction==='down'))
  const shown=op?.stake??(valid?stake:0)
  f('risk').textContent=credits(shown)
  f('potential').textContent=credits(Math.floor(shown*faliPot/100))
  f('profit').textContent=credits(Math.floor(shown*faliPot/100)-shown)
  f('entry').textContent=op?faliPriceLabel(op.entry):'—'
  f('name').textContent=faliCoins[coin][0]+' / '+faliCoins[coin][1]
  f('tagline').textContent=faliCoins[coin][2]
  f('selected-icon').src='assets/falitrade/'+faliCoins[coin][1]+'.svg'
  const rows=s?.rows||[]
  f('history').innerHTML=rows.length?rows.slice(-24).reverse().map(r=>'<li><b>'+faliCoins[r.coin][1]+' · '+(r.direction==='up'?'Alta':'Baixa')+'</b><span>'+outcomeLabels[r.outcome]+' · '+credits(r.prize-r.stake)+'</span></li>').join(''):'<li>Até agora, nenhuma operação registrada. O Mico está esperando seu primeiro grande momento!</li>'
  f('awards').innerHTML=s?.awards.length?s.awards.map(name=>'<li><b>'+name+'</b><span>'+faliAwards[name]+'</span></li>').join(''):'<li>Nenhuma conquista ainda. Até o sucesso precisa de um começo!</li>'
  f('status').dataset.ready=String(!op&&!state.over&&state.welcome)
  f('countdown').hidden=!op
  f('order').dataset.active=String(Boolean(op))
  f('status').textContent=op?'Operação aberta · '+(op.direction==='up'?'Alta':'Baixa'):state.over?'Sessão encerrada':!state.welcome?'Resgate o bônus de boas-vindas na página inicial.':'Pregão aberto'
  shownTick=null
  header()
 }
 function result(row){
  if(!row)return
  f('message').textContent=outcomeLabels[row.outcome]+' · Entrada '+faliPriceLabel(row.entry)+' · Fechamento '+faliPriceLabel(row.closing)+' · Resultado '+credits(row.prize-row.stake)
  const tone=row.outcome
  f('message').dataset.tone=tone
  f('portrait').dataset.reaction=tone
  sayNext(tone)
  audioBank.play('fali-close')
  if(row.prize>row.stake)audioBank.play('fali-win',{delay:.15})
  if(tone==='loss')audioBank.play('fali-loss',{delay:.15})
  if(state.over&&state.balance===0){
   audioBank.exit()
   audioBank.play('fali-stamp')
   audioBank.play('fali-laugh',{delay:.65})
   audioBank.play('fali-end',{delay:1.15})
   f('dialogue-history')?.close()
   report(true)
  }
 }
 function update(now){
  const time=Date.now()
  const s=state.fali
  const op=s?.active
  if(op&&faliClockTick(time)>=op.end)mutate(()=>{
   const row=faliSettle()
   refresh()
   result(row)
  })
  const ms=s?.frozen==null?time:s.frozen*faliTickMs
  const tick=faliClockTick(ms)
  if(tick!==shownTick){
   shownTick=tick
   f('clock').textContent=fmtDate(ms)
   f('remaining').textContent=op?seconds(Math.max(0,Math.ceil((op.end*faliTickMs-time)/1000))):'—'
   f('price').textContent=faliPriceLabel(faliPrice(coin,tick))
   for(let i=0;i<faliCoins.length;i++){
    const value=faliPrice(i,tick)
    const change=(value/faliPrice(i,tick-120)-1)*100
    const el=f('live-'+i)
    el.textContent=faliPriceLabel(value)+' · '+(change>0?'+':'')+change.toFixed(2).replace('.',',')+'%'
    el.dataset.tone=change>=0?'win':'loss'
   }
   const nextStory=Math.floor(tick/44)
   if(nextStory!==story){
    if(story>=0&&!state.over)audioBank.play('fali-news',{level:.33})
    story=nextStory
    const selected=pick(faliEvents,story)
    f('event').textContent=selected[0]+' · '+selected[1]
    const lostCar=selected[0]==='Porsche Reintegrada'
    f('event').dataset.car=String(lostCar)
    if(lostCar&&!op&&!state.over&&!s?.awards.includes('Porsche de Locadora')){
     mutate(()=>{faliAward(faliSession(),'Porsche de Locadora');save();refresh()})
    }
    if(!op&&!state.over&&lastQuote&&time-lastQuote>=18000)sayNext('coach')
   }
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  if((now-paintedAt>(reduced?450:60))&&(!document.hidden)){
   const chart=f('chart')
   const candles=Math.max(12,Math.min(62,faliDefaultCandles(chart)+zoom))
   paintFaliChart(chart,coin,ms,candles,offset,op,s?.rows.slice(-30)||[])
   paintedAt=now
  }
  frame=requestAnimationFrame(update)
 }
 function report(bankrupt=false){
  const s=faliSession()
  const rows=s.rows
  const initial=s.initial??state.balance
  const start=initial
  const end=state.balance+(s.active?.stake||0)/100
  const values=[start,...rows.flatMap(r=>[r.before,r.balance]),end]
  const high=Math.max(...values)
  const playTime=s.time+(baseTime===null?0:Math.max(0,Date.now()-baseTime))
  const min=Math.min(...values)
  const points=values.map((v,i)=>[10+300*i/Math.max(1,values.length-1),70-59*(v-min)/Math.max(1,high-min)].join(',')).join(' ')
  const hits=rows.filter(r=>r.outcome==='win').length
  const misses=rows.filter(r=>r.outcome==='loss').length
  const used=rows.reduce((a,r)=>a+r.stake,0)
  const returned=rows.reduce((a,r)=>a+r.prize,0)
  const stats=[['Saldo inicial',money(start)],['Saldo global',money(state.balance)],['Maior saldo observado',money(high)],['Total comprometido',credits(used+(s.active?.stake||0))],['Total retornado',credits(returned)],['Resultado líquido das operações encerradas',credits(returned-used)],['Operações encerradas',rows.length],['Acertos',hits],['Erros',misses],['Empates',rows.length-hits-misses],['Taxa de acertos',rows.length?(100*hits/rows.length).toFixed(1).replace('.',',')+'%':'—'],['Tempo de utilização',seconds(Math.floor(playTime/1000))]]
  const dialog=f('report')
  dialog.classList.toggle('is-bankrupt',bankrupt)
  f('report-body').innerHTML=(bankrupt?`<div class="fali-stamp">FALÊNCIA DECRETADA</div><h2>PARABÉNS! VOCÊ ALCANÇOU A LIBERDADE FINANCEIRA REVERSA!</h2><div class="fali-graduated">${bankruptcyArt}<b>CERTIFICADO DE ESPECIALISTA EM SUMIÇO DE PATRIMÔNIO</b><p>Você entrou com mentalidade de milionário e saiu com uma palestra motivacional sobre superação.</p><p>${pick(faliLines.ending,rows.length)}</p></div>`:'<h2>Relatório da FaliTrade</h2>')+
   '<dl class="fali-report-grid">'+stats.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl><h3>Evolução do saldo</h3><svg viewBox="0 0 320 80" role="img" aria-label="Evolução do saldo ao longo das operações"><polyline points="'+points+'" fill="none" stroke="#00d084" stroke-width="2"/></svg>'+
   '<h3>O Mico mostra os resultados. Mas será que mostra tudo?</h3><p>Na internet, todo mundo parece milionário. Tem carro de luxo, relógio caro, viagens e prints de resultados impressionantes. Mas uma foto bonita não prova competência, e uma promessa de lucro não elimina os riscos.</p><p>Um curso não garante resultados. Uma estratégia não elimina perdas. E ninguém consegue prever o mercado com certeza.</p><p>Não confunda ostentação com conhecimento. Não confunda confiança com competência.</p><p><strong>Aqui o dinheiro era fictício. Na vida real, o prejuízo poderia não ser.</strong></p>'
  if(!dialog.open)dialog.showModal()
 }
 function open(){
  if(resumePendingMines())return
  lossAirlines.watch()
  if(state.airline?.active){
   const dialog=$('#pending-flight')
   dialog.querySelector('#take-switch').textContent='Retirar e abrir FaliTrade'
   dialog.querySelector('#take-switch').onclick=async()=>{await lossAirlines.checkFlight(true);dialog.close();open()}
   dialog.querySelector('#resume-flight').onclick=()=>{dialog.close();lossAirlines.open()}
   dialog.showModal()
   return
  }
  if(!destroyed)return
  unlock()
  clearTimeout(deadline)
  destroyed=false
  baseTime=Date.now()
  story=-1;shownTick=null;offset=0
  const s=state.fali
  let speechStorage
  try{speechStorage=window.sessionStorage}catch{}
  dialogueHistory=createFaliDialogueHistory(String(state.walletSession?.startedAt??'initial'),speechStorage)
  coin=s?.active?.coin??s?.rows.at(-1)?.coin??coin
  document.body.className='fali-game'
  document.title='FaliTrade • TudoNosso777'
  main.inert=false
  main.innerHTML=`<section id="fali-terminal">
  <div class="fali-heading">
   <div class="fali-title"><h1>${mark}Fali<strong>Trade</strong></h1><p>Sua liberdade financeira começa aqui. A minha começou vendendo curso.</p></div>
   <div class="fali-clock">PREGÃO ABERTO <time id="fali-clock"></time></div>
   <nav class="fali-top" aria-label="Navegação da FaliTrade"><button id="fali-back">‹ Jogos</button><button id="fali-report-open">Relatório<span> da sessão</span></button></nav>
  </div>
  <div class="fali-layout">
   <figure id="fali-portrait" aria-label="Falas do Mico Trader">
    <div class="fali-portrait-art">${art}</div>
    <figcaption>
     <div class="fali-dialogue-head"><strong>Mico Trader</strong><button type="button" id="fali-dialogue-open" title="Falas anteriores" aria-label="Ver as últimas 10 falas do Mico" aria-haspopup="dialog"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 11a8 8 0 0 1-8 8H4l2-4a8 8 0 1 1 15-4ZM9 11h.1m3 0h.1m3 0h.1"/></svg></button></div>
     <p id="fali-quote" aria-live="polite" aria-atomic="true"></p>
    </figcaption>
   </figure>
   <aside class="fali-panel fali-markets"><h2>Mercado <small>Variação em 1 min</small></h2>
    <ul>${faliCoins.map(([name,ticker],i)=>'<li><button data-coin="'+i+'" type="button"><img width="34" height="34" src="assets/falitrade/'+ticker+'.svg" alt=""><span><b>'+name+'</b><small>'+ticker+'</small></span><strong id="fali-live-'+i+'"></strong></button></li>').join('')}</ul>
   </aside>
   <section class="fali-panel fali-graph" aria-label="Cotação do ativo">
    <label class="fali-symbol"><span>Ativo</span><select id="fali-coins">${faliCoins.map(([name,ticker],i)=>'<option value="'+i+'">'+name+' · '+ticker+'</option>').join('')}</select></label>
    <div class="fali-market-head"><img width="46" height="46" id="fali-selected-icon" alt=""><div><h2 id="fali-name"></h2><p id="fali-tagline"></p></div><b id="fali-price"></b></div>
    <canvas id="fali-chart" aria-label="Gráfico de velas com histórico de cotação, escala de tempo e marcadores das operações" role="img"></canvas>
    <div class="fali-chart-actions" role="group" aria-label="Controles do gráfico"><button id="fali-earlier" aria-label="Ver velas anteriores">‹</button><button id="fali-later" aria-label="Avançar histórico">›</button><button id="fali-zoom-out" aria-label="Diminuir zoom">−</button><button id="fali-zoom-in" aria-label="Aumentar zoom">+</button><button id="fali-now">Agora</button><span>Velas de 5 s</span></div>
   </section>
   <section id="fali-order" class="fali-panel fali-order" aria-labelledby="fali-order-title">
    <div class="fali-order-head"><h2 id="fali-order-title">Operação</h2><div id="fali-countdown" hidden><span>Tempo restante</span> <b id="fali-remaining">—</b></div></div>
    <p id="fali-status" aria-live="polite"></p>
    <div class="fali-fields"><label>Valor (R$)<input id="fali-stake" type="number" inputmode="decimal" min="0.01" max="${state.balance}" step="0.01" required value="${Math.min(state.balance,5).toFixed(2)}"></label>
    <label>Duração<select id="fali-duration"><option value="15">15 segundos</option><option value="30" selected>30 segundos</option><option value="60">1 minuto</option><option value="120">2 minutos</option></select></label></div>
    <div class="fali-buttons"><button id="fali-up">▲ VAI SUBIR</button><button id="fali-down">▼ VAI CAIR</button></div>
    <p id="fali-message" role="status"></p>
    <dl class="fali-numbers"><div><dt>Valor da operação</dt><dd id="fali-risk"></dd></div><div><dt>Retorno total possível</dt><dd id="fali-potential"></dd></div><div><dt>Lucro se acertar</dt><dd id="fali-profit"></dd></div><div class="fali-entry"><dt>Preço de entrada</dt><dd id="fali-entry">—</dd></div></dl>
   </section>
  </div>
  <div class="fali-extras">
   <details class="fali-panel" open><summary>FaliNews</summary><small>Notícias quentes, análises duvidosas e especialistas muito confiantes.</small><p id="fali-headline"></p><div class="fali-event"><span id="fali-event"></span><svg viewBox="0 0 56 30" aria-hidden="true"><path d="M4 20h48l-5-8-9-1-5-7H19l-7 9-7 2Z" fill="#ff4057"/><circle cx="16" cy="22" r="5" fill="#c3cad5"/><circle cx="43" cy="22" r="5" fill="#c3cad5"/></svg></div><details><summary>O que está acontecendo no mercado?</summary><ul>${faliCoins.map(c=>'<li>'+c[4]+'</li>').join('')}${faliNews.map(line=>'<li>'+line+'</li>').join('')}</ul></details></details>
   <details class="fali-panel"><summary>Histórico de operações</summary><ul id="fali-history"></ul></details>
   <details class="fali-panel"><summary>Mentoria do Zero ao Nada</summary><p>Você está cansado de trabalhar, estudar e pagar boleto? Então chegou a hora de desenvolver sua mentalidade milionária! Aprenda com o Mico Trader, um especialista em resultados que prefere não mostrar todos os detalhes.</p><p>Mico Trader é um empresário, palestrante e especialista em liberdade financeira. Seu escritório fica no quarto da casa da mãe, sua Porsche é alugada e seu diploma foi impresso em papel de alta qualidade. Segundo ele, o importante é a mentalidade.</p><ol>${faliModules.map((line,i)=>'<li>Módulo '+(i+1)+' — '+line+'</li>').join('')}</ol><button class="fali-secondary" id="fali-course">QUERO FICAR MILIONÁRIO</button></details>
   <details class="fali-panel"><summary>Conquistas</summary><ul id="fali-awards"></ul></details>
   <details class="fali-panel"><summary>Como funciona o retorno</summary><p>Quando você acerta, uma operação de R$ 10 retorna R$ 18, sendo R$ 8 de lucro. Quando erra, perde os R$ 10 utilizados. Se a cotação terminar exatamente no mesmo preço da entrada, o valor retorna ao saldo.</p><p>Exemplo: em dez operações de R$ 10, cinco acertos geram R$ 40 de lucro e cinco erros representam R$ 50 em perdas. O resultado final é negativo em R$ 10.</p><p>Isso significa que acertar metade das operações não garante resultado positivo. O Mico pode discordar, mas a matemática não costuma aceitar mentoria.</p><p>Os preços são gerados por um modelo interno, independentemente das escolhas do jogador. Os resultados não representam previsões do mercado financeiro real.</p><p>O jogo compara a cotação registrada na entrada com a cotação no prazo escolhido. A interface pode levar até meio segundo para atualizar. Os retornos são arredondados para baixo em centavos.</p></details>
  </div>
  <footer>FaliTrade · Uma produção TudoNosso777</footer>
  <dialog class="fali-dialog" id="fali-dialogue-history" aria-labelledby="fali-dialogue-title">
   <div class="fali-history-head"><h2 id="fali-dialogue-title">Falas do Mico</h2><form method="dialog"><button aria-label="Fechar histórico">×</button></form></div>
   <p>Últimas 10 falas anteriores.</p><ol id="fali-dialogue-list"></ol>
  </dialog>
  <dialog class="fali-dialog" id="fali-certificate"><p>PARÓDIA · SEM VALIDADE PROFISSIONAL</p><h2>CERTIFICADO INTERNACIONAL DE ESPECIALISTA EM PORRA NENHUMA.</h2><p>Certificamos que você concluiu com excelência o treinamento mais rápido da internet e está oficialmente autorizado a falar com confiança sobre assuntos que ainda está tentando entender.</p><p>Mico Trader — PhD em Mindset Aplicado, formado pela Universidade da Minha Cabeça.</p><form method="dialog"><button class="fali-secondary">FECHAR</button></form></dialog>
  <dialog class="fali-dialog" id="fali-report"><div id="fali-report-body"></div><form method="dialog"><button class="fali-secondary">Voltar à FaliTrade</button></form></dialog>
  </section>`
  function choose(i){
   if(pending())return
   coin=i
   offset=0
   say(faliCoins[i][3],'coin')
   lastQuote=Date.now()
   audioBank.play('fali-coin',{level:.55})
   f('headline').textContent=faliCoins[i][4]
   refresh()
  }
  f('dialogue-open').onclick=()=>{
   renderDialogueHistory()
   f('dialogue-history').showModal()
  }
  f('coins').onchange=e=>choose(Number(e.target.value))
  main.querySelectorAll('[data-coin]').forEach(button=>button.onclick=()=>choose(Number(button.dataset.coin)))
  f('stake').oninput=refresh
  f('back').onclick=lobby
  f('report-open').onclick=()=>report(state.over&&s?.frozen!=null)
  f('earlier').onclick=()=>{offset=Math.min(850,offset+10)}
  f('later').onclick=()=>{offset=Math.max(0,offset-10)}
  function changeZoom(delta){
   const initial=faliDefaultCandles(f('chart'))
   zoom=Math.max(12,Math.min(62,initial+zoom+delta))-initial
  }
  f('zoom-out').onclick=()=>changeZoom(8)
  f('zoom-in').onclick=()=>changeZoom(-8)
  f('now').onclick=()=>{offset=0}
  f('course').onclick=()=>mutate(()=>{
   faliAward(faliSession(),'Coach Certificado')
   save()
   audioBank.play('fali-print')
   f('certificate').showModal()
   refresh()
  })
  for(const direction of ['up','down'])f(direction).onclick=()=>{
   const stake=cents(f('stake').valueAsNumber),duration=Number(f('duration').value)
   mutate(()=>{
    const row=faliStart(coin,stake,duration,direction)
    if(row){
     offset=0
     f('message').textContent=''
     audioBank.play('fali-start')
    }
    refresh()
   })
  }
  f('headline').textContent=faliCoins[coin][4]
  sayNext('welcome')
  lastQuote=Date.now()
  refresh()
  const last=state.fali?.rows.at(-1)
  if(last){
   f('message').dataset.tone=last.outcome
   f('message').textContent='Última operação · '+outcomeLabels[last.outcome]+' · '+credits(last.prize-last.stake)
  }
  if(state.fali?.frozen!=null&&state.over)report(true)
  else if(!state.over)audioBank.faliMusic()
  frame=requestAnimationFrame(update)
  window.scrollTo(0,0)
 }
 return {card,open,close,blockOther}
})()
