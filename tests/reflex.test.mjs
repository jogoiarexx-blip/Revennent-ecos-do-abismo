import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../js/game/game.js'
import {Arsenal} from '../js/game/arsenal.js'
import {ReflexPractice} from '../js/game/practice.js'
import {duel} from '../js/game/duels.js'
import {timeScale,windowTime} from '../js/game/reflex.js'
import {followUp} from '../js/hud.js'

const dt=1/60
function ready(){
 const g=new Game({save:{cp:3,marketClear:true}})
 g.p.s=57
 g.spawn(0,0,59)
 return g
}
function roll(g,ticks=8){
 g.hero(dt,{press:{dodge:true}})
 for(let i=0;i<ticks;i++)g.hero(dt,{})
}
function tick(g,n){
 for(let i=0;i<n;i++)g.step(dt,{})
}
test('Recuo só abre o contra-ataque entre 2 e 12 passos antes do contato',()=>{
 for(let i=0;i<=23;i++){
  const g=ready(),f=g.foes[0]
  roll(g,i)
  Object.assign(f,{mode:'warn',t:0})
  g.enemy(f,dt)
  assert.equal(!!g.p.reflex,i>=2&&i<=12,'passo '+i)
  if(i>=2)assert.equal(g.p.hp,100)
 }
})
test('Esquivar longe, atrás, durante invulnerabilidade ou junto de uma armadilha não ativa a resposta',()=>{
 for(const reason of ['longe','costas','inv','armadilha']){
  const g=ready(),f=g.foes[0]
  roll(g)
  if(reason==='longe')f.s+=3
  if(reason==='costas')f.dir=0
  if(reason==='inv')g.p.inv=.3
  if(reason==='armadilha')g.hurt(null,20,false)
  else g.melee(f,2.35,.06,1.35,13)
  assert.ok(!g.p.reflex)
 }
})
test('Câmera lenta opcional volta ao normal e dois impactos não renovam a janela',()=>{
 const g=ready(),p=g.p
 roll(g)
 g.hurt(g.foes[0],20)
 assert.equal(followUp(p).skill,'both')
 assert.equal(timeScale(p,true),.4)
 assert.equal(timeScale(p,false),1)
 g.hero(dt,{})
 g.hurt(g.foes[0],20)
 assert.ok(p.reflex<windowTime)
 for(let i=0;i<12;i++)g.hero(dt,{})
 assert.ok(timeScale(p,true)>.4&&timeScale(p,true)<1)
 for(let i=0;i<32;i++)g.hero(dt,{})
 assert.equal(timeScale(p,true),1)
 assert.equal(followUp(p),null)
 assert.equal(p.attacker,null)
})
test('Presa se orienta para o agressor e Redemoinho alcança a retaguarda uma única vez',()=>{
 for(const key of ['light','heavy']){
  const g=ready(),p=g.p
  roll(g)
  g.spawn(0,0,p.s-1.6)
  g.spawn(0,0,p.s+10)
  const [front,back,far]=g.foes
  g.melee(front,2.35,.06,1.35,13)
  g.hero(dt,{press:{[key]:true},heavy:true})
  assert.equal(p.dodge,0)
  assert.equal(p.reflex,0)
  assert.equal(p.action.move,key==='light'?'pierce':'vortex')
  assert.ok(!p.action.canCharge)
  for(let i=0;i<50;i++)g.hero(dt,{})
  assert.equal(front.hp,66-(key==='light'?45:36*1.35))
  assert.equal(back.hp,key==='light'?66:front.hp)
  assert.equal(far.hp,66)
  g.hero(dt,{press:{light:true}})
  assert.equal(p.action.move,undefined)
 }
})
test('Chefes dos seis capítulos aceitam a esquiva e preservam o Véu e a essência',()=>{
 for(let i=0;i<6;i++){
  const g=duel(i,new Arsenal(),false,()=>{})
  roll(g)
  const before=[g.slow,g.p.mana,g.p.hp]
  g.hurt(g.boss,20,false)
  assert.equal(g.p.attacker,g.boss)
  assert.deepEqual([g.slow,g.p.mana,g.p.hp],before)
 }
})
test('Demonstração usa o golpe real sem gastar Ecos ou salvar',()=>{
 const a=new Arsenal({coins:75},()=>assert.fail('gravação'))
 const before=a.save(),g=new ReflexPractice(a,true)
 tick(g,232)
 assert.equal(g.result,'Presa da maré · 45 de dano')
 assert.equal(g.finished,true)
 assert.deepEqual(a.save(),before)
})
test('Treino orienta em três dispositivos, detecta erros e permite responder na tentativa seguinte',()=>{
 const g=new ReflexPractice(new Arsenal(),false)
 for(const [lead,message] of [[0,'atrasada'],[8,'Faltou']]){
  tick(g,g.hitAt-22)
  assert.match(g.instructions('keyboard')[0],/Prepare a esquiva/)
  tick(g,9)
  for(const [device,label] of [['keyboard','Shift'],['pad','B'],['touch','Duas setas']])
   assert.equal(g.instructions(device)[0],'Esquive agora · '+label)
  tick(g,12-lead)
  g.step(dt,{press:{dodge:true}})
  tick(g,lead+43)
  assert.ok(g.feedback.includes(message))
  tick(g,57)
  assert.equal(g.tick,0)
  assert.equal(g.p.hp,100)
 }
 tick(g,g.hitAt-9)
 g.step(dt,{press:{dodge:true}})
 tick(g,8)
 assert.equal(g.instructions('pad')[0],'Esquiva perfeita')
 g.step(dt,{press:{heavy:true}})
 tick(g,55)
 assert.equal(g.result,'Redemoinho · 49 de dano')
})

test('O aviso de esquiva aceita o comando imediato em cada passo da faixa dourada',()=>{
 for(let left=14;left>=2;left--){
  const g=new ReflexPractice(new Arsenal(),false)
  tick(g,g.hitAt-left)
  const cue=g.cue
  g.step(dt,{press:{dodge:true}})
  tick(g,left-1)
  assert.equal(!!g.p.reflex,cue)
  if(left===14)assert.equal(g.feedback,'Esquiva antecipada')
  if(left===2)assert.equal(g.feedback,'Esquiva atrasada')
 }
})
