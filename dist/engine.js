const key='confia-v1',money=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'})
let walletRevision
function read(){
 walletRevision=localStorage.getItem(key)
 const saved=JSON.parse(walletRevision||'null')||{balance:0,peak:0,bet:5,history:[],audio:true}
 return saved
}
let state=read()
function save(){
 state.peak=Math.max(state.peak,state.balance)
 const latest=localStorage.getItem(key)
 if(latest!==walletRevision){
  state=read()
  return false
 }
 const next=JSON.stringify(state)
 try{
  localStorage.setItem(key,next)
 }catch(error){
  state=read()
  throw error
 }
 walletRevision=next
 return true
}
function grant(id){
 if(state[id]||state.over)return
 if(!state.walletSession){
  state.walletSession={initial:walletTotals(state).initial, bonuses:0, origin:'Sessão de boas-vindas', startedAt:Date.now()}
 }
 state[id]=true
 state.walletSession.bonuses+=5000
 state.balance+=50
 save()
}
const symbols = [
 {id:'wild', name:'Urubu WILD', multiplier:50},
 {id:'crown', name:'Coroa de ouro', multiplier:20},
 {id:'feather', name:'Pena dourada', multiplier:5},
 {id:'bag', name:'Saco de moedas', multiplier:2},
 {id:'cash', name:'Maço de dinheiro', multiplier:1.6},
 {id:'chain', name:'Corrente de ouro', multiplier:1},
 {id:'chicken', name:'Coxa de frango', multiplier:0.6}
]
// Symbol distribution used to generate boards for the virtual demo.
const symbolChances = [1, 2, 4, 12, 47, 14, 20]
const symbolPool = symbolChances.flatMap((chance, symbol) => Array(chance).fill(symbol))
const lines = [[0,1,2],[3,4,5],[6,7,8],[0,4,8],[2,4,6]]
const cents = amount => Math.round(amount * 100)
const maxStake = () => state.balance
const currentStake = () => Math.min(state.bet, maxStake())
function evaluateBoard(board){
 return lines.flatMap((line, index)=>{
  const common = line.map(position=>board[position]).filter(symbol=>symbol!==0)
  if(common.some(symbol=>symbol!==common[0]))return []
  return [{index, symbol:common[0]??0}]
 })
}
function drawBoard(){
 return Array.from({length:9}, () => symbolPool[Math.floor(Math.random()*symbolPool.length)])
}
const freeCount=7
const reference=5
const flightOdds={manual:4,auto:5}
const eligibleForFlight=()=>!state.flight && !state.over && state.bird
const paidRounds=()=>state.history.filter(row=>!row.flight&&!row.airline&&!row.mines&&!row.fali).length
const profitChance=()=>Math.max(8,72-4*paidRounds())
function sessionBoard(stake){
 const profit=Math.random()*100<profitChance()
 for(let attempt=0;attempt<64;attempt++){
  const board=drawBoard()
  const prize=payout(evaluateBoard(board),stake)
  if(profit ? prize>stake : prize<stake)return board
 }
 return profit?[2,5,6,3,3,3,4,6,2]:[1,2,3,4,5,6,2,3,4]
}
function payout(wins,base){
 return wins.reduce((sum,win)=>sum+Math.round(cents(base)*symbols[win.symbol].multiplier),0)/100
}
function beginFlight(){
 if(!eligibleForFlight())return
 state.flight={phase:'intro',before:state.balance,spins:[],total:0}
 save()
}
function creditFlight(){
 const f=state.flight
 if(!f||f.after!=null)return
 state.balance=(cents(state.balance)+cents(f.total))/100
 f.after=state.balance
 f.phase='summary'
 state.history.push({flight:true,stake:0,prize:f.total,balance:f.after,at:Date.now()})
}
function freeSpin(){
 const f=state.flight
 if(state.over||f?.phase!=='active'||f.spins.length>=freeCount)return
 const board=drawBoard()
 const wins=evaluateBoard(board)
 const prize=payout(wins,reference)
 const result={board,wins,prize,stake:0,at:Date.now()}
 f.spins.push(result)
 f.total=(cents(f.total)+cents(prize))/100
 if(f.spins.length===freeCount)creditFlight()
 save()
 return result
}
function summary(){
 const rows=state.history
 const initial=state.walletSession ? (state.walletSession.initial+state.walletSession.bonuses)/100 : rows.length ? (cents(rows[0].balance)+cents(rows[0].stake)-cents(rows[0].prize))/100 : state.balance
 const balances=[initial,...rows.map(r=>r.balance)]
 const total=key=>rows.reduce((sum,r)=>sum+cents(r[key]),0)/100
 const paid=rows.filter(r=>!r.flight)
 const wins=paid.filter(r=>r.prize>r.stake).length
 const losses=paid.filter(r=>r.prize<r.stake).length
 return {initial,balances,wins,losses,ties:paid.length-wins-losses,
  high:balances.reduce((a,b)=>Math.max(a,b)),low:balances.reduce((a,b)=>Math.min(a,b)),
  used:total('stake'),returned:total('prize'),best:paid.concat(state.flight?.spins||[]).reduce((a,r)=>Math.max(a,r.prize),0),
  net:(cents(state.balance)-cents(initial))/100}
}
function round(){
 if(state.over||!state.bird||(state.flight&&state.flight.phase!=="done"))return
 const stake=currentStake()
 const board=sessionBoard(stake)
 const wins=evaluateBoard(board)
 const prize=payout(wins,stake)
 state.balance=(cents(state.balance)-cents(stake)+cents(prize))/100
 const group=prize>stake?0:state.balance<=50?2:1
 const message=prize>stake?'Lucro líquido de '+money(prize-stake):prize<stake?'Perda líquida de '+money(stake-prize):'Empate. O saldo ficou igual.'
 const result={at:Date.now(),stake,prize,wins,board,message,group,balance:state.balance}
 state.history.push(result)
 state.over=!state.balance
 save()
 return result
}

function resetSession(){
 if(!state.over)return
 localStorage.removeItem("confia-loss-v1")
 const archive=[...(state.walletArchive??[]),walletArchive(state,Date.now())]
 state={balance:0,peak:0,bet:5,history:[],audio:state.audio,walletArchive:archive}
 save()
}
