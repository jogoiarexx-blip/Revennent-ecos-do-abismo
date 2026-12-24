import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cameraPulse,contact,trailStrength} from '../js/render/combat.js'
import {Forge} from '../js/game/forge.js'

test('A queda e o golpe duplo do Ferreiro sinalizam o centro e o raio do dano',()=>{
 for(const [type,radius] of [['drop',3.4],['double',2.5]]){
  let fx
  const g=new Forge({save:{cp:17}},(event,value)=>{
   if(event==='fx'&&value.kind==='smash')fx=value
  })
  Object.assign(g.boss,{state:'wind',type,t:0,aim:{x:1.2,s:142}})
  g.bossStep(1/60)
  assert.equal(fx.other.radius,radius)
  assert.deepEqual(contact(fx),{x:1.2,s:142,y:-.58})
 }
})

test('O impacto do martelo fica mais perto de Iram que o dos Elos',()=>{
 const event={kind:'smash',x:0,s:0,k:Math.PI/2}
 assert.equal(contact(event).x,3.19)
 assert.equal(contact({...event,other:{hammer:true}}).x,1.8)
})

test('O rastro se intensifica no impacto e desaparece na recuperação',()=>{
 for(const heavy of [false,true]){
  const strength=(t,power=1)=>trailStrength({impact:.32,t},power,heavy)
  assert.equal(strength(.21),0)
  assert.equal(strength(.32),1)
  assert.equal(strength(.32,0),0)
  assert.equal(strength(.56),0)
  const rising=strength(.32-(heavy?.083:.061)+.02)
  assert.ok(rising>0&&rising<1)
 }
})

test('O impulso de câmera atinge o pico e volta a zero em 260 ms',()=>{
 assert.equal(cameraPulse(0,.034),0)
 assert.equal(cameraPulse(.055,.034),.034)
 assert.ok(cameraPulse(.18,.034)<.034)
 assert.equal(cameraPulse(.26,.034),0)
})
