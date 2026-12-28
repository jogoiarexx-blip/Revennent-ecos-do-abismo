import {breakObjects} from './breakables.js'
import {telegraph,resolveSpecial} from './boss.js'
import {canWindUp,approach} from './tactics.js'
import {Game,areas,base,angle,dist,clamp,facing} from './game.js'
import {Garden} from './garden.js'
const {abs,min,max,sin,cos,PI}=Math
;['Doca de minério','Oficina dos juramentos','Prisão de bronze','Câmara de vapor','Esteiras cruzadas','Santuário da bigorna'].forEach((name,i)=>{areas[12+i]=name})
export const starts=[4,28,54,80,106,134],ends=[24,50,76,102,130,161]
export const weights=[{x:-5,s:36},{x:5,s:36}],rack={x:0,s:44},seal={x:-11,s:44},plate={x:-5,s:89},valve={x:5,s:89},letter={x:13,s:96},lift={x:0,s:159}
export const anvils=[{x:-6,s:146},{x:6,s:146},{x:0,s:140}]
export function span(s){
 if(s>=131)return 15
 if(s<9||ends.slice(0,5).some(n=>s>=n&&s<n+5))return 2.65
 if(s>=42&&s<47||s>=94&&s<99)return s<50?12.6:14.6
 return s<25?11:s<51?8:s<103?10:13
}
export const lanes=[-6,0,6]
export const signals={drop:'Queda • Saia do círculo',double:'Martelada • Esquive',steam:'Vapor • Troque de faixa',breath:'Sopro • Saia do cone'}
export class Forge extends Game{
 reset(data={}){
  super.reset({...data,cp:0})
  this.forge=true;this.torch=this.counter=this.opened=true
  this.gift=data.gift||'forca';this.vigor=!!data.vigor;this.letter=!!data.letter
  const c=clamp(data.cp||12,12,17)
  this.weights=c>13?3:(data.weights||0)
  this.hammer=c>13||!!data.hammer;this.cooled=c>15||!!data.cooled
  this.p.fury=data.fury||0
  this.arrive(c,false)
 }
 get hpmax(){return super.hpmax+(this.vigor?15:0)}
 get pressure(){return this.stage===15&&!this.cooled}
 get held(){return this.e.ghost&&dist(this.e.ghost,plate)<1.65&&this.e.ghost.y<.2}
 save(){return {...super.save(),forge:true,hammer:this.hammer,weights:this.weights,cooled:this.cooled,vigor:this.vigor,letter:this.letter,fury:this.p.fury}}
 arrive(c,save=true){
  this.stage=this.cp=c;this.foes=[];this.boss=null;this.elapsed=0;this.e={cd:0};this.queue={}
  this.p.s=starts[c-12];this.p.x=0;this.p.mana=100
  this.p.hp=save&&c!==17?min(this.hpmax,this.p.hp+35):this.hpmax
  this.p.action=null;this.p.dodge=0;this.p.hammer=this.hammer
  if(c===12){this.spawn(4,-3,16);this.spawn(4,3,19);this.spawn(0,0,21)}
  if(c===14)this.spawn(5,0,68,true)
  if(c===16){this.spawn(4,5,119);this.spawn(4,-5,119);this.spawn(5,0,124)}
  if(c===17)this.boss={...base(0,149),smith:true,dir:PI,max:1300,hp:1300,phase:1,t:3,state:'rest',n:0,open:0,stagger:0}
  this.emit('stage',c);if(save)this.check()
 }
 spawn(kind,x,s,prime=false){
  super.spawn(kind,x,s)
  if(kind>=4){
   const f=this.foes.at(-1)
   f.prime=prime;f.max=f.hp=prime?480:kind===5?240:82
   f.armor=prime?3:kind===5?2:0
  }
 }
 get readyToLeave(){return !this.foes.length&&(this.stage!==13||this.hammer)&&(this.stage!==15||this.cooled)}
 limit(a){
  const i=this.stage-12,hi=this.readyToLeave?starts[i+1]||161:ends[i]-1
  if(a.x< -7.6&&i===1)a.s=clamp(a.s,42.4,46.6)
  if(a.x>9.6&&i===3)a.s=clamp(a.s,94.4,98.6)
  a.s=clamp(a.s,starts[i]-2,hi)
  let w=span(a.s)-.48
  a.x=clamp(a.x,i===3?-min(w,9.52):-w,i===1?min(w,7.52):i===3&&!this.cooled?min(w,9.52):w)
  if(this.boss&&a===this.p&&dist(a,this.boss)<1.65){
   const u=angle(this.boss,a);a.x=this.boss.x+sin(u)*1.65;a.s=this.boss.s+cos(u)*1.65
  }
 }
 get interact(){
  const near=o=>dist(this.p,o)<2.6
  if(this.stage===13){
   for(let i=0;i<2;i++)if(!(this.weights&(1<<i))&&near(weights[i]))return 'Soltar contrapeso '+(i+1)
   if(this.weights===3&&!this.hammer&&near(rack))return 'Empunhar o Martelo do Limiar'
  }
  if(this.stage===15&&this.cooled&&!this.letter&&near(letter))return 'Ler a carta de Nara'
  if(this.stage===17&&!this.boss&&near(lift))return 'Subir no elevador celestial'
  return super.interact
 }
 act(){
  const what=this.interact
  if(!what)return
  if(what.startsWith('Soltar contrapeso')){this.weights|=what.endsWith('1')?1:2;this.p.pull=.45}
  else if(what.startsWith('Empunhar')){
   this.p.hammer=this.hammer=true
   this.reward('limiar',100,null,rack)
   this.emit('say','Martelo do Limiar • O golpe pesado quebra selos e armaduras.')
  }else if(what.startsWith('Ler')){
   this.letter=true;this.reward('moldes',80,null,letter);this.emit('forgeLetter')
  }else if(what.startsWith('Subir')){this.done='won';this.emit('finish','won');return}
  else return super.act()
  this.pulse('gold',this.p);this.check()
 }
 pull(){
  if(this.interact.startsWith('Soltar contrapeso'))return this.act()
  if(this.nearest()?.kind===5){this.emit('say','O Carcereiro está ancorado. Quebre as placas com o martelo.');return}
  super.pull()
 }
 cast(){Garden.prototype.cast.call(this)}
 get fireTarget(){return null}
 strike(a,type,damage,ghost=false){
  if(type!=='heavy'||!this.hammer||a.action?.move)return super.strike(a,type,damage,ghost)
  this.pulse(ghost?'eslash':'smash',a,a.dir,{hammer:true})
  if(!ghost&&this.stage===13&&!this.vigor&&dist(a,seal)<2.6){
   this.vigor=true;this.p.hp=this.hpmax;this.reward('forge-seal',80,null,seal);this.check();this.emit('say','Selo partido • +15 de vida')
  }
  if(!ghost&&this.pressure&&dist(a,valve)<2.6){
   if(this.held){this.cooled=true;this.check();this.pulse('gold',valve);this.emit('say','Passarela refrigerada. A galeria à direita está aberta.')}
   else this.emit('say','Projete o Eco na placa esquerda antes de golpear.')
  }
  const quake=!ghost&&this.arsenal.skills.has('quake')
  if(quake)this.pulse('impact',a,1,{radius:3.8})
  breakObjects(this,a,true,1.8,true,quake)
  for(const f of [...this.foes,this.boss]){
   if(!f||f.hp<=0)continue
   if(dist(a,f)<1.8+(f.smith?2.25:f.kind===5?1.12:.68)){
    this.impact=true;this.hammerHit(f,a,damage,.85);this.impact=false
   }else if(quake&&f!==this.boss&&dist(a,f)<3.8)this.wound(f,22,a,false,.28)
  }
 }
 wound(f,dmg,src,bypass=false,stun=.34){
  const plates=f.armor||0
  if(f.kind===5&&f.armor){
   if(this.impact){
    f.armor=max(0,f.armor-(this.arsenal.hammer===3?2:1))
    this.emit('say',f.armor?'Placas restantes • '+f.armor:'Armadura rompida!')
   }
   if(f.armor){dmg*=this.impact?.5:.14;stun=.05}
  }
  if(f.smith){
   if(f.state==='change')return
   if(this.impact&&!f.open&&f.phase<3&&(f.stagger+=this.arsenal.hammer===3?2:1)>=4)this.expose(f)
   dmg*=f.open||f.phase===3?1.45:.28
  }
  super.wound(f,dmg,src,bypass,stun,plates-(f.armor||0))
 }
 drop(f){
  if(f.smith){this.reward('smith',200,null,f);return}
  if(f.kind>=4)this.reward('forge-'+this.stage+'-'+f.ix,f.prime?110:f.kind===5?50:20,null,f)
  else super.drop(f)
 }
 enemy(f,dt){
  if(f.kind<4)return super.enemy(f,dt)
  const p=this.p,d=dist(f,p),heavy=f.kind===5
  f.t-=dt;f.flash-=dt;f.run=0;f.knock=max(0,f.knock-dt)
  if(f.mode==='walk'){
   f.dir=angle(f,p)
   if(d>(heavy?2.78:6)){
    approach(this,f,f.dir,d,dt,heavy?2.1:3.45)
   }else if(f.t<=0&&canWindUp(this,heavy?1.12:.86,f.kind,f)){
    f.mode='warn';f.aim={x:p.x,s:p.s};f.t=f.period=heavy?1.12:.86;this.emit('sound','warn')
   }else if(!heavy&&d>2.2)approach(this,f,f.dir,d,dt,3.45,true)
  }else if(f.mode==='warn'&&f.t<=0){
   if(!heavy){f.x=f.aim.x;f.s=f.aim.s}
   if(heavy)this.melee(f,4.2,-.2,Infinity,24,false)
   else this.melee(f,1.95,-2,.65,12)
   this.pulse('badslash',f,f.dir)
   if(f.mode==='warn'){f.mode='recover';f.t=heavy?1.4:1.1}
  }else if(f.t<=0){f.mode='walk';f.t=.38}
  if(f.mode!=='warn')for(let o of [p,...this.foes])if(o!==f&&dist(f,o)<1.32){
   let u=angle(o,f);f.x+=sin(u)*dt*4;f.s+=cos(u)*dt*4
  }
  this.limit(f)
 }
 expose(b){
  b.open=4;b.t=4;b.state='rest';b.stagger=0;this.pulse('gold',b)
  this.emit('say','Armadura rachada! Ataque o núcleo.')
 }
 wind(b,type){
  b.type=type;b.state='wind';b.t=b.period={drop:1.6,double:.8,steam:1.2,breath:1.4}[type]
  b.aim={x:this.p.x,s:this.p.s};b.dir=angle(b,this.p)
  b.lane=lanes.reduce((a,x)=>abs(x-this.p.x)<abs(a-this.p.x)?x:a)
  this.emit('sound','warn')
 }
 bossStep(dt){
  let b=this.boss,p=this.p
  if(!b)return
  b.flash-=dt;b.t-=dt;b.open=max(0,b.open-dt);resolveSpecial(this,b);if(this.done)return

  let phase=b.hp<=433?3:b.hp<=866?2:1
  if(phase>b.phase){
   b.phase=phase;b.state='change';b.t=1.45;b.n=0;b.open=0;telegraph(this,b,anvils)
   this.emit('say',phase===2?'As esteiras despertaram. Saia das faixas vermelhas.':'O núcleo está aberto até o fim!');return
  }
  if(b.t>0)return
  if(b.state==='wind'||b.state==='fire'){
   const type=b.type
   if(type==='drop'||type==='double'){
    const radius=type==='drop'?3.4:2.5
    this.pulse('smash',b.aim,0,{ground:true,radius})
    if(dist(p,b.aim)<radius&&p.y<.8){
     if(type==='double'&&p.guard&&p.block<=.17){p.riposte=.75;this.records?.record(this,'parry');this.pulse('parry',p);p.inv=.38}
     else this.hurt(b,type==='drop'?30:16,false)
    }
    if(type==='drop'&&anvils.some(v=>dist(v,b.aim)<2.25)){this.expose(b);return}
    if(type==='double'&&!b.second){b.second=true;this.wind(b,'double');return}
   }else if(type==='steam'){
    if(abs(p.x-b.lane)<2.1&&p.y<.7)this.hurt(b,15,false)
   }else{
    if(dist(p,b)<17&&facing(b,p)>cos(.62))this.hurt(b,8,false)
    if(++b.pulses<3){b.state='fire';b.t=.73;return}
   }
   b.state='rest';b.t=type==='breath'?2.5:type==='double'?1.8:1.5;return
  }
  const cycle=phase===1?['drop','double']:phase===2?['steam','drop','double']:['breath','steam','double','drop']
  let next=cycle[b.n++%cycle.length]
  if(next==='breath'&&dist(b,p)>=17)next='drop'
  if(!this.easy&&next==='steam'&&!lanes.some(x=>abs(x-p.x)<2.1)){
   // Fora das esteiras, a Queda ainda pode ser atraída para a bigorna.
   next=b.type==='drop'?'double':'drop'
   if(cycle[b.n%cycle.length]===next)b.n++
  }
  b.second=false;b.pulses=0
  this.wind(b,next)
 }
 get belts(){
  if(this.stage===16&&this.foes.length)return [-6,6]
  if(this.boss?.phase===3)return [-6,6]
  if(this.boss?.phase===2)return [this.boss.n%2?6:-6]
  return []
 }
 step(dt,input={}){
  if(this.done)return
  this.time+=dt;this.elapsed+=dt;this.hero(dt,input)
  if(this.done)return
  this.foes=this.foes.filter(f=>f.hp>0)
  for(let f of this.foes)if(!this.done)this.enemy(f,dt)
  if(this.done)return
  const p=this.p
  if(p.y<.1)for(let x of this.belts)if(abs(p.x-x)<1.85&&p.s>=(this.stage===16?111:137)&&p.s<(this.stage===16?129:157))p.s+=Math.sign(x)*dt*2.1
  this.bossStep(dt)
  if(this.stage<17&&this.readyToLeave&&p.s>=starts[this.stage-11]-.05)this.arrive(this.stage+1)
 }
 guide(touch){
  const p=this.p,hit=touch?'Toque no martelo':'Use K',echo=touch?'Toque no Eco':'Use T'
  if(this.foes.length)return this.stage===14?['Carcereiro Primaz',hit+' de perto para quebrar as placas.']:['Limpe a arena','Saia das marcas de salto dos Escaravelhos de Brasa.']
  if(this.stage===13){
   if(this.weights!==3)return ['Solte os dois contrapesos','Interaja com os pesos à esquerda e à direita.']
   if(!this.hammer)return ['Recolha o martelo','Vá ao suporte central depois dos pesos.']
   if(!this.vigor)return ['Siga para a prisão',hit+' perto do selo à esquerda para obter vigor.']
  }
  if(this.pressure)return ['Trave a válvula direita',this.held?hit+' junto à válvula!':this.e.rec?'Fique parado na placa.':this.e.frames?'Vá até a válvula e projete o Eco.':echo+' na placa esquerda e aguarde 2 s.']
  if(this.stage===15&&!this.letter)return ['Siga pela ponte','Uma carta de Nara ficou na galeria à direita.']
  if(this.boss)return ['',this.boss.phase===3?'Ataque o núcleo exposto!':'Atraia a Queda para uma bigorna azul e esquive.']
  if(this.stage===17)return ['Suba no elevador','Atravesse o santuário até o círculo de luz.']
  return ['Avance pela ponte','Siga as luzes da próxima oficina.']
 }
}
