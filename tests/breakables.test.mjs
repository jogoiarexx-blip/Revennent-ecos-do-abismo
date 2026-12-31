import {test} from 'node:test'
import assert from 'node:assert/strict'
import {objects,nearby,discoveries,objectHint,separateObjects} from '../js/game/breakables.js'
import {Game} from '../js/game/game.js'
import {Garden} from '../js/game/garden.js'
import {Forge} from '../js/game/forge.js'
import {Archive} from '../js/game/archive.js'
import {Fortress} from '../js/game/fortress.js'
import {Heart} from '../js/game/heart.js'
import {Arsenal} from '../js/game/arsenal.js'

test('Seis capítulos com um raro por capítulo e 30 achados alcançáveis após liberar passagens',()=>{
 const arsenal=new Arsenal(),rare=new Set()
 assert.equal(objects.length,30)
 for(const o of objects){
  const cp=o.stage,C=[Game,Garden,Forge,Archive,Fortress,Heart][[6,12,18,25,30,40].findIndex(end=>cp<end)]
  const g=new C({arsenal,save:{cp,marketClear:cp===3,west:cp===3,east:cp===3,pack:cp===9,spoken:cp===20,fortress:C===Fortress,heart:C===Heart}})
  assert.ok(nearby(g).includes(o)&&nearby(g).length<=2)
  const p=g.p
  p.x=o.x;p.s=o.s;g.limit(p)
  assert.deepEqual([p.x,p.s],[o.x,o.s],o.key)
  p.s-=1.5;p.dir=0;g.limit(p)
  const before=arsenal.coins
  g.strike(p,'heavy',36)
  assert.equal(arsenal.coins-before,o.value,o.key)
  assert.equal(g.lastDrop.rare,o.rare)
  if(o.rare)rare.add(C)
  g.strike(p,'heavy',36,true)
  assert.equal(arsenal.coins-before,o.value)
 }
 assert.equal(rare.size,6)
 assert.equal(arsenal.claims.size,30)
 assert.equal(arsenal.coins,270)
})

test('Vaso do cais quebra no impacto de J, salva a recompensa e libera a passagem',()=>{
 const saves=[],g=new Game({arsenal:new Arsenal({},data=>saves.push(data))})
 assert.equal(objectHint(g,'J','K'),'J · Quebrar vaso')
 g.step(1/60,{press:{light:true}})
 assert.equal(g.arsenal.coins,0)
 for(let i=0;i<19;i++)g.step(1/60,{press:{}})
 assert.equal(g.arsenal.coins,5)
 assert.equal(saves.length,1)
 const resumed=new Game({arsenal:new Arsenal(saves[0])})
 assert.equal(discoveries(resumed),'Objetos do capítulo · 1 / 9')
 assert.equal(objectHint(resumed,'J','K'),'')
 resumed.strike(resumed.p,'light',10)
 assert.equal(resumed.arsenal.coins,5)
 const o=objects[0]
 for(const game of [new Game(),resumed]){
  game.p.x=o.x;game.p.s=o.s
  separateObjects(game)
  assert.equal(game.p.s===o.s,game===resumed)
 }
})

test('Caixa resiste a um golpe leve, o Eco pode completar a quebra, sem dano de costas ou de longe',()=>{
 const events=[],g=new Game({save:{cp:1}},(id,data)=>{if(id==='fx')events.push(data.kind)})
 const o=nearby(g)[0],p=g.p
 p.x=o.x;p.s=o.s-5
 g.strike(p,'light',10)
 p.s=o.s-2;p.dir=Math.PI
 g.strike(p,'light',10)
 assert.equal(g.dented.size,0)
 p.dir=0
 g.strike(p,'light',10)
 assert.equal(g.arsenal.coins,0)
 assert.ok(g.dented.has(o.key))
 g.strike({...p},'light',10,true)
 assert.equal(g.dented.size,0)
 assert.equal(g.arsenal.coins,8)
 assert.deepEqual(events.filter(x=>['crack','wood','gold'].includes(x)),['crack','wood','gold'])
})

test('Martelo acompanha o raio de Abalo e modos de treino ou visita não pagam recompensas',()=>{
 const g=new Forge({save:{cp:14}})
 const o=nearby(g)[0]
 Object.assign(g.p,{x:o.x,s:o.s-3,action:{hammer:true}})
 g.strike(g.p,'heavy',36)
 assert.equal(g.arsenal.coins,0)
 g.arsenal.skills.add('quake')
 g.strike(g.p,'heavy',36)
 assert.equal(g.arsenal.coins,18)
 for(const flag of ['drill','stress','visit']){
  const game=new Game()
  game[flag]=true
  game.strike(game.p,'light',10)
  assert.equal(game.arsenal.coins,0)
  assert.equal(discoveries(game),'')
 }
})
