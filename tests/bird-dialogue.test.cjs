const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')
const ctx=vm.createContext({
 assert, Date, Math, cents:n=>Math.round(n*100),
})
for(const name of ['bird-phrases.js','bird-dialogue.js']){
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',name),'utf8'),ctx)
}
vm.runInContext(`
 const lengths={welcome:10,win:20,loss:28,low:21,random:16,flight:20,zero:16}
 const log={used:{},recent:[]}
 for(const [category,count] of Object.entries(lengths)){
  assert.equal(birdPhrases[category].length,count)
  const unique=new Set()
  for(let i=0;i<count;i++)unique.add(chooseBirdPhrase(log,category,()=>0))
  assert.equal(unique.size,count)
  const preceding=log.recent.at(-1).text
  assert.notEqual(chooseBirdPhrase(log,category,()=>.9999),preceding)
  assert.ok(log.recent.length<=30)
 }
 assert.equal(birdCategory({stake:5,prize:6,balance:1}),'win')
 assert.equal(birdCategory({stake:5,prize:5,balance:50}),'random')
 assert.equal(birdCategory({stake:5,prize:3,balance:200}),'loss')
 assert.equal(birdCategory({stake:5,prize:3,balance:50}),'low')
 assert.equal(birdCategory({stake:5,prize:0,balance:0}),'zero')
 assert.equal(birdFinalLine,'KKKKKKKKKK! NEM DINHEIRO DE MENTIRA TU CONSEGUE GUARDAR, DESGRAÇA!')
`,ctx)
console.log('OK: 131 frases, categorias, variedade e limite do histórico.')
