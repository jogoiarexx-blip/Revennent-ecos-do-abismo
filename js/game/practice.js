import {Game,clamp,dist} from './game.js'
import {Arsenal} from './arsenal.js'
import {skillPlan} from './skills.js'

// Entradas da demonstração, em passos de 1/60 s. O herói usa o combate da campanha.
const scripts={
 sky:{22:'jump',39:'light'},sweep:{20:'light',48:'light',76:'heavy'},
 riposte:{70:'light'},hammer:{27:'heavy'},echo:{14:'echo',40:'light',146:'echo'}
}
const keys={
 keyboard:['Espaço','J','K','Q','T'],touch:['Salto','Espada','Martelo','Escudo','Eco'],
 pad:['A','X','Y','LB','LT']
}
export class Practice extends Game{
 constructor(source,id,demo,emit){
  const {path,skill}=skillPlan(source,id)
  const skills=path.steps.slice(0,path.steps.indexOf(skill)+1).map(s=>s.id)
  // Sem gravador, pontos de controle, IA de campanha ou recompensas.
  super({stress:true,save:{marketClear:true},arsenal:new Arsenal({...source.save(),skills})})
  this.emit=(event,value)=>{
   if(['fx','sound','move'].includes(event))emit?.(event,value)
  }
  this.skill=skill
  this.demo=demo
  this.tick=0
  this.result=''
  this.marketClear=false
  this.hammer=this.p.hammer=path.id==='hammer'
  this.counter=path.id==='echo'
  this.script=scripts[id]||scripts[path.id]
  Object.assign(this.p,{s:57,mana:25,hp:65})
  this.spawn(0,.45,58.65)
  if(id==='quake')this.spawn(0,-2.65,59)
  for(const f of this.foes){
   f.max=1000
   f.startHp=f.hp=id==='sentence'?320:f.max
  }
 }
 get cache(){return null}
 get interact(){return ''}
 limit(a){
  a.s=clamp(a.s,54,62)
  a.x=clamp(a.x,-5,5)
 }
 wound(target,damage,from,...rest){
  const hp=target.hp,life=this.p.hp
  super.wound(target,damage,from,...rest)
  const loss=hp-target.hp,id=this.skill.id
  if(loss<=0)return
  const hit=Math.round(loss)+' de dano'
  if(from===this.e.ghost){
   if(id==='siphon'&&this.p.hp>life)this.result='+'+(this.p.hp-life)+' de vida'
   if(id==='resonance')this.result='Eco · '+hit
  }else if(from===this.p){
   if(from.action?.move===id)this.result=hit
   if(from.action?.hammer){
    if(id==='quake'&&loss===22)this.result='Onda · '+hit
    if(id==='sentence'&&hp<=target.max*.35)this.result=hit
   }
  }
 }
 hammerHit(f,a,damage,stun){
  const before=a.mana
  super.hammerHit(f,a,damage,stun)
  if(this.skill.id==='emberFlow'&&!this.result&&a===this.p&&a.mana>before)
   this.result='+'+Math.round(a.mana-before)+' de essência no golpe'
 }
 echo(){
  const previous=this.e.ghost
  super.echo()
  if(!previous&&this.e.ghost&&this.skill.id==='reprise')this.result='Recarga · '+this.e.cd+' s'
 }
 step(dt,input){
  this.tick++
  this.time+=dt
  this.elapsed+=dt
  if(this.demo){
   const key=this.script[this.tick]
   input={guard:this.skill.id==='riposte'&&this.tick>=55&&this.tick<=62,press:key?{[key]:true}:{}}
  }
  // Só o exercício de aparo tem ataque inimigo. A cada 2,5 s há outra chance.
  if(this.skill.id==='emberFlow'&&!this.result)this.p.mana=25
  const press=input.press||{}
  this.hero(dt,{x:input.x,s:input.s,guard:input.guard,press:{
   jump:press.jump,light:press.light,heavy:press.heavy,dodge:press.dodge,echo:this.counter&&press.echo
  }})
  for(const f of this.foes){
   // Restaura só depois que o martelo e o Eco contabilizaram o dano.
   f.hp=f.startHp
   f.flash=Math.max(0,f.flash-dt)
   if(f.mode==='stun'&&(f.t-=dt)<=0)f.mode='walk'
   if(this.skill.id!=='riposte'||this.result)continue
   const cycle=this.tick%150
   if(cycle===10){
    f.mode='warn';f.t=f.period=50/60
    this.emit('sound','warn')
   }
   if(f.mode==='warn'){
    f.t=(60-cycle)/60
    if(cycle===60){
     f.mode='walk'
     this.pulse('badslash',f,f.dir)
     if(dist(this.p,f)<2.35)this.hurt(f,0)
    }
   }
  }
  if(this.demo&&this.tick>=(this.counter?290:this.skill.id==='sweep'?204:166))this.finished=true
 }
 instructions(device){
  const [jump,light,heavy,guard,echo]=keys[device]
  const id=this.skill.id,e=this.e,p=this.p
  if(this.result){
   const back=device==='touch'?'Toque na couraça':device==='pad'?'Exibir':'H'
   return [this.result,this.demo?'Em seguida, tente você.':back+' para voltar às habilidades']
  }
  if(id==='sky')return ['Corte aéreo',jump+' → '+light+' no ar']
  if(id==='sweep')return ['Maré circular',light+' → '+light+' → '+heavy]
  if(id==='riposte'){
   if(p.riposte>0)return ['Aparo perfeito','Solte '+guard+' e use '+light]
   const f=this.foes[0]
   return ['Apare e contra-ataque',f.mode==='warn'&&f.t<.30?'Defenda agora · '+guard:'Defenda no impacto · '+guard+' → '+light]
  }
  if(this.hammer)return [id==='quake'?'Acerte os dois alvos':id==='sentence'?'Alvo com 32% de vida':'Recupere essência','Use '+heavy+' perto do alvo']
  if(e.rec)return ['Gravando o Eco',e.attack?'Aguarde a gravação terminar':'Ataque com '+light+' agora']
  if(e.ghost||e.cd>0)return [e.attack?'Projeção em curso':'Grave um ataque na próxima vez','Aguarde o Eco ou repita o treino']
  if(e.frames)return ['Gravação pronta','Projete o Eco · '+echo]
  return ['Grave e projete um golpe',echo+' → '+light+' → aguarde 2 s → '+echo]
 }
}

// O Mercado tem os modelos do guarda e da sentinela. A Queda prismática
// continua exclusiva dos alvos voadores do Arquivo.
const rounds=[
 {kind:0,elos:2,label:'Elos II'},
 {kind:1,elos:4,label:'Elos IV'},
 {kind:1,hammer:3,label:'Martelo III'}
]
export class FinishPractice extends Game{
 constructor(source,index,emit){
  const round=rounds[index]
  super({stress:true,save:{marketClear:true},arsenal:new Arsenal({...source.save(),elos:round.elos,hammer:round.hammer})})
  this.emit=(event,val)=>{
   if(event==='fx'||event==='sound')emit?.(event,val)
  }
  this.round=index
  this.next=(index+1)%rounds.length
  this.counter=this.marketClear=false
  this.hammer=this.p.hammer=!!round.hammer
  this.p.s=57;this.p.mana=20
  this.spawn(round.kind,.85,59.9)
  const f=this.foes[0]
  f.hp=Math.floor(f.max*.36)
  this.skill={name:this.finisherName(f),detail:'Use o comando de ação para finalizar o alvo marcado. As armas são emprestadas e não há gastos nem recompensas.'}
  this.weapon=round.label
  this.result=''
 }
 get interact(){
  if(this.p.action)return ''
  return this.result?'Próxima finalização':'Finalizar'
 }
 instructions(){
  const status=this.result?'Use a ação para trocar de arma':this.p.action?'Finalizando…':'Use a ação perto do alvo marcado'
  return [this.result||this.weapon,status]
 }
 step(dt,input){
  this.time+=dt;this.elapsed+=dt
  const act=input.press?.act&&!this.p.action&&!this.result
  this.hero(dt,{press:{act}})
  if(this.foes[0]?.hp<=0){
   this.foes.length=0
   this.result=this.weapon+' · Finalização concluída'
  }
 }
}

// O treino usa a física da campanha e um alvo que volta ao estado inicial
// ao pousar. Só o impacto da Queda após pelo menos um corte completa a série.
export class ComboPractice extends Game{
 constructor(source,demo,emit){
  super({stress:true,save:{marketClear:true},arsenal:new Arsenal(source.save())})
  this.emit=(event,val)=>{
   if(['fx','sound','move'].includes(event))emit?.(event,val)
  }
  this.skill={name:'Combo aéreo',detail:'Segure o ataque pesado e solte quando a barra ficar dourada. Use um ou dois golpes leves no ar e termine com o pesado.'}
  this.demo=demo;this.tick=0;this.result=''
  this.marketClear=this.counter=false
  this.p.s=57
  this.spawn(0,.32,59.35)
  this.foes[0].hp=this.foes[0].max=600
 }
 get interact(){return ''}
 instructions(device){
  const [,light,heavy]=keys[device],f=this.foes[0],a=this.p.action
  if(this.result)return [this.result,this.demo?'Agora é a sua vez.':'Repita ou volte à pausa.']
  if(a?.move==='dive')return ['Queda da maré','Derrube o alvo']
  if(f.air){
   if(f.cuts)return ['Queda da maré','Finalize com '+heavy]
   return ['Corte suspenso','Use '+light+' para subir']
  }
  if(a?.canCharge&&!a.released)return ['Carregue o golpe',a.charged?'Solte '+heavy+' agora':'Continue segurando '+heavy]
  if(a?.charged||a?.move==='rise')return ['Lançamento','Prepare o golpe leve']
  if(this.p.lights===1&&this.p.chainTime>0)return ['Ascensão','Use '+heavy+' para lançar']
  return ['Segure '+heavy+' e solte ao carregar','Ou use '+light+' → '+heavy+' para lançar']
 }
 step(dt,input){
  this.tick++;this.time+=dt;this.elapsed+=dt
  if(this.demo){
   const i=this.tick
   input={heavy:i>=16&&i<73,press:{heavy:i===16||i===136,light:i===102}}
  }
  const f=this.foes[0],m=input.press||{},cut=f.air&&f.cuts>0
  this.hero(dt,{heavy:input.heavy,press:{light:m.light,heavy:m.heavy}})
  if(f.hp<f.max&&this.p.action?.move==='dive'&&cut)this.result='Sequência concluída'
  f.hp=f.max;f.flash=Math.max(0,f.flash-dt)
  if(!f.air&&f.mode==='stun'&&(f.t-=dt)<=0)f.mode='walk'
  if(this.demo&&this.tick>=244)this.finished=true
 }
}

// O ataque e a resposta passam pelas mesmas rotinas da campanha. O guarda
// recupera a vida a cada tentativa, sem gerar abates, saques ou gravações.
export class ReflexPractice extends Game{
 constructor(source,demo,emit){
  super({stress:true,save:{marketClear:true},arsenal:new Arsenal(source.save())})
  this.emit=(event,value)=>{
   if(['fx','sound','move'].includes(event))emit?.(event,value)
  }
  this.skill={name:'Reflexos',detail:'Esquive no sinal dourado. Use o ataque leve para perfurar à frente ou o pesado para atingir o grupo. Você pode repetir sem gastar Ecos.'}
  this.demo=demo
  this.marketClear=this.counter=false
  this.spawn(0,0,59)
  this.foes[0].max=1000
  this.round=0
  this.restart()
 }
 get interact(){return ''}
 restart(){
  this.tick=0
  this.hitAt=[112,96,127][this.round++%3]
  this.result=this.feedback=''
  this.queue={}
  Object.assign(this.p,{s:57,x:0,dir:0,hp:this.hpmax,flash:0,inv:0,stun:0,dodge:0,action:null,reflex:0,attacker:null,chainTime:0,combo:0,fury:0})
  const f=this.foes[0]
  Object.assign(f,{mode:'walk',t:0,hp:f.max,flash:0,knock:0})
 }
 get cue(){
  const left=this.hitAt-this.tick
  // O comando entra no próximo passo. Restam de 2 a 12 passos até o golpe.
  return left>=3&&left<=13&&!this.p.dodge
 }
 instructions(device){
  const [,light,heavy]=keys[device],roll=device==='touch'?'Duas setas':device==='pad'?'B':'Shift'
  if(this.result)return [this.result,this.demo?'Agora é a sua vez.':'Repita para tentar o outro golpe.']
  if(this.p.reflex)return ['Esquiva perfeita',light+' · Presa da maré  /  '+heavy+' · Redemoinho']
  if(this.p.action)return ['Contra-ataque','Acerte o guarda']
  if(this.feedback)return [this.feedback,'Prepare-se para a próxima tentativa']
  if(this.p.dodge)return ['Esquivando…','Aguarde o impacto']
  const left=this.hitAt-this.tick
  if(left<=2)return ['Impacto','Observe o golpe']
  if(left<=32&&!this.cue)return ['Prepare a esquiva · '+roll,'Espere a faixa dourada']
  return this.cue?['Esquive agora · '+roll,'Depois use '+light+' ou '+heavy]:
   ['Aguarde o sinal dourado','Esquiva · '+roll]
 }
 step(dt,input){
  if(this.result&&!this.p.action){
   if(this.demo&&++this.tick>=this.hitAt+100)this.finished=true
   return
  }
  const t=++this.tick-this.hitAt,p=this.p,f=this.foes[0]
  this.time+=dt;this.elapsed+=dt
  const m=this.demo?{dodge:t===-8,light:t===12}:input.press||{}
  const dodge=t<=0&&!p.dodge&&m.dodge
  if(dodge)this.feedback=t< -12?'Esquiva antecipada':''
  this.hero(dt,{press:{dodge,light:p.reflex&&m.light,heavy:p.reflex&&m.heavy}})
  f.flash=Math.max(0,f.flash-dt)
  if(t===-52){f.mode='warn';f.period=52/60;this.emit('sound','warn')}
  if(t<0&&f.mode==='warn')f.t=-t/60
  if(t===0){
   f.mode='recover';f.t=.92
   this.pulse('badslash',f,f.dir)
   this.melee(f,2.35,.06,1.35,13)
   if(!p.reflex&&!this.feedback)this.feedback='Esquiva atrasada'
   if(p.reflex)this.feedback=''
  }
  if(t>0){
   f.t=Math.max(0,f.t-dt)
   if(!f.t)f.mode='walk'
   if(f.hp<f.max&&!this.result)this.result=(p.action.move==='pierce'?'Presa da maré':'Redemoinho')+' · '+Math.round(f.max-f.hp)+' de dano'
   if(!this.result&&!p.action&&!p.reflex&&!this.feedback)this.feedback='Faltou o contra-ataque'
   if(!this.result&&t>=100)this.restart()
  }
 }
}

// Duas armas emprestadas, sem acesso à carteira ou aos recordes da campanha.
export class ElementPractice extends Game{
 constructor(round,demo,emit){
  super({stress:true,save:{marketClear:true},arsenal:new Arsenal({elos:2,hammer:2,runes:{elos:'storm',hammer:'coal'}})})
  this.emit=(event,val)=>{
   if(['fx','sound','move','burn'].includes(event))emit?.(event,val)
  }
  this.demo=demo;this.tick=0;this.result=''
  this.skill={name:round?'Coroa de Fogo':'Fenda Azul',detail:'Segure o ataque pesado por 1,1 s e solte. Depois de acertar, use o pesado outra vez. As armas e runas são emprestadas. Acerte o combo no alvo afetado para causar Sobrecarga. Os desafios valem na campanha.'}
  this.marketClear=this.counter=false
  this.hammer=this.p.hammer=!!round
  this.p.s=57
  this.spawn(round?0:1,0,58.7)
  this.spawn(round?1:0,round?-3:.4,round?58:61.9)
  for(const f of this.foes)f.hp=f.max=600
 }
 instructions(device){
  const heavy=keys[device][2],a=this.p.action
  if(this.result)return [this.result,this.demo?'Agora é sua vez':'Use a ação para trocar de arma']
  if(a?.follow)return ['Segundo golpe','Acerte o alvo para causar Sobrecarga']
  if(this.p.aftershock)return ['Toque em '+heavy+' de novo',this.skill.name]
  if(a?.charge&&!a.infused)return ['Continue segurando '+heavy,this.hammer?'A sentinela resiste ao fogo':'A sentinela é fraca a raio']
  if(a?.infused)return a.released?['Espere o impacto','Prepare o segundo golpe']:['Solte '+heavy+' agora','Carga elemental pronta']
  return ['Segure '+heavy+' por 1,1 s',this.hammer?'Martelo II · Fogo':'Elos II · Raio']
 }
 step(dt,input){
  this.time+=dt;this.elapsed+=dt
  const i=++this.tick
  if(this.demo)input={heavy:i>=24&&i<104,press:{heavy:i===24||i===157}}
  this.hero(dt,{heavy:input.heavy,press:{heavy:input.press?.heavy}})
  if(this.p.action?.connected)this.result='Combo concluído'
  for(const f of this.foes){
   f.hp=f.max;f.flash=Math.max(0,f.flash-dt)
   if(!f.air&&f.mode==='stun'&&(f.t-=dt)<=0)f.mode='walk'
  }
  if(this.demo&&i>=242)this.finished=true
 }
}
