import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../js/game/game.js'
import {Garden} from '../js/game/garden.js'
import {Archive} from '../js/game/archive.js'
import {Arsenal} from '../js/game/arsenal.js'
import {Records} from '../js/game/feats.js'
import {featSheet} from '../js/feats.js'
import {advanceStatus,inflict} from '../js/game/affinity.js'
const chapters=[Game,Garden,Archive],stages=[4,9,18]
function setup(id,arsenal=new Arsenal()){
 const g=new chapters[id]({save:{cp:stages[id]},arsenal})
 const f=g.foes.find(o=>o.elite)
 assert.equal(g.foes.length,[3,4,3][id])
 assert.equal(g.foes.filter(o=>o.elite).length,1)
 g.foes=[f];g.p.x=f.x;g.p.s=f.s-3.2;g.p.inv=0;f.wait=0
 return {g,f}
}
function announce(g,f){
 g.enemy(f,.01)
 assert.equal(f.mode,'warn')
 assert.equal(f.period,f.elite.period)
}
test('Corte longo chega além do golpe normal, permite aparo e alterna',()=>{
 for(const guard of [false,true]){
  const {g,f}=setup(0),hp=g.p.hp
  announce(g,f)
  g.p.guard=guard;g.p.block=.04
  g.enemy(f,f.period)
  assert.equal(g.p.hp,hp-(guard?0:18))
  if(guard)assert.ok(f.hp<f.max)
  f.mode='walk';f.wait=0;f.knock=0;g.p.s=f.s-1.8
  g.enemy(f,.01)
  assert.equal(f.mode,'warn')
  assert.equal(f.specialMove,null)
 }
})
test('Canto triplo mantém a direção anunciada e pode ser interrompido',()=>{
 for(const stop of [false,true]){
  const {g,f}=setup(1)
  announce(g,f)
  g.p.x+=2
  if(stop)g.wound(f,1,g.p,true)
  g.enemy(f,f.period)
  assert.equal(g.shots.length,stop?0:3)
  if(!stop)g.shots.forEach((a,i)=>assert.ok(Math.abs(a.vx-9*Math.sin(Math.PI+(i-1)*.34))<1e-6))
 }
})
test('Onda atinge atrás do escudo, mas respeita salto e distância',()=>{
 for(const [d,y,loss] of [[1,0,24],[2,1,0],[4,0,0]]){
  const {g,f}=setup(2),hp=g.p.hp
  announce(g,f)
  g.p.s=f.s+d;g.p.y=y
  g.enemy(f,f.period)
  assert.equal(g.p.hp,hp-loss)
 }
})
test('Troféus de elite ficam no bestiário e pagam apenas uma vez, inclusive por queimadura',()=>{
 for(let i=0;i<3;i++){
  const {g,f}=setup(i)
  const e=f.elite
  if(i===1){f.hp=1;inflict(g,f,true);advanceStatus(g,1)}
  else g.wound(f,999,g.p,true)
  assert.ok(g.arsenal.claims.has(e.key))
  assert.equal(g.lastDrop.n,e.prize)
  assert.ok(g.lastDrop.rare)
  const a=new Arsenal(g.arsenal.save()),balance=a.coins
  assert.ok(featSheet(new Records(a),3,null,'').includes(e.trophy))
  const retry=setup(i,a)
  retry.g.wound(retry.f,999,retry.g.p,true)
  assert.equal(a.coins,balance)
 }
})
