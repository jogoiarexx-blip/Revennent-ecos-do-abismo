import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Game,dist} from '../js/game/game.js'
import {Garden,lamps,pyres,plate,lens,relic,crypt,memory,map} from '../js/game/garden.js'
function run(save={},easy=false){
 let events=[],saves=[]
 const g=new Garden({save,easy},(k,v)=>{
  if(k==='save')saves.push(structuredClone(v))
  else events.push(k==='fx'?v.kind:k)
 })
 function step(input={},n=1){for(let i=0;i<n;i++)g.step(1/60,input)}
 function press(key){step({press:{[key]:true}})}
 function go(x,s,tolerance=.125){
  if(typeof x==='object')({x,s}=x)
  for(let i=0;i<540;i++){
   let a=x-g.p.x,b=s-g.p.s,d=Math.hypot(a,b)
   if(d<tolerance)return
   step({x:a/d,s:b/d})
  }
  throw Error('Bloqueio em '+g.stage+' '+g.done+' '+g.p.x+' '+g.p.s+' até '+x+' '+s)
 }
 function fight(){
  for(let i=0;i<2200&&g.foes.length&&!g.done;i++){
   let p=g.p,f=g.nearest(),d=dist(p,f),k=d>2.55?1/d:0
   step({x:(f.x-p.x)*k,s:(f.s-p.s)*k,press:{act:!!g.finisher,heavy:i%12===0,ash:g.torch&&i%182===0&&d<5,pull:f.kind===3&&d>6&&i%63===0}})
  }
  assert.equal(g.done,'');assert.equal(g.foes.length,0)
 }
 return {g,events,saves,step,press,go,fight}
}
test('Percurso dos jardins, os dois segredos, a trava do Eco, a Mãe e a ponte',()=>{
 let {g,events,saves,step,press,go,fight}=run()
 go(0,12);fight()
 go(relic);press('act');assert.ok(g.torch)
 go(lamps[0].x,lamps[0].s-1.3);press('ash')
 let again=run(saves.at(-1))
 assert.ok(again.g.torch);assert.deepEqual(again.g.lamps,[true,false])
 go(lamps[1].x,lamps[1].s-1.3);press('ash');assert.ok(g.ready)
 go(0,43);go(crypt);press('act');assert.ok(g.bloom);go(0,43)
 go(0,55);fight();assert.ok(g.pressure)
 go(lens);press('act');assert.equal(g.aligned,false)
 go(plate);press('echo');step({},125);go(lens);press('echo');press('act')
 assert.ok(g.aligned)
 go(0,87);go(memory);press('act');assert.ok(g.letter&&events.includes('memory'))
 go(0,87);go(0,100);fight();assert.ok(g.ring)
 go(0,132,.09);let b=g.boss
 assert.equal(g.cp,11);assert.equal(b.hp,1100)
 const phases=new Set()
 for(let cycle=0;cycle<6&&g.boss;cycle++){
  phases.add(b.phase)
  for(let i of [0,1]){
   go(pyres[i].x,pyres[i].s-1.3);press('ash')
   if(b.open>0)break
  }
  go(0,143.8)
  for(let i=0;i<340&&g.boss&&!g.done&&b.state!=='change';i++){
   phases.add(b.phase)
   step({press:{heavy:i%13===0,rage:g.p.fury>=100}})
  }
  if(b.state==='change')step({},115)
 }
 assert.ok(g.bridge);assert.equal(phases.size,3);assert.equal(g.done,'')
 go(map);press('act');assert.equal(g.done,'won')
 assert.equal(events.filter(k=>k==='finish').length,1)
 const reloaded=run(saves.at(-1)).g
 assert.ok(reloaded.boss&&reloaded.letter&&reloaded.bloom)
 assert.equal(reloaded.boss.phase,1)
})
test('Finalizações de corte e ruptura atingem uma vez, sem matar o chefe por interação',()=>{
 for(let kind of [0,1,2,3]){
  let {g,press,step,events}=run()
  g.spawn(kind,0,6);let f=g.foes[0];g.wound(f,.67*f.hp,g.p,true)
  g.p.mana=18
  assert.ok(g.finisher);press('act');step({},8);assert.equal(g.kills,0)
  step({},60);assert.equal(g.kills,1);assert.ok(g.p.mana>=36)
  assert.equal(events.filter(k=>k===(kind===0||kind===3?'sever':'crush')).length,1)
 }
 let {g}=run({cp:11});g.boss.hp=8;assert.ok(!g.finisher)
})
test('Custos do Pulso, imunidade à interrupção e duração da Fúria',()=>{
 let {g,press,step}=run({cp:8,torch:true})
 g.p.mana=0;press('ash');assert.equal(g.p.ash,0)
 g.p.s=41;g.p.x=-4.8;press('ash');assert.ok(g.lamps[0])
 g.p.s=34;g.p.x=0;step({},35)
 g.p.mana=100;press('ash');assert.equal(g.p.mana,70)
 assert.equal(g.p.fury,0)
 g.p.fury=100;press('rage');press('heavy')
 assert.equal(g.p.fury,0);assert.ok(g.p.action.damage>62)
 g.hurt(g.p,15,false);assert.ok(g.p.action);assert.equal(g.p.hp,85)
 step({},484);assert.equal(g.p.rage,0)
})
test('Proteção da Mãe expira sem essência e o chamado limita a dois mastins',()=>{
 const {g,step}=run({cp:11},true)
 let b=g.boss;g.p.mana=0;step({},1210)
 assert.ok(b.open>0)
 b.hp=700;step({},360)
 assert.equal(g.foes.length,2)
 for(let i=0;i<1500&&!g.done;i++){step();assert.ok(g.foes.length<=2)}
})
test('Porto e jardins mantêm slots independentes e preservam o selo já conquistado',()=>{
 let porto=new Game({save:{cp:5,seal:true,gift:'vida'}}),old=porto.save()
 let garden=run({cp:6,seal:porto.seal,gift:porto.gift}).g
 assert.equal(garden.hpmax,135);assert.equal(garden.save().garden,true)
 assert.deepEqual(old,porto.save());assert.equal(porto.cp,5)
})
