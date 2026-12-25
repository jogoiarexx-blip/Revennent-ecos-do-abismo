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

export function bossStatus(g){
 const b=g.boss
 const attacks=b.voice?voice:b.archon?warnings:b.tree?roots:b.glass?calls:b.smith?signals:tide
 const name=b.voice?'Voz do Coração':b.archon?'Arconte Veyr':b.tree?'Mãe das Raízes':b.glass?'Leviatã de Vidro':b.smith?'Ferreiro sem Rosto':'Vigia das Marés'
 const hp=ratio(b.hp,b.max)
 const phase='Fase '+['','I','II','III'][b.phase]
 let state='idle',text='',progress=0
 if(g.crossing){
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
