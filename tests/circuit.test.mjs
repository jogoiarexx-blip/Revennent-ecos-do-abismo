import {test} from 'node:test'
import assert from 'node:assert/strict'
import {duel,circuitResult} from '../js/game/duels.js'
import {Arsenal} from '../js/game/arsenal.js'
test('Circuito: seis arenas isoladas, cura limitada e cronômetro cumulativo',()=>{
 const a=new Arsenal({coins:80}),original=a.save()
 for(let i=0;i<6;i++){
  const g=duel(i,a,false,()=>{})
  assert.ok(g.boss)
  assert.notEqual(g.arsenal,a)
  g.step(1/60,{})
  g.time=10;g.done='won';g.p.hp=40
  const result=circuitResult(i,10*i,g)
  assert.equal(result.hp,60)
  assert.equal(result.complete,i===5)
  assert.equal(result.time,10*(i+1))
  g.p.hp=g.hpmax
  assert.equal(circuitResult(i,0,g).hp,g.hpmax)
  g.done='dead'
  assert.equal(circuitResult(i,0,g).count,i)
  assert.equal(circuitResult(i,0,g).complete,false)
 }
 assert.deepEqual(a.save(),original)
})
