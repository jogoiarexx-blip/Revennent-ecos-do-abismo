import {affinity} from './game/affinity.js'
import {chargeTime,followTime} from './game/elements.js'
import {windowTime} from './game/reflex.js'
import {profile} from './game/boss.js'
import {warnings as voice} from './game/heart.js'
import {warnings} from './game/fortress.js'
import {liveFires} from './game/garden.js'
import {signals} from './game/forge.js'
import {calls} from './game/archive.js'

const tide={punho:'Punho • Esquive',braço:'Varredura • Defenda',onda:'Onda • Salte',sal:'Estilhaços • Saia das marcas'}
const roots={lança:'Lança • Saia da linha',abraço:'Abraço • Fique no corredor',semeadura:'Cinzas • Saia dos círculos',chamado:'Mastins a caminho'}
const seconds=t=>Math.max(0,Math.ceil(t))+' s'
export const chapterNumber=stage=>stage>=30?'VI':stage>=25?'V':['I','II','III','IV'][Math.min(3,Math.floor(stage/6))]
export const ratio=(hp,max)=>max>0?Math.max(0,Math.min(1,hp/max)):0

// A barra chega a zero no pouso ou no lançamento, sem reiniciar em pleno voo.
export function attackClock(f){
 const flight=f.kind===2?.39:f.kind===6?.32:0
 if(f.mode==='warn')return ratio(f.t+flight,f.period+flight)
 if(f.mode==='leap'||f.mode==='dive')return ratio(f.t,f.period+flight)
 return null
}

export function bossStatus(g){
 const b=g.boss
 const attacks=b.voice?voice:b.archon?warnings:b.tree?roots:b.glass?calls:b.smith?signals:tide
 const name=profile(b).name
 const hp=ratio(b.hp,b.max)
 const phase='Fase '+['','I','II','III'][b.phase]
 let state='idle',text='',progress=0
 if(b.special&&b.state==='change'){
  const {style,duration}=b.special
  state='special'
  text=style.move+' • '+style.hint
  progress=ratio(b.t,duration)
 }else if(g.crossing){
  text='Travessia • '+seconds(g.crossing)
  progress=ratio(g.crossing,20)
 }else if(b.open>0||b.state==='weak'||b.state==='open'){
  state='open'
  text='Vulnerável • '+seconds(b.open||b.t)
 }else if(b.state==='wind'||b.state==='fire'){
  state='danger'
  text=attacks[b.type]||'Prepare-se'
  if(b.archon&&b.type==='vow')text='Juramento '+((b.swings||0)+1)+'/3 • Apare ou recue'
  if(b.smith&&b.type==='double')text='Martelada '+(b.second?2:1)+'/2 • Apare ou esquive'
  if(b.smith&&b.type==='breath')text='Sopro '+((b.pulses||0)+1)+'/3 • Saia do cone'
  progress=ratio(b.t,b.state==='fire'?.73:b.period)
 }else if(b.state==='chain'){
  state='open'
  text='Puxe a corrente • '+seconds(b.t)
 }else if(b.state==='change')text='Mudança de fase'
 else if(b.voice&&b.state==='rings'){state='danger';text='Salte quando o anel chegar'}
 else if(b.voice)text=b.phase===1?'Escudo • '+[1,2,4].filter(k=>b.mask&k).length+'/3 condutos':'Aguarde a abertura'
 else if(b.archon&&b.state==='dash'){state='danger';text='Sentença • Esquive!'}
 else if(b.archon)text=b.state==='guard'?'Guarda • Ataque pelas costas':'Prepare-se para o juramento'
 else if(b.tree)text='Braseiros acesos • '+liveFires(b)+'/2'
 else if(b.smith)text=b.phase===3?'Núcleo aberto':'Ruptura • '+b.stagger+'/4'
 else if(b.glass)text='Observe a cabeça'
 else text='Aguarde o punho ficar preso'
 return {name,hp,phase,state,text,progress}
}

export function skillStatus(g){
 const {p,e}=g
 const target=g.torch&&p.mana<30&&g.fireTarget
 const free=target&&Math.hypot(target.x-p.x,target.s-p.s)<4.25
 const puzzle=g.socket?.skill==='veil'||g.atMirror||g.stage===19||g.stage===21||g.crossing
 const cooldown=t=>(Math.ceil(t*10)/10).toFixed(1).replace('.',',')
 return {
  ash:g.crossing?'—':p.ash>0?cooldown(p.ash):p.mana<30&&!free?'30':'',
  veil:g.veilTime>0?cooldown(g.veilTime):!puzzle&&p.mana<35?'35':'',
  echo:e.rec?'●':e.ghost?String(Math.ceil(5-e.play)):e.frames?'▶':e.cd>0?String(Math.ceil(e.cd)):'',
  dodge:p.dodge>0?cooldown(p.dodge):''
 }
}

export function stickAxes(x,y,radius){
 const distance=Math.hypot(x,y)
 if(distance<=radius*.12||radius<=0)return {x:0,s:0}
 const scale=Math.min(1,(distance/radius-.12)/.88)/distance
 return {x:x*scale,s:-y*scale}
}

// As janelas usam o relógio da simulação para acompanhar pausas e impactos.
export function followUp(p){
 if(p.action?.finish||p.stun>0)return null
 if(p.reflex>0&&!p.action)return {skill:'both',name:'Esquiva perfeita',left:ratio(p.reflex,windowTime)}
 if(p.dodge>0)return null
 const a=p.action
 if(a?.charge&&a.charged&&a.element)return {skill:'heavy',
  name:a.infused?(a.hammer?'Solte · Brasa':'Solte · Raio'):(a.hammer?'Carregando brasa':'Carregando raio'),
  left:ratio(a.held-.7,chargeTime-.7)}
 if(p.action?.charge)return {skill:'heavy',name:p.action.charged?'Solte agora':'Carregando',left:p.action.charge}
 if(p.aftershock&&p.y===0)return {skill:'heavy',name:p.aftershock.power.name,left:ratio(p.aftershock.left,followTime)}
 const f=p.airTarget
 if(f?.hp>0&&f.air&&p.action?.move!=='dive')return f.cuts>=1?
  {skill:'heavy',name:'Queda da maré',left:ratio(f.air,.8)}:
  {skill:'light',name:'Corte suspenso',left:ratio(f.air,1)}
 if(p.riposte>0)return {skill:'light',name:'Resposta do Eco',left:ratio(p.riposte,.75)}
 if(p.lights===2&&p.chainTime>0)return {skill:'heavy',name:'Maré circular',left:ratio(p.chainTime,.98)}
 return null
}

export function affinityLabel(f,a){
 if(a?.element&&a.charge){
  const match=affinity(f,a.hammer)
  if(match>0)return a.hammer?'Fraco a fogo':'Fraco a raio'
  if(match<0)return a.hammer?'Resiste a fogo':'Resiste a raio'
 }
 return f.status?(f.status.fire?'Em chamas':'Eletrizado'):''
}
export function impactLabel(fx){
 if(fx.kind==='surge')return {text:'−'+Math.ceil(fx.other.loss),tone:'surge'}
 if(fx.kind==='burn')return {text:'−'+Math.ceil(fx.other.loss),tone:'burn'}
 if(fx.kind==='parry')return {text:'Aparou!',tone:'parry'}
 if(fx.kind!=='hit'||!(fx.other?.loss>0))return null
 const loss=fx.other.loss
 const amount=loss<1?'<1':String(Math.round(loss))
 if(fx.other.duet)return {text:'Dueto + '+amount,tone:'echo'}
 return {text:amount,tone:fx.other.finish?'execution':fx.other.echo?'echo':fx.k>1?'heavy':'light'}
}

// Oito impactos bastam até para a arena de treino. Reutilize os mesmos nós
// e reprojete o ponto no mundo enquanto a câmera acompanha o jogador.
export function impactPool(nodes){
 let cursor=0
 const slots=Array.from(nodes,node=>({node,life:0}))
 function clear(){
  for(const slot of slots){slot.life=0;slot.node.hidden=true}
 }
 function add(fx){
  const label=impactLabel(fx)
  if(!label)return
  const slot=slots[cursor++%slots.length]
  slot.life=.65
  slot.x=fx.x;slot.s=fx.s
  slot.height=(fx.y||0)+(fx.kind==='parry'?2.8:fx.other.giant?3.4:1.6)
  slot.node.textContent=label.text
  slot.node.className=label.tone
 }
 function draw(view,dt){
  for(const slot of slots){
   if(slot.life<=0)continue
   const node=slot.node
   slot.life-=dt
   if(slot.life<=0){node.hidden=true;continue}
   const pos=view.screen(slot,slot.height)
   node.hidden=!pos.visible||pos.y<14||pos.y>100||pos.x<0||pos.x>100
   if(node.hidden)continue
   const age=1-slot.life/.65
   node.style.left=pos.x+'%'
   node.style.top=pos.y+'%'
   node.style.opacity=Math.min(1,slot.life*5)
   node.style.transform=view.reduced?'translate(-50%,-50%)':
    'translate(-50%,calc(-50% - '+age*32+'px)) scale('+(1+Math.max(0,.34-age*2))+')'
  }
 }
 return {add,draw,clear}
}
