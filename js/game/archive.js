import {promote} from './elites.js'
import {telegraph,resolveSpecial} from './boss.js'
import {canWindUp,approach} from './tactics.js'
import {Game,areas,base,dist,angle,clamp,facing} from './game.js'
import {Garden} from './garden.js'
const {sin,cos,abs,PI,min,max}=Math
const at=(x,s)=>({x,s})
export const start=[4,28,54,82,108,133,165],end=[24,50,78,104,130,161]
;['Vestíbulo partido','Lentes de memória','Corredores espelhados','Prisma das marés','Comporta de Nara','Fuga pelo dique','Santuário do espelho'].forEach((name,i)=>{areas[18+i]=name})
export const pedestal=at(0,33),lenses=[at(-5,41),at(5,41)],seal=at(-14,44),sira=at(1.75,58)
export const prism=at(0,88),plate=at(-6,94),weight=at(6,94),memory=at(15,98),nara=at(1.75,112),release=at(0,128),exit=at(0,194)
export const calls={bite:'Mordida • Saia do círculo',shards:'Lâminas • Saia das linhas',tail:'Cauda • Salte',gaze:'Olhar • Saia do cone'}
export const lineOffsets=[-3.4,0,3.4]
// Se uma lâmina cairia na água, a fileira se estende para o outro lado.
export function shardX(b,index){
 const x=b.aim.x,edge=b.phase===1?5.5:11.45
 const offset=lineOffsets[index]
 return x+(abs(x+offset)>edge?-2*offset:offset)
}
export const span=s=>s<9||end.some((n,i)=>i<5&&s>=n&&s<n+5)?2.65:s<25?10:s<51?9:s<105?11:s<131?14:s<164?2.65:6
const wing=6
// Os mecanismos têm um raio menor que o alcance da interação.
function separate(a,o,r){
 const d=dist(a,o)
 if(d>=r)return
 const u=angle(o,a)
 a.x=o.x+sin(u)*r;a.s=o.s+cos(u)*r
}
export class Archive extends Game{
 reset(data={}){
  super.reset({...data,cp:0})
  this.archive=this.torch=this.counter=this.opened=this.hammer=this.p.hammer=true
  const c=clamp(data.cp||18,18,24)
  this.gift=data.gift||'forca';this.p.fury=data.fury||0
  this.veil=c>19||!!data.veil;this.revealed=c>19||!!data.revealed
  this.lenses=c>19?3:data.lenses||0;this.spoken=c>20||!!data.spoken
  this.rotation=c>21?3:data.rotation||0;this.fixed=c>21||!!data.fixed
  this.solid=c>21||!!data.solid;this.rescue=c>22||!!data.rescue
  this.mark=!!data.mark||this.arsenal.claims.has('a-seal')
  this.record=!!data.record||this.arsenal.claims.has('a-memory')
  this.beyond=c===24&&!!data.beyond;this.slow=0;this.veilTime=0
  this.alerted=false
  this.arrive(c,false)
 }
 get hpmax(){return super.hpmax+(this.mark?15:0)}
 get pressure(){return this.stage===21&&!this.fixed}
 get held(){return this.e.ghost&&this.e.ghost.y<.25&&dist(this.e.ghost,plate)<1.7}
 get aligned(){return this.fixed&&this.rotation===3}
 get canPass(){
  return [!this.foes.length,this.lenses===3,this.spoken&&!this.foes.length,this.aligned,false,true,false][this.stage-18]
 }
 save(){
  const {veil,revealed,lenses,spoken,rotation,fixed,solid,rescue,mark,record,beyond}=this
  return {...super.save(),archive:true,veil,revealed,lenses,spoken,rotation,fixed,solid,rescue,mark,record,beyond,fury:this.p.fury}
 }
 arrive(c,save=true){
  this.stage=this.cp=c;this.elapsed=0;this.foes=[];this.e={cd:0};this.queue={};this.boss=null
  this.p.s=start[c-18];this.p.x=0;this.p.action=null;this.p.y=this.p.vy=this.p.dodge=this.p.stun=0
  this.p.hp=!save||c===24?this.hpmax:min(this.hpmax,this.p.hp+32)
  this.p.mana=100;this.slow=this.veilTime=0
  if(c===18){this.spawn(0,-2,17);this.spawn(wing,3,20);this.spawn(1,1,22);promote(this,2)}
  if(c===20&&this.spoken||c===22&&this.rescue)this.defenders()
  if(c===23)this.wave=126
  if(c===24){
   const b=this.boss={...base(0,173),glass:true,max:1400,hp:1400,state:'rest',dir:PI,phase:1,t:2.3,n:0}
   if(this.beyond){this.p.s=186;this.p.x=4;b.x=5;b.s=193;b.hp=940;b.phase=2}
   this.crossing=0;this.support=false
  }
  this.emit('stage',c);if(save)this.check()
 }
 defenders(){
  const s=this.stage===20?70:121
  this.spawn(wing,-4,s);this.spawn(wing,4,s+2);this.spawn(1,0,s+3)
  if(this.stage===22)this.spawn(0,-2,s+4)
 }
 spawn(kind,x,s){
  super.spawn(kind,x,s)
  if(kind===wing){const f=this.foes.at(-1);f.max=f.hp=96;f.y=1}
 }
 limit(a){
  if(this.visit){
   const c=this.visit,d=Math.sign(c.x)
   a.s=clamp(a.s,c.s-1.5,c.s+1.5)
   a.x=d*clamp(d*a.x,c.edge-1.5,abs(c.x)+.4)
   return
  }
  const i=this.stage-18
  if(i===6){
   if(this.beyond){a.s=clamp(a.s,184.55,195.45);a.x=clamp(a.x,-11.45,11.45)}
   else{
    a.s=clamp(a.s,164.5,this.crossing&&this.support?185:175.5)
    let w=a.s>175.5?1.87:5.5
    a.x=clamp(a.x,-w,w)
   }
   return
  }
  if(i===1&&this.revealed&&a.x< -8.55&&abs(a.s-44)<2)a.s=clamp(a.s,42.45,45.55)
  if(i===3&&this.fixed&&a.x>10.55&&abs(a.s-98)<2)a.s=clamp(a.s,96.45,99.55)
  const hi=i===4?129:i===5?165:this.canPass?start[i+1]:end[i]-.6
  a.s=clamp(a.s,start[i]-1,hi)
  const w=span(a.s)-.5
  a.x=clamp(a.x,i===1&&this.revealed&&a.s>=42.45&&a.s<=45.55?-15:-w,i===3&&this.fixed&&a.s>=96.45&&a.s<=99.55?16:w)
  if(i===3&&!this.solid)a.s=min(a.s,90)
  if(i===2&&!this.spoken||i===4&&!this.rescue)a.s=min(a.s,start[i]+6)
  if(a!==this.p)return
  if(i===1){
   separate(a,pedestal,1.67)
   if(this.revealed)for(const lens of lenses)separate(a,lens,1.7)
  }
  if(i===2)separate(a,sira,.88)
  if(i===3){
   separate(a,prism,1.53)
   if(!this.fixed)separate(a,weight,1.33)
  }
  if(i===4){separate(a,nara,.88);separate(a,release,1.11)}
 }
 get interact(){
  if(this.visit&&(this.stage===19?this.mark:this.record))return 'Voltar à jornada'
  if(this.finisher)return super.interact
  const near=o=>dist(this.p,o)<2.65
  if(this.stage===19){
   if(!this.veil&&near(pedestal))return 'Receber o Véu de Ressonância'
   if(this.veil&&!this.revealed&&near(pedestal))return 'Revelar as lentes com o Véu'
   if(this.revealed){
    for(let i=0;i<2;i++)if(!(this.lenses&(1<<i))&&near(lenses[i]))return 'Alinhar lente '+(i+1)
    if(!this.mark&&near(seal))return 'Recolher o selo de memória'
   }
  }
  if(this.stage===20&&!this.spoken&&near(sira))return 'Ouvir Sira'
  if(this.stage===21){
   if(near(prism)&&!this.aligned)return this.rotation===1&&!this.solid?'Estabilizar o piso com o Véu':'Girar prisma • '+(this.rotation+1)+'/4'
   if(this.held&&!this.fixed&&near(weight))return 'Prender contrapeso com o Elo'
   if(this.fixed&&near(memory)&&!this.record)return 'Rever a última barca'
  }
  if(this.stage===22){
   if(!this.rescue&&near(nara))return 'Falar com Nara'
   if(this.rescue&&!this.foes.length&&near(release))return 'Abrir a comporta e iniciar a fuga'
  }
  if(this.crossing&&!this.support)return 'Revelar o dorso com o Véu'
  if(this.stage===24&&!this.boss&&!this.shatter&&near(exit))return 'Seguir para a fortaleza'
  return ''
 }
 act(){
  const a=this.interact
  if(!a)return
  if(a==='Voltar à jornada')return this.emit('return')
  if(this.finisher)return this.execute(this.finisher)
  if(a.startsWith('Receber')){this.veil=true;this.emit('say','Véu adquirido • Use-o aqui para revelar o caminho.')}
  else if(a.includes('com o Véu'))return this.useVeil()
  else if(a.startsWith('Alinhar'))this.lenses|=a.endsWith('1')?1:2
  else if(a.startsWith('Recolher')){this.mark=true;this.p.hp=this.hpmax;this.reward('a-seal',80,null,seal);this.emit('say','Selo de memória • +15 de vida')}
  else if(a==='Ouvir Sira'){this.spoken=true;this.defenders();this.emit('story','sira')}
  else if(a.startsWith('Girar')){this.rotation=(this.rotation+1)%4;this.emit('say',['O feixe toca a água.','O feixe alcançou a passarela.','A lente aponta para a parede.',this.fixed?'A porta recebeu a luz.':'Falta prender o contrapeso.'][this.rotation])}
  else if(a.startsWith('Prender')){this.fixed=true;this.p.pull=.44;this.pulse('link',this.p,1,weight);this.emit('say','Volte ao prisma e gire até a luz atingir a porta.')}
  else if(a.startsWith('Rever')){this.record=true;this.reward('a-memory',80,null,memory);this.emit('story','memory')}
  else if(a.startsWith('Falar')){this.rescue=true;this.defenders();this.emit('story','nara')}
  else if(a.startsWith('Abrir')){this.emit('evacuate');return}
  else if(a.startsWith('Seguir')){this.done='won';this.emit('finish','won');return}
  this.pulse('gold',this.p);this.check()
 }
 useVeil(){
  if(!this.veil||this.veilTime>0)return
  if(this.stage===19){if(!this.revealed&&dist(this.p,pedestal)>2.65)return;this.revealed=true}
  else if(this.stage===21){
   if(!this.solid&&(dist(this.p,prism)>2.65||this.rotation!==1)){this.emit('say','Aponte o prisma para a passarela.');return}
   this.solid=true
  }else if(this.crossing)this.support=true
  else{
   if(this.p.mana<35){this.emit('say','O Véu precisa de 35 de essência.');return}
   this.p.mana-=35;this.slow=3
  }
  this.veilTime=.68;this.pulse('echo',this.p)
  if((this.stage===19||this.stage===21)&&!this.visit)this.check()
 }
 pull(){
  if(this.interact.startsWith('Prender'))return this.act()
  if(this.boss)return this.emit('say',this.crossing?'Revele o dorso com o Véu.':'O Elo não segura o Leviatã. Acerte a cabeça após o ataque.')
  super.pull()
 }
 echo(){
  if(this.crossing||this.stage===23||this.pressure&&!this.solid){this.emit('say','O Eco precisa de piso estável.');return}
  super.echo()
 }
 get fireTarget(){return null}
 cast(){if(!this.crossing)Garden.prototype.cast.call(this)}
 drop(f){
  if(f.glass)this.reward('leviathan',200,null,f)
  else if(f.kind===wing)this.reward('wing-'+this.stage+'-'+f.ix,28,null,f)
  else super.drop(f)
 }
 enemy(f,dt){
  if(this.stage===18&&this.p.s<7&&!this.alerted)return
  this.alerted=true
  if(this.slow&&dist(f,this.p)<9)dt*=.42
  if(f.kind!==wing)return super.enemy(f,dt)
  const p=this.p,d=dist(f,p)
  f.t-=dt;f.flash-=dt;f.wait-=dt;f.knock=max(0,f.knock-dt);f.run=0
  if(f.mode==='walk'){
   f.dir=angle(f,p);f.y=min(1.3,f.y+dt*2)
   if(d>7)approach(this,f,f.dir,d,dt,3.45)
   else if(f.wait<=0&&canWindUp(this,1.05,f.kind,f)){f.mode='warn';f.t=f.period=1.05;f.aim=at(p.x,p.s);this.emit('sound','warn')}
   else approach(this,f,d<2.5?f.dir+PI:f.dir,d,dt,3.45,d>=2.5)
  }else if(f.mode==='warn'&&f.t<=0){
   f.mode='dive';f.t=.32;f.from=at(f.x,f.s)
  }else if(f.mode==='dive'){
   const q=clamp(1-f.t/.32,0,1)
   for(let k of ['x','s'])f[k]=f.from[k]+(f.aim[k]-f.from[k])*q
   f.y=1.3*(1-q)
   if(f.t<=0){this.melee(f,2.14,-2,Infinity,16);f.mode='recover';f.t=1.35}
  }else if(f.t<=0){f.mode='walk';f.wait=.75}
  if(f.mode!=='dive'&&f.mode!=='warn'&&d<1.15){let u=angle(p,f);f.x+=cos(PI/2-u)*dt*4;f.s+=cos(u)*dt*4}
  this.limit(f)
 }
 wound(f,dmg,src,bypass=false,stun=.34){
  if(f.glass){
   if(this.crossing||f.state==='change')return
   const floor=f.phase===1?940:f.phase===2?460:0
   dmg=min(f.hp-floor,dmg*(f.state==='open'?1.36:.42)*(this.slow?1.4:1))
   super.wound(f,dmg,src,bypass,stun)
   if(f.hp===940&&f.phase===1){
    f.state='change';this.crossing=20;this.support=false;this.e={cd:0}
    this.emit('say','O Leviatã ficou preso. Revele o dorso com o Véu!')
   }else if(f.hp===460&&f.phase===2){
    f.phase=3;f.state='change';f.t=1.45;f.n=0;f.x=0;f.s=193;telegraph(this,f)
    this.emit('say','O olho vai se abrir. Espere o feixe fixar e saia do cone.')
   }
   return
  }
  super.wound(f,dmg,src,bypass,stun)
 }
 bossStep(dt){
  const b=this.boss,p=this.p
  if(!b)return
  if(this.crossing){
   this.crossing-=dt
   if(p.s>=184.55){
    this.crossing=0;this.beyond=true;b.phase=2;b.state='rest';b.n=0;b.t=2.5;b.x=5;b.s=193
    this.p.hp=min(this.hpmax,p.hp+28);this.check();this.emit('say','Travessia concluída • Salte quando a cauda passar.')
   }else if(this.crossing<=0){
    this.crossing=20;this.support=false;p.x=0;p.s=171;this.emit('say','O dorso afundou. Tente a travessia de novo.')
   }
   return
  }
  b.flash-=dt;b.t-=dt*(this.slow?.8:1);resolveSpecial(this,b);if(this.done)return

  if(b.state==='wind'&&b.type==='gaze'&&b.t>.92)b.dir=angle(b,p)
  if(b.t>0)return
  if(b.state==='wind'){
   let hit=b.type==='bite'?dist(p,b.aim)<2.85:b.type==='shards'?lineOffsets.some((_,i)=>abs(p.x-shardX(b,i))<.73):b.type==='tail'?p.y<.61:facing(b,p)>cos(.47)&&dist(p,b)<19
   if(hit)this.hurt(b,{bite:24,shards:14,tail:22,gaze:28}[b.type],false)
   if(b.type==='bite'){b.x=b.aim.x;b.s=b.aim.s}
   this.pulse(b.type==='bite'?'badslash':'impact',b,b.dir)
   b.state='open';b.t={bite:2.5,shards:1.5,tail:2,gaze:3}[b.type];return
  }
  if(b.state==='open'){
   b.state='rest';b.t=.9
   b.x=b.phase===3?[0,-6,6][b.n%3]:b.phase===2?5:0;b.s=this.beyond?193:173;return
  }
  const cycle=b.phase===1?['bite','shards']:b.phase===2?['tail','bite','shards']:['gaze','bite','tail','shards']
  const previous=b.type
  b.type=cycle[b.n++%cycle.length]
  if(b.type==='gaze'&&dist(b,p)>=19)b.type='shards'
  if(!this.easy&&b.phase===3&&previous==='shards'&&b.type==='shards')b.type='tail'
  b.state='wind';b.t=b.period={bite:1.2,shards:1.3,tail:1.5,gaze:1.8}[b.type]
  b.aim=at(p.x,p.s);b.dir=angle(b,p);this.emit('sound','warn')
 }
 step(dt,input={}){
  if(this.done)return
  this.time+=dt;this.elapsed+=dt
  this.shatter=max(0,(this.shatter||0)-dt);this.slow=max(0,this.slow-dt);this.veilTime=max(0,this.veilTime-dt)
  if(input.press?.veil)this.useVeil()
  this.hero(dt,input)
  if(this.done)return
  this.foes=this.foes.filter(f=>f.hp>0)
  for(let f of this.foes)if(!this.done)this.enemy(f,dt)
  if(this.done)return
  this.bossStep(dt)
  if(this.stage===23){
   this.wave+=dt*(this.easy?2.95:4.12)
   if(this.wave>=this.p.s){this.wave=126;this.p.s=133;this.p.x=0;this.emit('say','A onda alcançou você. Corra em frente!')}
  }
  if(!this.visit&&this.stage<24&&this.canPass&&this.p.s>=start[this.stage-17]-.07)this.arrive(this.stage+1)
 }
 guide(touch){
  const c=this.stage,p=this.p,v=touch?'Toque no olho':'Pressione V',echo=touch?'Toque no Eco':'Pressione T'
  if(this.visit)return [this.visit.name,'Atravesse a passarela de vidro.']
  if(c===18&&!this.alerted)return ['Explore o vestíbulo','Avance pela ponte para enfrentar os guardiões.']
  if(this.foes.length)return [c===22?'Proteja a evacuação':'Derrote os guardiões',this.veil?v+' para desacelerar inimigos próximos.':'Puxe a Asa Fendida ou salte e ataque com o golpe leve.']
  if(c===19){
   if(!this.veil)return ['Encontre o Véu','Aproxime-se da lente central.']
   if(!this.revealed)return ['Revele as lentes',v+' junto ao pedestal.']
   if(this.lenses!==3)return ['Alinhe as lentes • '+(this.lenses?'1':'0')+'/2',this.lenses===1?'Agora vá à direita.':this.lenses===2?'Agora vá à esquerda.':'Interaja com os dois anéis de luz.']
   if(!this.mark&&p.s<47)return ['Avance ou busque o selo','Siga o caminho de vidro à esquerda para encontrar a sala sem nome.']
  }
  if(c===20&&!this.spoken)return ['Encontre Sira','Fale com a projeção na entrada.']
  if(c===21){
   if(!this.solid)return ['Gire o prisma central',this.rotation===1?v+' no prisma para firmar o piso.':'Alinhe o feixe com a ponte prateada.']
   if(!this.fixed)return ['Trave o contrapeso',this.held?'Use o Elo junto ao peso à direita.':this.e.rec?'Fique parado na placa.':this.e.frames?'Vá ao peso à direita e projete o Eco.':echo+' sobre a placa esquerda por dois segundos.']
   if(!this.aligned)return ['Alimente a porta','Volte ao prisma e gire o feixe até a porta.']
   if(!this.record)return ['Avance ou visite o observatório','A memória está na passagem à direita.']
  }
  if(c===22)return this.rescue?['Abra a comporta','Use a roda do dique para iniciar a fuga.']:['Encontre Nara','Fale com sua irmã junto ao mecanismo.']
  if(c===23)return ['Fuja da onda • '+Math.ceil(p.s-this.wave)+' m',touch?'Corra em frente sem parar.':'Segure W para alcançar as ilhas.']
  if(this.crossing)return ['',this.support?'Atravesse pelo centro antes que o dorso afunde.':v+' para revelar o dorso.']
  if(this.boss){
   const b=this.boss
   if(b.state==='wind')return ['',b.type==='gaze'&&b.t>.92?'O olho acompanha você. Espere a mira fixar.':b.type==='tail'&&b.t>.62?'Espere o clarão antes de saltar.':calls[b.type].split(' • ')[1]+'!']
   return ['',b.state==='open'?'Golpeie a cabeça!':this.slow?'O Véu revelou o ponto fraco.':v+' para revelar a fraqueza.']
  }
  if(c===24)return ['Siga para a fortaleza','Entre no círculo central após as duas ilhas.']
  return ['Atravesse a passarela','Siga a luz da próxima sala.']
 }
}
