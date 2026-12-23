import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Forge,weights,rack,seal,plate,valve,letter,anvils,lift} from '../js/game/forge.js'
import {Arsenal} from '../js/game/arsenal.js'
import {dist} from '../js/game/game.js'
const run=(g,n=1,input={})=>{for(let i=0;i<n;i++)g.step(1/60,input)}
const press=(g,key)=>run(g,1,{press:{[key]:true}})
const point=(x,s)=>({x,s})
function walk(g,a){
 for(let i=0;i<420;i++){
  let d=dist(g.p,a)
  if(d<.13)return
  run(g,1,{x:(a.x-g.p.x)/d,s:(a.s-g.p.s)/d})
 }
 assert.fail('Trecho bloqueado '+JSON.stringify([g.stage,g.p.x,g.p.s,a]))
}
function fight(g){
 for(let i=0;i<1500&&g.foes.length&&!g.done;i++){
  const f=g.nearest()
  const d=dist(g.p,f),k=d>2.1?1/d:0
  run(g,1,{x:(f.x-g.p.x)*k,s:(f.s-g.p.s)*k,press:{heavy:d<2.55,act:!!g.finisher}})
 }
 assert.equal(g.foes.length,0);assert.ok(!g.done)
}
test('Doca, contrapesos, segredo, Primaz, trava de Eco, carta e esteiras com controles normais',()=>{
 const saves=[]
 const g=new Forge({},(k,v)=>{if(k==='save')saves.push(v)})
 fight(g);walk(g,point(0,36));assert.equal(g.stage,13)
 for(let o of weights){walk(g,o);press(g,'act')}
 walk(g,rack);press(g,'act');assert.ok(g.hammer)
 walk(g,seal);press(g,'heavy');run(g,60);assert.ok(g.vigor)
 walk(g,rack);walk(g,point(0,54));fight(g);assert.equal(g.kills,4)
 walk(g,point(0,89));walk(g,valve);press(g,'heavy');run(g,60)
 assert.equal(g.cooled,false)
 walk(g,plate);press(g,'echo');run(g,125);walk(g,valve)
 press(g,'echo');press(g,'heavy');run(g,59);assert.ok(g.cooled)
 walk(g,point(5,96));walk(g,letter);press(g,'act');assert.ok(g.letter)
 walk(g,point(0,96));walk(g,point(0,106));fight(g)
 walk(g,point(0,135));assert.equal(g.boss.hp,1300)
 assert.equal(saves.at(-1).cp,17)
 assert.ok(saves.every(s=>s.forge&&!s.garden))
 for(let data of saves){
  const restored=new Forge({save:data})
  assert.equal(restored.stage,data.cp)
  assert.equal(restored.p.hammer,data.hammer)
  assert.equal(restored.vigor,data.vigor)
  assert.equal(restored.cooled,data.cooled)
 }
})
test('Queda fixa o alvo, quebra armadura e libera o elevador após três fases',()=>{
 const g=new Forge({save:{cp:17,fury:100},arsenal:new Arsenal({hammer:3})})
 walk(g,anvils[2]);run(g,130)
 assert.equal(g.boss.type,'drop');assert.ok(dist(g.boss.aim,anvils[2])<.2)
 walk(g,point(0,146));run(g,30);assert.ok(g.boss.open>0)
 press(g,'rage')
 const phases=new Set([1])
 for(let i=0;i<1200&&g.boss&&!g.done;i++){
  phases.add(g.boss.phase)
  run(g,1,{press:{heavy:true}})
 }
 assert.deepEqual([...phases],[1,2,3]);assert.equal(g.boss,null)
 run(g,60);walk(g,lift);press(g,'act');assert.equal(g.done,'won');assert.equal(g.arsenal.coins,200)
})
test('Fases do Ferreiro alteram esteiras, jato e cone. O sopro dispara três vezes',()=>{
 const g=new Forge({save:{cp:17}})
 let b=g.boss;b.hp=850;run(g,1);assert.equal(g.belts.length,1)
 run(g,90);assert.equal(b.type,'steam')
 run(g,75);assert.equal(g.p.hp,85)
 b.hp=420;run(g,1);assert.equal(g.belts.length,2)
 run(g,90);assert.equal(b.type,'breath');run(g,180)
 assert.equal(b.pulses,3);assert.equal(g.p.hp,61)
})
test('O Carcereiro resiste à atração e o martelo melhorado remove duas placas',()=>{
 const g=new Forge({save:{cp:14},arsenal:new Arsenal({hammer:3})})
 const f=g.foes[0];f.s=g.p.s+2.3;g.pull();assert.equal(f.s,g.p.s+2.3)
 press(g,'heavy');run(g,20);assert.equal(f.armor,3)
 run(g,10);assert.equal(f.armor,1)
})
test('Melhorias antigas migram e o martelo persiste após recarga',()=>{
 const a=new Arsenal({coins:280,elos:4})
 assert.equal(a.hammer,1);assert.ok(a.upgrade('hammer'));assert.ok(a.upgrade('hammer'))
 const b=new Arsenal(a.save());assert.equal(b.hammer,3);assert.equal(b.elos,4);assert.equal(b.coins,0)
})
