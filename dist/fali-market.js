const faliTickMs=500
const faliCandleTicks=10
const faliDurations=[15,30,60,120]
const faliPot=180
const faliClockTick=ms=>Math.floor(ms/faliTickMs)
const faliPriceLabel=p=>money(p/100)

function faliRandom(tick,coin,salt=0){
 let n=(tick^Math.imul(coin+1,0x9e3779b1)^salt)>>>0
 n=Math.imul(n^(n>>>16),0x21f0aaad)
 n=Math.imul(n^(n>>>15),0x735a2d97)
 return ((n^(n>>>15))>>>0)/2**32-.5
}

// Symmetric shocks with short memory. Neither the wallet nor any order feeds the market.
function faliPrice(coin,tick){
 let moves=0
 for(let i=0;i<60;i++)moves+=faliRandom(tick-i,coin)*(1-i/60)
 const noise=faliRandom(tick,coin,0x5ba7152d)
 return Math.round(faliCoins[coin][5]*100*Math.exp(.013*moves+.002*noise))
}

function faliCandles(coin,first,last){
 const result=[]
 for(let t=first;t<=last;t+=faliCandleTicks){
  const open=faliPrice(coin,t-1)
  let high=open, low=open, close=open
  for(let i=t;i<=Math.min(last,t+faliCandleTicks-1);i++){
   close=faliPrice(coin,i)
   high=Math.max(high,close)
   low=Math.min(low,close)
  }
  result.push({t,open,high,low,close})
 }
 return result
}

function faliSession(){
 return state.fali??={active:null,rows:[],awards:[],time:0}
}

function faliAward(s,name){
 if(!s.awards.includes(name))s.awards.push(name)
}

function faliStart(coin,stake,duration,direction,now=Date.now()){
 if(state.roundUntil>now)return
 if(!state.welcome||state.over||state.fali?.active||state.mines?.active||state.airline?.active)return
 if(!Number.isInteger(coin)||!faliCoins[coin]||!faliDurations.includes(duration)||!['up','down'].includes(direction))return
 if(!Number.isSafeInteger(stake)||stake<1||stake>cents(state.balance))return
 const s=faliSession()
 s.initial??=state.balance
 const start=faliClockTick(now)
 s.active={coin,stake,direction,start,end:start+duration*1000/faliTickMs,entry:faliPrice(coin,start),before:state.balance}
 state.balance=(cents(state.balance)-stake)/100
 save()
 return s.active
}

function faliSettle(now=Date.now()){
 const s=state.fali, op=s?.active
 if(!op||faliClockTick(now)<op.end)return
 const closing=faliPrice(op.coin,op.end)
 const delta=closing-op.entry
 const outcome=delta===0?'tie':(delta>0)===(op.direction==='up')?'win':'loss'
 const prize=outcome==='tie'?op.stake:outcome==='win'?Math.floor(op.stake*faliPot/100):0
 state.balance=(cents(state.balance)+prize)/100
 const row={...op,closing,outcome,prize,balance:state.balance}
 s.active=null
 s.rows.push(row)
 state.history.push({fali:true,stake:op.stake/100,prize:prize/100,balance:state.balance,at:op.end*faliTickMs})
 if(!state.balance&&state.flight?.after==null&&state.flight?.phase&&state.flight.phase!=='done')creditFlight()
 state.over=state.balance===0
 if(s.rows.length===1)faliAward(s,'Milionário de Taubaté')
 if(s.rows.length>=4)faliAward(s,'CLT Premium')
 if(outcome==='loss')faliAward(s,'Warren Falido')
 if(outcome==='loss'&&op.stake>=cents(op.before)/2)faliAward(s,'CPF de Vidro')
 if(outcome==='win')faliAward(s,'Analista de Horóscopo')
 if(s.rows.length>=2&&state.balance<s.initial)faliAward(s,'Investidor Espiritual')
 if(state.over){s.frozen=op.end;faliAward(s,'Liberdade Financeira Reversa')}
 save()
 return row
}
