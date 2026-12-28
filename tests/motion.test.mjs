import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game,base} from '../js/game/game.js'
import {rollPose,bodyPose,flinch,stride} from '../js/game/motion.js'

test('A guarda encurta o passo e permite avançar de lado e recuar',()=>{
  const walk=new Game(),run=new Game()
  for(let i=0;i<24;i++){
    walk.hero(1/60,{guard:true,x:1})
    run.hero(1/60,{s:1})
  }
  assert.ok(Math.abs(walk.p.step/run.p.step-2/5.8)<1e-6)
  assert.equal(walk.p.side,1)
  walk.hero(1/60,{guard:true,s:-1})
  assert.equal(walk.p.forward,-1)
  assert.ok(walk.p.gait<run.p.gait)
  const before=walk.p.step
  for(let i=0;i<20;i++)walk.hero(1/60,{})
  assert.equal(walk.p.step,before)
  assert.ok(walk.p.gait<.001)
})

test('A passada depende da distância no solo, sem passos no ar ou contra a parede',()=>{
  const p={...base(0,0),run:1}
  stride(p,0,0,1/60)
  assert.equal(p.step,0)
  p.y=.5
  stride(p,.1,0,1/60)
  assert.equal(p.step,0)
})

test('A esquiva gira uma vez, amortece a volta e usa o caminho angular curto',()=>{
  const p={dir:3.1,roll:-3.1,dodge:.55}
  assert.equal(Math.abs(rollPose(p).turn),0)
  p.dodge=.28
  assert.ok(Math.abs(rollPose(p).dir-p.dir)<.1)
  p.dodge=.07
  assert.ok(rollPose(p).settle>.9)
  assert.equal(rollPose(p).turn,-2*Math.PI)
  p.dodge=0
  assert.equal(rollPose(p).dir,p.dir)
})

test('O Eco aguarda a amostra da esquiva antes de girar',()=>{
  const g=new Game(),a={...g.p},b={...a,dodge:.55,roll:1}
  g.e={ghost:{},frames:[a,b],play:0,cd:0}
  g.stepEcho(.025)
  assert.equal(g.e.ghost.dodge,0)
  g.stepEcho(.025)
  assert.equal(g.e.ghost.dodge,.55)
})

test('O apoio das pernas atinge o máximo no impacto e o recuo do inimigo termina',()=>{
  for(const [type,impact,len,peak] of [['light',.13,.38,.48],['heavy',.32,.72,1]]){
    const pose=t=>bodyPose({type,impact,len,t},0)
    assert.equal(pose(0).brace,0)
    assert.equal(pose(impact).brace,peak)
    assert.equal(pose(len).brace,0)
  }
  assert.equal(flinch({mode:'stun',flash:.14}),1)
  assert.equal(flinch({mode:'stun',flash:0}),0)
  assert.equal(flinch({mode:'walk',flash:.14}),0)
})

test('O contrapeso da passada troca de lado e retorna à postura neutra',async()=>{
 const {combatStance}=await import('../js/game/motion.js')
 for(const [type,impact,len] of [['heavy',.48,.93],['light',.13,.38]]){
  const pose=(t,chain=0)=>combatStance({type,t,impact,len},chain)
  for(const t of [0,len])assert.ok(Object.values(pose(t)).every(x=>Math.abs(x)<1e-6))
  assert.ok(pose(.5*impact).hip*pose(impact).hip<0)
  assert.equal(pose(impact,0).lead,-pose(impact,1).lead)
  assert.equal(pose(impact).cover,type==='light'?1:0)
  assert.equal(pose(impact,2).cover,0)
 }
})

test('Pouso • a flexão acompanha a queda sem bloquear outro salto',async()=>{
 const {landingPose}=await import('../js/game/motion.js')
 const g=new Game(),dt=1/60
 g.hero(dt,{press:{jump:true}})
 for(let i=0;i<60&&g.p.y>0;i++)g.hero(dt,{})
 assert.equal(g.p.landing,.18)
 assert.equal(landingPose(.18),0)
 for(let i=0;i<3;i++)g.hero(dt,{})
 assert.ok(landingPose(g.p.landing)>.94)
 g.hero(dt,{press:{jump:true}})
 assert.ok(g.p.y>0)
 assert.equal(g.p.landing,0)
})

test('Eco • cruza o limite angular pelo arco curto e reproduz a descida',()=>{
 const g=new Game(),a={...g.p,dir:3.1,vy:-4},b={...a,dir:-3.1,vy:-6}
 g.e={ghost:{},frames:[a,b],play:0,cd:0}
 g.stepEcho(.025)
 assert.ok(Math.abs(g.e.ghost.dir-Math.PI)<1e-8)
 assert.equal(g.e.ghost.vy,-5)
 assert.equal(a.dir,3.1)
})
