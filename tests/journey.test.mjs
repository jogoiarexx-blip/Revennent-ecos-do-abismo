import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../js/game/game.js'
import {Garden} from '../js/game/garden.js'
import {Forge} from '../js/game/forge.js'
import {Archive} from '../js/game/archive.js'
import {Fortress} from '../js/game/fortress.js'
import {Heart} from '../js/game/heart.js'
import {Attempts,cycle,difficulty,encounter,fighting,nextChapter} from '../js/game/journey.js'
test('Seis capítulos preservam o selo e a bênção via menu e passagem direta',()=>{
 for(const seal of [false,true])for(const gift of ['vida','forca']){
  let g=new Game({save:{cp:5,gift,seal}})
  for(const [id,Chapter] of Object.entries({garden:Garden,forge:Forge,archive:Archive,fortress:Fortress,heart:Heart})){
   const slot=JSON.parse(JSON.stringify(g.save()))
   const data=nextChapter(id,g,{seal:!seal,gift:'forca'})
   assert.deepEqual(nextChapter(id,null,slot),data)
   g=new Chapter({save:data,arsenal:g.arsenal})
   assert.equal(g.seal,seal)
   assert.equal(g.gift,gift)
   assert.equal(g.stage,data.cp)
  }
 }
})
test('Dificuldades, defesa e regeneração de essência',()=>{
 const config={easy:false}
 for(const [name,loss] of [['Guardião',20],['Abismo',26],['História',13]]){
  assert.equal(difficulty(config),name)
  const g=new Game({...config,save:{cp:1}})
  assert.ok(fighting(g))
  g.hurt(g.foes[0],20)
  assert.equal(g.p.hp,100-loss)
  g.p.mana=0;g.step(1/60,{})
  assert.ok(Math.abs(g.p.mana-(name==='Abismo'?.75:1)*3.5/60)<1e-9)
  const h=new Game({...config,save:{cp:1}})
  h.p.guard=true;h.p.block=.21;h.hurt(h.foes[0],20)
  assert.equal(h.p.hp===100,name==='História')
  cycle(config)
 }
 assert.equal(difficulty(config),'Guardião')
})
test('A ajuda exige três quedas, confirmação e o mesmo encontro',()=>{
 const a=new Attempts(),g=new Game({save:{cp:1}})
 a.lose(g);a.lose(g);assert.ok(!a.eligible(g))
 a.lose(g);assert.ok(a.eligible(g))
 g.hurt(g.foes[0],10);assert.equal(g.p.hp,90)
 g.assist=a.key;g.p.inv=0;g.hurt(g.foes[0],10);assert.equal(g.p.hp,83)
 g.sentry=true;assert.notEqual(encounter(g),a.key)
 g.p.inv=0;g.hurt(g.foes[0],10);assert.equal(g.p.hp,73)
 a.lose(g);assert.equal(a.count,1)
})
