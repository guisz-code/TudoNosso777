const minesDifficulties=['CPF Organizado','Nome Sujinho','CNPJ Criativo','Contabilidade Paralela','Auditoria Pesada','Operação Jegue Branco','Falência Premium']
const minesCounts=[1,3,5,7,10,15,24]
const minesSize=25
const minesLimit=1000

function minesMultiplier(traps, hits){
 if(!hits)return 1
 let inverseChance=1
 for(let i=0;i<hits;i++)inverseChance*=(minesSize-i)/(minesSize-traps-i)
 return Math.min(minesLimit,Math.floor(98*inverseChance)/100)
}

function drawMines(count){
 const cells=Array.from({length:minesSize},(_,i)=>i)
 for(let i=cells.length-1;i>0;i--){
  const j=Math.floor(crypto.getRandomValues(new Uint32Array(1))[0]/2**32*(i+1))
  ;[cells[i],cells[j]]=[cells[j],cells[i]]
 }
 return cells.slice(0,count)
}

function startMines(stake,traps){
 if(state.roundUntil>Date.now()||!state.welcome||state.over||state.airline?.active||state.fali?.active||state.mines?.active)return false
 if(!Number.isSafeInteger(stake)||stake<1||stake>cents(state.balance)||!minesCounts.includes(traps))return false
 const session=state.mines??={history:[],awards:[]}
 session.active={stake,traps,bombs:drawMines(traps),safe:[]}
 session.last=null
 state.balance=(cents(state.balance)-stake)/100
 unlockMinesAward('CPF de Respeito')
 save()
 return true
}

function unlockMinesAward(name){
 const awards=state.mines.awards
 if(!awards.includes(name))awards.push(name)
}

function finishMines(bomb=null){
 const session=state.mines
 const round=session?.active
 if(!round||(bomb===null&&!round.safe.length))return
 const factor=minesMultiplier(round.traps,round.safe.length)
 const prize=bomb===null?Math.round(round.stake*factor):0
 const result={...round,bomb,factor,prize}
 session.last=result
 session.active=null
 session.history.unshift({stake:round.stake,prize,factor,bomb})
 state.balance=(cents(state.balance)+prize)/100
 state.history.push({mines:true,stake:round.stake/100,prize:prize/100,balance:state.balance,at:Date.now()})
 if(!state.balance&&state.flight?.after==null&&state.flight?.phase&&state.flight.phase!=='done')creditFlight()
 state.over=state.balance===0
 if(bomb!==null){
  unlockMinesAward('Contador de Taubaté')
  unlockMinesAward('Réu Primário')
  if(session.history.filter(row=>row.bomb!==null).length>=5)unlockMinesAward('Cliente VIP do Serasa')
 }else if(factor>=5)unlockMinesAward('Patrimônio Oculto')
 if(state.over)unlockMinesAward('Patrimônio de Papelão')
 save()
 return result
}

function revealMines(index){
 const round=state.mines?.active
 if(!round||!Number.isInteger(index)||index<0||index>=minesSize||round.safe.includes(index))return
 if(round.bombs.includes(index))return {result:finishMines(index)}
 round.safe.push(index)
 unlockMinesAward('Empresário de Fachada')
 if(round.safe.length>=8)unlockMinesAward('Dono do Esquema')
 if(round.safe.length===minesSize-round.traps)return {result:finishMines()}
 save()
 return {safe:true}
}
