import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Game,dist} from '../js/game/game.js'
import {Forge} from '../js/game/forge.js'
import {Garden} from '../js/game/garden.js'
import {Archive} from '../js/game/archive.js'
import {canWindUp} from '../js/game/tactics.js'

const dt=1/60
test('O segundo guarda contorna o primeiro sem ganhar velocidade',()=>{
 const g=new Game({save:{cp:3}})
 g.foes=[]
 Object.assign(g.p,{x:0,s:56})
 g.spawn(1,0,58)
 g.spawn(0,0,60)
 const f=g.foes[1],start={...f}
 g.enemy(f,dt)
 assert.ok(Math.abs(f.x)>.01)
 assert.ok(dist(f,start)<=dt*2.16+1e-8)
})

test('Uma esquiva exige preparo, tem recarga e não anula dano',()=>{
 for(const easy of [false,true]){
  const g=new Game({save:{cp:1},easy})
  const f=g.foes[0]
  g.foes=[f]
  Object.assign(g.p,{x:0,s:14,dir:0,action:{type:'heavy',impact:.32,t:.05}})
  Object.assign(f,{x:0,s:17})
  g.enemy(f,dt)
  assert.ok(!f.evadeTime)
  g.p.action.t=.12
  g.enemy(f,dt)
  assert.equal(!!f.evadeTime,!easy)
  if(!easy){
   assert.ok(f.evadeReady>g.time+4)
   const hp=f.hp
   g.strike(g.p,'heavy',36)
   assert.equal(f.hp,hp-36)
   g.enemy(f,dt)
   assert.equal(f.evadeTime,0)
   Object.assign(f,{mode:'walk',knock:0})
   g.enemy(f,dt)
   assert.equal(f.evadeTime,0)
  }
 }
})

test('Avisos levam em conta o tempo de voo de um mastim',()=>{
 const g={foes:[{mode:'warn',kind:2,t:.45,period:.87,hp:40}]}
 assert.equal(canWindUp(g,.84,0),false)
 assert.equal(canWindUp(g,1.14,1),true)
 g.foes.push({mode:'dive',hp:1})
 assert.equal(canWindUp(g,1.14,1),false)
})

test('Grupos nos quatro mapas respeitam o limite de ataques em curso',()=>{
 for(const [Chapter,cp] of [[Game,3],[Garden,10],[Forge,16],[Archive,22]]){
  for(const easy of [false,true]){
   const g=new Chapter({save:{cp,rescue:true},easy})
   const first=g.foes[0]
   g.p.x=first.x;g.p.s=first.s;g.p.inv=100
   let count=0
   for(let i=0;i<720;i++){
    g.step(dt,{})
    const active=g.foes.filter(f=>['warn','leap','dive'].includes(f.mode)).length
    count=Math.max(count,active)
    assert.ok(active<=(easy?1:2),'Limite excedido no trecho '+cp)
   }
   assert.ok(count>0,'Grupo inativo no trecho '+cp)
  }
 }
})

test('Chefes trocam ataques fora de alcance antes do aviso e mantêm o alvo marcado',()=>{
 const g=new Game({save:{cp:5}})
 Object.assign(g.boss,{n:1,t:0})
 g.p.s=96
 g.bossStep(dt)
 assert.equal(g.boss.type,'punho')
 g.p.s=104
 g.bossStep(dt)
 assert.equal(g.boss.aim.s,96)
 const forge=new Forge({save:{cp:17}})
 Object.assign(forge.boss,{phase:3,hp:400,t:0})
 Object.assign(forge.p,{x:12,s:134})
 forge.bossStep(dt)
 assert.equal(forge.boss.type,'drop')
 const archive=new Archive({save:{cp:24,beyond:true}})
 Object.assign(archive.boss,{phase:3,x:-6,t:0})
 Object.assign(archive.p,{x:11.4,s:184.6})
 archive.bossStep(dt)
 assert.equal(archive.boss.type,'shards')
})

test('A Mãe não desperdiça o chamado quando os dois mastins estão vivos',()=>{
 const g=new Garden({save:{cp:11}})
 Object.assign(g.boss,{t:0,hp:600,phase:2})
 g.spawn(2,-4,141);g.spawn(2,4,141)
 g.bossStep(dt)
 assert.equal(g.boss.type,'lança')
 assert.equal(g.foes.length,2)
})
