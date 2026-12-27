import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../js/game/game.js'
import {Forge} from '../js/game/forge.js'
import {Arsenal} from '../js/game/arsenal.js'
import {followUp} from '../js/hud.js'

function arena(level,hammer=false){
 const events=[],Chapter=hammer?Forge:Game
 const arsenal=new Arsenal({elos:level,hammer:level})
 const g=new Chapter({save:{cp:hammer?14:0},arsenal},(k,v)=>events.push([k,v]))
 g.foes=[]
 const add=d=>{
  g.spawn(0,0,g.p.s+d)
  const f=g.foes.at(-1)
  f.hp=f.max=500
  return f
 }
 const step=(key,heavy=false)=>g.hero(1/60,{heavy,press:key?{[key]:true}:{}})
 const hold=n=>{for(let i=0;i<n;i++)step(i===0?'heavy':null,true)}
 const finish=()=>{for(let i=0;i<70;i++)step()}
 const fx=kind=>events.filter(([k,v])=>k==='fx'&&v.kind===kind)
 return {g,p:g.p,add,step,hold,finish,fx}
}
test('Nível I, carga comum e segunda carga mantêm janelas separadas',()=>{
 for(const [level,ticks] of [[1,100],[2,42],[2,65],[2,66],[2,125]]){
  const {p,add,hold,finish,fx}=arena(level)
  const first=add(1.6),second=add(5),infused=level>1&&ticks>=66
  hold(ticks)
  if(ticks===66)assert.equal(followUp(p).name,'Solte · Raio')
  finish()
  const damage=54*(level===1?1:1.1)*(infused?1.15:1)
  assert.ok(Math.abs(500-first.hp-damage)<1e-6)
  assert.equal(500-second.hp,infused?18:0)
  assert.equal(fx('arc').length,infused?2:0)
 }
})
test('Arco escolhe o vizinho mais perto, respeita o nível e não repete vítimas',()=>{
 for(const level of [2,3,4]){
  const {add,hold,finish,fx}=arena(level)
  add(1.6);add(2)
  const far=add(25),list=[14,10,6,5].map(add).reverse()
  hold(67);finish()
  assert.equal(fx('arc').length,level)
  assert.equal(fx('hit').length,1+level)
  assert.equal(far.hp,500)
  list.forEach((f,i)=>assert.equal(500-f.hp,i<level-1?12+6*(level-1):0))
 }
})
test('Brasa respeita o alcance e exclui alvos já atingidos pelo Abalo',()=>{
 for(const level of [2,3]){
  const {g,p,add,hold,finish,fx}=arena(level,true)
  g.arsenal.skills.add('quake')
  const direct=add(1.6),quake=add(3.4),near=add(4.7),edge=add(6.5)
  hold(66)
  assert.equal(followUp(p).name,'Solte · Brasa')
  finish()
  assert.ok(direct.hp<350)
  assert.equal(500-quake.hp,22)
  assert.equal(500-near.hp,level===2?26:36)
  assert.equal(500-edge.hp,level===2?0:36)
  assert.equal(fx('ember').length,1)
 }
})
test('A Maré circular permite usar os Elos com o martelo equipado',()=>{
 const {p,add,hold,finish,fx}=arena(3,true)
 add(1.6);add(5)
 p.lights=2;p.chainTime=.8
 hold(68)
 assert.equal(p.action.move,'sweep')
 assert.equal(followUp(p).name,'Solte · Raio')
 finish()
 assert.equal(fx('arc').length,2)
 assert.equal(fx('ember').length,0)
})
test('Esquiva, golpe no vazio e Abalo isolado não ativam o elemento',()=>{
 for(const hammer of [false,true])for(const dodge of [false,true]){
  const {g,add,hold,step,finish,fx}=arena(3,hammer)
  g.arsenal.skills.add('quake')
  add(dodge?1.6:hammer?3.4:5)
  const extra=add(6)
  hold(67)
  if(dodge)step('dodge')
  finish()
  assert.equal(fx('arc').length+fx('ember').length,0)
  assert.equal(extra.hp,500)
 }
})
test('Eco grava a carga comum sem repetir o raio nem seu bônus',()=>{
 const {g,add,hold,finish,fx}=arena(2)
 const f=add(1.6),other=add(5)
 g.counter=true;g.echo()
 hold(67);finish()
 assert.ok(Math.abs(g.e.attack.damage-54*1.1)<1e-6)
 const hp=f.hp
 g.echo();finish();finish()
 assert.ok(Math.abs(hp-f.hp-54*1.1*.35)<1e-6)
 assert.equal(other.hp,482)
 assert.equal(fx('arc').length,2)
})
