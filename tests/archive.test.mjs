import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Archive,pedestal,lenses,seal,sira,prism,plate,weight,memory,nara,release,exit} from '../js/game/archive.js'
import {dist} from '../js/game/game.js'
const run=(g,n=1,input={})=>{for(let i=0;i<n;i++)g.step(1/60,input)}
const press=(g,key)=>run(g,1,{press:{[key]:true}})
const point=(x,s)=>({x,s})
function walk(g,a,r=.13){
 for(let i=0;i<420;i++){
  let d=dist(g.p,a)
  if(d<r)return
  run(g,1,{x:(a.x-g.p.x)/d,s:(a.s-g.p.s)/d})
 }
 assert.fail('Trecho bloqueado '+JSON.stringify([g.stage,g.p.x,g.p.s,a]))
}
function fight(g){
 for(let i=0;i<1500&&g.foes.length&&!g.done;i++){
  const f=g.nearest()
  const d=dist(g.p,f),k=d>2.1?1/d:0
  run(g,1,{x:(f.x-g.p.x)*k,s:(f.s-g.p.s)*k,press:{heavy:d<2.55,act:!!g.finisher}})
 }
 assert.equal(g.foes.length,0);assert.ok(!g.done)
}

test('Capítulo IV com controles normais, dois segredos, Sira, Nara, fuga e sete checkpoints',()=>{
 const saves=[],stories=[]
 const g=new Archive({},(k,v)=>{if(k==='save')saves.push(v);if(k==='story'||k==='evacuate')stories.push(v||k)})
 g.check();fight(g);walk(g,pedestal,2)
 press(g,'act');assert.ok(g.veil)
 g.p.mana=0;press(g,'veil');assert.ok(g.revealed)
 walk(g,point(-3,33));walk(g,lenses[0],2);press(g,'act');walk(g,point(-2.5,41));walk(g,point(-5,44));walk(g,seal)
 press(g,'act');assert.equal(g.hpmax,115)
 walk(g,point(-5,44));walk(g,lenses[1],2);press(g,'act')
 assert.equal(g.lenses,3);walk(g,point(0,sira.s));press(g,'act');fight(g)
 walk(g,prism,2);press(g,'act');press(g,'act');assert.ok(g.solid)
 walk(g,point(-3,88));walk(g,plate);press(g,'echo');run(g,125)
 walk(g,weight,2);press(g,'pull');assert.ok(!g.fixed)
 press(g,'echo');press(g,'pull');assert.ok(g.fixed)
 walk(g,point(6,98));walk(g,memory);press(g,'act');assert.ok(g.record)
 walk(g,point(6,98));walk(g,prism,2);press(g,'act');press(g,'act')
 assert.ok(g.aligned)
 walk(g,point(0,nara.s));press(g,'act');fight(g);walk(g,release,1.7);press(g,'act')
 assert.deepEqual(stories,['sira','memory','nara','evacuate'])
 g.arrive(23);run(g,110);assert.ok(g.wave<128)
 walk(g,point(0,166));assert.equal(g.boss.hp,1400)
 assert.deepEqual([...new Set(saves.map(s=>s.cp))],[18,19,20,21,22,23,24])
 assert.ok(saves.every(s=>s.archive&&!s.forge&&!s.garden))
 const restored=new Archive({save:saves.at(-1)})
 assert.equal(restored.hpmax,115);assert.ok(restored.record&&restored.veil)
})
test('Leviatã respeita os limites de fase, tenta novamente a travessia e salva a segunda ilha',()=>{
 let save
 const g=new Archive({save:{cp:24}},(k,v)=>{if(k==='save')save=v})
 const b=g.boss
 g.wound(b,1e4,g.p);assert.equal(b.hp,940);assert.ok(g.crossing)
 g.wound(b,1e4,g.p);assert.equal(b.hp,940)
 run(g,1210);assert.equal(g.p.s,171);assert.ok(g.crossing>19)
 g.p.mana=0;press(g,'veil');assert.ok(g.support)
 walk(g,point(0,186));assert.equal(b.phase,2);assert.ok(save.beyond)
 const restored=new Archive({save});assert.equal(restored.boss.phase,2);assert.equal(restored.boss.hp,940)
 g.wound(b,1e4,g.p);assert.equal(b.hp,460);assert.equal(b.phase,3)
 g.wound(b,1e4,g.p);assert.equal(b.hp,460)
 run(g,90);g.wound(b,1e4,g.p);assert.ok(!g.boss&&g.shatter)
 run(g,90);walk(g,exit);press(g,'act');assert.equal(g.done,'won')
})
test('Quatro avisos do Leviatã correspondem às áreas de dano e à abertura para atacar',()=>{
 for(const [type,damage] of Object.entries({bite:24,shards:14,tail:22,gaze:28})){
  for(const evade of [true,false]){
   const g=new Archive({save:{cp:24}}),b=g.boss
   Object.assign(b,{state:'wind',type,t:.01,dir:Math.PI,aim:point(0,165)})
   if(evade){if(type==='tail')g.p.y=1;else g.p.x=5}
   run(g);assert.equal(g.p.hp,evade?100:100-damage,type);assert.equal(b.state,'open')
  }
 }
})
test('Véu com pouca essência e efeito no mergulho da Asa Fendida',()=>{
 const g=new Archive({save:{cp:20,spoken:true}})
 g.p.mana=10;press(g,'veil');assert.equal(g.slow,0)
 const f=g.foes[0]
 Object.assign(f,{mode:'warn',t:1,x:0,s:g.p.s+4,aim:point(0,g.p.s)})
 g.p.mana=100;press(g,'veil');run(g,59)
 assert.ok(g.p.mana<70&&g.slow>1.9);assert.ok(Math.abs(f.t-.58)<.001)
 run(g,125);assert.equal(g.slow,0)
})
test('Maré circular após J J K, Corte aéreo e Resposta do Eco depois da defesa perfeita',()=>{
 const g=new Archive({save:{cp:19}})
 for(let i=0;i<2;i++){press(g,'light');run(g,23)}
 press(g,'heavy');assert.equal(g.p.action.move,'sweep')
 g.spawn(1,0,31);g.spawn(1,0,27);run(g,21)
 assert.ok(g.foes.every(f=>f.hp<f.max&&f.knock>0))
 g.foes=[];run(g,50);press(g,'jump');press(g,'light');assert.equal(g.p.action.move,'sky')
 run(g,61);g.spawn(1,0,30);run(g,1,{guard:true});g.hurt(g.foes[0],12)
 press(g,'light');assert.equal(g.p.action.move,'riposte')
})
test('A finalização muda para a asa ou para a armadura e rende uma única baixa',()=>{
 for(const [kind,name] of [[6,'Queda prismática'],[1,'Sentença do Limiar']]){
  const g=new Archive({save:{cp:19}})
  g.spawn(kind,0,30);g.foes[0].hp=12;press(g,'act')
  assert.equal(g.p.action.name,name);run(g,60)
  assert.equal(g.kills,1);assert.equal(g.foes.length,0)
 }
})

test('Do primeiro ataque ao fim do capítulo sem editar vida ou fase do chefe',()=>{
 const g=new Archive({save:{cp:24}})
 let crossed=false
 for(let i=0;i<60*150&&g.boss&&!g.done;i++){
  const {p,boss:b}=g,d=dist(p,b)
  const chase=!g.crossing&&d>2.1
  const press={heavy:!g.crossing&&d<=3.18&&!p.action,veil:g.crossing?!g.support:!g.slow&&p.mana>36&&b.state==='open',jump:b.state==='wind'&&b.type==='tail'&&b.t<.45&&p.y===0,rage:p.fury===100}
  const input={x:g.crossing?Math.abs(p.x)>.15?-Math.sign(p.x):0:chase?(b.x-p.x)/d:0,s:g.crossing?1:chase?(b.s-p.s)/d:0,press}
  run(g,1,input)
  if(g.beyond)crossed=true
 }
 assert.ok(crossed&&g.p.hp>0)
 assert.equal(g.boss,null)
 assert.equal(g.arsenal.coins,200)
 run(g,93);walk(g,exit);press(g,'act')
 assert.equal(g.done,'won')
})
test('A entrada aguarda o jogador e os mecanismos não encobrem Iram',()=>{
 const g=new Archive()
 run(g,600);assert.equal(g.p.hp,g.hpmax);assert.equal(g.alerted,false)
 run(g,45,{s:1});assert.ok(g.alerted)
 const pyramid=new Archive({save:{cp:21}})
 run(pyramid,62,{s:1});assert.ok(dist(pyramid.p,prism)>1.45)
 press(pyramid,'act');press(pyramid,'veil');assert.ok(pyramid.solid)
})
test('Visitas do arsenal não apagam a jornada nem duplicam o selo',()=>{
 const saves=[]
 const g=new Archive({save:{cp:19,revealed:true,veil:true}},(k,v)=>{if(k==='save')saves.push(v)})
 g.visit={...seal,edge:9,id:'a-seal'};g.p.x=-8;g.p.s=44
 walk(g,seal);press(g,'act')
 assert.equal(g.interact,'Voltar à jornada')
 assert.equal(g.arsenal.coins,80)
 press(g,'act');assert.equal(g.arsenal.coins,80)
 assert.equal(saves.length,0)
})
