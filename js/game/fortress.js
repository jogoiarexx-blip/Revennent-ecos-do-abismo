import {telegraph,resolveSpecial} from './boss.js'
import {Game,areas,base,angle,dist,facing,clamp} from './game.js'
import {Garden} from './garden.js'
import {canWindUp,approach,evade} from './tactics.js'

const {sin,cos,PI,min,max,abs}=Math
;['Escadaria dos falsos deuses','Pátio dos três selos','Passagem das lâminas','Santuário do juramento','Trono do Arconte'].forEach((name,i)=>{areas[25+i]=name})
const starts=[3,23,46,61,71]
export const guard={x:-11,s:30},mirror={x:11,s:30},plate={x:-3,s:37},lock={x:3,s:37},altar={x:0,s:65}
export const traps=[7,18,48,59]
export const altitude=s=>.32*(clamp(s-9,0,8)+clamp(s-50,0,8))
export const span=s=>s>=70?12:s>=60?6:s>=21&&s<44?15:4
export const warnings={vow:'Juramento • Apare ou recue',charge:'Sentença • Saia da linha',ring:'Expulsão • Saia do círculo',cut:'Corte • Esquive sem defender'}
export const radii={vow:4.5,ring:6,cut:7}
export const durations={vow:.7,charge:1.2,ring:1.4,cut:1.5}
export function validFortress(data){
 return data?.fortress===true&&Number.isInteger(data.cp)&&data.cp>=25&&data.cp<=29
}
export class Fortress extends Game{
 reset(data={}){
  super.reset({...data,cp:0})
  this.fortress=this.hammer=this.p.hammer=this.counter=this.veil=this.torch=this.opened=true
  this.gift=data.gift||'forca'
  this.p.fury=clamp(Number(data.fury)||0,0,100)
  const c=validFortress(data)?data.cp:25
  this.seals=c>26?7:c===26?(data.seals&7):0
  this.lens=!!data.lens;this.turn=clamp(data.turn|0,0,2)
  this.arrive(c,false)
 }
 save(){
  return {...super.save(),fortress:true,seals:this.seals,lens:this.lens,turn:this.turn,fury:this.p.fury}
 }
 arrive(c,persist=true){
  this.stage=this.cp=c;this.elapsed=0;this.e={cd:0};this.queue={}
  this.foes=[];this.boss=null;this.wing=0
  this.veilTime=this.slow=0
  Object.assign(this.p,{x:0,s:starts[c-25],hp:this.hpmax,mana:100,dir:0,dodge:0,action:null,stun:0,y:0,vy:0})
  if(c===29)this.boss={...base(0,83),archon:true,dir:PI,max:1200,hp:1200,phase:1,state:'rest',t:1.5,n:0}
  this.emit('stage',c);if(persist)this.check()
 }
 get pressure(){return this.stage===26&&!(this.seals&4)&&!this.wing}
 get held(){return this.e.ghost&&this.e.ghost.y<.2&&dist(this.e.ghost,plate)<1.65}
 get atMirror(){return this.stage===26&&!this.wing&&!(this.seals&2)&&dist(this.p,mirror)<2.65}
 get fireTarget(){return this.atMirror&&this.lens&&this.turn===2?mirror:null}
 get count(){return (this.seals&1)+((this.seals>>1)&1)+((this.seals>>2)&1)}
 get interact(){
  if(this.finisher)return super.interact
  if(this.stage===28&&dist(this.p,altar)<2.5)return 'Renovar o juramento'
  if(this.stage!==26||this.wing)return ''
  if(!(this.seals&1)&&dist(this.p,guard)<2.65)return 'Desafiar a guarda'
  if(this.atMirror)return !this.lens?'Revelar com o Véu':this.turn===2?'Acender com o Pulso':'Girar espelho'
  if(!(this.seals&4)&&dist(this.p,lock)<2.4)return this.held?'Abrir o portão duplo':'Verificar a trava'
  return ''
 }
 act(){
  if(this.finisher)return super.act()
  const action=this.interact
  if(!action)return
  if(this.stage===28)return this.arrive(29)
  if(this.atMirror){
   if(!this.lens)return this.useVeil()
   if(this.turn===2)return this.cast()
   this.turn++;this.pulse('gold',mirror);this.check();return
  }
  if(dist(this.p,guard)<2.65){
   this.wing=1
   this.summon(7,-13,34);this.summon(7,-7,32)
  }else if(this.held){
   this.wing=4;this.e={cd:0};this.summon(8,0,41)
  }else this.emit('say','Projete o Eco na placa à esquerda antes de abrir a trava.')
 }
 summon(kind,x,s){
  this.spawn(kind,x,s)
  const f=this.foes.at(-1)
  f.max=f.hp=kind===7?156:365
  f.t=.7+f.ix*.4
 }
 clearWing(bit){
  this.seals|=bit;this.wing=0
  this.reward('fortress-'+bit,bit===4?100:60,null,this.p)
  this.p.hp=min(this.hpmax,this.p.hp+40)
  this.pulse('gold',this.p);this.check()
  this.emit('say',this.seals===7?'Os três selos caíram. Atravesse o portão vermelho.':'Selo desligado • '+this.count+'/3')
 }
 drop(f){if(f.archon)this.reward('veyr',200,null,f)}
 useVeil(){
  if(this.veilTime>0)return
  if(this.atMirror){this.lens=true;this.check()}
  else{
   if(this.p.mana<35)return this.emit('say','O Véu precisa de 35 de essência.')
   this.p.mana-=35;this.slow=3
  }
  this.veilTime=.68;this.pulse('echo',this.p)
 }
 cast(){
  if(!this.fireTarget)return Garden.prototype.cast.call(this)
  if(this.p.ash>0)return
  this.p.ash=.52;this.pulse('ash',this.p,0)
  this.wing=2
  this.summon(7,7,34);this.summon(8,13,37)
  this.emit('say','O espelho despertou a guarda. Interrompa a conjuração com o Elo.')
 }
 pull(){
  if(this.boss)return this.emit('say','Contorne a guarda ou use o Eco pelas costas.')
  super.pull()
 }
 limit(a){
  const i=this.stage-25
  const hi=[23,this.seals===7?46:42.8,61,68,93][i]
  a.s=clamp(a.s,starts[i]-1,hi)
  if(this.stage===26&&abs(a.x)>3.52)a.s=min(a.s,43.51)
  const width=span(a.s)-.48
  a.x=clamp(a.x,-width,width)
 }
 trap(s){return (this.elapsed+s*.37)%2.8}
 enemy(f,dt){
  if(this.slow)dt*=.42
  const p=this.p,d=dist(f,p),mage=f.kind===8
  f.run=0;f.flash-=dt;f.t-=dt
  if(f.knock>0){f.knock-=dt;f.x+=f.dx*dt;f.s+=f.dz*dt}
  if(f.mode!=='walk')f.evadeTime=0
  if(f.mode==='walk'){
   f.dir=angle(f,p)
   if(evade(this,f,d,f.dir,dt)){this.limit(f);return}
   if(d>(mage?9:3))approach(this,f,f.dir,d,dt,3.65)
   else if(f.t<=0&&canWindUp(this,mage?1.15:.82,f.kind,f)){
    f.mode='warn';f.t=f.period=mage?1.15:.82
    f.aim={x:p.x,s:p.s};this.emit('sound','warn')
   }else if(mage&&d<4)approach(this,f,f.dir+PI,d,dt,1.55)
   else if(!mage&&this.foes.length>1)approach(this,f,f.dir,d,dt,3.65,true)
  }else if(f.mode==='warn'&&f.t<=0){
   if(mage){
    this.pulse('smash',f.aim,0,{ground:true,radius:2.7})
    if(dist(f.aim,p)<2.7&&p.y<.8)this.hurt(f,21,false)
   }else{
    this.pulse('badslash',f,f.dir)
    this.melee(f,4,0,Infinity,16)
   }
   if(f.mode==='warn'){f.mode='recover';f.t=mage?.72:1.16}
  }else if(f.t<=0){f.mode='walk';f.t=.26}
  this.limit(f)
 }
 wound(f,dmg,src,bypass=false,stun=.34){
  if(f.archon){
   if(f.state==='change'||f.hp<=0)return
   if(f.state==='guard'&&facing(f,src)>.1){
    if(src===this.p)src.stun=.18
    this.pulse('guard',f);return
   }
   const floor=[0,800,400,0][f.phase]
   dmg=min(f.hp-floor,dmg*(f.state==='weak'||f.state==='guard'?1.4:.58))
   super.wound(f,dmg,src,true,stun)
   if(floor&&f.hp===floor){
    f.phase++;f.n=0;f.state='change';f.t=1.24;this.pulse('gold',f);telegraph(this,f)
   }
   return
  }
  if(f.kind===7&&f.mode==='walk'&&!bypass&&facing(f,src)>.2)dmg*=.3
  super.wound(f,dmg,src,bypass,stun)
 }
 wind(b,type){
  b.type=type;b.state='wind';b.t=b.period=durations[type]
  b.dir=angle(b,this.p)
  const d=min(14,dist(b,this.p)+1.6)
  b.aim={x:clamp(b.x+d*sin(b.dir),-11,11),s:clamp(b.s+d*cos(b.dir),70,93)}
  this.emit('sound','warn')
 }
 bossStep(dt){
  const b=this.boss,p=this.p
  b.t-=dt*(this.slow?.8:1);resolveSpecial(this,b);if(this.done)return
  b.flash-=dt;b.run=0
  if(b.state==='rest'){
   b.dir=angle(b,p)
   if(dist(b,p)>3.3){
    b.x+=sin(b.dir)*dt*3.6;b.s+=cos(b.dir)*dt*3.6
    b.run=1;b.step+=dt*7
   }
  }
  if(b.state==='dash'){
   const u=clamp(1-b.t/.24,0,1)
   b.x=b.origin.x+(b.aim.x-b.origin.x)*u
   b.s=b.origin.s+(b.aim.s-b.origin.s)*u
   if(!b.hit&&dist(b,p)<1.5){b.hit=true;this.hurt(b,24,false)}
   if(b.t<=0){
    this.pulse('smash',b,0,{ground:true,radius:1.5})
    b.state='weak';b.t=2
   }
   return
  }
  if(b.t>0)return
  if(b.state==='wind'){
   const type=b.type
   if(type==='charge'){
    b.origin={x:b.x,s:b.s};b.state='dash';b.t=.24;b.hit=false
    return
   }else{
    const ring=type==='ring',vow=type==='vow'
    if(dist(b,p)<radii[type]&&(ring||facing(b,p)>0)){
     this.hurt(b,vow?12:ring?18:28,vow)
     if(b.state==='weak')return
    }
    this.pulse(ring?'smash':'badslash',b,ring?0:b.dir,{ground:true,radius:radii[type]})
    if(vow&&++b.swings<3){this.wind(b,'vow');return}
   }
   b.state='weak';b.t=type==='vow'?1.5:type==='cut'?2.5:2
  }else if(b.state==='rest'){
   const cycle=[null,['vow','charge','guard'],['ring','charge','vow','guard'],['cut','charge','ring','vow']][b.phase]
   let type=cycle[b.n++%cycle.length]
   // Aproximação anunciada em vez de um golpe curto fora de alcance.
   if(!this.easy&&radii[type]&&dist(b,p)>=radii[type]){
    type='charge'
    if(cycle[b.n%cycle.length]==='charge')b.n++
   }
   b.swings=0
   if(type==='guard'){b.state='guard';b.t=2.6}
   else this.wind(b,type)
  }else{b.state='rest';b.t=1.55}
 }
 step(dt,input={}){
  if(this.done)return
  this.time+=dt;this.elapsed+=dt
  this.slow=max(0,this.slow-dt);this.veilTime=max(0,this.veilTime-dt)
  if(input.press?.veil)this.useVeil()
  this.hero(dt,input)
  if(this.done)return
  const p=this.p
  this.foes=this.foes.filter(f=>f.hp>0)
  if(this.wing&&!this.foes.length)this.clearWing(this.wing)
  for(const f of this.foes)if(!this.done)this.enemy(f,dt)
  if(this.done)return
  if(this.boss)return this.bossStep(dt)
  for(const s of traps){
   const t=this.trap(s)
   if(abs(p.s-s)<.84&&p.y<.68&&t>=2&&t<2.48)this.hurt(null,16,false)
  }
  if(this.done)return
  if(this.stage<28&&p.s>=starts[this.stage-24]-.05)this.arrive(this.stage+1)
 }
 guide(touch){
  const p=this.p,e=this.e
  if(this.stage===25||this.stage===27)return ['Suba a escadaria','Salte quando as lâminas brilharem ou espere que baixem.']
  if(this.stage===28)return ['Renove o juramento','Aproxime-se do altar dourado e interaja.']
  if(this.boss)return ['',this.boss.state==='guard'?'Ataque pelas costas ou projete um Eco.':'Apare o Juramento ou espere a abertura após a investida.']
  const task='Selos desligados • '+this.count+'/3'
  if(this.seals===7)return ['Atravesse o portão central','Avance pela segunda escadaria.']
  if(this.wing===2)return ['Vença a Guarda do Espelho','Puxe a conjuradora com o Elo. Rompa a guarda do cavaleiro com o martelo.']
  if(this.wing)return [this.wing===1?'Derrote a Guarda Rubra':'Derrote a Tecelã do Eclipse',this.wing===1?'Rompa a defesa com o martelo.':'Saia do círculo ou salte. Use o Elo para puxá-la.']
  if(p.x>6&&!(this.seals&2))return [task,!this.lens?'Revele o espelho com o Véu.':this.turn===2?'Use o Pulso no espelho alinhado.':'Gire o espelho até apontar para o pátio.']
  if(p.s>34&&!(this.seals&4))return [task,this.held?'Interaja com a trava da direita.':e.rec?'Fique parado até terminar a gravação.':e.frames?'Projete o Eco e ative a trava da direita.':(touch?'Toque no Eco':'Use T')+' na placa azul à esquerda e aguarde 2 s.']
  return [task,[!(this.seals&1)&&'Esquerda • Guarda',!(this.seals&2)&&'Direita • Espelho',!(this.seals&4)&&'Frente • Eco'].filter(Boolean).join('   ')]
 }
}
