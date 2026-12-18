const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')
const dist = path.join(__dirname, '..', 'dist')
const storage = new Map()
const game = vm.createContext({
 Date, crypto, assert, navigator:{},
 localStorage:{getItem:key=>storage.get(key)??null,setItem:(key,value)=>storage.set(key,value),removeItem:key=>storage.delete(key)}
})
for(const name of ['wallet-sessions.js','engine.js','mines-engine.js','fali-data.js','fali-market.js']){
 vm.runInContext(fs.readFileSync(path.join(dist,name),'utf8'),game,{filename:name})
}
vm.runInContext(`
 assert.equal(state.balance,0)
 grant('welcome')
 grant('bird')
 assert.equal(state.balance,100)
 assert.equal(walletStatement(state).totals.available,10000)
 assert.equal(walletStatement(state).totals.net,0)
 state.history.push({stake:10,prize:6,balance:96,at:1})
 state.balance=96
 save()
 const options=[10000,20000,30000,50000,75000,150000,300000,500000]
 for(const amount of options){
  const next=nextWalletSession(state,{amount,name:'Opção '+amount})
  assert.equal(next.balance,amount/100)
  assert.equal(next.peak,amount/100)
  assert.equal(next.over,false)
  assert.equal(next.history.length,0)
  state=next
  assert.equal(save(),true)
  grant('welcome')
  grant('bird')
  assert.equal(state.balance,amount/100)
 }
 const stats=walletStatement(state)
 assert.equal(stats.history.length,9)
 assert.equal(stats.totals.available,10000+options.reduce((a,b)=>a+b,0))
 assert.equal(stats.totals.used,1000)
 assert.equal(stats.totals.returned,600)
 assert.equal(stats.totals.net,-400)
 assert.equal(state.walletArchive[0].final,9600)
 assert.equal(state.walletArchive[0].details.history.length,1)
 assert.equal(summary().initial,5000)
 const choice={amount:2500000,name:'Desenvolvimento'}
 for(const pending of [{mines:{active:{stake:500}}},{airline:{active:{stake:500}}},{fali:{active:{stake:500}}},{flight:{phase:'active'}},{roundUntil:Date.now()+10000}]){
  assert.equal(nextWalletSession({...state,...pending},choice),null)
 }
 assert.ok(nextWalletSession({...state,over:true,flight:{phase:'summary',after:5000}},choice))
 assert.equal(nextWalletSession(state,{...choice,amount:-1}),null)
 assert.equal(nextWalletSession(state,{...choice,amount:1.25}),null)
 assert.ok(startMines(500,1))
 assert.equal(state.balance,4995)
 assert.equal(walletStatement(state).totals.outstanding,500)
 assert.equal(nextWalletSession(state,choice),null)
 const bomb=state.mines.active.bombs[0]
 assert.equal(revealMines(bomb).result.prize,0)
 assert.equal(revealMines(bomb),undefined)
 assert.ok(faliStart(0,500,15,'up',15000))
 assert.equal(nextWalletSession(state,choice),null)
 assert.ok(faliSettle(30000))
 assert.equal(faliSettle(30000),undefined)
 assert.ok(nextWalletSession(state,choice))
 // Legacy sessions retain actual ledger history and infer the starting balance.
 const old={balance:70,history:[{stake:30,prize:0,balance:70,at:1}],welcome:true}
 assert.equal(walletTotals(old).initial,10000)
 assert.equal(walletTotals(old).net,-3000)
 assert.equal(nextWalletSession(old,choice).walletArchive[0].final,7000)
 const oldArchive=state.walletArchive.length
 state.over=true
 resetSession()
 assert.equal(state.walletArchive.length,oldArchive+1)
 assert.equal(state.balance,0)
 // A stale tab cannot replace a newly persisted balance.
 const originalRevision=walletRevision
 localStorage.setItem(key,JSON.stringify({...state,balance:123}))
 assert.notEqual(localStorage.getItem(key),originalRevision)
 state.balance=1
 assert.equal(save(),false)
 assert.equal(state.balance,123)
`,game)
console.log('OK: oito recargas, extrato, bônus, sessões anteriores, bloqueios, liquidação única e armazenamento concorrente.')
