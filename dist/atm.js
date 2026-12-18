const miseryATM = (() => {
 const choices=[
  {id:'mae', name:'Pix da Mãe', amount:10000, description:'Sua mãe ainda acredita em você. Coitada.', reply:'A mãe é guerreira. O filho é complicado.'},
  {id:'auxilio', name:'Auxílio Falência', amount:20000, description:'Benefício exclusivo para quem conseguiu perder até dinheiro de mentira.', reply:'Benefício aprovado por incompetência financeira comprovada.'},
  {id:'fgts', name:'FGTS Encontrado', amount:30000, description:'Depois de anos de investigação, encontraram seu dinheiro.', reply:'ACHARAM O DINHEIRO, RAPAZ!'},
  {id:'urubu', name:'Herança do Urubu', amount:50000, description:'Não pergunte quem morreu. Nem de onde veio o dinheiro.', reply:'O Urubu deseja os seus mais sinceros sentimentos. E agradece a preferência.'},
  {id:'decimo', name:'Décimo Terceiro', amount:75000, description:'Era pra comprar os presentes de Natal. Era.', reply:'O Papai Noel veio. Os boletos também.'},
  {id:'clt', name:'Salário da CLT', amount:150000, description:'30 dias de trabalho, 44 horas semanais e uma quantidade absurda de boletos.', reply:'Parabéns por sobreviver a mais um mês de expediente.'},
  {id:'acerto', name:'Acerto da Firma', amount:300000, description:'Foi demitido, mas pelo menos saiu com alguma coisa.', reply:'O RH agradece pelos serviços prestados e deseja boa sorte no desemprego.'},
  {id:'pop', name:'Venda da POP 100', amount:500000, description:'Foi embora a guerreira que nunca te deixou na mão.', extra:'Agora é de bicicleta, meu patrão!', reply:'VENDERAM A POP DO HOMEM, RAPAZ!', followup:'Sem moto, sem gasolina, sem IPVA. Finalmente a liberdade financeira!'}
 ]
 const dialog=$('#atm'), trigger=$('#open-atm'), toast=$('#atm-toast')
 const notice='100% fictício — Nenhuma transação financeira real.'
 const blocked='Há uma rodada ou operação em andamento. Conclua para trocar de sessão.'
 const brl=amount=>money(amount/100)
 const localDev=['localhost','127.0.0.1','[::1]'].includes(location.hostname)
 const safe=value=>String(value).replace(/[&<>"']/g,character=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[character])
 const sound=(name, options={})=>audioBank.play('atm-'+name,{group:'atm',level:.72,...options})
 const storedWallet=()=>JSON.parse(localStorage.getItem(key)||'null')??state
 const duringPlay=()=>busy||Boolean(autoBatch)||walletOccupied(storedWallet())
 let selection, reviewed, view, message='', toastTimer, saleTimer, working=false
 const area=()=>dialog.querySelector('.atm-screen')
 const info=()=>dialog.querySelector('.atm-info')
 const date=value=>value?new Date(value).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}):'Data indisponível'

 function announce(option){
  clearTimeout(toastTimer)
  const title=document.createElement('strong')
  title.textContent='Novo saldo fictício · '+brl(option.amount)
  const message=document.createElement('p')
  message.textContent=[option.reply,option.followup].filter(Boolean).join(' ')
  const dismiss=document.createElement('button')
  dismiss.type='button'
  dismiss.setAttribute('aria-label','Dispensar confirmação')
  dismiss.textContent='×'
  dismiss.onclick=()=>toast.replaceChildren()
  toast.replaceChildren(title,message,dismiss)
  toastTimer=setTimeout(()=>toast.replaceChildren(),9000)
 }
 function show(markup,focus){
  area().innerHTML=markup
  area().scrollTop=0
  area().querySelector(focus)?.focus({preventScroll:true})
 }
 function updateStatus(){
  const pending=duringPlay()
  if(!dialog.open||view==='sale')return
  if(!working)info().textContent=pending?blocked:message
  const confirm=$('#atm-confirm')
  if(confirm)confirm.disabled=pending||working
 }
 function list(focus){
  view='list'
  message=''
  show(`<section class="atm-list" aria-label="Opções de créditos fictícios">${choices.map(option=>`
   <button type="button" class="atm-choice" data-option="${option.id}">
    <img src="assets/atm/${option.id}.webp" width="360" height="410" alt="" decoding="async">
    <span class="atm-card-copy"><strong>${option.name}</strong><b>${brl(option.amount)}</b>
    <span>${option.description}</span>${option.extra?'<em>'+option.extra+'</em>':''}</span>
   </button>`).join('')}</section>
   ${localDev?`<details class="atm-dev"><summary>Desenvolvimento local</summary>
   <form id="atm-dev"><label>Saldo fictício personalizado (R$)<input id="atm-dev-value" type="number" min="0.01" max="10000000" step="0.01" required inputmode="decimal"></label>
   <button class="atm-button">Revisar valor</button></form></details>`:''}`,focus)
  if(localDev)$('#atm-dev').onsubmit=event=>{
   event.preventDefault()
   const amount=cents($('#atm-dev-value').valueAsNumber)
   if(Number.isSafeInteger(amount)&&amount>=1&&amount<=1000000000)choose({
    name:'Saldo de desenvolvimento',amount,reply:'Saldo de teste configurado.'
   })
  }
 }
 function choose(option){
  if(!option)return
  selection=option
  message=''
  view='confirm'
  sound('select')
  const snapshot=storedWallet()
  reviewed={balance:snapshot.balance,session:snapshot.walletSession?.startedAt}
  const balance=snapshot.balance
  show(`<section class="atm-confirm">
   <p class="atm-kicker">Confirmar nova sessão</p><h3>${safe(option.name)}</h3>
   <strong class="atm-value">${brl(option.amount)}</strong>
   <p>O saldo atual de <b>${money(balance)}</b> será substituído pelo valor acima, e a sessão anterior ficará no extrato.</p>
   <p>${notice}</p><div class="atm-actions">
    <button class="atm-button" data-atm="cancel">Cancelar</button>
    <button class="atm-button primary" id="atm-confirm" data-atm="confirm">Confirmar créditos</button>
   </div></section>`,'[data-atm="cancel"]')
  updateStatus()
 }
 function metrics(values){
  return '<dl class="atm-metrics">'+values.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl>'
 }
 function statement(){
  view='statement'
  const snapshot=storedWallet()
  const {history,totals}=walletStatement(snapshot)
  const games={airline:'Avião do Loss',mines:'CPF Minado',fali:'FaliTrade',flight:'Revoada do Milhão'}
  show(`<section class="atm-statement"><h3 tabindex="-1">EXTRATO DA DESGRAÇA</h3>
   ${metrics([['Saldo atual',money(snapshot.balance)],['Créditos disponibilizados',brl(totals.available)],['Total utilizado',brl(totals.used)],['Total retornado',brl(totals.returned)],[totals.net<0?'Prejuízo líquido acumulado':totals.net>0?'Lucro líquido acumulado':'Resultado líquido acumulado',brl(totals.net)],['Em operação',brl(totals.outstanding)]])}
   <p>O resultado líquido considera os retornos menos os valores utilizados nas operações concluídas. O extrato registra os créditos disponibilizados separadamente.</p>
   <h4>Histórico das sessões</h4>
   <div class="atm-history">${history.toReversed().map((record,i)=>`<details>
    <summary><span><strong>${safe(record.origin)}</strong><small>${i===0?'Sessão atual':'Encerrada em '+date(record.endedAt)}</small></span>
    <b>${brl(record.initial)}</b></summary>
    ${metrics([['Saldo inicial',brl(record.initial)],['Créditos de bônus',brl(record.bonuses)],['Saldo '+(i===0?'atual':'final'),brl(record.final)],['Utilizado',brl(record.used+record.outstanding)],['Retornado',brl(record.returned)],['Resultado líquido',brl(record.net)]])}
    ${record.details.history.length?`<ul>${record.details.history.toReversed().map(row=>`<li><span>${games[Object.keys(games).find(id=>row[id])] ?? 'Fortune Vulture'} <small>${date(row.at)}</small></span>
     <span>${money(row.stake)} utilizado · ${money(row.prize)} retornado</span></li>`).join('')}</ul>`:'<p>Nenhuma operação concluída nesta sessão.</p>'}
   </details>`).join('')}</div>
   <button class="atm-button" data-atm="print">Emitir comprovante fictício</button>
  </section>`,'.atm-statement h3')
 }
 function receipt(){
  view='receipt'
  sound('print')
  const snapshot=storedWallet()
  const {active,totals}=walletStatement(snapshot)
  show(`<section class="atm-receipt"><p>TUDONOSSO777</p><h3 tabindex="-1">Comprovante fictício</h3><p>${date(Date.now())}</p>
   <p>${safe(active.origin)}</p>
   ${metrics([['Saldo inicial',brl(active.initial)],['Saldo atual',money(snapshot.balance)],[totals.net<0?'Prejuízo líquido acumulado':totals.net>0?'Lucro líquido acumulado':'Resultado líquido acumulado',brl(totals.net)]])}
   <p>${notice}</p><button class="atm-button" data-atm="statement">Voltar ao extrato</button></section>`,'.atm-receipt h3')
 }
 function endSale(){
  if(view!=='sale')return
  clearTimeout(saleTimer)
  view='list'
  dialog.close()
  announce(selection)
  sound('confirm')
  sound('print',{delay:.19,level:.38})
 }
 function saleScene(){
  view='sale'
  info().textContent=''
  show(`<section class="atm-sale" data-step="start"><h3 tabindex="-1">${selection.reply}</h3><div class="atm-sale-track">
   <img class="atm-motorbike" src="assets/atm/pop-anim.webp" alt="POP 100 vermelha com banco remendado">
   <span class="atm-sold">VENDIDA</span>
   <img class="atm-bicycle" src="assets/atm/bicicleta.webp" alt="Bicicleta velha com cesta enferrujada"></div>
   <p>A POP foi embora. As parcelas ficaram.</p><div id="atm-sale-balance" role="status" hidden>
    <strong class="atm-value">${brl(selection.amount)}</strong><p>${selection.followup}</p></div>
   <button class="atm-button" data-atm="skip">Pular animação</button></section>`,'.atm-sale h3')
  const scene=area().querySelector('.atm-sale')
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('motion-paused')
  function bicycle(){
   scene.dataset.step='bicycle'
   $('#atm-sale-balance').hidden=false
   scene.querySelector('button').textContent='Fechar'
   sound('horn')
   saleTimer=setTimeout(endSale,still?1400:2450)
  }
  if(still)return bicycle()
  sound('engine')
  saleTimer=setTimeout(()=>{
   scene.dataset.step='sold'
   saleTimer=setTimeout(bicycle,800)
  },650)
 }
 async function confirm(){
  if(working || view!=='confirm' || !selection || duringPlay())return
  working=true
  updateStatus()
  const selected=selection
  try{
   await withWalletLock(()=>{
    if(!dialog.open || view!=='confirm' || selection!==selected || duringPlay())return
    state=read()
    if(state.balance!==reviewed.balance || state.walletSession?.startedAt!==reviewed.session){
     choose(selected)
     message='O saldo mudou em outra operação. Revise o valor atualizado.'
     return
    }
    const page=document.body.className
    const scroll=window.scrollY
    const next=nextWalletSession(state,selected)
    if(!next)return
    pauseClock()
    faliTrade.close()
    if(next.walletArchive.length>(state.walletArchive?.length??0))next.walletArchive[next.walletArchive.length-1]=walletArchive(state,Date.now())
    state=next
    if(!save())throw Error('wallet changed')
    lobby()
    openGameAfterRecharge(page)
    window.scrollTo(0,scroll)
    if(selected.id==='pop')saleScene()
    else{
     dialog.close()
     announce(selected)
     sound('confirm')
     sound('print',{delay:.19,level:.38})
    }
   })
  }catch{
   message='Não deu para salvar a nova sessão neste navegador. Confira o armazenamento e tente novamente.'
   const button=$('#atm-confirm')
   if(button)button.disabled=duringPlay()
   return
  }finally{
   working=false
   if(dialog.open&&view==='confirm')updateStatus()
  }
  updateStatus()
 }
 function open(){
  if(dialog.open)return
  unlock()
  dialog.innerHTML=`<div class="atm-head">
   <div><p class="atm-kicker">TUDONOSSO777 <span>•</span> AUTOATENDIMENTO</p>
   <h2 id="atm-title">Caixa Eletrônico da Miséria</h2>
   <p>Banco oficial da TudoNosso777. Credibilidade questionável desde a fundação.</p>
   <p class="atm-slogan">Aqui o dinheiro nasce de mentira e morre de verdade. Quer dizer, de mentira também.</p></div>
   <button class="atm-close" data-atm="close" type="button" aria-label="Fechar caixa">×</button></div>
   <div class="atm-nav"><span>${notice}</span><button type="button" class="atm-button" data-atm="statement">Extrato da Desgraça</button></div>
   <p class="atm-info" role="status"></p><div class="atm-screen"></div>
   <footer class="atm-footer">${lesson}</footer>`
  dialog.showModal()
  list('.atm-close')
  sound('open')
  updateStatus()
 }
 trigger.onclick=open
 dialog.onclick=event=>{
  const button=event.target.closest('button')
  if(!button)return
  if(button.dataset.option)return choose(choices.find(option=>option.id===button.dataset.option))
  const action=button.dataset.atm
  if(working)return
  if(view==='sale'&&(action==='close'||action==='skip'))return endSale()
  if(view==='sale')return
  if(action==='close')dialog.close()
  if(action==='confirm')confirm()
  if(action==='cancel'){
   list(selection.id?'[data-option="'+selection.id+'"]':'summary')
   updateStatus()
  }
  if(action==='statement'){
   if(view==='statement')list('.atm-choice')
   else statement()
   const tab=dialog.querySelector('.atm-nav button')
   tab.textContent=view==='statement'?'Opções de créditos':'Extrato da Desgraça'
  }
  if(action==='print')receipt()
 }
 dialog.addEventListener('cancel',event=>{
  if(working||view==='sale')event.preventDefault()
  if(view==='sale')endSale()
 })
 dialog.addEventListener('close',()=>{
  if(!dialog.open)trigger.focus({preventScroll:true})
 })
 const statusWatcher=new MutationObserver(updateStatus)
 statusWatcher.observe($('#wallet'),{childList:true})
 window.addEventListener('storage',event=>{if(event.key===key)updateStatus()})
 // Some game phases advance without changing the displayed balance.
 setInterval(()=>{if(dialog.open)updateStatus()},300)
 return {choices}
})()
