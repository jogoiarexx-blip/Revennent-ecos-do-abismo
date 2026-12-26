import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Heart,validHeart,plate,receiver,sanctuary,core,secrets,gallery,sockets,boat,memoryPlate,gaps,warnings} from '../js/game/heart.js'
import {dist} from '../js/game/game.js'
import {chapterNumber,bossStatus,skillStatus} from '../js/hud.js'
const at=cp=>new Heart({save:{cp,heart:true}})
const tick=(g,n=1,input={})=>{for(let i=0;i<n;i++)g.step(1/60,input)}
const tap=(g,key)=>tick(g,1,{press:{[key]:true}})
function walk(g,o,reach=.18){
 for(let i=0;i<650;i++){
  if(dist(g.p,o)<reach)return
  tick(g,1,{x:o.x-g.p.x,s:o.s-g.p.s})
 }
 assert.fail('Trajeto bloqueado '+JSON.stringify([g.stage,g.p.x,g.p.s,o,g.done]))
}
test('Coração • capítulos e salvamentos independentes',()=>{
 assert.equal(validHeart({cp:29,fortress:true}),false)
 assert.equal(validHeart({cp:40,heart:true}),false)
 assert.equal(validHeart({cp:30.3,heart:true}),false)
 for(let cp=30;cp<=39;cp++){
  const g=at(cp)
  assert.equal(g.stage,cp);assert.equal(chapterNumber(cp),'VI')
  assert.equal(validHeart(g.save()),true)
 }
})
function clearPassage(g,count){
 assert.equal(g.foes.length,count)
 assert.equal(new Heart({save:g.save()}).foes.length,count)
 for(let i=0;i<2100&&g.foes.length&&!g.done;i++){
  const f=g.nearest(),d=dist(g.p,f)
  tick(g,1,{x:d>1.5?f.x-g.p.x:0,s:d>1.5?f.s-g.p.s:0,press:g.finisher?{act:true}:d<2?{heavy:true}:{}})
 }
 assert.equal(g.done,'')
 assert.equal(g.foes.length,0)
 assert.equal(new Heart({save:g.save()}).foes.length,0)
 tick(g,60)
}
test('Duas presenças, dois desvios, três poderes sem essência e guardiões até o santuário',()=>{
 let save
 const g=new Heart({},(id,val)=>{if(id==='save')save=val})
 walk(g,receiver);tap(g,'act');assert.equal(g.dual,false)
 tick(g,130,{s:1});assert.equal(g.p.s,19)
 walk(g,plate);tap(g,'echo');tick(g,121);walk(g,receiver);tap(g,'echo');tap(g,'act')
 assert.equal(save.dual,true);clearPassage(g,2)
 walk(g,secrets[0]);tap(g,'act');assert.equal(save.relics,1)
 walk(g,{x:0,s:23},.04)
 assert.equal(g.stage,31)
 for(const o of gallery){
  walk(g,o);g.p.mana=0
  if(o.skill!=='pull')assert.equal(skillStatus(g)[o.skill],'')
  tap(g,o.skill);assert.ok(g.links&o.bit)
  assert.equal(new Heart({save}).links,g.links)
 }
 clearPassage(g,3)
 walk(g,secrets[1]);tap(g,'act');assert.equal(save.relics,3)
 walk(g,{x:0,s:46},.04);assert.equal(g.stage,32)
 for(let i=0;i<1600&&g.foes.length;i++){
  const f=g.nearest(),d=dist(g.p,f)
  tick(g,1,{x:d>1.5?f.x-g.p.x:0,s:d>1.5?f.s-g.p.s:0,press:g.finisher?{act:true}:d<2?{heavy:true}:{}})
 }
 assert.equal(g.foes.length,0);tick(g,60)
 walk(g,sanctuary);tap(g,'act')
 assert.equal(save.cp,34);assert.equal(g.boss.hp,1600)
})
test('Voz do Coração • do escudo ao epílogo pelos controles, sem conceder o prêmio antes da hora',()=>{
 let save,screen
 const g=new Heart({save:{cp:34,heart:true}},(id,v)=>{if(id==='save')save=v;if(id==='epilogue')screen=true})
 const b=g.boss
 g.wound(b,1600,g.p);assert.equal(b.hp,1600)
 for(const o of sockets){
  walk(g,o);g.p.mana=0;tap(g,'act');assert.ok(b.mask&o.bit)
 }
 assert.equal(b.phase,2)
 const phases=new Set()
 for(let i=0;i<5400&&g.boss&&!g.done;i++){
  phases.add(b.phase)
  const d=dist(g.p,b),r=d-2.7
  const goal=b.state==='wind'&&b.type==='crush'?{s:b.s,x:Math.sign(b.safe)*2.6}:b
  const move=goal!==b||r>.1
  const jump=b.state==='rings'&&b.rings.some(v=>v>0&&d-v>1.3&&d-v<2.4)
  const dodge=b.state==='wind'&&b.t<.14&&b.type!=='crush'
  tick(g,1,{x:move?goal.x-g.p.x:0,s:move?goal.s-g.p.s:0,press:{heavy:b.state==='weak'&&d<3.45,jump,dodge}})
 }
 assert.deepEqual([...phases],[2,3]);assert.equal(g.done,'')
 assert.equal(save.cp,35);assert.equal(g.boss,null)
 walk(g,core,2.7);tap(g,'act');assert.equal(g.stage,36)
 assert.equal(g.counter,false)
 for(const gap of gaps){
  walk(g,{x:gap.x,s:gap.s-2});walk(g,{x:gap.x,s:gap.s+2})
 }
 walk(g,boat,1.4);tap(g,'act')
 assert.ok(screen);assert.equal(save.complete,false);assert.equal(g.arsenal.coins,0)
 g.conclude();assert.equal(g.done,'won');assert.equal(save.complete,true)
 const again=new Heart({save,arsenal:g.arsenal})
 again.conclude();assert.equal(again.arsenal.coins,200)
})
test('As três fendas devolvem Iram apenas ao início do próprio trecho',()=>{
 for(const [i,gap] of gaps.entries()){
  const g=at(36+i)
  if(!gap.x)tick(g,27,{x:1})
  tick(g,90,{s:1})
  assert.equal(g.deaths,1);assert.equal(g.stage,36+i)
  assert.equal(g.boss,null);assert.equal(g.e.ghost,undefined)
  assert.ok(g.p.s<gap.s-4)
 }
})
test('Cinco avisos, mira fixa do raio, janela do Eco e dano limitado por fase',()=>{
 const g=at(34),b=g.boss
 for(const k in warnings){
  g.wind(k)
  const hud=bossStatus(g)
  assert.equal(hud.name,'Voz do Coração');assert.equal(hud.state,'danger')
  assert.equal(hud.text,warnings[k]);assert.equal(hud.progress,1)
 }
 g.wind('ray');tick(g,70);const dir=b.dir
 tick(g,28,{x:1});assert.equal(b.dir,dir);assert.equal(g.p.hp,g.hpmax)
 b.phase=2;g.e.ghost={...memoryPlate,y:0};g.expose(3);assert.equal(b.t,5)
 g.wound(b,4000,g.p);assert.equal(b.phase,3);assert.equal(b.hp,800)
 g.wound(b,800,g.p);assert.equal(b.hp,800)
})

test('Coração • migração preserva portas abertas e checkpoints de combate mantêm guardas',()=>{
 for(const [cp,n,bit] of [[30,2,1],[31,3,2]]){
  const old={cp,heart:true,dual:true,links:7}
  assert.equal(new Heart({save:old}).foes.length,0)
  const g=new Heart({save:{...old,wards:0}})
  assert.equal(g.foes.length,n)
  tick(g,240,{s:1})
  assert.equal(g.stage,cp)
  const checkpoint=g.save()
  assert.equal(checkpoint.wards&bit,0)
  assert.equal(new Heart({save:checkpoint}).foes.length,n)
 }
})
