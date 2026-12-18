// All balances remain in the existing shared wallet. Session changes are one storage write.
const walletLock = 'tudonosso-wallet'
function withWalletLock(action){
 return navigator.locks ? navigator.locks.request(walletLock, action) : Promise.resolve().then(action)
}
function walletOccupied(snapshot=state, now=Date.now()){
 return Boolean(snapshot.airline?.active || snapshot.mines?.active || snapshot.fali?.active ||
  (snapshot.flight && snapshot.flight.phase!=='done' && !(snapshot.over && snapshot.flight.after!=null)) || snapshot.roundUntil>now)
}
function walletTotals(snapshot){
 let used=0, returned=0
 for(const row of snapshot.history){
  used+=cents(row.stake)
  returned+=cents(row.prize)
 }
 const operation=snapshot.airline?.active || snapshot.mines?.active || snapshot.fali?.active
 const outstanding=operation?.stake ?? 0
 const net=returned-used
 return {
  used, returned, outstanding, net,
  initial:snapshot.walletSession?.initial ?? cents(snapshot.balance)-net+outstanding,
  bonuses:snapshot.walletSession?.bonuses ?? 0
 }
}
function walletArchive(snapshot, endedAt){
 const totals=walletTotals(snapshot)
 const {walletArchive: previous, ...details}=snapshot
 return {
  ...totals, final:cents(snapshot.balance),
  origin:snapshot.walletSession?.origin ?? (snapshot.welcome || snapshot.bird ? 'Sessão anterior à criação do extrato' : 'Sessão inicial'),
  startedAt:snapshot.walletSession?.startedAt ?? snapshot.history[0]?.at ?? null,
  endedAt, details
 }
}
function nextWalletSession(snapshot, choice, now=Date.now()){
 if(walletOccupied(snapshot,now) || !Number.isSafeInteger(choice.amount) || choice.amount<1 || choice.amount>1000000000)return null
 const archive=snapshot.walletArchive ?? []
 const hasSession=snapshot.walletSession || snapshot.history.length || snapshot.balance || snapshot.welcome || snapshot.bird
 return {
  balance:choice.amount/100, peak:choice.amount/100, bet:5, history:[], audio:snapshot.audio,
  welcome:true, bird:true, over:false,
  walletSession:{initial:choice.amount, bonuses:0, origin:choice.name, startedAt:now},
  walletArchive:hasSession?[...archive,walletArchive(snapshot,now)]:archive,
  ...(snapshot.mines?.awards ? {mines:{history:[],awards:snapshot.mines.awards}} : {}),
  ...(snapshot.fali?.awards ? {fali:{rows:[],awards:snapshot.fali.awards,time:0}} : {})
 }
}
function walletStatement(snapshot){
 const active=walletArchive(snapshot,null)
 const history=[...(snapshot.walletArchive??[]),active]
 const totals=history.reduce((sum,row)=>({
  available:sum.available+row.initial+row.bonuses,
  used:sum.used+row.used+row.outstanding,
  returned:sum.returned+row.returned,
  net:sum.net+row.net,
  outstanding:sum.outstanding+row.outstanding
 }),{available:0,used:0,returned:0,net:0,outstanding:0})
 return {active,history,totals}
}

// A queued click can only apply to the state the player actually saw.
function withCurrentWallet(action){
 const expected=walletRevision
 return withWalletLock(()=>{
  if(localStorage.getItem(key)!==expected)return
  return action()
 })
}
