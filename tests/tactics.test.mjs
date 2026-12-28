import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Game,dist} from '../js/game/game.js'
import {Forge} from '../js/game/forge.js'
import {Garden} from '../js/game/garden.js'
import {Archive,shardX} from '../js/game/archive.js'
import {Heart,safe} from '../js/game/heart.js'
import {Fortress} from '../js/game/fortress.js'
import {bossStatus} from '../js/hud.js'
import {canWindUp,salvo} from '../js/game/tactics.js'

const dt=1/60
test('O segundo guarda contorna o primeiro sem ganhar velocidade',()=>{
 const g=new Game({save:{cp:3}})
 g.foes=[]
 Object.assign(g.p,{x:0,s:56})
 g.spawn(1,0,58)
 g.spawn(0,0,60)
 const f=g.foes[1],start={...f}
 g.enemy(f,dt)
 assert.ok(Math.abs(f.x)>.01)
 assert.ok(dist(f,start)<=dt*2.16+1e-8)
})

test('Uma esquiva exige preparo, tem recarga e não anula dano',()=>{
 for(const easy of [false,true]){
  const g=new Game({save:{cp:1},easy})
  const f=g.foes[0]
  g.foes=[f]
  Object.assign(g.p,{x:0,s:14,dir:0,action:{type:'heavy',impact:.32,t:.05}})
  Object.assign(f,{x:0,s:17})
  g.enemy(f,dt)
  assert.ok(!f.evadeTime)
  g.p.action.t=.12
  g.enemy(f,dt)
  assert.equal(!!f.evadeTime,!easy)
  if(!easy){
   assert.ok(f.evadeReady>g.time+4)
   const hp=f.hp
   g.strike(g.p,'heavy',36)
   assert.equal(f.hp,hp-36)
   g.enemy(f,dt)
   assert.equal(f.evadeTime,0)
   Object.assign(f,{mode:'walk',knock:0})
   g.enemy(f,dt)
   assert.equal(f.evadeTime,0)
  }
 }
})

test('Avisos levam em conta o tempo de voo de um mastim',()=>{
 const g={foes:[{mode:'warn',kind:2,t:.45,period:.87,hp:40}]}
 assert.equal(canWindUp(g,.84,0),false)
 assert.equal(canWindUp(g,1.14,1),true)
 g.foes.push({mode:'dive',hp:1})
 assert.equal(canWindUp(g,1.14,1),false)
})

test('Grupos nos seis mapas respeitam o limite de ataques em curso',()=>{
 for(const [Chapter,cp] of [[Game,3],[Garden,10],[Forge,16],[Archive,22],[Fortress,26],[Heart,32]]){
  for(const easy of [false,true]){
   const g=new Chapter({save:{cp,rescue:true,heart:cp===32,fortress:cp===26},easy})
   if(g.fortress){g.wing=1;g.summon(7,-13,34);g.summon(7,-7,32)}
   const first=g.foes[0]
   g.p.x=first.x;g.p.s=first.s;g.p.inv=100
   let count=0
   for(let i=0;i<720;i++){
    g.step(dt,{})
    const active=g.foes.filter(f=>['warn','leap','dive'].includes(f.mode)).length
    count=Math.max(count,active)
    assert.ok(active<=(easy?1:2),'Limite excedido no trecho '+cp)
   }
   assert.ok(count>0,'Grupo inativo no trecho '+cp)
  }
 }
})

test('Chefes trocam ataques fora de alcance antes do aviso e mantêm o alvo marcado',()=>{
 const g=new Game({save:{cp:5}})
 Object.assign(g.boss,{n:1,t:0})
 g.p.s=96
 g.bossStep(dt)
 assert.equal(g.boss.type,'punho')
 g.p.s=104
 g.bossStep(dt)
 assert.equal(g.boss.aim.s,96)
 const forge=new Forge({save:{cp:17}})
 Object.assign(forge.boss,{phase:3,hp:400,t:0})
 Object.assign(forge.p,{x:12,s:134})
 forge.bossStep(dt)
 assert.equal(forge.boss.type,'drop')
 const archive=new Archive({save:{cp:24,beyond:true}})
 Object.assign(archive.boss,{phase:3,x:-6,t:0})
 Object.assign(archive.p,{x:11.4,s:184.6})
 archive.bossStep(dt)
 assert.equal(archive.boss.type,'shards')
})

test('A Mãe não desperdiça o chamado quando os dois mastins estão vivos',()=>{
 const g=new Garden({save:{cp:11}})
 Object.assign(g.boss,{t:0,hp:600,phase:2})
 g.spawn(2,-4,141);g.spawn(2,4,141)
 g.bossStep(dt)
 assert.equal(g.boss.type,'lança')
 assert.equal(g.foes.length,2)
})

test('A esquiva escolhe o lado livre e respeita a borda e a preparação de Iram',()=>{
 for(const edge of [-1,1]){
  const g=new Game({save:{cp:1}})
  g.foes=[]
  g.spawn(0,edge*7.95,17)
  const f=g.foes[0]
  Object.assign(g.p,{x:f.x,s:14,dir:0,action:{type:'heavy',impact:.32,t:.12}})
  g.enemy(f,dt)
  assert.equal(f.evadeSide,-edge)
  for(let n=0;n<15;n++)g.enemy(f,dt)
  assert.ok(Math.abs(f.x)<7.6)
  assert.equal(f.evadeTime,0)
 }
 const g=new Game({save:{cp:1}})
 g.foes=[]
 for(const x of [-1,1])g.spawn(0,x,17)
 Object.assign(g.p,{x:0,s:14,dir:0,action:{type:'heavy',impact:.32,t:.12}})
 for(const f of g.foes)g.enemy(f,dt)
 assert.equal(g.foes.filter(f=>f.evadeTime>0).length,1)
})

test('Guarda Rubra reage ao martelo em Guardião e perde a esquiva ao ser atingido',()=>{
 for(const easy of [true,false]){
  const g=new Fortress({easy,save:{fortress:true,cp:26}})
  g.summon(7,0,32)
  const f=g.foes[0]
  Object.assign(g.p,{s:30,dir:0,action:{type:'heavy',hammer:true,t:.13,impact:.48}})
  g.enemy(f,dt)
  assert.equal(!!f.evadeTime,!easy)
  g.strike(g.p,'heavy',30)
  g.enemy(f,dt)
  assert.equal(f.hp,126)
  assert.equal(f.evadeTime,0)
  assert.equal(f.mode,'stun')
 }
})

test('A lentidão local do Véu entra no cálculo do próximo impacto',()=>{
 const ally={mode:'warn',period:1.05,t:.4,hp:50,x:2,s:0,kind:0}
 const g={p:{x:0,s:0},archive:true,foes:[ally],slow:2}
 const far={x:10,s:0}
 assert.equal(canWindUp(g,.84,0,far),false)
 g.slow=.1
 assert.equal(canWindUp(g,.84,0,far),true)
})

test('A Mãe aguarda o pouso e os mastins respeitam o corredor do Abraço',()=>{
 for(const easy of [true,false]){
  const g=new Garden({easy,save:{cp:11}}),b=g.boss
  Object.assign(b,{hp:600,phase:2,n:2,t:0})
  Object.assign(g.p,{x:0,s:141,inv:10})
  g.spawn(2,-3,141)
  const dog=g.foes[0]
  Object.assign(dog,{mode:'warn',t:.13,period:.87,aim:{x:0,s:141}})
  for(let i=0;i<45;i++)g.step(dt,{})
  assert.equal(b.state,'rest')
  assert.equal(dog.mode,'recover')
  for(let i=0;i<12;i++)g.step(dt,{})
  assert.equal(b.type,'abraço')
  assert.equal(b.state,'wind')
  Object.assign(dog,{mode:'walk',wait:0})
  g.step(dt,{})
  assert.equal(dog.mode,'walk')
  assert.equal(b.aim.x,0)
 }
})

test('O chamado marca só o espaço livre e respeita a posição anunciada',()=>{
 const g=new Garden({save:{cp:11}}),b=g.boss
 g.spawn(2,-3,140)
 Object.assign(b,{hp:600,phase:2,t:0})
 g.bossStep(dt)
 assert.deepEqual(b.shots,[{x:4,s:141}])
 g.foes[0].x=1
 g.bossStep(2)
 assert.equal(g.foes.length,2)
 assert.equal(g.foes[1].x,4)
})

test('As três marcas do Vigia e da Mãe ficam separadas nas bordas das arenas',()=>{
 for(const [Chapter,cp,center] of [[Game,5,100],[Garden,11,143]]){
  const g=new Chapter({save:{cp}})
  g.boss.phase=cp===5?2:3
  for(let x=-15;x<=15;x+=.5)for(let s=center-14;s<=center+14;s+=.5){
   const aim={x,s};g.limit(aim)
   if(dist(aim,{x,s})>.01)continue
   const shots=salvo(g,aim,cp===5?1:-1)
   assert.equal(shots.length,3)
   assert.deepEqual(shots[0],aim)
   for(const a of shots){
    for(const b of shots)if(a!==b)assert.ok(dist(a,b)>=3.5)
    const probe={...a};g.limit(probe)
    assert.ok(dist(a,probe)<.01)
   }
  }
 }
})

test('As lâminas do Leviatã ficam na plataforma e acertam a coluna indicada',()=>{
 for(const beyond of [true,false])for(const side of [-1,1]){
  const g=new Archive({save:{cp:24,beyond}}),b=g.boss
  const edge=beyond?11.45:5.5
  Object.assign(b,{state:'wind',type:'shards',aim:{x:side*edge,s:g.p.s},t:.01})
  const lines=[0,1,2].map(i=>shardX(b,i))
  assert.equal(new Set(lines).size,3)
  assert.ok(lines.every(x=>Math.abs(x)<=edge))
  g.p.x=side*(edge-6.8)
  const hp=g.p.hp
  g.bossStep(dt)
  assert.equal(g.p.hp,hp-14)
 }
})

test('Veyr e Ferreiro escolhem pelo alcance antes de travar a mira',()=>{
 for(const easy of [false,true]){
  const g=new Fortress({easy,save:{fortress:true,cp:29}}),b=g.boss
  b.t=0;g.bossStep(dt)
  assert.equal(b.type,easy?'vow':'charge')
  const aim={...b.aim}
  g.p.x=6;g.bossStep(dt)
  assert.deepEqual(b.aim,aim)
  const forge=new Forge({easy,save:{cp:17}}),smith=forge.boss
  Object.assign(smith,{hp:650,phase:2,t:0})
  forge.p.x=-12;forge.bossStep(dt)
  assert.equal(smith.type,easy?'steam':'drop')
 }
})

test('O aviso conta cada golpe de uma sequência e a defesa perfeita encerra o Juramento',()=>{
 const g=new Fortress({save:{fortress:true,cp:29}}),b=g.boss
 g.p.s=81;b.t=0;g.bossStep(dt)
 assert.match(bossStatus(g).text,/1\/3/)
 g.p.inv=2;g.bossStep(.71)
 assert.match(bossStatus(g).text,/2\/3/)
 Object.assign(g.p,{inv:0,guard:true,block:.07})
 g.bossStep(.71)
 assert.equal(b.state,'weak')
 const forge=new Forge({save:{cp:17}}),smith=forge.boss
 forge.wind(smith,'double')
 assert.match(bossStatus(forge).text,/1\/2/)
 forge.p.x=6;forge.bossStep(.81)
 assert.match(bossStatus(forge).text,/2\/2/)
 assert.equal(smith.aim.x,6)
})

test('A Voz evita o Eco fora do alcance e mantém uma saída acessível para a contração',()=>{
 const g=new Heart({save:{heart:true,cp:34}}),b=g.boss
 Object.assign(b,{phase:3,n:1,t:0})
 g.p.x=16;g.p.s=b.s
 g.bossStep(dt)
 assert.equal(b.type,'hand')
 for(const x of [-16,16]){
  g.p.x=x;b.n=x>0?1:3
  g.wind('crush')
  const a=b.safe-Math.sign(b.safe-b.dir)*Math.PI*.24
  const target={x:16*Math.sin(a),s:b.s+16*Math.cos(a)}
  assert.ok(safe(target,b))
  assert.ok(dist(g.p,target)<5.8*b.t)
 }
})

test('A defesa perfeita contra o escaravelho conserva o atordoamento',()=>{
 const g=new Forge()
 const f=g.foes[0]
 Object.assign(g.p,{guard:true,block:.05,s:16})
 Object.assign(f,{mode:'warn',t:.01,aim:{x:0,s:16}})
 g.enemy(f,dt)
 assert.equal(f.mode,'stun')
 assert.equal(f.t,1.6)
 assert.equal(g.p.hp,g.hpmax)
})

test('Guardas não arrastam o arco de ataque ao receber um empurrão de outro inimigo',()=>{
 const g=new Game({save:{cp:1}})
 const [a,b]=g.foes
 Object.assign(a,{mode:'warn',dir:Math.PI,t:.5})
 Object.assign(b,{x:a.x+.4,s:a.s+.2})
 const start={...a}
 g.enemy(a,dt)
 assert.equal(dist(a,start),0)
 assert.equal(a.dir,start.dir)
})

test('A matilha alterna ataques com a Mãe durante um combate prolongado',()=>{
 for(const easy of [true,false]){
  const g=new Garden({easy,save:{cp:11}})
  Object.assign(g.boss,{hp:650,phase:2,t:0})
  Object.assign(g.p,{s:142,inv:90})
  let bossAttacks=0,jumps=0
  for(let i=0;i<3600;i++){
   g.step(dt,{})
   const jumping=g.foes.some(f=>f.mode==='warn'||f.mode==='leap')
   if(jumping)jumps++
   if(g.boss.state==='wind'){
    bossAttacks++
    assert.equal(jumping,false)
   }
  }
  assert.ok(jumps>60&&bossAttacks>60)
 }
})

test('Cantores • o grupo considera o voo antes e depois do disparo',()=>{
 const g=new Garden({save:{cp:7}})
 Object.assign(g.p,{x:0,s:15})
 const singer={kind:3,x:0,s:21.59,mode:'warn',t:.2,period:1.12,hp:30}
 g.foes=[singer]
 assert.equal(canWindUp(g,.84,0),false)
 singer.mode='recover'
 const shot={x:0,s:23.39,vx:0,vs:-9,life:2}
 g.shots=[shot]
 assert.equal(canWindUp(g,.84,0),false)
 g.p.x=2
 assert.equal(canWindUp(g,.84,0),true)
 g.p.x=0;shot.life=.4
 assert.equal(canWindUp(g,.84,0),true)
 shot.life=2;shot.vs=9
 assert.equal(canWindUp(g,.84,0),true)
})

test('Perseguição • intercepta a corrida lateral sem acelerar ou alterar o modo fácil',()=>{
 for(const easy of [true,false])for(const side of [-1,1]){
  const g=new Game({save:{cp:1},easy})
  g.foes=[];g.spawn(0,0,19)
  const f=g.foes[0],origin={...f}
  Object.assign(g.p,{x:0,s:14,dir:side*Math.PI/2,gait:1,run:1})
  g.enemy(f,dt)
  assert.ok(easy?Math.abs(f.x)<1e-8:f.x*side>0)
  assert.ok(dist(f,origin)<=dt*2.16+1e-8)
 }
})

test('Esquiva • um guarda junto ao limite recua de lado sem sair da arena',()=>{
 const g=new Game({save:{cp:1}})
 g.foes=[];g.spawn(0,0,23)
 const f=g.foes[0]
 Object.assign(g.p,{x:0,s:20,dir:0,action:{type:'heavy',impact:.32,t:.12}})
 for(let i=0;i<14;i++)g.enemy(f,dt)
 assert.ok(Math.abs(f.x)>1.2)
 assert.ok(Math.abs(f.s-23)<1e-6)
 assert.equal(f.evadeTime,0)
})

test('Chefes • escolhem a resposta antes do aviso e conservam o tempo de reação',()=>{
 for(const easy of [true,false]){
  const port=new Game({easy,save:{cp:5}})
  Object.assign(port.boss,{phase:2,hp:400,n:5,t:0,type:'punho'})
  Object.assign(port.p,{x:0,s:104})
  const garden=new Garden({easy,save:{cp:11}})
  Object.assign(garden.boss,{phase:3,hp:300,n:2,t:0,type:'semeadura'})
  const archive=new Archive({easy,save:{cp:24,beyond:true}})
  Object.assign(archive.boss,{phase:3,x:-6,n:4,t:0,type:'shards'})
  Object.assign(archive.p,{x:11.4,s:184.6})
  for(const [g,normal,simple,period] of [[port,'braço','sal',1.25],[garden,'abraço','semeadura',1.5],[archive,'tail','shards',1.5]]){
   g.bossStep(dt)
   const b=g.boss,aim={...b.aim}
   assert.equal(b.type,easy?simple:normal)
   if(!easy)assert.equal(b.period,period)
   g.p.x+=1;g.bossStep(dt)
   assert.deepEqual(b.aim,aim)
  }
 }
})

test('Vigia • permanecer perto nunca elimina o Sal da segunda fase',()=>{
 const g=new Game({save:{cp:5}}),b=g.boss
 Object.assign(g.p,{x:0,s:104})
 for(const n of [0,5,10,15]){
  Object.assign(b,{phase:2,hp:400,n,t:0,type:'punho',state:'rest'})
  g.bossStep(dt)
  assert.equal(b.type,n%10===0?'sal':'braço')
 }
})
