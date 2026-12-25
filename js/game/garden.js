import {telegraph,resolveSpecial} from './boss.js'
import {canWindUp,approach,packBusy,salvo} from './tactics.js'
import {Game,base,clamp,angle,dist,facing,PI,sin,cos,min,max,abs} from './game.js'

export const relic={x:0,s:35},crypt={x:-13.3,s:43},memory={x:13.4,s:87}
export const plate={x:-4.5,s:83},lens={x:4.5,s:87},map={x:0,s:161}
export const lamps=[{x:-4.8,s:41},{x:4.8,s:41}]
export const pyres=[{x:-6.2,s:138},{x:6.2,s:138},{x:-6.2,s:148},{x:6.2,s:148}]
export const cuts=[4,12,31,54,99,132]
export const pos=(x,s)=>({x,s})
export function span(s){
 if(s<10)return 3.7
 if(s<28)return 9.4
 if(s<33)return 3.65
 if(s<48)return 8.6
 if(s<54)return 3.6
 if(s<73)return 10.6
 if(s<78)return 3.4
 if(s<95)return 9.1
 if(s<100)return 3.7
 if(s<121)return 11.2
 if(s<130)return 3.6
 if(s<=157)return max(3.5,Math.sqrt(max(0,225-(s-143)**2)))
 return 3.4
}
export const isSide=s=>s>=41&&s<45?-1:s>=85&&s<89?1:0
const near=(a,b,r=2.8)=>dist(a,b)<r
export const liveFires=b=>b.flames.filter(v=>v>0).length
const nextFire=(p,locations,active)=>{
 let best=null,d=Infinity
 locations.forEach((v,i)=>{if(!active[i]&&dist(p,v)<d){best=v;d=dist(p,v)}})
 return best
}
export const pattern=(b,x,s)=>b.sector===0?(x< -8&&s>144||x>8&&s<142):(x>8&&s>144||x< -8&&s<142)
export class Garden extends Game{
 reset(data={}){
  super.reset({...data,cp:0})
  this.garden=true;this.counter=true;this.opened=true;this.shots=[];this.gift=data.gift||'forca'
  const cp=clamp(data.cp||6,6,11)
  this.torch=cp>8||!!data.torch;this.lamps=data.lamps?.slice()||[false,false]
  this.pack=cp>9||!!data.pack;this.aligned=cp>9||!!data.aligned
  this.ring=cp>10||!!data.ring;this.bloom=!!data.bloom;this.letter=!!data.letter;this.bridge=false
  this.p.hp=this.hpmax;this.p.fury=data.fury||0
  this.p.s=cp===9&&this.pack?82:cp===10&&this.ring?118:cuts[cp-6]
  this.arrive(cp,false)
 }
 get hpmax(){return super.hpmax+(this.bloom?10:0)}
 save(){return {...super.save(),garden:true,torch:this.torch,lamps:[...this.lamps],pack:this.pack,aligned:this.aligned,ring:this.ring,bloom:this.bloom,letter:this.letter,fury:this.p.fury}}
 arrive(c,save=true){
  this.cp=this.stage=c;this.e={cd:0};this.foes=[];this.shots=[];this.elapsed=0;this.ready=false
  this.p.mana=100;this.p.hp=min(this.hpmax,this.p.hp+24)
  if(c===7){this.spawn(2,-2.4,20);this.spawn(3,3.4,24);this.spawn(0,1,18)}
  if(c===8)this.ready=this.lamps.every(Boolean)
  if(c===9){
   this.ready=this.aligned
   if(!this.pack){this.spawn(2,4,64);this.spawn(2,-4,64);this.spawn(3,0,70);this.spawn(1,2,67)}
  }
  if(c===10){
   this.ready=this.ring
   if(!this.ring){this.spawn(3,-4,115);this.spawn(3,4,115);this.spawn(2,-3.4,109);this.spawn(2,3.4,109);this.spawn(1,0,111)}
  }
  if(c===11){
   this.boss={...base(0,147),tree:true,phase:1,hp:1100,max:1100,open:0,shield:0,
    state:'rest',t:2.4,n:0,type:'',flames:[0,0,0,0],sector:0,shift:8,shots:[],dir:PI}
   this.p.hp=this.hpmax
  }
  this.emit('stage',c);if(save)this.check()
 }
 limit(a){
  let c=this.stage,w=span(a.s)-.57
  let lo=[1,10,29,52,97,130][c-6]
  let hi=[13,this.ready?32:27,this.ready?55:47,!this.pack?72:this.aligned?100:94,this.ring?133:120,this.bridge?162:155][c-6]
  if(c===8&&a.x<-8.1&&!isSide(a.s))a.x=-8.1
  if(c===9&&a.x>8.5&&a.s>77&&!isSide(a.s))a.x=8.5
  a.s=clamp(a.s,lo,hi)
  if(c===11&&!this.bridge){
   const b=this.boss
   if(b&&near(a,b,2.65)){let d=angle(b,a);a.x=b.x+2.65*sin(d);a.s=b.s+2.65*cos(d)}
   if(b?.phase===3&&pattern(b,a.x,a.s))a.x=8*Math.sign(a.x)
  }
  if(a===this.p&&(c===8||c===11)){
   for(let v of (c===8?lamps:pyres)){
    if(near(a,v,1.08)){
     let dir=angle(v,a)
     a.x=v.x+1.08*sin(dir);a.s=v.s+1.08*cos(dir)
    }
   }
  }
  w=span(a.s)-.57
  let side=isSide(a.s)
  if(!this.branch(a))a.x=clamp(a.x,side===-1&&this.ready?-14.35:-w,side===1&&this.aligned?14.35:w)
 }
 get pressure(){return this.stage===9&&this.pack&&!this.aligned}
 get held(){return this.e.ghost&&near(this.e.ghost,plate,1.67)&&this.e.ghost.y<.2}
 get fireTarget(){
  let b=this.boss
  if(this.stage===8&&this.torch)return nextFire(this.p,lamps,this.lamps)
  if(b&&!b.open&&!this.bridge)return nextFire(this.p,pyres,b.flames)
  return null
 }
 get interact(){
  let p=this.p
  if(this.visit)return this.sideAction||this.returnPrompt
  if(this.sideAction)return this.sideAction
  if(this.finisher)return super.interact
  if(this.stage===8&&!this.torch&&near(p,relic))return 'Receber o Pulso de Cinzas'
  if(this.stage===8&&this.ready&&!this.bloom&&near(p,crypt))return 'Coletar selo da cripta'
  if(this.pressure&&this.held&&near(p,lens,3.25))return 'Alinhar o emissor'
  if(this.stage===9&&this.aligned&&!this.letter&&near(p,memory))return 'Ler a memória de Nara'
  if(this.bridge&&near(p,map))return 'Levar o mapa das forjas'
  if(this.fireTarget&&near(p,this.fireTarget,4.25))return 'Acender com o Pulso'
  return ''
 }
 act(){
  if(this.visit)return super.act()
  if(this.useSide())return
  const a=this.interact
  if(this.finisher){this.execute(this.finisher);return}
  if(!a)return
  if(a==='Acender com o Pulso'){this.cast();return}
  if(a==='Receber o Pulso de Cinzas'){this.torch=true;this.emit('say','Pulso de Cinzas   •   Incendeie os dois braseiros.')}
  if(a==='Coletar selo da cripta'){this.bloom=true;this.p.hp=this.hpmax;this.emit('say','Selo das raízes   +10 de vida')}
  if(a==='Alinhar o emissor'){this.aligned=this.ready=true;this.emit('say','Cisterna drenada. O pomar à direita está aberto.')}
  if(a==='Ler a memória de Nara'){this.letter=true;this.emit('memory')}
  if(a==='Levar o mapa das forjas'){this.done='won';this.emit('finish','won');return}
  this.pulse('gold',this.p);this.check()
 }
 cast(){
  let p=this.p,b=this.boss,target=this.fireTarget
  if(!this.torch){this.emit('say','Encontre a chama na Capela das Cinzas.');return}
  if(p.ash>0||p.stun||p.dodge||p.action?.finish)return
  let free=target&&near(p,target,4.25)
  if(free){
   p.dir=angle(p,target)
   if(b){
    b.flames[pyres.indexOf(target)]=12
    if(liveFires(b)>=2)this.expose(6)
    else this.emit('say','Mais um braseiro rompe a proteção.')
   }else{
    this.lamps[lamps.indexOf(target)]=true;this.ready=this.lamps.every(Boolean)
    if(this.ready)this.emit('say','As raízes cederam. Há uma cripta à esquerda.')
    this.check()
   }
   this.pulse('gold',target)
  }else{
   if(p.mana<30){this.emit('say','O Pulso consome 30 de essência.');return}
   p.mana-=30
   const f=this.nearest();if(f&&near(p,f,this.arsenal.reach))p.dir=angle(p,f)
  }
  p.ash=free?.52:1.14;p.pull=.39;this.pulse('ash',p,p.dir)
  if(free)return
  for(let f of [...this.foes,b])if(f&&near(p,f,this.arsenal.reach)&&facing(p,f)>.28){
   this.wound(f,p.rage?57:42,p,true,1.3)
   if(f!==b){let dir=angle(p,f);f.dx=sin(dir)*11;f.dz=cos(dir)*11;f.knock=.25}
  }
 }
 expose(seconds){
  let b=this.boss;b.open=seconds;b.shield=0;b.state='rest';b.t=seconds;b.shots=[]
  this.emit('say','O coração está exposto!');this.pulse('gold',b)
 }
 uproot(){
  this.foes=[];this.shots=[];this.bridge=true;this.boss=null;this.e={cd:0}
  this.emit('say','As raízes formaram uma ponte. Busque o mapa de Nara.')
 }

 enemy(f,dt){
  if(f.kind<2)return super.enemy(f,dt)
  let p=this.p,d=dist(f,p),dir=angle(f,p),dog=f.kind===2
  f.wait-=dt;f.t-=dt;f.flash-=dt;f.run=0
  if(f.knock>0){f.knock-=dt;f.x+=dt*f.dx;f.s+=dt*f.dz}
  if(f.mode==='walk'){
   f.dir=dir
   if(d<(dog?6.6:13)&&f.wait<=0&&canWindUp(this,dog?.87:1.12,f.kind,f)){
    f.mode='warn';f.t=f.period=dog?.87:1.12
    f.aim=pos(p.x,p.s);this.emit('sound','warn')
   }else{
    // Mastins cercam sem ocupar a posição do salto. Cantores preservam distância.
    if(dog)approach(this,f,dir,d,dt,3.34,d<4.8)
    else approach(this,f,d<4?dir+PI:dir,d,dt,1.83,d>=4&&d<8.5)
   }
  }else if(f.mode==='warn'&&f.t<=0){
   if(dog){f.from=pos(f.x,f.s);f.mode='leap';f.t=.39}
   else{
    this.shots.push({x:f.x,s:f.s,y:1.2,vx:sin(f.dir)*9,vs:cos(f.dir)*9,life:2.3})
    this.pulse('spit',f);f.mode='recover';f.t=1.16
   }
  }else if(f.mode==='leap'){
   const q=clamp(1-f.t/.39,0,1)
   f.x=f.from.x+(f.aim.x-f.from.x)*q;f.s=f.from.s+(f.aim.s-f.from.s)*q
   f.y=1.25*sin(q*PI)
   if(f.t<=0){
    f.mode='recover';f.t=1.2;f.y=0;this.pulse('impact',f)
    if(near(f,p,2.25)&&p.y<1.23)this.hurt(f,16,false)
   }
  }else if(f.t<=0&&f.mode!=='warn'){f.mode='walk';f.wait=dog?.75:1.26}
  if(f.mode!=='leap'&&f.mode!=='warn')for(let o of [...this.foes,p])if(o!==f){
   let a=angle(o,f),l=max(0,1.52-dist(o,f))
   f.x+=sin(a)*l*.51;f.s+=cos(a)*l*.51
  }
  this.limit(f)
 }
 projectiles(dt){
  for(let a of this.shots){
   a.x+=a.vx*dt;a.s+=a.vs*dt;a.life-=dt
   if(near(a,this.p,.83)&&this.p.y<1.16){
    a.life=0
    if(this.p.guard){this.pulse('parry',this.p);this.p.mana=min(100,this.p.mana+9)}
    else this.hurt(a,13,false)
   }
  }
  this.shots=this.shots.filter(a=>a.life>0)
 }
 bossStep(dt){
  let b=this.boss,p=this.p
  if(!b)return
  b.flash-=dt;b.t-=dt;resolveSpecial(this,b);if(this.done)return
  b.bloom=max(0,(b.bloom||0)-dt)
  let phase=b.hp>733?1:b.hp>366?2:3
  if(phase>b.phase){
   b.phase=phase;b.state='change';b.n=0;b.t=1.74;b.open=0;b.shield=0;b.flames.fill(0);b.shots=[];telegraph(this,b)
   this.emit('say',phase===2?'As máscaras chamam os mastins.':'As raízes vão fechar partes da arena.')
   this.pulse('fall',b);return
  }
  if(b.phase===3){
   b.shift-=dt
   if(b.shift<=0){b.sector=1-b.sector;b.shift=8;this.limit(p)}
  }
  if(b.open>0){
   b.open=max(0,b.open-dt)
   if(!b.open){b.flames.fill(0);b.t=1.05}
   return
  }
  if(b.state==='change'&&b.t>0)return
  for(let i=0;i<4;i++){
   const e=this.e.ghost,hold=e&&near(e,pyres[i],2)
   if(!hold)b.flames[i]=max(0,b.flames[i]-dt)
  }
  b.shield+=dt
  if(b.shield>=20){this.expose(3);return}
  if(b.t>0)return
  if(b.state==='wind'){
   b.bloom=.64
   if(b.type==='chamado'){
    for(const spot of b.shots)this.spawn(2,spot.x,spot.s)
   }else if(b.type==='abraço'){
    if(abs(p.x-b.aim.x)>1.75&&p.y<1.4)this.hurt(b,25,false)
    this.pulse('impact',p)
   }else if(b.type==='semeadura'){
    for(let a of b.shots){
     if(near(a,p,2.24)&&p.y<1.4)this.hurt(b,12,false)
     this.pulse('impact',a)
    }
   }else{
    const dx=p.x-b.x,ds=p.s-b.s
    const along=dx*sin(b.dir)+ds*cos(b.dir)
    if(along>0&&along<19&&abs(dx*cos(b.dir)-ds*sin(b.dir))<1.23&&p.y<1.4)this.hurt(b,18,false)
    this.pulse('impact',b.aim)
   }
   b.lastSpots=b.shots;b.state='rest';b.t={lança:1.5,semeadura:2,abraço:2.5,chamado:3}[b.type];b.shots=[]
  }else{
   if(packBusy(this))return
   let cycle=phase===1?['lança','semeadura']:phase===2?['chamado','lança','abraço','semeadura']:['abraço','lança','semeadura']
   b.type=cycle[b.n++%cycle.length]
   if(b.type==='chamado'&&this.foes.filter(f=>f.kind===2&&f.hp>0).length>=2)b.type=cycle[b.n++%cycle.length]
   if(b.type==='lança'&&dist(b,p)>=19)b.type='semeadura'
   b.state='wind';b.t=b.period={lança:1,semeadura:1.4,abraço:1.5,chamado:2}[b.type]
   b.aim=pos(p.x,p.s);b.dir=angle(b,p)
   if(b.type==='semeadura')b.shots=salvo(this,b.aim,-1)
   if(b.type==='chamado'){
    const survivor=this.foes.find(f=>f.kind===2&&f.hp>0)
    b.shots=survivor?[pos(survivor.x<0?4:-4,141)]:[pos(-4,141),pos(4,141)]
   }
   this.emit('sound','boss')
  }
 }
 step(dt,input={}){
  if(this.visit)return this.visitStep(dt,input)
  if(this.done)return
  this.time+=dt;this.elapsed+=dt;this.hero(dt,input)
  if(this.done)return
  this.foes=this.foes.filter(f=>f.hp>0)
  for(let f of this.foes)if(!this.done)this.enemy(f,dt)
  this.projectiles(dt);if(this.done)return
  this.bossStep(dt)
  if(this.done)return
  const c=this.stage,p=this.p
  if(!this.foes.length&&(c===7&&!this.ready||c===9&&!this.pack||c===10&&!this.ring)){
   this.shots=[]
   if(c===9){this.pack=true;this.e={cd:0};this.emit('say','A passagem para a cisterna está livre.')}
   else{this.ready=true;if(c===10)this.ring=true;this.emit('say',c===7?'Siga até a chama da capela.':'O anel se abriu. A Mãe das Raízes espera.')}
   if(c!==7)this.check()
  }
  if(c===6&&p.s>=11.6||this.ready&&c<11&&p.s>=cuts[c-5]-.1)this.arrive(c+1)
 }
 get destination(){
  let c=this.stage
  if(this.bridge)return map
  if(this.boss)return this.fireTarget
  if(c===6||this.foes.length)return null
  if(this.ready)return pos(0,cuts[c-5])
  if(c===8)return this.torch?this.fireTarget:relic
  if(this.pressure)return this.e.frames?lens:plate
  return null
 }
}
