import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Fortress,guard,plate,lock,mirror,altar,validFortress} from '../js/game/fortress.js'
import {bossStatus,chapterNumber,skillStatus} from '../js/hud.js'
import {dist} from '../js/game/game.js'
const tick=(g,n=1,input={})=>{for(let i=0;i<n;i++)g.step(1/60,input)}
const tap=(g,key)=>tick(g,1,{press:{[key]:true}})
function walk(g,target){
 for(let i=0;i<650;i++){
  if(dist(g.p,target)<.17)return
  tick(g,1,{x:target.x-g.p.x,s:target.s-g.p.s})
 }
 assert.fail('Passagem bloqueada '+JSON.stringify([g.stage,g.p.x,g.p.s,target,g.done]))
}
function fight(g){
 for(let i=0;i<1400&&!g.done&&g.foes.length;i++){
  const f=g.nearest(),d=dist(g.p,f)
  const press=g.finisher?{act:true}:d<2?{heavy:true}:f.kind===8&&d<9?{pull:true}:{}
  tick(g,1,{x:d>1.4?f.x-g.p.x:0,s:d>1.4?f.s-g.p.s:0,press})
 }
 assert.equal(g.done,'')
 assert.equal(g.foes.length,0)
 tick(g,70)
}
function wing(g,bit){
 if(bit===1){
  walk(g,guard);tap(g,'act');assert.equal(g.foes.length,2);fight(g)
 }else if(bit===2){
  walk(g,mirror);tap(g,'veil');tap(g,'act');tap(g,'act');tap(g,'ash');assert.equal(g.wing,2);fight(g)
 }else{
  walk(g,plate);tap(g,'echo');tick(g,121)
  walk(g,lock);tap(g,'echo');tap(g,'act');assert.equal(g.foes[0].kind,8);fight(g)
 }
 assert.ok(g.seals&bit)
}
for(const order of [[1,2,4],[2,1,4],[2,4,1],[1,4,2],[4,1,2],[4,2,1]]){
 test('Fortaleza • três selos na ordem '+order,()=>{
  let save
  const g=new Fortress({},(id,val)=>{if(id==='save')save=val})
  walk(g,{x:0,s:23.4})
  assert.equal(g.stage,26)
  for(const bit of order){
   wing(g,bit)
   const resumed=new Fortress({save})
   assert.equal(resumed.seals,g.seals)
   assert.equal(resumed.count,order.indexOf(bit)+1)
  }
  assert.equal(g.arsenal.coins,220)
  walk(g,{x:0,s:41})
  walk(g,altar);assert.equal(g.stage,28)
  tap(g,'act');assert.equal(g.boss.hp,1200)
  assert.equal(save.cp,29)
 })
}
test('Veyr • vitória pelas aberturas de combate e recompensa única',()=>{
 const g=new Fortress({save:{cp:29,fortress:true}})
 const phases=new Set()
 for(let i=0;i<7200&&!g.done;i++){
  const f=g.boss,d=dist(g.p,f)
  phases.add(f.phase)
  const danger=f.state==='wind'&&f.t<.15
  const press=danger?{dodge:true}:d<2.9&&f.state!=='wind'?{heavy:true}:{}
  tick(g,1,{x:d>1.65?f.x-g.p.x:0,s:d>1.65?f.s-g.p.s:0,press})
 }
 assert.deepEqual([...phases],[1,2,3])
 assert.equal(g.done,'won')
 assert.equal(g.arsenal.coins,200)
 g.drop(g.boss);assert.equal(g.arsenal.coins,200)
})
test('A trava exige o Eco, a grade exige três selos e o espelho aceita habilidades sem essência',()=>{
 const g=new Fortress({save:{cp:26,fortress:true}})
 walk(g,lock);tap(g,'act');assert.equal(g.foes.length,0)
 tick(g,100,{s:1});assert.ok(g.p.s<44)
 walk(g,mirror);g.p.mana=0
 assert.equal(skillStatus(g).veil,'')
 tap(g,'veil');tap(g,'act');tap(g,'act')
 assert.equal(skillStatus(g).ash,'')
 tap(g,'ash');assert.equal(g.seals,0);assert.equal(g.wing,2);fight(g);assert.equal(g.seals,2)
})
test('Veyr • guarda frontal, abertura pelo flanco e avisos',()=>{
 const g=new Fortress({save:{cp:29,fortress:true}})
 const b=g.boss
 b.state='guard';g.wound(b,100,g.p)
 assert.equal(b.hp,1200)
 g.wound(b,100,{x:0,s:b.s+2})
 assert.equal(b.hp,1060)
 for(const move of ['vow','charge','ring','cut']){
  g.wind(b,move)
  const status=bossStatus(g)
  assert.equal(status.name,'Arconte Veyr')
  assert.equal(status.progress,1)
  assert.equal(status.state,'danger')
 }
})
test('Lâminas atingem o chão e permitem passar no salto',()=>{
 const g=new Fortress()
 walk(g,{x:0,s:6})
 while(g.trap(7)<2||g.trap(7)>2.03)tick(g)
 const hp=g.p.hp
 tick(g,10,{s:1});assert.ok(g.p.hp<hp)
 walk(g,{x:0,s:6})
 while(g.trap(7)<1.78||g.trap(7)>1.81)tick(g)
 const left=g.p.hp
 tap(g,'jump');tick(g,25,{s:1})
 assert.equal(g.p.hp,left)
})
test('Capítulo V independente do salvamento do Arquivo',()=>{
 assert.equal(validFortress({cp:24,archive:true}),false)
 assert.equal(validFortress({cp:30,fortress:true}),false)
 assert.equal(validFortress({cp:25,fortress:true}),true)
 assert.equal(chapterNumber(24),'IV')
 assert.equal(chapterNumber(25),'V')
})
test('Sentença conserva a mira, atravessa a linha e oferece tempo para reagir',()=>{
 const g=new Fortress({save:{cp:29,fortress:true}})
 const b=g.boss
 g.wind(b,'charge')
 const end={...b.aim}
 tick(g,78,{x:1})
 assert.equal(b.state,'dash')
 assert.ok(b.s<83&&b.s>end.s)
 tick(g,15)
 assert.equal(b.s,end.s)
 assert.equal(b.x,end.x)
 assert.equal(b.state,'weak')
 assert.equal(g.p.hp,g.hpmax)
})
test('A lateral fechada da passagem não teleporta Iram para o centro',()=>{
 const g=new Fortress({save:{cp:26,fortress:true,seals:7}})
 walk(g,{x:11,s:42})
 tick(g,60,{s:1})
 assert.ok(g.p.x>10&&g.p.s<44)
})
test('A margem da segunda escada segura Iram sem pular as lâminas',()=>{
 const g=new Fortress({save:{cp:27,fortress:true}})
 tick(g,90,{x:1})
 assert.equal(g.p.s,46)
 assert.ok(g.p.x<4)
})
