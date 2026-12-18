const revoada=(()=>{
 let transition
 function cancel(){
  clearTimeout(transition)
  stops.forEach(clearTimeout)
  stops=[]
  busy=false
  $('#flight-card')?.remove()
  $('#grid')?.classList.remove('drums-active')
  document.querySelectorAll('.drum').forEach(strip=>strip.remove())
 }
 function end(){
  cancel()
  creditFlight()
  state.over=true
  pauseClock()
  save()
  audioBank.exit()
  header()
  finish()
 }
 function activate(){
  cancel()
  state.flight.phase='active'
  save()
  render()
 }
 function normal(){
  state.flight.phase='done'
  save()
  audioBank.exit()
  cancel()
  document.body.className='playing'
  document.querySelectorAll('.flight-only').forEach(node=>node.remove())
  $('#spin span').textContent='GIRAR'
  birdDialogue.flightEnd(state.flight.total)
  $('#prize').textContent=money(state.flight.total)
  controls()
  audioBank.enter()
  $('#spin').focus({preventScroll:true})
 }
 function summaryPanel(f){
  const metrics=[
   ['Giros realizados',f.spins.length+'/7'],
   ['Linhas premiadas',f.spins.reduce((n,r)=>n+r.wins.length,0)],
   ['Maior retorno',money(Math.max(...f.spins.map(r=>r.prize)))],
   ['Saldo anterior',money(f.before)],['Saldo atualizado',money(f.after)]
  ]
  return `<section class="ledger"><h2>Fim da Revoada do Milhão</h2>
   <small>Prêmios acumulados</small><strong>${money(f.total)}</strong>
   ${metrics.map(([key,value])=>'<div class="row">'+key+'<b>'+value+'</b></div>').join('')}
   <button class="gold" id="normal">Voltar ao jogo normal</button></section>`
 }
 function reveal(){
  busy=true
  controls()
  audioBank.spin(turbo)
  animateColumns(null,render,false)
 }
 function mount(f){
  if($('.treasury'))return
  $('.stage').insertAdjacentHTML('beforeend',`<img class="flight-only royal" src="urubu-dourado.png" alt="Urubu coroado de asas douradas abertas">
    <div class="flight-only crest"><b>REVOADA</b><span>DO MILHÃO</span></div>`)
  $('.bar').insertAdjacentHTML('afterend',`<div class="flight-only treasury" aria-live="polite">
   <div>Giros grátis restantes<b id="left"></b></div><div>Prêmios acumulados<b id="pot"></b></div>
   <div>Saldo principal<b>${money(f.before)}</b></div><div>Referência fixa<b>${money(reference)}</b></div>
   </div>`)
  $('.machine').insertAdjacentHTML('beforeend',`<div class="flight-only embers" aria-hidden="true">${Array.from({length:18},(_,i)=>'<i style="left:'+((i*37)%100)+'%;animation-delay:-'+(i*.73)+'s"></i>').join('')}</div>`)
  $('#spin span').textContent='GIRO GRÁTIS'
 }
 function overlay(content){
  $('#quote').insertAdjacentHTML('beforeend','<div id="flight-card" role="dialog">'+content+'</div>')
  const panel=$('#flight-card')
  panel.querySelector('button').focus({preventScroll:true})
 }
 function update(){
  const f=state.flight
  const last=f.spins.at(-1)
  $('#grid').className=''
  if(last)grid(last)
  $('#left').textContent=(freeCount-f.spins.length)+'/7'
  $('#pot').textContent=money(f.total)
  $('#spin').disabled=busy||f.phase!=='active'||f.spins.length>=freeCount
  $('#turbo').disabled=busy||f.phase!=='active'
  $('#pay-info').disabled=busy
 }
 function play(){
  if(busy||state.flight.phase!=='active')return
  unlock()
  const result=freeSpin()
  if(!result)return
  busy=true
  $('#spin').disabled=$('#turbo').disabled=$('#pay-info').disabled=true
  audioBank.goldSpin(turbo)
  animateColumns(result,()=>{
   busy=false
   audioBank.goldStop()
   update()
   if(result.prize>0)audioBank.play('gold-win')
   birdDialogue.settle(result,true)
   if(state.flight.phase==='summary'){
    header()
    transition=setTimeout(()=>{render();audioBank.play('gold-end')},1450)
   }
  },true)
 }
 function render(){
  const f=state.flight
  cancel()
  $('#fx').replaceChildren()
  document.body.className='playing imperial '+f.phase
  header()
  mount(f)
  update()
  if(f.phase==='intro'){
   audioBank.goldIntro()
   if(!state.birdDialogue?.recent.some(item=>item.category==='flight'))birdDialogue.flightStart()
   overlay('<div class="crest"><b>REVOADA</b><span>DO MILHÃO</span></div><strong>7 giros grátis</strong><button id="skip">Pular apresentação</button>')
   $('#skip').onclick=activate
   transition=setTimeout(activate,matchMedia('(prefers-reduced-motion:reduce)').matches?1300:3400)
  }else if(f.phase==='active'){
   audioBank.goldMusic()
   $('#spin').focus({preventScroll:true})
  }else{
   audioBank.exit()
   overlay(summaryPanel(f))
   $('#normal').onclick=normal
  }
 }
 return {cancel,render,reveal,play,end}
})()
