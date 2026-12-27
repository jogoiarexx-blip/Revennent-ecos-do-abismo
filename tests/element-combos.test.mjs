import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Arsenal} from '../js/game/arsenal.js'
import {Game} from '../js/game/game.js'
import {Forge} from '../js/game/forge.js'
import {Records,feats} from '../js/game/feats.js'
import {ElementPractice} from '../js/game/practice.js'
import {finishRate,finishFocus} from '../js/game/motion.js'
import {followUp} from '../js/hud.js'

function arena(hammer=false){
 const arsenal=new Arsenal({elos:2,hammer:2})
 const records=new Records(arsenal)
 const Chapter=hammer?Forge:Game
 const g=new Chapter({save:{cp:hammer?14:0},arsenal,records})
 g.foes=[]
 for(const [x,d] of [[0,1.6],hammer?[3.6,0]:[0,5.8]]){
  g.spawn(0,x,g.p.s+d)
  const f=g.foes.at(-1)
  f.hp=f.max=500
 }
 const step=(press={},heavy=false)=>g.hero(1/60,{press,heavy})
 const charge=()=>{
  for(let i=0;i<70;i++)step({heavy:!i},true)
  for(let i=0;i<32&&!g.p.aftershock;i++)step()
 }
 return {g,p:g.p,records,step,charge}
}

for(const hammer of [false,true]){
 const name=hammer?'Coroa de Fogo':'Fenda Azul'
 test(name+' aceita o toque durante a recuperação e conta uma vez por golpe',()=>{
  const {p,g,records,step,charge}=arena(hammer)
  charge()
  assert.equal(followUp(p).name,name)
  const before=g.foes.map(f=>f.hp)
  step({heavy:true},true)
  for(let i=0;i<82;i++)step()
  assert.ok(g.foes.every((f,i)=>f.hp<before[i]))
  assert.equal(p.aftershock,null)
  assert.equal(records.totals[hammer?'wheels':'thrusts'],1)
  const id=hammer?'flame':'bolt'
  assert.equal(records.claim(id),hammer?40:35)
  const next=new Records(new Arsenal(g.arsenal.save()),records.totals)
  assert.equal(next.claim(id),0)
 })
 test(name+' sem alvo, expiração, mudança de trecho e dano cancelam a oportunidade',()=>{
  for(const cause of ['miss','expire','stage','hurt','dodge']){
   const {g,p,records,charge,step}=arena(hammer)
   charge()
   assert.ok(p.aftershock)
   if(cause==='miss'){
    g.foes=[]
    step({heavy:true},true)
    for(let i=0;i<70;i++)step()
   }
   if(cause==='expire')for(let i=0;i<100;i++)step()
   if(cause==='stage'){g.stage++;step()}
   if(cause==='hurt')g.hurt(g.foes[0],5,false)
   if(cause==='dodge')step({dodge:true})
   assert.ok(!p.aftershock)
   assert.equal(records.totals.thrusts+records.totals.wheels,0)
  }
 })
 test(name+' usa no treino os tempos da campanha e não libera prêmios',()=>{
  const g=new ElementPractice(Number(hammer),true)
  const a=g.arsenal.save()
  g.records=new Records(g.arsenal)
  for(let i=0;i<242;i++)g.step(1/60,{})
  assert.ok(g.finished)
  assert.equal(g.result,'Combo concluído')
  assert.deepEqual(g.arsenal.save(),a)
  assert.equal(g.records.ready.size,0)
  assert.equal(g.records.totals.hits+g.records.totals.thrusts+g.records.totals.wheels,0)
 })
}

test('Dois vereditos requer duas execuções no mesmo trecho e paga uma única vez',()=>{
 const {g,p,records,step}=arena()
 const feat=feats.find(f=>f.id==='pair')
 const execute=()=>{
  g.spawn(0,p.x,p.s+1)
  const victim=g.foes.at(-1)
  victim.hp=10
  g.execute(victim)
  for(let i=0;i<64;i++)step()
  assert.equal(victim.hp,0)
 }
 execute()
 g.enter(1)
 execute()
 assert.equal(records.current(g,feat),1)
 assert.equal(records.claim('pair'),0)
 execute()
 assert.equal(records.claim('pair'),25)
 assert.equal(records.claim('pair'),0)
})
test('O foco atinge o pico no contato e a velocidade volta ao normal ao sair',()=>{
 for(const kind of [0,1,2,6]){
  const {g,p}=arena(kind===1),f=g.foes[0]
  f.kind=kind;g.execute(f)
  const a=p.action
  assert.equal(finishFocus(a),0)
  assert.equal(finishRate(a),1)
  a.t=a.impact
  assert.equal(finishFocus(a),1)
  assert.ok(finishRate(a)>.43&&finishRate(a)<.45)
  a.t=a.len
  assert.equal(finishFocus(a),0)
  assert.equal(finishRate(a),1)
 }
 assert.equal(finishRate(null),1)
})

test('Dano recebido depois do segundo toque não deixa um ataque pesado pendente',()=>{
 const {p,g,step,charge}=arena(true)
 charge()
 step({heavy:true},true)
 assert.ok(g.queue.follow)
 g.hurt(g.foes[0],8,false)
 for(let i=0;i<29;i++)step()
 assert.equal(p.action,null)
 assert.equal(p.aftershock,null)
})
