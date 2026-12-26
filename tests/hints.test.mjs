import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Hints} from '../js/game/hints.js'
import {Game} from '../js/game/game.js'
import {Garden} from '../js/game/garden.js'
import {Forge} from '../js/game/forge.js'
import {Archive} from '../js/game/archive.js'
import {Fortress} from '../js/game/fortress.js'
import {Heart} from '../js/game/heart.js'
const advance=(h,g,n)=>{for(let i=0;i<n;i++)h.step(g)}
for(const [C,stages] of [[Game,[2,3]],[Garden,[8,9]],[Forge,[13,15]],[Archive,[19,21]],[Fortress,[26]],[Heart,[30,31]]]){
 test('Sira oferece pista e solução nos enigmas de '+C.name,()=>{
  const h=new Hints()
  for(const cp of stages){
   const g=new C({save:{cp,marketClear:true,pack:true,fortress:true,heart:true}})
   assert.equal(g.stage,cp)
   advance(h,g,5399)
   assert.equal(h.read(g),null)
   assert.match(h.step(g),/pista/)
   assert.equal(h.read(g).length,1)
   advance(h,g,5399);assert.match(h.step(g),/solução/)
   assert.equal(h.read(g).length,2)
  }
 })
}
test('O relógio para em desvios, combates e visitas e reinicia ao avançar',()=>{
 const h=new Hints(),g=new Game({save:{cp:2}})
 advance(h,g,3000)
 g.p.x=-12;advance(h,g,3000);g.p.x=0
 g.foes.push({});advance(h,g,3000);g.foes=[]
 g.visit={};advance(h,g,3000);g.visit=null
 assert.equal(h.ticks,3000)
 advance(h,g,2400);assert.equal(h.read(g).length,1)
 g.counter=true;h.step(g);assert.equal(h.ticks,1)
 assert.equal(h.read(g),null)
 g.opened=true;advance(h,g,10800);assert.equal(h.ticks,0)
})
