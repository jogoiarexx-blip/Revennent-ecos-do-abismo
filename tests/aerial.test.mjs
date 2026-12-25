import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../js/game/game.js'
import {Garden} from '../js/game/garden.js'
import {Forge} from '../js/game/forge.js'
import {Archive} from '../js/game/archive.js'
import {Fortress} from '../js/game/fortress.js'
import {Heart} from '../js/game/heart.js'
import {Arsenal} from '../js/game/arsenal.js'
import {ComboPractice} from '../js/game/practice.js'
import {followUp} from '../js/hud.js'
import {swing} from '../js/game/motion.js'
import {airborneHit} from '../js/game/aerial.js'

const dt=1/60
function arena(GameType=Game,cp=0,kind=0){
 const events=[]
 const g=new GameType({save:{cp}},(k,v)=>events.push([k,v]))
 const p=g.p
 g.foes=[]
 if(kind>=7)g.summon(kind,0,p.s+1.6)
 else g.spawn(kind,0,p.s+1.6)
 const f=g.foes[0]
 f.hp=f.max=500
 const step=(key,held=false)=>g.hero(dt,{heavy:held,press:key?{[key]:true}:{}})
 return {g,f,p,step,events}
}

test('Toque curto conserva os tempos e o dano do golpe pesado',()=>{
 for(const held of [0,1,8]){
  const {f,step}=arena()
  for(let i=0;i<19;i++)step(!i?'heavy':null,i<held)
  assert.equal(f.hp,500)
  step()
  assert.equal(f.hp,464)
  assert.ok(!f.air)
 }
})
test('Carga só emite o sinal uma vez e a liberação automática não repete o golpe',()=>{
 for(const duration of [42,53,150]){
  const {p,events,f,step}=arena()
  for(let i=0;i<150;i++){
   step(i===0?'heavy':null,i<duration)
   if(i===41){
    assert.equal(f.hp,500)
    assert.equal(followUp(p).name,'Solte agora')
   }
  }
  assert.equal(f.hp,446)
  assert.equal(events.filter(([k,v])=>k==='sound'&&v==='ready').length,1)
  assert.equal(events.filter(([k,v])=>k==='fx'&&v.kind==='hit').length,1)
 }
})
test('Esquiva e dano interrompem a carga sem produzir impacto atrasado',()=>{
 for(const key of ['dodge','hurt']){
  const {g,p,f,step}=arena()
  for(let i=0;i<46;i++)step(!i?'heavy':null,true)
  if(key==='hurt')g.hurt(f,6,false)
  else step(key)
  for(let i=0;i<90;i++)step(null,true)
  assert.equal(f.hp,500)
  assert.equal(p.action,null)
 }
})
test('Ascensão, dois cortes e Queda da maré acertam uma vez por ataque',()=>{
 const {g,f,p,step,events}=arena()
 for(let i=0;i<155;i++){
  step(({0:'light',26:'heavy',54:'light',76:'light',97:'heavy'})[i])
  g.enemy(f,dt)
  if(i===49)assert.equal(followUp(p).name,'Corte suspenso')
  if(i===70){
   assert.ok(f.y>1.5&&p.y>1)
   assert.equal(followUp(p).name,'Queda da maré')
  }
  if(i===85)assert.equal(f.cuts,2)
  assert.ok(f.y>=0&&f.y<=2.36)
 }
 assert.deepEqual(events.filter(([k])=>k==='move').map(([,m])=>m),['Ascensão','Corte suspenso','Corte suspenso','Queda da maré'])
 assert.equal(p.n,5)
 assert.equal(p.y,0)
 assert.equal(f.y,0)
 assert.equal(f.air,0)
 assert.equal(p.airTarget,null)
})
test('Armadura, Carcereiro, Asa Fendida e chefes não são lançados',()=>{
 const {g}=arena()
 for(const target of [{hp:50,armor:1},{hp:30,kind:5},{hp:99,kind:6},{hp:1400,phase:1},{hp:0}]){
  airborneHit(g,target,{charged:true})
  assert.equal(target.air,undefined)
 }
})
for(const [Chapter,cp,kind] of [[Game,1,0],[Garden,7,2],[Garden,7,3],[Forge,12,4],[Archive,18,1],[Fortress,26,7],[Fortress,26,8],[Heart,32,0]]){
 test(Chapter.name+' • inimigo '+kind+' pousa e volta ao combate sem ficar preso',()=>{
  const {g,p,step,f}=arena(Chapter,cp,kind)
  g.alerted=true
  for(let i=0;i<55;i++)step(i===0?'heavy':null,i<43)
  for(let i=0;i<104;i++){
   step()
   g.enemy(f,dt)
   if(i===22){
    assert.ok(f.y>1.6)
    assert.equal(f.mode,'stun')
    assert.equal(p.airTarget,f)
   }
  }
  assert.equal(f.air,0)
  assert.equal(f.y,0)
  assert.notEqual(f.mode,'stun')
 })
}
test('Martelo carregado dá dano direto aumentado, sem multiplicar o Abalo',()=>{
 const {g,f,step}=arena(Forge,14,0)
 g.arsenal.skills.add('quake')
 g.spawn(0,0,g.p.s+3.4)
 const edge=g.foes.at(-1)
 for(let i=0;i<68;i++)step(!i?'heavy':null,i<46)
 assert.equal(f.hp,500-88*1.3*1.5)
 assert.ok(f.air)
 assert.equal(edge.max-edge.hp,22)
 assert.ok(!edge.air)
})
test('A projeção do golpe carregado usa o dano gravado, sem relançar o alvo',()=>{
 const {g,f,step}=arena()
 g.counter=true
 g.echo()
 for(let i=0;i<122;i++)step(!i?'heavy':null,i<45)
 assert.equal(g.e.attack.damage,54)
 g.echo()
 for(let i=0;i<90;i++)step()
 assert.ok(Math.abs(f.hp-(446-54*.35))<1e-6)
 assert.equal(f.air,0)
})
test('Demonstração gratuita usa comandos reais e poses finitas antes de liberar o treino',()=>{
 const a=new Arsenal({coins:30,elos:4,hammer:3},()=>assert.fail('salvou o treino'))
 const before=a.save(),g=new ComboPractice(a,true)
 for(let i=0;i<250;i++){
  g.step(dt,{})
  if(g.p.action)for(const side of [-1,1]){
   const q=swing(g.p.action,g.p.chain,side)
   assert.ok([q.x,q.y,q.z,q.power].every(Number.isFinite))
  }
 }
 assert.equal(g.result,'Sequência concluída')
 assert.ok(g.finished)
 assert.deepEqual(a.save(),before)
})
