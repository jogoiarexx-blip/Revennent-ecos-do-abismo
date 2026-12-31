import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Arsenal} from '../js/game/arsenal.js'
import {bossClaims} from '../js/game/atlas.js'
import {nextChapter} from '../js/game/journey.js'
import {Game,dist,west,east,seal,brake,stone} from '../js/game/game.js'
import {Garden,lamps,pyres,plate,lens,relic,crypt,memory,map} from '../js/game/garden.js'
import * as F from '../js/game/forge.js'
import * as A from '../js/game/archive.js'
import {Fortress,guard,plate as courtyard,lock,mirror,altar} from '../js/game/fortress.js'
import * as H from '../js/game/heart.js'

// Um único perfil vazio. Sem alterar coordenadas, vida ou fases dos chefes.
// As confirmações de santuário, evacuação e epílogo reproduzem o menu.
test('Campanha contínua • do cais ao epílogo com os seis chefes e as quarenta áreas',t=>{
 const arsenal=new Arsenal(),slots=[],events=new Set(),visited=new Set(),arenas=new Set()
 let g,index=-1,total=0
 function emit(k,v){
  events.add(k)
  if(k==='save')slots[index]=structuredClone(v)
 }
 function begin(Chapter,name){
  const save=name?nextChapter(name,g,slots[index]):undefined
  index++;events.clear()
  g=new Chapter({save,arsenal},emit);g.check()
  if(index){assert.equal(g.gift,'forca');assert.equal(g.seal,true)}
 }
 function end(){
  assert.equal(g.done,'won','fim do capítulo '+(index+1))
  assert.ok(arsenal.claims.has(bossClaims[index]),bossClaims[index])
  assert.ok(events.has('finish'))
  total+=g.time
  t.diagnostic('Capítulo '+(index+1)+' · '+g.time.toFixed(1)+' s · saldo '+arsenal.coins)
 }
 function step(input={},n=1){
  for(let i=0;i<n;i++){
   visited.add(g.stage)
   if(g.foes.length&&!g.boss)arenas.add(g.stage===26?g.stage+'-'+g.wing:g.stage)
   g.step(1/60,input)
   assert.notEqual(g.done,'dead','derrota no trecho '+g.stage+' aos '+g.time)
  }
 }
 function press(key){step({press:{[key]:true}})}
 function go(x,s,r=.1){
  if(typeof x==='object')({x,s}=x)
  for(let i=0;i<800;i++){
   let dx=x-g.p.x,ds=s-g.p.s,l=Math.hypot(dx,ds)
   if(l<r)return
   const k=index>=4?1:1/l
   step({x:dx*k,s:ds*k})
  }
  assert.fail('Bloqueio em '+g.stage+' rumo a '+x+','+s)
 }
 function fight(){
  for(let i=0;i<2200&&g.foes.length;i++){
   const f=g.nearest(),d=dist(g.p,f)
   let range=[2.6,2.55,2.1,2.1,1.4,1.5][index]
   let k=d>range?(index>=4?1:1/d):0
   const press=index===0?{heavy:i%12===0}:index===1?
    {act:!!g.finisher,heavy:i%12===0,ash:g.torch&&i%182===0&&d<5,pull:f.kind===3&&d>6&&i%63===0}:
    index<4?{heavy:d<2.55,act:!!g.finisher}:g.finisher?{act:true}:d<2?{heavy:true}:f.kind===8&&d<9?{pull:true}:{}
   step({x:(f.x-g.p.x)*k,s:(f.s-g.p.s)*k,press})
  }
  assert.equal(g.foes.length,0)
 }
 const walk=(a,r=index>=4?.17:.13)=>go(a.x,a.s,r)
 const point=(x,s)=>({x,s})
 const wait=n=>step({},n)
 begin(Game)
 {
 go(0,15);fight()

 go(0,33);press('act');assert.ok(g.counter)
 go(5.8,39);step({x:1});press('heavy');step({},48);assert.ok(g.cellar)
 go(11,39);go(seal.x,seal.s);press('act');assert.equal(g.hpmax,110)
 go(11,39);go(6,39)
 go(stone.x,stone.s);press('echo');step({},122);assert.equal(g.e.frames.length,40)
 go(0,45);step({s:1},35);assert.ok(g.p.s<46)
 press('echo');go(0,54);assert.equal(g.stage,3);assert.ok(!g.e.ghost)
 fight();assert.ok(g.marketClear&&!g.ready);assert.equal(g.kills,8)
 assert.ok(g.seal)
 go(0,59);go(west.x,west.s-1.9);press('act');assert.ok(g.pressure)

 go(east.x,east.s-1.9);press('pull');assert.equal(g.east,false)
 go(brake.x,brake.s);press('echo');step({},121);go(east.x,east.s-1.9);press('echo');press('pull');assert.ok(g.east)
 go(0,68.5);assert.ok(!g.lift);press('act');assert.ok(g.lift);go(0,78);assert.equal(g.stage,4);fight()
 go(0,85);press('act');assert.ok(events.has('shrine'));g.bless('forca')
 go(0,97);assert.equal(g.stage,5)
 go(0,104)
 let b=g.boss,phases=new Set(),seen=new Set()
 for(let i=0;i<5400&&!g.done;i++){
 phases.add(b.phase);seen.add(b.type)
 let press={heavy:i%15===0,pull:b.state==='chain',jump:b.state==='wind'&&b.t<.42&&b.type==='onda',dodge:b.state==='wind'&&b.t<.24&&b.type!=='onda'}
 step({x:press.dodge?(g.p.x>0?-1:1):Math.abs(g.p.x)>.09?-Math.sign(g.p.x):0,press})
 }
 assert.equal(phases.size,2);assert.ok(seen.has('punho'));assert.ok(seen.has('sal'));assert.equal(g.done,'won');assert.equal(g.kills,14)
 }
 end()
 begin(Garden,'garden')
 {
 go(0,12);fight()
 go(relic);press('act');assert.ok(g.torch)
 go(lamps[0].x,lamps[0].s-1.3);press('ash')

go(lamps[1].x,lamps[1].s-1.3);press('ash');assert.ok(g.ready)
 go(0,43);go(crypt);press('act');assert.ok(g.bloom);go(0,43)
 go(0,55);fight();assert.ok(g.pressure)
 go(lens);press('act');assert.equal(g.aligned,false)
 go(plate);press('echo');step({},125);go(lens);press('echo');press('act')
 assert.ok(g.aligned)
 go(0,87);go(memory);press('act');assert.ok(g.letter&&events.has('memory'))
 go(0,87);go(0,100);fight();assert.ok(g.ring)
 go(0,132,.09);let b=g.boss
 assert.equal(g.cp,11);assert.equal(b.hp,1100)
 const phases=new Set()
 for(let cycle=0;cycle<6&&g.boss;cycle++){
  phases.add(b.phase)
  for(let i of [0,1]){
   go(pyres[i].x,pyres[i].s-1.3);press('ash')
   if(b.open>0)break
  }
  go(0,143.8)
  for(let i=0;i<340&&g.boss&&!g.done&&b.state!=='change';i++){
   phases.add(b.phase)
   step({press:{heavy:i%13===0,rage:g.p.fury>=100}})
  }
  if(b.state==='change')step({},115)
 }
 assert.ok(g.bridge);assert.equal(phases.size,3);assert.equal(g.done,'')
 go(map);press('act');assert.equal(g.done,'won')
 }
 end()
 begin(F.Forge,'forge')
 {
 const {weights,rack,seal,plate,valve,letter,anvils,lift}=F
 fight();walk(point(0,36));assert.equal(g.stage,13)
 for(let o of weights){walk(o);press('act')}
 walk(rack);press('act');assert.ok(g.hammer)
 walk(seal);press('heavy');wait(60);assert.ok(g.vigor)
 walk(rack);walk(point(0,54));fight();assert.equal(g.kills,4)
 walk(point(0,89));walk(valve);press('heavy');wait(60)
 assert.equal(g.cooled,false)
 walk(plate);press('echo');wait(125);walk(valve)
 press('echo');press('heavy');wait(59);assert.ok(g.cooled)
 walk(point(5,96));walk(letter);press('act');assert.ok(g.letter)
 walk(point(0,96));walk(point(0,106));fight()
 walk(point(0,135));assert.equal(g.boss.hp,1300)
 assert.ok(arsenal.upgrade('hammer'));assert.ok(arsenal.upgrade('hammer'))
 walk(anvils[2]);wait(130)
 assert.equal(g.boss.type,'drop');assert.ok(dist(g.boss.aim,anvils[2])<.2)
 walk(point(0,146));wait(30);assert.ok(g.boss.open>0)
 press('rage')
 const phases=new Set([1])
 for(let i=0;i<1200&&g.boss&&!g.done;i++){
  phases.add(g.boss.phase)
  step({press:{heavy:true}})
 }
 assert.deepEqual([...phases],[1,2,3]);assert.equal(g.boss,null)
 wait(60);walk(lift);press('act');assert.equal(g.done,'won')
 }
 end()
 begin(A.Archive,'archive')
 {
 const {pedestal,lenses,seal,sira,prism,plate,weight,memory,nara,release,exit}=A
 g.check();fight();walk(pedestal,2)
 press('act');assert.ok(g.veil)
 press('veil');assert.ok(g.revealed)
 walk(point(-3,33));walk(lenses[0],2);press('act');walk(point(-2.5,41));walk(point(-5,44));walk(seal)
 press('act');assert.ok(g.mark)
 walk(point(-5,44));walk(lenses[1],2);press('act')
 assert.equal(g.lenses,3);walk(point(0,sira.s));press('act');fight()
 walk(prism,2);press('act');press('act');assert.ok(g.solid)
 walk(point(-3,88));walk(plate);press('echo');wait(125)
 walk(weight,2);press('pull');assert.ok(!g.fixed)
 press('echo');press('pull');assert.ok(g.fixed)
 walk(point(6,98));walk(memory);press('act');assert.ok(g.record)
 walk(point(6,98));walk(prism,2);press('act');press('act')
 assert.ok(g.aligned)
 walk(point(0,nara.s));press('act');fight();walk(release,1.7);press('act')
 assert.ok(events.has('evacuate'))
 g.arrive(23);wait(110);assert.ok(g.wave<128)
 walk(point(0,166));assert.equal(g.boss.hp,1400)
 let crossed=false
 for(let i=0;i<60*150&&g.boss&&!g.done;i++){
  const {p,boss:b}=g,d=dist(p,b)
  const chase=!g.crossing&&d>2.1
  const press={heavy:!g.crossing&&d<=3.18&&!p.action,veil:g.crossing?!g.support:!g.slow&&p.mana>36&&b.state==='open',jump:b.state==='wind'&&b.type==='tail'&&b.t<.45&&p.y===0,rage:p.fury===100}
  const input={x:g.crossing?Math.abs(p.x)>.15?-Math.sign(p.x):0:chase?(b.x-p.x)/d:0,s:g.crossing?1:chase?(b.s-p.s)/d:0,press}
  step(input)
  if(g.beyond)crossed=true
 }
 assert.ok(crossed&&g.p.hp>0)
 assert.equal(g.boss,null)
 
 wait(93);walk(exit);press('act')
 assert.equal(g.done,'won')
 }
 end()
 begin(Fortress,'fortress')
 {
function wing(g,bit){
 if(bit===1){
  walk(guard);press('act');assert.equal(g.foes.length,2);fight()
 }else if(bit===2){
  walk(mirror);press('veil');press('act');press('act');press('ash');fight()
 }else{
  walk(courtyard);press('echo');wait(121)
  walk(lock);press('echo');press('act');assert.equal(g.foes[0].kind,8);fight()
 }
 assert.ok(g.seals&bit)
}
 walk({x:0,s:23.4})
 for(const bit of [1,2,4])wing(g,bit)
 walk({x:0,s:41});walk(altar);press('act')
 const phases=new Set()
 for(let i=0;i<7200&&!g.done;i++){
  const f=g.boss,d=dist(g.p,f)
  phases.add(f.phase)
  const danger=f.state==='wind'&&f.t<.15
  const press=danger?{dodge:true}:d<2.9&&f.state!=='wind'?{heavy:true}:{}
  step({x:d>1.65?f.x-g.p.x:0,s:d>1.65?f.s-g.p.s:0,press})
 }
 assert.deepEqual([...phases],[1,2,3])
 }
 end()
 begin(H.Heart,'heart')
 {
 const {plate,receiver,sanctuary,core,secrets,gallery,sockets,boat,gaps}=H
 walk(plate);press('echo');wait(121);walk(receiver);press('echo');press('act')
 assert.equal(slots[index].dual,true);fight();step({},60)
 walk(secrets[0]);press('act');assert.equal(slots[index].relics,1)
 walk({x:0,s:23},.04)
 assert.equal(g.stage,31)
 for(const o of gallery){
  walk(o);

  press(o.skill);assert.ok(g.links&o.bit)

 }
 fight();step({},60)
 walk(secrets[1]);press('act');assert.equal(slots[index].relics,3)
 walk({x:0,s:46},.04);assert.equal(g.stage,32)
 for(let i=0;i<1600&&g.foes.length;i++){
  const f=g.nearest(),d=dist(g.p,f)
  step({x:d>1.5?f.x-g.p.x:0,s:d>1.5?f.s-g.p.s:0,press:g.finisher?{act:true}:d<2?{heavy:true}:{}})
 }
 assert.equal(g.foes.length,0);wait(60)
 walk(sanctuary);press('act')
 const b=g.boss
 for(const o of sockets){
  walk(o);press('act');assert.ok(b.mask&o.bit)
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
  step({x:move?goal.x-g.p.x:0,s:move?goal.s-g.p.s:0,press:{heavy:b.state==='weak'&&d<3.45,jump,dodge}})
 }
 assert.deepEqual([...phases],[2,3]);assert.equal(g.done,'')
 assert.equal(slots[index].cp,35);assert.equal(g.boss,null)
 walk(core,2.7);press('act');assert.equal(g.stage,36)
 assert.equal(g.counter,false)
 for(const gap of gaps){
  walk({x:gap.x,s:gap.s-2});walk({x:gap.x,s:gap.s+2})
 }
 walk(boat,1.4);press('act')

 assert.ok(events.has('epilogue'));assert.equal(slots[index].complete,false)
 g.conclude()
 }
 end()
 assert.equal(slots[5].complete,true)
 assert.deepEqual([...visited],Array.from({length:40},(_,i)=>i))
 assert.equal(slots.length,6)
 assert.equal(arenas.size,18,[...arenas].join(','))
 for(const [i,C] of [Game,Garden,F.Forge,A.Archive,Fortress,H.Heart].entries()){
  const saved=JSON.parse(JSON.stringify(slots[i]))
  const resumed=new C({save:saved,arsenal})
  assert.equal(resumed.stage,saved.cp)
  assert.equal(resumed.seal,true)
  assert.equal(resumed.gift,'forca')
 }
 const copy=new Arsenal(JSON.parse(JSON.stringify(arsenal.save())))
 assert.deepEqual(copy.save(),arsenal.save())
 t.diagnostic('Tempo ativo de simulação '+total.toFixed(1)+' s')
})
