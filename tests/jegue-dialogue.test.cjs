const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const ctx=vm.createContext({assert,Math})
for(const name of ['jegue-phrases.js','jegue-dialogue.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../dist',name),'utf8'),ctx)
vm.runInContext(`
assert.deepEqual(jeguePhrases.entry,[
 'Alô, senhor! Aqui é o Jegue das InfoCC. Não é do banco, mas o tom de voz é parecido!',
 'Boa tarde, prezado cliente! Tenho uma brincadeira que combina perfeitamente com sua falta de juízo!',
 'Parabéns, senhor! O seu atendimento tem prioridade. Até porque não tem mais ninguém na fila!',
 'Senhor, InfoCC é gíria, não é nome de empresa. O cargo de diretor eu inventei por conta própria!',
 'Seja bem-vindo! A satisfação do cliente é minha prioridade. A minha comissão também!',
 'Boa tarde! Falo com o responsável por tomar decisões questionáveis?',
 'Prezado cliente, sua presença já foi devidamente registrada. Não sabemos onde, mas foi!'
])
assert.deepEqual(jegueBordoes,[
 'SENHOR, EU SOU UM PROFISSIONAL SÉRIO! SÓ NÃO SOU MUITO CONVENCIONAL.',
 'NÃO POSSO RESPONDER, SENHOR. É UMA QUESTÃO DE REPUTAÇÃO!',
 'HOUVE UMA INCONSISTÊNCIA OPERACIONAL! NÃO ME OLHE ASSIM!',
 'PARABÉNS, SENHOR! SUA INTELIGÊNCIA ESTÁ ATRAPALHANDO NOSSA OPERAÇÃO!',
 'EU ESTOU SENDO EDUCADO, CARALHO! RESPEITE O ATENDIMENTO!'
])
const all=Object.values(jeguePhrases).flat()
assert.equal(new Set(all).size,all.length)
assert.ok(!all.some(text=>/\b(?:da|na|à) InfoCC\b/i.test(text)),"InfoCC is not a company")
assert.ok(jegueBordoes.every(text=>all.includes(text)))
const shown=[],recent=[]
const d=createJegueDialogue({recent,random:()=>0,onShow:item=>shown.push(item)})
assert.equal(d.say('entry').mood,'cordial')
assert.equal(d.say('start').text,jegueBordoes[0])
assert.equal(d.say('safe',{hits:1,factor:1.05}).mood,'confiante')
assert.equal(d.say('safe',{hits:4,factor:1.5}).text,jegueBordoes[1])
assert.equal(d.say('safe',{hits:8,factor:1.9}).text,jegueBordoes[3])
assert.equal(d.say('result',{hits:2,factor:1.1,balance:130,cashStreak:1}).category,'cash')
assert.equal(d.say('result',{hits:2,factor:1.1,balance:130,cashStreak:2}).text,jegueBordoes[4])
assert.equal(d.say('result',{hits:1,factor:1.1,balance:130,bomb:3}).text,jegueBordoes[2])
assert.equal(d.say('result',{hits:0,factor:1,balance:130,bomb:3}).category,'firstTrap')
assert.equal(d.say('result',{hits:2,balance:45,stake:1000,bomb:3}).category,'low')
assert.equal(d.say('result',{hits:2,balance:0,bomb:3}).mood,'crise')
assert.equal(d.say('result',{hits:10,balance:350,factor:12,automatic:true}).category,'auto')
assert.equal(d.say('resume',{hits:5,factor:1.2}).mood,'desconfiado')
assert.equal(d.getHistory().length,10)
assert.equal(d.getHistory()[0].category,'auto')
assert.equal(d.getCurrent().category,'resume')
assert.equal(recent.length,11)
const streak=[]
for(let i=0;i<40;i++){
 const item=d.say('safe',{hits:1,factor:1.05})
 assert.ok(!streak.slice(-5).includes(item.text),'Avoid repeats among five most recent')
 streak.push(item.text)
}
assert.equal(d.getHistory().length,10)
console.log('OK:',all.length,'frases, 5 bordões, categorias reais, humores, variedade e histórico.')
`,ctx)
