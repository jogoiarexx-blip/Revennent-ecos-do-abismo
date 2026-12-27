import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game,angle,dist} from '../js/game/game.js'
import {Arsenal} from '../js/game/arsenal.js'
import {Records} from '../js/game/feats.js'
import {affinity,advanceStatus,inflict,spreadDamage,weaponDamage} from '../js/game/affinity.js'
import {element} from '../js/game/elements.js'
import {approach,canWindUp,evade} from '../js/game/tactics.js'
import {affinityLabel,impactLabel} from '../js/hud.js'

function arena(kind=0,fire=false){
 const log=[],arsenal=new Arsenal({elos:2,hammer:2})
 const g=new Game({arsenal},(k,v)=>log.push([k,v]))
 g.foes=[]
 g.p.hammer=fire
 g.spawn(kind,0,g.p.s+1.6)
 const f=g.foes[0]
 f.hp=f.max=500
 return {g,f,log}
}

test('Carga respeita cada afinidade e mantém a carga física e o Eco',()=>{
 for(const fire of [false,true])for(const kind of [0,1,2])for(const held of [45,70]){
  const {g,f}=arena(kind,fire)
  for(let i=0;i<98;i++)g.hero(1/60,{press:{heavy:i===0},heavy:i<held})
  const effect=(fire?[0,-1,1]:[0,1,-1])[kind]
  const damage=(fire?88*1.12:36*1.1)*1.5*(held===45?1:1.15+.1*effect)
  assert.ok(Math.abs(500-f.hp-damage)<1e-6)
  assert.equal(f.status?.fire,held===70&&effect>=0?fire:undefined)
  assert.equal(weaponDamage(g,f,{action:{contacts:new Set(),hammer:fire}},40),40)
 }
})

test('Raio e fogo têm efeitos opostos nos nove tipos e não afetam fases de chefe',()=>{
 for(let kind=0;kind<=8;kind++){
  const f={kind}
  const match=[0,1,-1,-1,1,1,-1,1,-1][kind]
  assert.equal(affinity(f,false),match)
  assert.equal(affinity(f,true),match?-match:0)
 }
 const {g,f}=arena(1)
 g.boss=f;f.phase=1
 assert.equal(affinity(f,false),0)
 inflict(g,f,false)
 assert.equal(f.status,undefined)
})

test('Propagação e combos ajustam o dano e preservam o efeito anterior contra resistência',()=>{
 for(const fire of [false,true])for(const kind of [0,1,2]){
  const {g,f}=arena(kind,fire)
  const strength=affinity(f,fire)
  if(strength<0)inflict(g,f,!fire)
  spreadDamage(g,f,fire,40)
  const shield=kind===1?.16:1
  assert.ok(Math.abs(500-f.hp-(40+10*strength)*shield)<1e-7)
  assert.equal(f.status.fire,strength<0?!fire:fire)
  g.p.action={contacts:new Set(),follow:true,move:fire?'vortex':'pierce'}
  assert.equal(weaponDamage(g,f,g.p,40),40+8*strength)
 }
})

test('Queimadura renovada dá três pulsos e a morte paga uma única vez',()=>{
 for(const kind of [0,2]){
  const {g,f,log}=arena(kind)
  g.records=new Records(g.arsenal)
  const loss=kind?6:4
  f.hp=2*loss+1
  inflict(g,f,true)
  advanceStatus(g,.85)
  inflict(g,f,true)
  advanceStatus(g,.99)
  assert.equal(f.hp,2*loss+1)
  advanceStatus(g,1.01)
  assert.equal(f.hp,1)
  assert.equal(f.mode,'walk')
  advanceStatus(g,1)
  advanceStatus(g,5)
  const ticks=log.filter(([id])=>id==='burn').map(([,v])=>impactLabel(v).text)
  assert.deepEqual(ticks,['−'+loss,'−'+loss,'−1'])
  assert.equal(g.kills,1)
  assert.equal(g.arsenal.coins,kind?12:10)
  assert.equal(g.records.totals.hits,0)
  assert.equal(g.records.totals.kills,1)
  assert.equal(g.records.totals.rush,1)
 }
})

test('O fogo respeita a animação e a contagem da finalização',()=>{
 const {g,f}=arena()
 g.records=new Records(g.arsenal)
 f.hp=1
 inflict(g,f,true)
 advanceStatus(g,.97)
 g.execute(f)
 for(let i=0;i<60;i++)g.hero(1/60,{})
 assert.equal(g.records.totals.finishes,1)
 assert.equal(g.kills,1)
})

test('Raio limita avanço, ataques e esquiva sem bloquear após expirar',()=>{
 for(const kind of [0,1]){
  const {g,f}=arena(kind)
  g.p.s=14;f.s=18
  f.evadeTime=.1
  inflict(g,f,false)
  assert.equal(f.status.duration,kind?2.5:2)
  assert.equal(f.evadeTime,0)
  assert.equal(affinityLabel(f,null),'Eletrizado')
  assert.equal(evade(g,f,4,Math.PI,.1),false)
  approach(g,f,Math.PI,4,.1,2)
  assert.ok(Math.abs(18-f.s-.13)<1e-7)
  advanceStatus(g,1.99)
  assert.equal(canWindUp(g,.84,f.kind,f),false)
  advanceStatus(g,kind?.51:.01)
  assert.equal(canWindUp(g,.84,f.kind,f),true)
  assert.equal(affinityLabel(f,null),'')
 }
})

test('Apenas um aliado se afasta da carga e a dificuldade fácil dispensa a manobra',()=>{
 for(const easy of [false,true]){
  const {g,f:lead}=arena()
  g.stage=1;g.easy=easy;g.p.s=14;lead.s=16
  g.spawn(1,1.7,17);g.spawn(0,-1.8,16.5)
  const f=g.foes[1],before=dist(lead,f)
  const a=g.p.action={charged:true,charge:1,element:element('elos',2)}
  assert.equal(affinityLabel(f,a),'Fraco a raio')
  assert.equal(affinityLabel(f,{...a,hammer:true}),'Resiste a fogo')
  approach(g,f,angle(f,g.p),dist(f,g.p),.2,2)
  assert.equal(g.flanker===f,!easy)
  if(!easy)assert.ok(dist(lead,f)>before)
 }
})
