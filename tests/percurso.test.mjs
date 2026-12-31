import {Game,dist,west,east,seal,brake,stone} from '../js/game/game.js'
import assert from 'node:assert/strict'
import {test} from 'node:test'
const dt=1/60
function play(opt={}){
 let saves=[],events=[]
 let g=new Game(opt,(k,v)=>{if(k==='save')saves.push(JSON.parse(JSON.stringify(v)));events.push(k)})
 function tick(input={},n=1){for(let i=0;i<n;i++)g.step(dt,input)}
 function go(x,s){
 for(let i=0;i<500;i++){
  let dx=x-g.p.x,ds=s-g.p.s,l=Math.hypot(dx,ds)
  if(l<.1)return
  tick({x:dx/l,s:ds/l})
 }
 assert.fail('Travamento em '+g.stage+' a '+g.p.x+', '+g.p.s+' rumo a '+x+', '+s+' ('+g.done+')')
 }
 function press(name){tick({press:{[name]:true}})}
 function fight(){
 for(let i=0;i<1400&&g.foes.length>0;i++){
 let f=g.nearest(),d=dist(g.p,f),r=d>2.6?1/d:0
 tick({x:(f.x-g.p.x)*r,s:(f.s-g.p.s)*r,press:{heavy:i%12===0}})
 }
 assert.equal(g.foes.length,0);assert.equal(g.done,opt.stress?'won':'')
 }
 return {g,saves,events,press,tick,go,fight}
}
test('Percurso completo com duas travas, selo, santuário, duas fases e vitória',()=>{
 let {g,saves,events,press,tick,go,fight}=play()
 go(0,15);fight()
 assert.equal(g.kills,3);assert.ok(saves.some(s=>s.cp===1&&s.sentry&&!s.plaza))
 go(0,33);press('act');assert.ok(g.counter)
 go(5.8,39);tick({x:1});press('heavy');tick({},48);assert.ok(g.cellar)
 go(11,39);go(seal.x,seal.s);press('act');assert.equal(g.hpmax,110)
 go(11,39);go(6,39)
 go(stone.x,stone.s);press('echo');tick({},122);assert.equal(g.e.frames.length,40)
 go(0,45);tick({s:1},35);assert.ok(g.p.s<46)
 press('echo');go(0,54);assert.equal(g.stage,3);assert.ok(!g.e.ghost)
 fight();assert.ok(g.marketClear&&!g.ready);assert.equal(g.kills,8)
 assert.ok(g.seal)
 go(0,59);go(west.x,west.s-1.9);press('act');assert.ok(g.pressure)
 let resume=play({save:saves.at(-1)});assert.ok(resume.g.pressure);assert.equal(resume.g.foes.length,0)
 go(east.x,east.s-1.9);press('pull');assert.equal(g.east,false)
 go(brake.x,brake.s);press('echo');tick({},121);go(east.x,east.s-1.9);press('echo');press('pull');assert.ok(g.east)
 go(0,68.5);assert.ok(!g.lift);press('act');assert.ok(g.lift);go(0,78);assert.equal(g.stage,4);fight()
 go(0,85);press('act');assert.ok(events.includes('shrine'));g.bless('forca')
 go(0,97);assert.equal(g.stage,5)
 go(0,104)
 let b=g.boss,phases=new Set(),seen=new Set()
 for(let i=0;i<5400&&!g.done;i++){
 phases.add(b.phase);seen.add(b.type)
 let press={heavy:i%15===0,pull:b.state==='chain',jump:b.state==='wind'&&b.t<.42&&b.type==='onda',dodge:b.state==='wind'&&b.t<.24&&b.type!=='onda'}
 tick({x:press.dodge?(g.p.x>0?-1:1):Math.abs(g.p.x)>.09?-Math.sign(g.p.x):0,press})
 }
 assert.equal(phases.size,2);assert.ok(seen.has('punho'));assert.ok(seen.has('sal'));assert.equal(g.done,'won');assert.equal(g.kills,14)
 assert.equal(play({save:saves.at(-1)}).g.boss.hp,880)
})
test('O relógio do Eco expira e o portão se fecha após um erro',()=>{
 let {g,tick,press,go}=play({save:{cp:2}})
 go(0,34);press('pull');go(stone.x,stone.s);press('echo');tick({},125);press('echo')
 assert.ok(g.plateOpen);tick({},310);assert.ok(!g.plateOpen)
 press('echo');tick({},1030);assert.ok(!g.e.frames)
})
test('O golpe gravado acerta uma vez e respeita a recarga',()=>{
 let {g,tick,press}=play({save:{cp:3,marketClear:true}})
 press('echo');press('heavy');tick({},125);g.spawn(0,0,55);let f=g.foes[0];press('echo');tick({},50)
 assert.equal(f.hp,66-36*.35);assert.equal(g.p.n,0)
 tick({},260);press('echo');assert.ok(!g.e.rec);assert.ok(g.e.cd>0)
})
test('Morte e reinício preservam o último checkpoint e reiniciam a luta',()=>{
 let {g,tick,events}=play({save:{cp:5,gift:'vida'}})
 tick({},6600);assert.equal(g.done,'dead');assert.equal(events.filter(e=>e==='death').length,1)
 let retry=play({save:g.save()});assert.equal(retry.g.p.hp,125);assert.equal(retry.g.boss.phase,1)
})
test('O treino permite oito inimigos e não substitui o progresso',()=>{
 let {g,fight,saves}=play({stress:true,easy:true});assert.equal(g.foes.length,8);fight();assert.equal(saves.length,0)
})
import {swing,bodyPose} from '../js/game/motion.js'

test('Cada Elo chega à frente do herói na janela de dano do combo',()=>{
 let {g,press,tick}=play()
 for(let i=0;i<4;i++){
  press(i===3?'heavy':'light')
  const a=g.p.action,chain=g.p.chain
  assert.equal(chain,i%3)
  const tracks=[-1,1].map(side=>swing(a,chain,side,a.impact))
  assert.deepEqual(tracks.map(x=>x.enabled),[[false,true],[true,false],[true,true],[true,true]][i])
  for(const tip of tracks.filter(v=>v.enabled)){
   assert.equal(tip.power,1)
   assert.ok(tip.z<-2.9&&Math.abs(tip.x)<.5)
  }
  let initial=swing(a,chain,1,0),end=swing(a,chain,1,a.len)
  assert.equal(initial.power,0);assert.equal(end.power,0)
  while(!a.hit)tick()
  assert.ok(a.t>=a.impact&&a.t<a.impact+dt)
  assert.ok(bodyPose(a,chain).drive>.8)
  while(g.p.action)tick()
 }
})
test('O Eco anima somente o primeiro golpe e não congela em pose de ataque',()=>{
 let {g,press,tick}=play({save:{cp:3,marketClear:true}})
 press('echo');press('light');tick({},29);press('heavy');tick({},96)
 assert.ok(g.e.frames.some(f=>f.action?.type==='light'))
 assert.ok(g.e.frames.every(f=>!f.action||f.action.type==='light'))
 let times=g.e.frames.filter(f=>f.action).map(f=>f.action.t)
 assert.ok(times[0]<times.at(-1))
 press('echo');tick({},7)
 assert.equal(g.e.ghost.action.type,'light')
 assert.ok(g.e.ghost.action.t>0)
 tick({},120);assert.equal(g.e.ghost.action,null)
 assert.equal(g.e.ghost.run,0)
})
test('A posição de queda do punho permanece fixa durante a esquiva',()=>{
 let {g,press,tick}=play({save:{cp:5}})
 tick({},145)
 assert.equal(g.boss.type,'punho')
 let aim={...g.boss.aim}
 tick({x:1},50);tick({x:1,press:{dodge:true}});tick({},43)
 assert.deepEqual(g.boss.aim,aim)
 assert.ok(dist(aim,g.p)>3.45);assert.equal(g.p.hp,g.hpmax)
 assert.equal(g.boss.state,'chain');press('pull')
 assert.equal(g.boss.state,'weak');assert.equal(g.boss.t,5-dt)
})
