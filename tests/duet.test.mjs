import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../js/game/game.js'
import {impactLabel} from '../js/hud.js'
for(const first of ['iram','eco'])test('Dueto com primeiro golpe de '+first,()=>{
 const g=new Game({}),f={x:1,s:1,hp:100,kind:0}
 g.arsenal.skills.add('resonance')
 const ghost=g.e.ghost={x:0,s:0}
 const [a,b]=first==='iram'?[g.p,ghost]:[ghost,g.p]
 g.wound(f,10,a)
 g.time+=.25
 g.wound(f,10,b)
 assert.equal(f.hp,76.5)
 g.wound(f,10,a)
 assert.equal(f.hp,66.5)
 g.time+=.29;g.wound(f,10,b)
 assert.equal(f.hp,56.5)
 g.wound(f,10,b)
 assert.equal(f.hp,46.5)
 assert.equal(impactLabel({kind:'hit',other:{duet:true,loss:13.5}}).tone,'echo')
})
