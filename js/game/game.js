import {altar,seal,channel,restorePort,portSave,portBranch,crackWall,portPrompt,portAction} from './namar.js'
export {altar,seal}
import {promote,specialMove,beginAttack,volley,trophy,shotRadius} from './elites.js'
import {memories,seals} from './memories.js'
import {encounter} from './journey.js'
import {breakObjects,separateObjects} from './breakables.js'
import {perfect,openReflex,closeReflex,counterStrike} from './reflex.js'
import {telegraph,resolveSpecial} from './boss.js'
import {advanceStatus,weaponDamage} from './affinity.js'
import {element,elementalStrike,startFollow,strikeFollow} from './elements.js'
import {flight,airAction,airborneHit,launchable,holdStrike,names} from './aerial.js'
import {canWindUp,approach,evade,salvo} from './tactics.js'
import {stride} from './motion.js'
import {Arsenal,caches,gear,pad,bounty} from './arsenal.js'
export const {sin,cos,atan2,abs,max,min,hypot,PI}=Math
export const clamp=(n,a,b)=>max(a,min(b,n)), dist=(a,b)=>hypot(a.x-b.x,a.s-b.s),angle=(a,b)=>atan2(b.x-a.x,b.s-a.s)
export const areas=['Cais de chegada','Praça inundada','Depósito de sal','Mercado dos Afogados','Pátio do farol','Cais do Vigia','Portão das Lápides','Alameda dos Nomes','Capela das Cinzas','Jardim dos Mastins','Anel Funerário','Mãe das Raízes']
export const cuts=[4,14,30,53,77,95]
export const west={x:-5.8,s:65.6},east={x:5.8,s:65.6},brake={x:-3.9,s:61.6}
export const stone={x:-2.8,s:40},weight={x:2.8,s:34}
export function width(s){
 if(s<9)return 3.5
 if(s<24)return 9
 if(s<31)return 3.4
 if(s<46)return 7.4
 if(s<51)return 3.3
 if(s<70)return channel.edge
 if(s<72)return 3.5
 if(s<77)return 5.5
 if(s<91)return 12
 if(s<93)return 3.4
 return 10
}
export const facing=(a,b)=>cos(angle(a,b)-a.dir)
export function base(x,s){return {x,s,y:0,dir:0,flash:0,step:0,run:0,gait:0,forward:1,side:0,knock:0,dx:0,dz:0}}
export class Game{
 constructor(opt={},emit=()=>{}){
 this.records=opt.records
 this.arsenal=opt.arsenal||new Arsenal();this.emit=emit; this.easy=opt.easy;this.abyss=!!opt.abyss&&!opt.easy; this.stress=opt.stress;this.reset(opt.save||{})
 if(opt.visit){
  let c=this.visit=this.cache
  this.p.s=c.s;this.p.x=Math.sign(c.x)*(c.edge-1.4)
  this.p.dir=Math.sign(c.x)*PI/2
  this.counter=true;this.opened=true
 }
 }
 reset(data){
 let c=this.stress?3:clamp(data.cp||0,0,5)
 this.seal=!!data.seal;this.gift=data.gift||'';this.deaths=data.deaths||0;this.kills=data.kills||0;this.time=data.time||0;this.elapsed=0
 this.plaza=data.plaza===true;this.sentry=data.sentry===true||this.plaza
 this.marketClear=!!data.marketClear||c>3;this.west=!!data.west||c>3;this.east=!!data.east||c>3;this.patio=!!data.patio||c>4
 this.runStats=null
 this.dented=new Set()
 this.cracked=false;this.lastDrop=null;this.stage=c;this.cp=c;this.done='';this.foes=[];this.loot=[];this.boss=null;this.fx=[];this.ready=false
 const start=restorePort(this,data,c)??cuts[c]
 this.p={...base(0,start),landing:0,gear:this.arsenal,hp:this.hpmax,mana:100,fury:0,rage:0,ash:0,vy:0,guard:false,block:-1,dodge:0,inv:0,stun:0,action:null,chain:0,chainTime:0,pull:0,n:0,combo:0}
 this.e={cd:0};this.queue={};this.hintTimer=0;this.cross=0;this.enter(c,false)
 }
 get hpmax(){return 100+(this.arsenal.bonusLife||0)+(this.seal?10:0)+(this.gift==='vida'?25:0)}
 save(){return {cp:this.cp,...(this.stage<6?portSave(this):{}),sentry:this.sentry,plaza:this.plaza,marketClear:this.marketClear,west:this.west,east:this.east,patio:this.patio,seal:this.seal,gift:this.gift,kills:this.kills,time:this.time,deaths:this.deaths}}
 check(){if(!this.stress&&!this.visit)this.emit('save',this.save())}
 enter(c,save=true){
 this.queue={};this.shots=[];this.stage=c;this.cp=c;this.ready=false;this.e={cd:0};this.elapsed=0;this.loot=[];this.cross=0;this.p.mana=100
 if(save&&!(c===3&&this.marketClear))this.p.hp=min(this.hpmax,this.p.hp+25)
 if(c===2&&this.opened||c===3&&this.lift)this.ready=true
 if(c===1){
  if(this.plaza)this.ready=true
  else if(this.sentry)this.postSentry()
  else{this.spawn(0,-2,19);this.spawn(0,2.5,21)}
 }
 if(c===3&&!this.marketClear){this.spawn(0,-4,59);this.spawn(0,3,57);this.spawn(0,2,65);this.spawn(1,-2,63)
 if(!this.stress)this.spawn(3,4.2,67)
 if(this.stress){for(let i=0;i<4;i++)this.spawn(i%2,-6+4*i,67)}}
 if(c===4){
 if(!this.patio)this.p.hp=this.hpmax
 if(!this.patio){
  if(this.rearguard)this.postRear()
  else{this.spawn(1,-5.9,83.8);this.spawn(1,5.9,83.8);this.spawn(0,0,86);promote(this,0)}
 }
 }
 if(c===5){this.p.hp=this.hpmax;this.boss={...base(0,108),hp:880,max:880,phase:1,state:'rest',t:2.3,n:0,type:'',dir:PI,shots:[],weak:0,exposed:false,stagger:0}}
 this.emit('stage',c);if(save)this.check()
 }
 postRear(){
  // Índices 0–2 pertencem à primeira onda, inclusive em saves antigos.
  const s=this.p.s>83?78.5:87.5
  this.spawn(0,-8,s);this.spawn(0,8,s);this.spawn(1,0,s)
  for(const f of this.foes)f.ix+=3
 }
 postSentry(){
  this.spawn(1,0,22.5)
  this.foes[0].ix=2
  this.foes[0].wait=1.25
 }
 spawn(kind,x,s){let hp=[66,124,84,76][kind];this.foes.push({...base(x,s),hp,max:hp,kind,dir:PI,mode:'walk',t:0,wait:this.foes.length*.39+.45,ix:this.foes.length})}
 pulse(kind,a,k=1,other){
 const fx={kind,x:a.x,s:a.s,y:a.y||0,k,other}
 if(kind==='arc'||kind==='ember')fx.rune=this.arsenal.runes?.[kind==='arc'?'elos':'hammer']
 this.emit('fx',fx)
 }
 visitStep(dt,input){
  this.time+=dt;this.elapsed+=dt
  this.hero(dt,input)
  const c=this.visit,d=Math.sign(c.x)
  this.p.s=clamp(this.p.s,c.s-1.64,c.s+1.64)
  this.p.x=d*clamp(d*this.p.x,c.edge-1.95,abs(c.x)-.85)
 }
 get returnPrompt(){
  return this.visit&&this.arsenal.owned.has(this.visit.id)?'Voltar à jornada':''
 }
 limit(a){
 let lo=[1,10,26,51.6,72,93.8][this.stage],hi=[15,24,45,70,91,107][this.stage]
 if(this.ready)hi=[15,31,54,78,96,107][this.stage]
 else if(this.stage===1||this.stage===3||this.stage===4)hi-=.9
 if(this.stage===2&&this.counter&&this.plateOpen)hi=53
 if(this.stage===4&&!this.patio)lo=76
 if(this.stage===5&&this.boss.phase===2)lo=95
 a.s=clamp(a.s,lo,hi)
 let w=width(a.s)-.48
 if(a===this.p&&(this.stage===2||this.stage===3)&&portBranch(this,a))return
 if(this.stage===5&&this.boss.phase===2)w=7.35
 if(a.s>43.2&&a.s<47.6)w=2.7
 if(a.s>=67.5&&a.s<71.5||a.s>=89.2&&a.s<92.6)w=3
 if(a.s>21.6&&a.s<25.6)w=3
 if(!this.branch(a))a.x=clamp(a.x,-w,w)
 if(this.stage===4&&this.patio&&!this.gift&&dist(a,altar)<1.4){let dir=angle(altar,a);a.x=1.4*sin(dir);a.s=altar.s+1.4*cos(dir)}
 if(this.stage===5)a.s=min(a.s,104.9)
 if(a===this.p){
  const stop=(o,r)=>{let d=dist(a,o);if(d<r){let dir=d>.0001?angle(o,a):PI;a.x=o.x+sin(dir)*r;a.s=o.s+cos(dir)*r}}
  if(this.stage===3&&this.marketClear){stop(west,1.31);stop(east,1.31)}
  if(this.stage===2&&!this.counter)stop(weight,1.15)
 }
 }
 get pressure(){return this.stage===3&&this.marketClear&&this.west&&!this.east}
 get brakeOn(){return this.pressure&&this.e.ghost&&dist(this.e.ghost,brake)<1.6}
 get onStone(){return this.stage===2&&this.counter&&dist(this.p,stone)<1.55&&this.p.y<.2}
 get plateOpen(){return this.opened||!!(this.e.ghost&&dist(this.e.ghost,stone)<1.55)}
 get finisher(){
  if(this.p.action?.finish||this.p.dodge||this.p.stun||this.p.y>.3)return null
  let best=null,d=3.65
  for(let f of this.foes)if(!f.air&&f.hp>0&&f.hp<=f.max*.42&&dist(this.p,f)<d){best=f;d=dist(this.p,f)}
  return best
 }
 finisherName(f){
  return f.kind===6?'Queda prismática':this.p.hammer&&(f.kind===5||f.kind===1)?'Sentença do Limiar':f.kind===1||f.kind===2?'Ruptura':'Corte duplo'
 }
 execute(f){
  let p=this.p,crush=f.kind===1||f.kind===2
  p.dir=angle(p,f);p.chain=2;p.inv=.85;p.guard=false;p.stun=0;p.run=0;p.gait=0
  p.aftershock=null
  p.action={finish:f,type:crush?'heavy':'light',impact:crush?.4:.29,len:crush?.84:.71,t:0}
  p.action.name=this.finisherName(f)
  if(p.action.name==='Sentença do Limiar'){
   Object.assign(p.action,{hammer:true,type:'heavy',impact:.48,len:.91})
   f.armor=0
  }
  if(f.kind===6)Object.assign(p.action,{move:'sky',impact:.36,len:.82})
  // O alvo continua à frente de Iram durante o recolhimento da corrente.
  p.action.reach=p.action.hammer?1.8:clamp(dist(p,f),1.25,2.15)
  p.y=p.vy=0
  f.mode='stun';f.t=1;f.knock=0;f.y=0;this.queue={}
  this.pulse('link',p,1,f);this.emit('sound',p.action.type)
 }
 execution(dt){
  let p=this.p,a=p.action,f=a.finish
  a.t+=dt
  if(!a.hit){
   const pull=min(1,dt/max(dt,a.impact-a.t))
   f.x+=(p.x+sin(p.dir)*a.reach-f.x)*pull
   f.s+=(p.s+cos(p.dir)*a.reach-f.s)*pull
   if(a.t>=a.impact){
    a.hit=true
    if(f.hp>0){
     this.wound(f,f.hp+1,p,true)
     this.pulse(a.type==='heavy'?'crush':'sever',f,p.dir,{hammer:!!a.hammer,gear:this.arsenal,sky:a.move==='sky'})
     if(a.hammer&&this.arsenal.hammer>=2)this.pulse('ember',f,1,{radius:2.7})
     else if(!a.hammer&&this.arsenal.elos>=2)this.pulse('arc',f,1,{x:p.x,s:p.s,y:p.y+.7})
     p.mana=min(100,p.mana+18)
     if(!p.rage)p.fury=min(100,p.fury+19)
     this.emit('say',a.name+'   +18 de essência')
    }
   }
  }
  if(a.t>=a.len)p.action=null
  this.stepEcho(dt)
 }
 get cache(){return caches.find(c=>c.stage===this.stage&&(c.stage!==10||this.ring))}
 branch(a){
  if(a!==this.p)return false
  const c=this.cache
  if(!c||Math.sign(c.x)*a.x<c.edge-.6)return false
  const entrance=c.s===6&&a.s>=4&&a.s<4.36&&abs(a.x)>c.edge-.49
  if((a.s<c.s-1.64||a.s>c.s+1.64)&&abs(a.x)<c.edge-.15&&!entrance)return false
  if(abs(a.s-c.s)>2.05)return false
  a.s=clamp(a.s,c.s-1.64,c.s+1.64)
  a.x=Math.sign(c.x)*min(abs(a.x),abs(c.x)-.85)
  return true
 }
 get onPad(){return !!this.e.ghost&&dist(this.e.ghost,pad)<1.42}
 get sideAction(){
  const c=this.cache
  if(!c||this.arsenal.owned.has(c.id)||dist(c,this.p)>2.65)return ''
  if(c.id==='claw'&&!this.cracked||c.id==='prism'&&!this.onPad)return ''
  return 'Abrir baú • '+c.reward+' fragmentos'
 }
 useSide(){
  if(!this.sideAction)return false
  const c=this.cache
  this.reward('chest-'+c.id,c.reward,c.id,c)
  return true
 }
 reward(key,n,id,place){
  const before=this.hpmax
  if(this.drill||this.stress||!this.arsenal.credit(key,n,id))return
  if(seals.has(key)){
   const life=this.hpmax-before
   this.p.hp=min(this.hpmax,this.p.hp+life)
   this.emit('say','Selo de vigor · '+this.arsenal.collection.vigor+'/12'+(life?' · +10 de vida máxima':''))
   this.emit('sound',life?'vigor':'memory')
  }else if(memories.has(key)){
   this.emit('say','Memória · '+memories.get(key).title+' · '+this.arsenal.collection.notes+'/18')
   this.emit('sound','memory')
  }
  const recent=this.lastDrop&&this.time-this.lastDrop.at<.8
  this.lastDrop={at:this.time,n,id,rare:!!(place?.rare||recent&&this.lastDrop.rare),total:n+(recent?this.lastDrop.total:0)}
  this.pulse('gold',place,1,{fragments:n,rare:!!place?.rare})
  if(id)this.emit('say',gear[id].name+(this.arsenal[gear[id].slot]===id?' • Em uso':' no arsenal'))
 }
 drop(f){
  if(f===this.boss)this.reward('boss-'+this.stage,200,null,f)
  else if(!this.boss){
   this.reward(...bounty(this.stage,f.ix,f.kind),f)
  }
 }
 get interact(){
 if(this.visit&&!this.visit.target)return this.sideAction||this.returnPrompt
 if(this.sideAction)return this.sideAction
 if(this.finisher)return 'Finalizar • '+this.finisherName(this.finisher)
 if(this.stage===2||this.stage===3){
  const prompt=portPrompt(this)
  if(prompt)return prompt
 }
 if(this.stage===3&&this.marketClear&&!this.west&&dist(this.p,west)<3)return 'Fechar comporta oeste'
 if(this.pressure&&dist(this.p,west)<2.35)return 'Reiniciar comportas'
 if(this.brakeOn&&dist(this.p,east)<3.75)return 'Soltar a roda leste'
 if(this.stage===4&&this.patio&&!this.gift&&dist(this.p,altar)<3.3)return 'Escolher bênção'
 if(this.stage===2&&!this.counter&&dist(this.p,weight)<6)return 'Puxar contrapeso'
 if(this.boss?.state==='chain'&&dist(this.p,this.boss)<16.7)return 'Puxar corrente'
 return ''
 }
 act(){
 if(this.useSide())return
 if(this.visit&&!this.visit.target){if(this.returnPrompt)this.emit('return');return}
 if(this.finisher){this.execute(this.finisher);return}
 const what=this.interact
 if((this.stage===2||this.stage===3)&&portAction(this,what))return
 if(what==='Reiniciar comportas'){
  this.e={cd:0};this.west=false;this.p.pull=0
  this.check();this.pulse('echo',west);this.emit('say','Trava reiniciada. Feche a comporta oeste.');return
 }
 if(what==='Fechar comporta oeste'||what==='Soltar a roda leste'){this.pull();return}
 if(what==='Escolher bênção')this.emit('shrine')
 if(what==='Pegar selo de vigor'){this.seal=true;this.p.hp=this.hpmax;this.emit('say','Selo de vigor   +10 de vida');this.pulse('gold',this.p);this.check()}
 if(what==='Puxar contrapeso'||what==='Puxar corrente')this.pull()
 }
 bless(t){this.gift=t;this.p.hp=this.hpmax;this.check();this.pulse('gold',this.p);this.emit('say',t==='vida'?'Vigor do mar   +25 de vida':'Força do mar   +30% de dano')}
 nearest(a=this.p){let best=null,d=1e3
 for(let f of [...this.foes,this.boss])if(f&&f.hp>0&&dist(a,f)<d){d=dist(a,f);best=f}
 return best}
 pull(){
 let p=this.p,b=this.boss
 if(p.pull>0||p.stun>0||p.dodge>0)return
 let tgt
 if(this.stage===3&&this.marketClear&&!this.west&&dist(p,west)<3){this.west=true;tgt=west;this.e={cd:0};this.check();this.emit('say','A corrente parou. A placa da trava está livre.')}
 else if(this.brakeOn&&dist(p,east)<3.75){tgt=east;this.east=true;this.check();this.emit('say','Canal drenado. Acione o elevador ou explore a passagem lateral.')}
 else if(this.stage===2&&!this.counter&&dist(p,weight)<6){this.counter=true;tgt=weight;this.check();this.emit('say','A passarela subiu. Grave um Eco na placa turquesa.')}
 else if(b?.state==='chain'&&dist(b,p)<16.7){tgt=b;b.state='weak';b.t=5;b.exposed=true;this.emit('say','Núcleo exposto! Aproxime-se e ataque.')}
 else{
 let f=this.nearest()
 if(!f||dist(f,p)>10||f===b){this.emit('say',b?'Puxe quando o punho ficar preso.':'Aproxime-se de um alvo.');return}
 if(p.mana<20){this.emit('say','Aguarde a recuperação da essência.');return}
 p.mana-=20;tgt={x:f.x,s:f.s}
 if(f.kind!==1){let a=angle(p,f);f.x=p.x+sin(a)*1.5;f.s=p.s+cos(a)*1.5;this.limit(f)}
 this.wound(f,14,p,true,.9)
 }
 p.dir=angle(p,tgt);p.pull=.48;this.pulse('link',p,1,tgt)
 }
 echo(){
 let e=this.e,p=this.p
 if(!this.counter){this.emit('say','Desperte o Eco no depósito de sal.');return}
 const puzzle=this.stage===2||this.pressure||this.stage===10&&this.ring
 if(e.ghost&&puzzle){this.e={cd:0};return}
 if(e.rec||e.cd>0||e.ghost)return
 if(e.frames){
 e.play=0;e.ghost={...base(0,0)};Object.assign(e.ghost,e.frames[0]);e.cd=puzzle?0:this.arsenal.skills.has('reprise')?9:12;this.pulse('echo',e.ghost);return}
 this.e={rec:true,cd:0,frames:[],age:0,attack:null};this.pulse('echo',p)
 }
 stepEcho(dt){
 let e=this.e,p=this.p;e.cd=max(0,e.cd-dt)
 if(e.rec){
 if(e.frames.length<40&&e.frames.length<=e.age*20+.0001)e.frames.push({x:p.x,s:p.s,y:p.y,dir:p.dir,step:p.step,run:p.run,vy:p.vy,landing:p.landing||0,gait:p.gait,side:p.side,forward:p.forward,
   action:p.action?.record&&(!e.attack||e.attack.ref===p.action)?{...p.action}:null,
   hammer:p.hammer,chain:p.chain,guard:p.guard,dodge:p.dodge,roll:p.roll,pull:p.pull})
 e.age+=dt
 if(e.age>=2-1e-6){e.rec=false;e.ttl=15;this.emit('sound','ready')}
 }else if(e.ghost){
 e.play+=dt;let v=e.play*20,i=min(Math.floor(v),e.frames.length-1),a=e.frames[i],b=e.frames[min(i+1,e.frames.length-1)]
 Object.assign(e.ghost,a)
 for(let k of ['x','s','y','step','gait','side','forward','pull'])e.ghost[k]+=(b[k]-a[k])*(v-i)
 // O Eco cruza a direção ±π pelo arco curto, sem alterar a mira gravada do ataque.
 const delta=b.dir-a.dir
 e.ghost.dir=a.dir+atan2(sin(delta),cos(delta))*(v-i)
 e.ghost.vy=(a.vy||0)+((b.vy||0)-(a.vy||0))*(v-i)
 if(a.landing>0)e.ghost.landing+=((b.landing||0)-a.landing)*(v-i)
 // Não antecipa a esquiva entre a última amostra parada e o início do giro.
 if(a.dodge>0)e.ghost.dodge+=(b.dodge-a.dodge)*(v-i)
 if(a.action&&b.action)e.ghost.action={...a.action,t:a.action.t+(b.action.t-a.action.t)*(v-i)}
 if(e.play>2){
  e.ghost.action=null;e.ghost.landing=e.ghost.gait=e.ghost.dodge=e.ghost.run=e.ghost.pull=0;e.ghost.guard=false
 }
 if(e.attack&&e.play>=e.attack.time&&!e.fired){
 e.fired=true;Object.assign(e.ghost,e.attack.pos);e.ghost.action={...e.attack.ref,t:e.attack.ref.impact,hit:true};this.strike(e.ghost,e.attack.type,e.attack.damage*this.arsenal.echo,true)
 }
 if(e.play>=5){this.e={cd:e.cd};this.pulse('echo',e.ghost)}
 }else if(e.frames&&(e.ttl-=dt)<=0)this.e={cd:0}
 }
 wound(f,dmg,src,bypass=false,stun=.34,broken=0){
 if(f.hp<=0)return
 if(f===this.boss){
 if(['change','chain'].includes(f.state)){if(f.state==='chain')this.emit('say','Puxe a corrente com o Elo.');return}
 dmg*=f.voice||f.archon||f.smith||f.glass?1:f.tree?(f.open>0?1.55:.12):f.state==='weak'?1.45:.34
 }else{
 const front=f.kind===1&&f.mode==='walk'&&facing(f,src)>.25
 if(this.stage===4&&src&&src===this.e.ghost&&f.kind===1&&f.mode==='walk'){
  f.dir=angle(f,src);f.distracted=1.8
  this.pulse('echo',f);this.emit('say','O sentinela seguiu o Eco. Ataque pelas costas!')
 }
 let shield=front&&!bypass
 if(shield){dmg*=.16;this.pulse('guard',f);this.emit('shield')}
 else if(f.kind!==1||bypass||f.mode==='recover'){f.mode='stun';if(!f.air)f.y=0;f.t=stun;f.wait=stun+.21;let a=angle(src,f);f.dx=sin(a)*3;f.dz=cos(a)*3;f.knock=.14}
 }
 // Um par consome a marca no próprio alvo, mesmo quando a projeção acerta primeiro.
 let duet=false
 if(dmg>0&&this.arsenal.skills.has('resonance')&&(src===this.p||src&&src===this.e.ghost)){
  const echo=src!==this.p
  duet=f.echoStamp!=null&&f.echoSide!==echo&&this.time>=f.echoStamp&&this.time-f.echoStamp<=.28
  f.echoStamp=duet?null:this.time
  f.echoSide=echo
  if(duet){
   dmg*=1.35
   if(!(this.chimeUntil>this.time)){
    this.emit('sound','duet')
    this.chimeUntil=this.time+.16
   }
  }
 }
 const loss=min(f.hp,dmg)
 // Guarda o lado do impacto antes de o atacante ou o alvo girar.
 const lateral=sin(angle(f,src)-f.dir)
 f.heavyHit=src.action?.type==='heavy'
 f.hitSide=abs(lateral)>.1?Math.sign(lateral):(src.chain%2?-1:1)
 f.hp=max(0,f.hp-dmg);f.flash=.14
 if(loss>0&&src===this.e.ghost&&this.arsenal.skills.has('siphon'))this.p.hp=min(this.hpmax,this.p.hp+5)
 if(loss>0&&src===this.p)src.action?.contacts?.add(f)
 if(loss>0&&src===this.p){if(!src.rage)src.fury=min(100,src.fury+min(15,Math.ceil(dmg*.36))+(this.arsenal.charm==='ember'?5:0))
 this.p.n=this.p.combo>0?this.p.n+1:1;this.p.combo=2;this.p.mana=min(100,this.p.mana+4)}
 const finish=src===this.p&&src.action?.finish===f
 if(loss>0)this.records?.record(this,'hit',{echo:src===this.e.ghost,kill:f.hp===0,kind:f===this.boss?null:f.kind,finish})
 this.pulse('hit',f,dmg>23?1.5:1,{x:src.x,s:src.s,gear:src===this.p&&src.action?this.arsenal:undefined,hammer:!!src.action?.hammer,giant:!!f.phase,broken,prime:f.prime,loss,duet,echo:src===this.e.ghost,finish})
 if(f.hp<=0)this.defeat(f,src,finish,src.action?.type==='heavy')
 }
 defeat(f,src,finish,heavy){
 this.drop(f)
 trophy(this,f)
 this.pulse('fall',f,1,{defeated:f,finish,dir:src.dir,heavy,hammer:!!src.action?.hammer,sky:src.action?.move==='sky'})
 if(f===this.boss){if(f.voice)return;else if(f.glass){this.shatter=1.35;this.boss=null;this.emit('say','O espelho se partiu. O caminho da fortaleza está livre.')}else if(f.smith){this.boss=null;this.emit('say','O elevador está livre.')}else if(f.tree)this.uproot();else{this.done='won';this.emit('finish',this.done)}}
 else{this.kills++;this.p.hp=min(this.hpmax,this.p.hp+(this.arsenal.armor==='leaves'?15:7))}
 }
 // A onda secundária não recebe os bônus do impacto direto.
 hammerHit(f,a,damage,stun){
  const before=f.hp,skills=this.arsenal.skills
  if(skills.has('sentence')&&before<=f.max*.35)damage*=1.2
  this.wound(f,weaponDamage(this,f,a,damage),a,true,stun)
  if(a===this.p&&f.hp<before){
   if(a.action?.contacts)(a.action.direct??=new Set()).add(f)
   if(skills.has('emberFlow'))a.mana=min(100,a.mana+6)
   if(a.action?.charged)airborneHit(this,f,a.action)
  }
 }
 strike(a,type,damage,ghost=false){
 const move=a.action?.move,sweep=move==='sweep'||move==='vortex',riposte=move==='riposte'||move==='pierce'
 let heavy=type==='heavy',reach=move==='pierce'||move==='vortex'?a.action.reach:sweep?4.3:move==='sky'?4.5:a.action?.hammer?1.8:heavy?3.9:3.35
 if(heavy&&this.stage===2)crackWall(this,a,reach)
 if(heavy&&this.cache?.id==='claw'&&!this.cracked&&!this.arsenal.owned.has('claw')&&dist(a,this.cache)<reach){
  this.cracked=true;this.pulse('fall',this.cache);this.emit('say','O lacre se partiu.')
 }
 if(!ghost&&move==='dive'&&a.airTarget)this.pulse('smash',a.airTarget,a.dir,{ground:true,radius:2})
 else this.pulse(ghost?'eslash':heavy&&move!=='rise'?'smash':'slash',a,a.dir,a.action?.hammer?{hammer:true,gear:this.arsenal}:undefined)
 const quake=!ghost&&a.action?.hammer&&this.arsenal.skills.has('quake')
 if(quake)this.pulse('impact',a,1,{radius:3.8})
 breakObjects(this,a,heavy,reach,sweep,quake)
 for(let f of [...this.foes,this.boss]){
 if(!f||f.hp<=0)continue
 if(dist(a,f)<reach+(f===this.boss?1.9:.35)&&(sweep||facing(a,f)>(move==='pierce'?.85:heavy?-.5:-.12)||dist(a,f)<1)){
 if(a.action?.hammer)this.hammerHit(f,a,damage,.64)
 else{
  this.wound(f,weaponDamage(this,f,a,damage),a,heavy||riposte,heavy||riposte?.64:.31)
  if(!ghost&&a===this.p&&(a.action?.charged||move==='rise'||move==='flurry'||move==='dive'))airborneHit(this,f,a.action)
 }
 if(sweep&&f.hp>0&&f!==this.boss&&f.kind!==5){const u=angle(a,f);f.dx=sin(u)*10;f.dz=cos(u)*10;f.knock=.28}
 }else if(quake&&f!==this.boss&&dist(a,f)<3.8)this.wound(f,22,a,false,.28)
 }
 }
 // O recuo pode sair do arco no primeiro passo. A posição inicial também
 // pode abrir a resposta, mas nunca recebe dano após a saída do arco.
 melee(f,range,cone,height,damage,parry=true){
  const p=this.p
  if(p.y>=height)return
  if(dist(f,p)<range&&facing(f,p)>cone)this.hurt(f,damage,parry)
  else if(perfect(p)&&p.origin&&dist(f,p.origin)<range&&facing(f,p.origin)>cone)openReflex(this,f)
 }
 hurt(src,dmg,parry=true){
 let p=this.p;if(this.done||p.inv>0)return
 if(p.dodge>.16&&p.dodge<.52){
  if(dmg>0)openReflex(this,src)
  return
 }
 if(p.reflex)closeReflex(p)
 if(p.guard&&parry){
 if(p.block<=(this.easy?.25:.17)){p.riposte=.75;this.records?.record(this,'parry');this.pulse('parry',p);p.inv=.38;if(src!==this.boss)this.wound(src,22,p,true,1.6);else{src.state='weak';src.t=3.3}return}
 this.pulse('guard',p);dmg*=.2
 }else{if(!p.rage){p.stun=.23;p.action=null;this.queue={}}this.pulse('hurt',p)}
 const help=this.assist&&this.assist===encounter(this)
 p.hp=max(0,p.hp-dmg*(this.easy?.65:this.abyss?1.3:1)*(help?.7:1)*(this.arsenal.armor==='shell'?.82:1));p.inv=.67;p.flash=.31;p.combo=0
 if(p.aftershock){p.aftershock=null;this.queue={}}
 if(p.hp<=0){this.done='dead';this.deaths++;this.emit('death',this.deaths);this.emit('finish','dead')}
 }
 hero(dt,input){
 if(this.spreadAction&&this.spreadAction!==this.p.action)this.spreadAction=this.flanker=null
 advanceStatus(this,dt)
 flight(this,dt)
 let p=this.p,m=input.press||{},x=input.x||0,s=input.s||0,l=hypot(x,s)
 for(let k of ['dodge','inv','flash','pull','stun','chainTime','combo','ash','rage'])p[k]=max(0,p[k]-dt)
 if(p.aftershock&&(p.aftershock.stage!==this.stage||(p.aftershock.left-=dt)<=1e-8||m.dodge||m.jump)){
  p.aftershock=null
  if(this.queue.follow)this.queue={}
 }
 if(p.reflex>0&&(p.reflex-=dt)<=0)closeReflex(p)
 p.mana=min(100,p.mana+dt*(this.abyss?.75:1)*(this.arsenal.armor==='scales'?7:3.5))
 if(p.action?.finish){this.execution(dt);return}
 if(m.rage){
  if(p.fury>=100){p.rage=this.arsenal.seconds;p.fury=0;this.pulse('rage',p);this.emit('say','Fúria do Eco   •   '+p.rage+' s')}
  else if(!p.rage)this.emit('say','Acerte golpes e finalize inimigos para carregar a Fúria.')
 }
 p.riposte=max(0,(p.riposte||0)-dt)
 if(m.ash&&(this.garden||this.forge||this.archive||this.heart||this.fortress))this.cast()
 if(m.echo)this.echo()
 if(m.act)this.act()
 if(p.action?.finish)return
 if(m.pull&&!m.act)this.pull()
 if(m.light||m.heavy){
  const follow=!!(p.aftershock&&m.heavy)
  // Guarda só o último comando. O intervalo extra cobre o fim da recuperação.
  const a=p.action
  const buffered=!!(a&&!a.charge&&a.len-a.t<=.32+1e-8)
  this.queue={type:m.heavy?'heavy':'light',follow,buffered,ttl:follow?.48:p.airTarget?.34:buffered?.36:.21}
 }
 if(this.queue.ttl>0)this.queue.ttl-=dt
 if(m.dodge&&p.dodge<=0&&!p.stun&&(!p.action||p.action.charge||p.action.t>p.action.impact)){
 this.queue={};closeReflex(p);p.origin={x:p.x,s:p.s}
 p.dodge=.55;p.action=null;p.roll=l>.1?atan2(x,s):p.dir+PI;this.pulse('dash',p)
 }
 // Um toque completo entre dois passos ainda defende durante um passo.
 const defending=input.guard||m.guard
 const counter=p.reflex>0&&(m.light||m.heavy)&&!p.stun&&!p.action&&!defending
 if(counter){p.dodge=p.chainTime=0}
 let movable=!p.stun&&!p.dodge
 if(!counter&&m.jump&&p.y<=0&&movable&&!p.action?.charge){p.vy=8.4;this.emit('sound','jump')}
 const airborne=p.y>0
 p.vy-=dt*20;p.y=max(0,p.y+p.vy*dt)
 p.landing=p.y>0||p.dodge?0:airborne&&p.vy< -3?.18:max(0,(p.landing||0)-dt)
 if(p.y===0)p.vy=0
 p.guard=!!defending&&movable&&(!p.action||p.action.t>p.action.impact+.04)
 p.block=p.guard?p.block+dt:0
 if(p.guard){p.action=null;if(this.queue.buffered)this.queue={}}
 if(this.queue.ttl>0&&movable&&!p.action&&!p.guard){
 let heavy=this.queue.type==='heavy'
 const follow=this.queue.follow&&!counter&&p.y===0&&p.aftershock?.power
 const discharged=follow&&p.aftershock.discharged
 p.aftershock=null
 const source=counter?p.attacker:null
 let f=counter||follow?null:p.airTarget
 if(source?.hp>0&&dist(p,source)<(source===this.boss?8.3:6.75))f=source
 f??=this.nearest()
 if(f&&dist(p,f)<(counter?8.3:follow?follow.reach+2:f===this.boss?7:5.5))p.dir=angle(p,f);else if(l>.1)p.dir=atan2(x,s)
 const sweep=heavy&&p.chainTime>0&&p.lights===2
 const rise=heavy&&p.chainTime>0&&p.lights===1&&p.y===0&&launchable(f)&&dist(p,f)<3.9
 p.lights=heavy?0:p.chainTime>0?(p.lights||0)+1:1
 p.chain=p.chainTime>0?(p.chain+1)%this.arsenal.chain:0;p.chainTime=.98
 p.action={record:!!this.e.rec,t:0,type:this.queue.type,impact:heavy?.32:.13,len:heavy?.72:.38,damage:(heavy?36*(this.arsenal.charm==='claw'?1.2:1):[18,18,30,34,46][p.chain])*this.arsenal.damage*(this.gift==='forca'?1.3:1)*(p.rage?1.35:1)}
 if(counter)counterStrike(p,heavy,f?dist(p,f):5)
 else if(follow){startFollow(p,follow);p.action.discharged=discharged}
 else if(p.airTarget){
  airAction(p,p.action,f,heavy)
  p.action.damage*=this.gift==='forca'?1.3:1
 }else if(rise){
  Object.assign(p.action,{move:'rise',impact:.23,len:.43,reach:max(1.25,dist(p,f))})
  p.action.damage*=.6
 }else if(sweep){
  Object.assign(p.action,{move:'sweep',impact:.31,len:.82})
  p.action.damage*=1.46
 }else if(!heavy&&p.riposte){
  p.riposte=0;p.action.move='riposte';p.action.damage*=2.15
 }else if(!heavy&&p.y>.05){
  p.action.move='sky';p.action.damage*=1.6
 }else if(heavy&&p.hammer){
  p.action.hammer=true;p.action.impact=.48;p.action.len=.93
  p.action.damage=88*this.arsenal.hammerDamage*(this.arsenal.charm==='claw'?1.2:1)*(this.gift==='forca'?1.3:1)*(p.rage?1.35:1)
 }
 if(p.action.move&&this.arsenal.skills.has(p.action.move))
  p.action.damage*=p.action.move==='riposte'?1.30:1.25
 if(heavy&&p.y===0&&input.heavy&&(!p.action.move||p.action.move==='sweep'&&this.arsenal.elos>=2)){
  const id=p.action.hammer?'hammer':'elos'
  Object.assign(p.action,{canCharge:true,held:0,element:element(id,this.arsenal[id],this.arsenal.runes?.[id],this.arsenal)})
 }
 this.queue={};this.emit('sound',p.action.type==='heavy'?'heavy':'light')
 }
 let a=p.action
 if(a&&!holdStrike(a,input.heavy,dt,this.emit)){a.t+=dt;if(!a.hit&&a.t>=a.impact){
 a.hit=true
 if(a.follow)strikeFollow(this,a)
 else if(a.infused)elementalStrike(this,a)
 else this.strike(p,a.type,a.damage)
 if(a.move||a.charged)this.emit('move',a.overload?'Sobrecarga':a.follow?a.follow.name:a.infused?a.element.name:a.charged?'Golpe carregado':names[a.move])
 if(this.e.rec&&a.record&&!this.e.attack)this.e.attack={ref:a,move:a.move,hammer:a.hammer,time:this.e.age,type:a.type,damage:a.damage,pos:{x:p.x,s:p.s,dir:p.dir}}
 }if(a.t>=a.len)p.action=null}
 const oldX=p.x,oldS=p.s
 if(p.dodge>.2){p.x+=sin(p.roll)*dt*9.7;p.s+=cos(p.roll)*dt*9.7}
 else if(movable&&l>.08){let speed=(p.guard?2:p.action?.charge?1.15:p.action?2.1:5.8)*dt/max(1,l)
 p.x+=x*speed;p.s+=s*speed
 if(!p.action&&!p.guard)p.dir=atan2(x,s)
 }
 p.run=movable&&l>.08?min(1,l):0
 if(p.guard&&this.nearest())p.dir=angle(p,this.nearest())
 separateObjects(this)
 this.limit(p)
 stride(p,p.x-oldX,p.s-oldS,dt)
 this.stepEcho(dt)
 }
 enemy(f,dt){
  if(f.kind<2)return this.footSoldier(f,dt)
  let p=this.p,d=dist(f,p),dir=angle(f,p),dog=f.kind===2
  f.wait-=dt;f.t-=dt;f.flash-=dt;f.run=0
  if(f.knock>0){f.knock-=dt;f.x+=dt*f.dx;f.s+=dt*f.dz}
  if(f.mode==='walk'){
   f.dir=dir
   const move=specialMove(f),period=move?.period??(dog?.87:1.12)
   if(d<(dog?6.6:13)&&f.wait<=0&&canWindUp(this,period,f.kind,f)){
    beginAttack(f,move,period)
    f.aim={x:p.x,s:p.s};this.emit('sound','warn')
   }else{
    // Mastins cercam sem ocupar a posição do salto. Cantores preservam distância.
    if(dog)approach(this,f,dir,d,dt,3.34,d<4.8)
    else approach(this,f,d<4?dir+PI:dir,d,dt,1.83,d>=4&&d<8.5)
   }
  }else if(f.mode==='warn'&&f.t<=0){
   if(dog){f.from={x:f.x,s:f.s};f.mode='leap';f.t=.39}
   else{
    volley(this,f)
    this.pulse('spit',f);f.mode='recover';f.t=1.16
   }
  }else if(f.mode==='leap'){
   const q=clamp(1-f.t/.39,0,1)
   f.x=f.from.x+(f.aim.x-f.from.x)*q;f.s=f.from.s+(f.aim.s-f.from.s)*q
   f.y=1.25*sin(q*PI)
   if(f.t<=0){
    f.mode='recover';f.t=1.2;f.y=0;this.pulse('impact',f)
    this.melee(f,2.25,-2,1.23,16,false)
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
   if(dist(a,this.p)<shotRadius&&this.p.y<1.16){
    a.life=0
    if(this.p.guard){this.pulse('parry',this.p);this.p.mana=min(100,this.p.mana+9)}
    else this.hurt(a,13,false)
   }
  }
  this.shots=this.shots.filter(a=>a.life>0)
 }
 footSoldier(f,dt){
 let p=this.p,d=dist(p,f),t=angle(f,p);f.wait-=dt;f.t-=dt;f.flash-=dt;f.run=0
 if(f.knock>0){f.x+=f.dx*dt;f.s+=f.dz*dt;f.knock-=dt}
 let shield=f.kind,r=shield?3:2.35
 if(f.mode!=='walk')f.evadeTime=0
 if(f.mode==='walk'){
 if(f.distracted>0){
  f.distracted=max(0,f.distracted-dt)
  if(this.e.ghost)f.dir=angle(f,this.e.ghost)
  this.limit(f);return
 }
 let diff=t-f.dir;f.dir+=clamp(atan2(sin(diff),cos(diff)),-dt*4,dt*4)
 const move=specialMove(f),period=move?.period??(shield?1.14:.84)
 if(!evade(this,f,d,t,dt)){
  if(d<(move?.range??r)-.27&&f.wait<=0&&canWindUp(this,period,f.kind,f)){
   beginAttack(f,move,period);f.dir=t;this.emit('sound','warn')
  }else{
   const orbit=d<=r-.67&&f.wait<=0&&this.foes.length>1
   if(d>r-.67||orbit)approach(this,f,t,d,dt,shield?1.55:2.16,orbit)
  }
 }
 }else if(f.mode==='warn'&&f.t<=0){
 f.mode='recover';f.t=shield?1.3:.92
 if(f.specialMove&&shield){
  this.pulse('impact',f)
  this.melee(f,f.specialMove.range,-2,.72,24,false)
 }else{
  this.pulse('badslash',f,f.dir)
  this.melee(f,f.specialMove?.range??r,.06,1.35,shield?21:f.specialMove?18:13,!shield||this.stage===1)
 }
 }else if(f.t<=0){f.mode='walk';f.wait=.32}
 if(f.mode!=='warn')for(let o of [p,...this.foes])if(o!==f&&o.hp>0){let a=angle(o,f),m=(o===p?1.16:1.44)-dist(f,o)
 if(m>0){f.x+=sin(a)*m*.65;f.s+=cos(a)*m*.65}}
 this.limit(f)
 }
 bossStep(dt){
 const b=this.boss,p=this.p;if(!b||b.hp<=0)return
 b.flash-=dt;b.t-=dt;resolveSpecial(this,b);if(this.done)return

 if(b.hp<=440&&b.phase===1){
 b.phase=2;b.n=0;b.state='change';b.t=2.3;b.shots=[];this.limit(p);telegraph(this,b);this.emit('say','A maré subiu! Fique no cais central.');this.pulse('fall',b);return
 }
 if(b.t>0)return
 if(b.state==='wind'){
 if(b.type==='punho'){
 if(dist(b.aim,p)<3.45&&p.y<1.45)this.hurt(b,25,false)
 this.pulse('impact',b.aim);b.state='chain';b.t=3.7
 }else if(b.type==='sal'){
 for(let o of b.shots){if(dist(o,p)<2.05)this.hurt(b,15,false);this.pulse('impact',o)}
 b.state='rest';b.t=1.2;b.shots=[]
 }else if(b.type==='onda'){
 if(p.y<.65)this.hurt(b,18,false);this.pulse('wave',b);b.state='rest';b.t=1.6
 }else{
 this.pulse('badslash',b,PI)
 b.state='rest';b.t=1.65;if(dist(p,b)<7&&p.y<1.15)this.hurt(b,18,true)
 }
 }else if(['weak','chain','change'].includes(b.state)){b.state='rest';b.t=1.2}
 else{
 let set=b.phase===1?['punho','braço','punho','braço']:['sal','punho','onda','braço','punho']
 const previous=b.type
 b.type=set[b.n++%set.length]
 if(b.type==='braço'&&dist(p,b)>=7)b.type=b.phase===1?'punho':'sal'
 // Após a corrente, o Vigia responde a quem ficou junto ao cais.
 if(!this.easy&&b.phase===2&&b.n%(2*set.length)===set.length+1&&previous==='punho'&&b.type==='sal'&&dist(p,b)<5)b.type='braço'
 b.state='wind';b.t=b.period={punho:1.48,braço:1.25,sal:1.55,onda:1.8}[b.type]
 b.aim={x:p.x,s:p.s};b.shots=b.type==='sal'?salvo(this,b.aim,1):[];this.emit('sound','boss')
 }}
 step(dt,input){
 if(this.visit)return this.visitStep(dt,input)
 if(this.done)return
 this.time+=dt;this.elapsed+=dt;this.hero(dt,input)
 if(this.done)return
 this.foes=this.foes.filter(f=>f.hp>0)
 for(let f of this.foes)if(f.hp>0&&!this.done)this.enemy(f,dt)
 if(this.shots.length&&this.foes.length&&!this.done)this.projectiles(dt)
 if(this.done)return
 this.bossStep(dt);if(this.done)return
 let p=this.p,c=this.stage
 if(c===0)this.ready=true
 if(c===3&&!this.foes.length&&!this.marketClear&&!this.stress){
 this.shots.length=0;this.marketClear=true;this.e={cd:0};this.check();this.emit('say','Mercado livre. Encontre as rodas das comportas.');this.pulse('gold',p)}
 if(c===3&&this.lift){
  this.ready=true
  if(!this.pump&&p.s>=72.5){
   this.pump=true;this.check();this.emit('say','Casa de bombas · Ponto de controle')
  }
 }
 if(c===1&&!this.foes.length&&!this.ready){
  if(!this.sentry){
   this.sentry=true;this.postSentry();this.check()
   this.emit('say','Sentinela na praça. Apare o corte e responda com um golpe leve.')
   return
  }
  this.plaza=true;this.check()
 }
 if((c===1||this.stress)&&!this.foes.length&&!this.ready){this.ready=true;this.emit('say',c===1?'Caminho livre até o depósito.':'Arena de treino concluída');this.pulse('gold',p);if(this.stress){this.done='won';this.emit('finish','won')}}
 if(c===2&&!this.opened&&this.plateOpen&&p.s>45.85){
  this.opened=true;this.ready=true;this.check()
  this.emit('say','Passarela elevada · Ponto de controle')
 }
 if(c===4&&!this.foes.length&&!this.patio){
  if(!this.rearguard){
   this.rearguard=true;this.postRear();this.check()
   this.emit('say','Reforços pelos flancos! Distraia o escudo com o Eco.')
  }else{
   this.patio=true;this.check();this.pulse('gold',p)
   this.emit('say','Santuário do farol · Ponto de controle')
  }
 }
 if(c===4&&this.patio&&p.s<75){this.enter(3,false);this.check();return}
 if(c===4)this.ready=this.patio&&!!this.gift
 if(c<5&&this.ready&&p.s>=[12,28,51.9,76,94][c]){
  if(c===3&&this.patio){this.enter(4,false);this.check()}
  else this.enter(c+1)
 }
 }
}
