import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game,dist} from '../js/game/game.js'
import {Arsenal} from '../js/game/arsenal.js'
import {FinishPractice} from '../js/game/practice.js'
import {swing} from '../js/game/motion.js'
import {weaponTone} from '../js/render/combat.js'
import {impactLabel} from '../js/hud.js'

const dt=1/60
for(const [kind,hammer,title] of [[0,false,'Corte duplo'],[1,false,'Ruptura'],[1,true,'Sentença do Limiar'],[6,false,'Queda prismática']]){
 test('Finalização • '+title+' mantém o alvo no contato e acerta uma só vez',()=>{
  const effects=[],g=new Game({},(k,v)=>{if(k==='fx')effects.push(v)})
  g.spawn(0,-3,5.5)
  const f=g.foes[0],p=g.p
  f.kind=kind;f.hp=16;p.hammer=hammer
  g.hero(dt,{press:{act:true}})
  const a=p.action
  assert.equal(a.name,title)
  while(a.t+dt<a.impact)g.hero(dt,{})
  assert.equal(f.hp,16)
  g.hero(dt,{})
  assert.ok(Math.abs(dist(p,f)-a.reach)<1e-6)
  assert.equal(f.hp,0)
  if(!hammer){
   const left=swing(a,p.chain,-1,a.impact),right=swing(a,p.chain,1,a.impact)
   assert.ok(Math.abs(left.z+a.reach)<1e-6)
   assert.ok(Math.abs(left.x+right.x)<1e-6)
   assert.ok(left.y>=.32)
  }
  for(let i=0;i<60;i++)g.hero(dt,{})
  assert.equal(g.kills,1)
  assert.equal(p.action,null)
  assert.equal(effects.filter(v=>['crush','sever'].includes(v.kind)).length,1)
  const hit=effects.find(v=>v.kind==='hit')
  assert.deepEqual(impactLabel(hit),{text:'16',tone:'execution'})
  assert.equal(effects.find(v=>v.kind==='fall').other.finish,true)
 })
}
test('Treino de finalizações • troca os três alvos sem creditar o saque ou trocar o equipamento',()=>{
 const a=new Arsenal({coins:30,hammer:2,elos:3},()=>assert.fail('gravou na campanha'))
 const before=a.save()
 let round=0
 for(const weapon of ['Elos II','Elos IV','Martelo III']){
  const g=new FinishPractice(a,round,kind=>assert.ok(['fx','sound'].includes(kind)))
  assert.equal(g.weapon,weapon)
  assert.equal(g.interact,'Finalizar')
  g.step(dt,{press:{act:true}})
  assert.equal(g.interact,'')
  for(let n=0;n<80;n++)g.step(dt,{press:{act:true}})
  assert.equal(g.interact,'Próxima finalização')
  assert.equal(g.kills,1)
  assert.equal(g.arsenal.coins,30)
  assert.deepEqual(a.save(),before)
  round=g.next
 }
 assert.equal(round,0)
})
test('Cada evolução tem uma cor própria e a projeção mantém a mesma cor',()=>{
 for(const hammer of [false,true]){
  const count=hammer?3:4
  const colors=new Set()
  for(let level=1;level<=count;level++){
   const gear={hammer:level,elos:level}
   colors.add(weaponTone(gear,hammer).core)
   assert.equal(weaponTone(gear,hammer,true),weaponTone({},false,true))
  }
  assert.equal(colors.size,count)
 }
})
