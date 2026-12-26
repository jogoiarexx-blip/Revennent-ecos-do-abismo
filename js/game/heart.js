import {telegraph,resolveSpecial} from './boss.js'
import {Game,areas,base,angle,dist,clamp} from './game.js'
import {Garden} from './garden.js'

const {abs,min,max,cos,sin,PI}=Math
const starts=[3,23,46,61,71,79,104,120,136,152]
;['Câmara dos ecos','Galeria das vozes','Ponte das memórias','Último santuário','Voz do Coração','O último vínculo','Fuga • A fenda','Fuga • Os canais','Fuga • A comporta','A barca de Nara'].forEach((v,i)=>{areas[30+i]=v})
export const plate={x:-4,s:12},receiver={x:4,s:12},sanctuary={x:0,s:65},core={x:0,s:83},memoryPlate={x:0,s:88},boat={x:0,s:158}
export const secrets=[{x:-8,s:17},{x:9,s:39}]
const circuit=(s,w,mid)=>[
 {x:-w,s,skill:'pull',label:'Elo',bit:1},
 {x:0,s:mid,skill:'veil',label:'Véu',bit:2},
 {x:w,s,skill:'ash',label:'Pulso',bit:4}
]
export const gallery=circuit(30,7,35),sockets=circuit(81,7,77)
export const gaps=[{s:112,x:-2},{s:128,x:2},{s:144,x:0}]
export const warnings={hand:'Mão • Saia da marca',ray:'Raio • Saia da linha',wave:'Anéis • Salte duas vezes',shade:'Eco hostil • Saia do arco',crush:'Contração • Entre no setor dourado'}
const duration={hand:1.2,ray:1.6,wave:1.5,shade:1.3,crush:2}
const cycles=[null,['hand','ray'],['wave','shade','ray'],['crush','shade','crush','wave']]
export const safe=(p,b)=>cos(angle(b,p)-b.safe)>=cos(PI/4)&&dist(b,p)>.8
export const width=s=>s<22?9:s<44?12:s<60?8:s<66?5:s<101?Math.sqrt(max(0,324-(s-core.s)**2)):4
export const validHeart=d=>d?.heart===true&&Number.isInteger(d.cp)&&d.cp>=30&&d.cp<=39
export class Heart extends Game{
 reset(data={}){
  super.reset({...data,cp:0})
  this.heart=this.hammer=this.p.hammer=this.opened=true
  this.gift=data.gift||'forca'
  const c=validHeart(data)?data.cp:30
  this.dual=c>30||!!data.dual
  this.links=c>31?7:c===31?(data.links&7):0
  // Saves antigos com mecanismos resolvidos conservam a saída liberada.
  this.wards=Number.isInteger(data.wards)?(data.wards&3):((this.dual?1:0)|(this.links===7?2:0))
  this.relics=data.relics&3
  this.complete=c===39&&data.complete===true
  this.arrive(c,false)
 }
 save(){
  return {...super.save(),heart:true,wards:this.wards,dual:this.dual,links:this.links,relics:this.relics,complete:this.complete}
 }
 arrive(c,persist=true){
  if(c>30)this.dual=true
  if(c>31)this.links=7
  this.stage=this.cp=c;this.elapsed=0;this.e={cd:0};this.queue={}
  this.foes=[];this.boss=null;this.slow=this.veilTime=0
  this.counter=this.torch=this.veil=c<36
  Object.assign(this.p,{...base(0,starts[c-30]),hp:this.hpmax,mana:this.counter?100:0,action:null,stun:0,vy:0,dodge:0,inv:0,ash:0,pull:0,rage:0,guard:false,combo:0})
  if(!this.counter)this.p.fury=0
  this.guardPassage()
  if(c===32){this.spawn(0,-3,53);this.spawn(1,3,55);this.spawn(0,1,57)}
  if(c===34)this.boss={...base(core.x,core.s),voice:true,max:1600,hp:1600,phase:1,mask:0,n:0,state:'rest',t:3,dir:PI}
  this.emit('stage',c)
  if(persist)this.check()
 }
 guardPassage(){
  const c=this.stage
  if(this.foes.length)return
  if(c===30&&this.dual&&!(this.wards&1)){
   this.spawn(0,-5,17);this.spawn(0,1,18)
   this.emit('say','A ressonância despertou duas sentinelas.')
  }
  if(c===31&&this.links===7&&!(this.wards&2)){
   this.spawn(1,-4,38);this.spawn(0,4,39);this.spawn(0,0,40)
   this.emit('say','Os guardiões fecharam a galeria. Quebre a guarda com o martelo.')
  }
 }
 get pressure(){return this.stage===30&&!this.dual}
 heldAt(o){return this.e.ghost&&this.e.ghost.y<.2&&dist(this.e.ghost,o)<1.7}
 get socket(){
  const b=this.boss
  const list=this.stage===31?gallery:b?.phase===1?sockets:[]
  return list.find(o=>!((b?b.mask:this.links)&o.bit)&&dist(o,this.p)<2.4)
 }
 get fireTarget(){return this.socket?.skill==='ash'?this.socket:null}
 get secret(){
  const i=this.stage-30
  return (i===0&&this.dual||i===1&&this.links===7)&&!(this.relics&(1<<i))&&dist(this.p,secrets[i])<2.3
 }
 get interact(){
  if(this.finisher)return super.interact
  if(this.secret)return this.stage===30?'Recolher o selo de Namar':'Lembrar o jardim'
  if(this.pressure&&dist(this.p,receiver)<2.3&&this.heldAt(plate))return 'Ligar o receptor'
  if(this.socket)return 'Usar '+this.socket.label
  if(this.stage===33&&dist(this.p,sanctuary)<2.6)return 'Despertar o núcleo'
  if(this.stage===35&&dist(this.p,core)<3.4)return 'Romper o vínculo'
  if(this.stage===39&&dist(this.p,boat)<3)return 'Embarcar com Nara'
  return ''
 }
 act(){
  if(this.finisher)return super.act()
  if(!this.interact)return
  if(this.secret){
   this.relics|=1<<(this.stage-30);this.pulse('gold',this.p);this.check()
   return this.emit('say',this.stage===30?'Namar • O sino do cais ainda soa.':'Jardim • Nara guardou sementes sob o banco.')
  }
  if(this.pressure){
   if(this.p.y>.2)return
   this.dual=true;this.e={cd:0};this.pulse('gold',receiver);this.guardPassage();this.check();return
  }
  if(this.socket)return this.connect(this.socket.skill)
  if(this.stage===33){
   this.arrive(34)
   this.emit('say','“Senta no trono, Iram. Podemos devolver tudo.”')
   return
  }
  if(this.stage===35)return this.arrive(36)
  if(this.stage===39)this.emit('epilogue')
 }
 conclude(){
  if(this.stage!==39||this.done)return
  this.reward('voice',200,null,this.p)
  this.complete=true;this.check();this.done='won';this.emit('finish','won')
 }
 connect(skill){
  const o=this.socket,b=this.boss
  if(!o||o.skill!==skill)return false
  this.pulse(skill==='pull'?'link':skill==='veil'?'echo':'ash',this.p,1,o)
  this.pulse('gold',o)
  if(b){
   b.mask|=o.bit
   if(b.mask===7){
    b.phase=2;b.n=0;this.expose(5)
    this.emit('say','Escudo rompido! Ataque o núcleo.')
   }
  }else{
   this.links|=o.bit;this.guardPassage();this.check()
  }
  return true
 }
 pull(){if(!this.connect('pull')&&!this.boss)super.pull()}
 cast(){if(!this.connect('ash'))Garden.prototype.cast.call(this)}
 useVeil(){
  if(this.connect('veil')||this.veilTime>0)return
  if(this.p.mana<35)return this.emit('say','O Véu precisa de 35 de essência.')
  this.p.mana-=35;this.slow=3;this.veilTime=.68;this.pulse('echo',this.p)
 }
 limit(a){
  const c=this.stage
  if(c===34||c===35){
   const d=dist(a,core),r=clamp(d,2,17.45),dir=d?angle(core,a):PI
   a.x=r*sin(dir);a.s=core.s+r*cos(dir);return
  }
  const hi=c===30&&(!this.dual||this.foes.length)?19:c===31&&(this.links!==7||this.foes.length)?41:c===32&&this.foes.length?58:c===33?65.9:c===39?157:starts[c-29]
  a.s=clamp(a.s,starts[c-30]-1,hi)
  if(c===31&&abs(a.x)>7.5)a.s=min(a.s,43.5)
  if(c===32&&abs(a.x)>4.5)a.s=min(a.s,59.5)
  const w=width(a.s)-.5
  a.x=clamp(a.x,-w,w)
 }
 drop(f){if(!f.voice)super.drop(f)}
 wound(f,dmg,src,...args){
  if(!f.voice)return super.wound(f,dmg,src,...args)
  if(f.state!=='weak'||f.phase===1)return
  super.wound(f,f.phase===2?min(f.hp-800,dmg):dmg,src,true)
  if(f.phase===2&&f.hp===800){
   f.phase=3;f.n=0;f.state='change';f.t=1.5;telegraph(this,f)
   this.pulse('gold',f);this.emit('say','Corra para a faixa dourada na contração.')
  }
 }
 expose(t){
  const b=this.boss
  b.state='weak';b.t=t+(this.heldAt(memoryPlate)?2:0)
  this.pulse('gold',b)
 }
 wind(type){
  const b=this.boss,p=this.p
  b.type=type;b.state='wind';b.t=b.period=duration[type]
  b.dir=angle(b,p);b.aim={x:p.x,s:p.s}
  b.safe=b.n%4<2?-PI/2:PI/2
  // Mesmo na borda, a faixa dourada precisa estar ao alcance durante o aviso.
  if(type==='crush'&&dist(p,b)>8&&cos(b.dir-b.safe)<.5)
   b.safe=b.dir+(b.safe>0?1:-1)*PI/3
  this.emit('sound','warn')
 }
 bossStep(dt){
  const b=this.boss,p=this.p
  b.t-=dt*(this.slow?.72:1);resolveSpecial(this,b);if(this.done)return
  b.flash-=dt
  if(b.state==='rings'){
   const age=4.5-max(0,b.t)
   b.rings=[age*6,(age-1.5)*6]
   for(const [i,r] of b.rings.entries())if(!b.hit[i]&&abs(dist(p,b)-r)<.52&&p.y<.6){
    b.hit[i]=true;this.hurt(b,16,false)
   }
   if(b.t<=0)this.expose(3)
   return
  }
  if(b.state==='wind'&&b.type==='ray'&&b.t>.5)b.dir=angle(b,p)
  if(b.t>0)return
  if(b.state!=='wind'){
   const list=cycles[b.phase]
   let type=list[b.n++%list.length]
   if(!this.easy&&type==='shade'&&dist(b,p)>=8)type='hand'
   this.wind(type);return
  }
  const d=dist(b,p),u=angle(b,p)-b.dir
  if(b.type==='wave'){
   b.state='rings';b.t=4.5;b.hit=[];b.rings=[0,-9];return
  }
  const damage={
   hand:dist(p,b.aim)<3&&22,
   ray:cos(u)>0&&abs(sin(u)*d)<1.1&&25,
   shade:d<8&&cos(u)>0&&18,
   crush:!safe(p,b)&&30
  }[b.type]
  if(damage)this.hurt(b,damage,false)
  this.pulse('smash',b.type==='hand'?b.aim:b,0,{ground:true,radius:3})
  if(b.phase===1){b.state='rest';b.t=2.3}
  else this.expose(b.type==='crush'?5:b.type==='ray'?2:3)
 }
 step(dt,input={}){
  if(this.done)return
  this.time+=dt;this.elapsed+=dt
  this.slow=max(0,this.slow-dt);this.veilTime=max(0,this.veilTime-dt)
  const c=this.stage,p=this.p
  if(c>=36){
   const {jump,dodge,act}=input.press||{}
   input={x:input.x,s:input.s,press:{jump,dodge,act}}
  }else if(input.press?.veil)this.useVeil()
  this.hero(dt,input)
  if(!this.counter)p.mana=0
  if(c!==this.stage||this.done)return
  if(this.boss){
   if(this.boss.hp<=0)return this.arrive(35)
   return this.bossStep(dt)
  }
  this.foes=this.foes.filter(f=>f.hp>0)
  for(const f of this.foes)if(!this.done)this.enemy(f,dt*(this.slow?.42:1))
  if(this.done)return
  if(!this.foes.length&&(c===30&&this.dual||c===31&&this.links===7)){
   const bit=c===30?1:2
   if(!(this.wards&bit)){
    this.wards|=bit;this.check()
    this.emit('say',c===30?'Passagem livre até a galeria.':'A ponte está livre. Uma memória brilha à direita.')
   }
  }
  if(c>=36&&c<=38){
   const gap=gaps[c-36]
   if(abs(p.s-gap.s)<.82&&abs(p.x-gap.x)>1.18&&p.y<.45){
    this.deaths++;this.arrive(c);this.emit('say','Siga a faixa dourada ou salte sobre a fenda.');return
   }
  }
  if((c<33||c>=36&&c<=38)&&p.s>=starts[c-29]-.08)this.arrive(c+1)
 }
 guide(touch){
  const e=this.e,c=this.stage,b=this.boss
  if(c===30&&this.foes.length)return ['Defenda o receptor','Mantenha as duas sentinelas à frente e use o Pulso para abrir espaço.']
  if(c===31&&this.foes.length)return ['Abra caminho até a ponte','Quebre o escudo com o martelo ou contorne a guarda.']
  if(this.pressure&&dist(this.p,receiver)<2.3&&!this.heldAt(plate))return ['Ative as duas presenças',e.frames?'Projete o Eco da placa azul.':'Grave na placa da esquerda.']
  if(this.pressure)return ['Ative as duas presenças',e.rec?'Fique na placa até terminar a gravação.':e.ghost?this.heldAt(plate)?'Use o receptor dourado à direita.':'Desfaça o Eco e grave na placa azul.':e.frames?'Vá até o receptor da direita e projete o Eco.':(touch?'Toque no Eco':'Aperte T')+' na placa azul da esquerda e aguarde 2 s.']
  if(c===30)return ['Avance à galeria',this.relics&1?'Siga pelo arco.':'Há um selo à esquerda do arco.']
  if(c===31&&this.links!==7||b?.phase===1){
   const mask=b?b.mask:this.links
   return ['Desligue os condutos',[!(mask&1)&&'Esquerda • Elo',!(mask&2)&&'Centro • Véu',!(mask&4)&&'Direita • Pulso'].filter(Boolean).join('   ')]
  }
  if(c===31)return ['Atravesse a galeria',this.relics&2?'Avance pela ponte.':'Procure a memória à direita ou siga pela ponte.']
  if(c===32)return this.foes.length?['Derrote os guardiões','Quebre o escudo com o martelo.']:['A ponte está livre','Avance ao último santuário.']
  if(c===33)return ['Desperte a Voz','Interaja com o santuário dourado.']
  if(b)return ['',b.state==='weak'?'Ataque o núcleo agora!':'Deixe um Eco na placa azul para prolongar a abertura.']
  if(c===35)return ['Liberte as memórias','Aproxime-se do núcleo e rompa o vínculo.']
  if(c<39)return ['Fuja com Nara • '+(c-35)+'/3','Siga a faixa dourada '+['à esquerda','à direita','no centro'][c-36]+' ou salte a fenda.']
  return ['Alcance a barca','Interaja com Nara no fim da passarela.']
 }
}
