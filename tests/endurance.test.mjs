import {test} from 'node:test'
import assert from 'node:assert/strict'
import {duel} from '../js/game/duels.js'
import {Arsenal} from '../js/game/arsenal.js'
import {Game} from '../js/game/game.js'

// Uma hora de simulação, sem WebGL. O padrão de comandos é reproduzível.
test('Resistência • 216 mil passos em seis arenas e treino, sem alterar a campanha',t=>{
 const inventory=new Arsenal({coins:150,skills:['sky'],elos:2})
 const before=inventory.save(),dt=1/60
 let deaths=0,runs=0,maxFoes=0,maxShots=0
 for(let i=0;i<6;i++){
  for(let mode=0;mode<3;mode++){
   let g,age=0
   for(let frame=0;frame<12000;frame++){
    if(!g||g.done||age===1800||!g.stress&&(!g.boss||g.boss.hp<=0)){
     if(g?.done==='dead')deaths++
     const arena=frame>=9000
     g=arena?new Game({stress:true,arsenal:new Arsenal(inventory.save()),easy:mode===0}):duel(i,inventory,mode===0,()=>{})
     g.abyss=mode===2
     age=0;runs++
    }
    const press={light:age%41===0,heavy:age%53===0,jump:age%137===0,dodge:age%97===0,
     echo:age%181===0,pull:age%113===0,ash:age%227===0,veil:age%159===0,act:age%67===0}
    g.step(dt,{x:Math.sin(age/68),s:Math.cos(age/52),press,guard:age%160<24})
    age++
    const p=g.p
    assert.ok(Number.isFinite(p.x+p.y+p.s+p.hp+p.mana+p.fury+g.time))
    assert.ok(p.hp>=0&&p.hp<=g.hpmax&&p.mana>=0&&p.mana<=100&&p.fury>=0&&p.fury<=100)
    assert.ok((g.e.frames?.length||0)<=40)
    maxFoes=Math.max(maxFoes,g.foes.length)
    maxShots=Math.max(maxShots,(g.shots?.length||0)+(g.boss?.shots?.length||0))
    if(g.done){
     const time=g.time
     g.step(dt,{})
     assert.equal(g.time,time)
    }
   }
  }
 }
 assert.deepEqual(inventory.save(),before)
 assert.ok(deaths>0)
 assert.ok(maxFoes<=8&&maxShots<=32)
 t.diagnostic(JSON.stringify({deaths,runs,maxFoes,maxShots}))
})
