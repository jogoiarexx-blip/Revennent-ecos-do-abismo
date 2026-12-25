import {test} from 'node:test'
import assert from 'node:assert/strict'
import {duel} from '../js/game/duels.js'
import {Arsenal} from '../js/game/arsenal.js'
import {bosses,finale,advanceFinale} from '../js/game/boss.js'
import {bossStatus} from '../js/hud.js'

const dt=1/60
for(const [i,style] of bosses.entries()){
 test(style.name+' • a mira trava, o impacto não se repete e é possível saltar',()=>{
  for(const action of ['hold','jump','dodge','leave']){
   const hits=[]
   const g=duel(i,new Arsenal(),false,(id,v)=>{if(id==='fx'&&v.kind==='hurt')hits.push(v)})
   const b=g.boss,spots=structuredClone(b.special.spots)
   assert.equal(bossStatus(g).progress,1)
   assert.equal(bossStatus(g).state,'special')
   assert.equal(bossStatus(g).name,style.name)
   assert.ok(bossStatus(g).text.includes(style.move))
   const start=g.p.hp
   for(let n=0;n<160&&b.special;n++){
    const press={}
    if(b.t<=.28)press[action]=true
    g.step(dt,{x:action==='leave'&&i!==1?1:0,s:action==='leave'&&i===1?-1:0,press})
    if(b.special)assert.deepEqual(b.special.spots,spots)
   }
   assert.equal(b.special,null)
   for(let j=0;j<12;j++)g.step(dt,{})
   assert.equal(hits.length,action==='hold'?1:0,action)
   assert.equal(start-g.p.hp,action==='hold'?(i?18:13):0,action)
  }
 })
 test(style.name+' • treino isolado, cena completa, reduzida e pulada',()=>{
  const source=new Arsenal({coins:30,elos:3,hammer:2},()=>assert.fail('gravou o treino'))
  const before=source.save()
  for(const mode of ['full','reduced','skip']){
   const effects=[]
   const g=duel(i,source,true,(id,v)=>{
    assert.ok(!['save','death','finish'].includes(id))
    if(id==='fx')effects.push(v.kind)
   })
   const b=g.boss
   while(b.special)g.step(dt,{})
   b.state='weak'
   g.wound(b,1e5,g.p,true)
   if(g.heart)g.step(dt,{})
   assert.equal(b.hp,0)
   g.finale=finale(b,mode==='reduced')
   for(let j=0;j<100&&g.finale;j++)advanceFinale(g,dt,mode==='skip')
   assert.equal(g.finale,null)
   assert.equal(effects.filter(k=>k==='crush'||k==='sever').length,mode==='full'?1:0)
   assert.deepEqual(g.arsenal.save(),before)
   assert.deepEqual(source.save(),before)
   if(g.garden)assert.ok(g.bridge)
   else if(g.archive)assert.equal(g.shatter,0)
   else if(g.heart)assert.equal(g.stage,35)
   else if(g.forge)assert.equal(g.boss,null)
   else assert.equal(g.done,'won')
  }
 })
}

test('As transições da campanha anunciam o especial com o tempo real de cada arena',()=>{
 for(let i=0;i<bosses.length;i++){
  const g=duel(i,new Arsenal(),false,()=>{})
  const live=new g.constructor({save:g.save()}),b=live.boss
  assert.ok(!live.drill&&!b.special)
  if(i<3)b.hp=g.boss.hp
  else{
   b.phase=2;b.state='weak'
   live.wound(b,1e4,live.p)
  }
  live.step(dt,{})
  assert.equal(b.phase,g.boss.phase)
  assert.equal(b.special.duration,g.boss.special.duration)
  assert.equal(b.special.style,bosses[i])
  assert.equal(bossStatus(live).state,'special')
  const remaining=b.t
  live.step(dt,{})
  assert.ok(b.t<remaining)
  assert.ok(bossStatus(live).progress<1)
 }
})
