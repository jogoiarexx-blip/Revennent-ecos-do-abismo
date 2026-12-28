import {runes} from '../game/runes.js'
import {ease} from '../game/motion.js'

// O Ferreiro já envia o ponto de queda. Iram envia a posição de partida.
export function contact(info) {
 const {kind,k,other}=info
 let {x,s,y}=info
 if(kind==='smash'){
  const reach=other?.ground?0:other?.hammer?1.8:3.19
  x+=Math.sin(k)*reach
  s+=Math.cos(k)*reach
  y=-.58
 }else if(kind==='hit'&&other){
  if(other.giant){y=3.01;s-=1.81}
  else{x+=(other.x-x)*.09;s+=(other.s-s)*.09}
 }
 return {x,s,y}
}

export function trailStrength(a,power,heavy){
 const delta=a.t-a.impact
 const start=heavy?.083:.061,end=heavy?.205:.142
 return ease((delta+start)/.04)*ease((end-delta)/.074)*ease(power/.65)
}

export function cameraPulse(age,strength){
 if(age<=0||age>=.26)return 0
 return strength*ease(age/.055)*(1-ease((age-.055)/.205))
}

// O marco de dano pertence à simulação. A animação usa a mesma curva no Eco.
export function hammerPose(a,time=a.t){
 const dt=time-a.impact
 const rise=ease(time/(a.impact-.19))
 const fall=ease(1+dt/.19)
 const recover=ease((dt-.075)/(a.len-a.impact-.075))
 const bounce=Math.sin(Math.PI*ease(dt/.15))
 const grip=ease(time/.17)*(1-ease((dt-.24)/(a.len-a.impact-.24)))
 const swing=.22-.74*rise+2.32*fall-.16*bounce-.28*ease(dt/.14)
 return {grip,angle:swing,load:rise*(1-fall)*(1-recover),
  lift:.33*rise-.61*fall+.15*bounce+.21*recover+.18*ease(dt/.14),
  weight:fall*(1-recover),recover}
}

// Avanço no contato e retorno suave. A mira volta ao centro antes do próximo ataque.
export function recoil(age){
 if(age<=0||age>=.26)return 0
 return Math.sin(Math.PI*2*age/.26)*(1-ease(age/.26))
}

export function impactLight(kind,hammer,gear){
 if(kind==='hit'&&gear){
  const tone=weaponTone(gear,hammer)
  const rank=gear[hammer?'hammer':'elos']||1
  if(rank>1||tone.tier)return {power:3.1+.48*(rank-1)+.34*(tone.tier||0),color:tone.light}
 }
 if(kind==='parry')return {power:5.8,color:0x88ffff}
 if(kind==='smash'&&hammer)return {power:6.4,color:gear?.hammer>1||gear?.runes?.hammer?weaponTone(gear,true).light:0xffb75d}
 if(kind==='ash'||kind==='crush')return {power:5.2,color:0xff7729}
 if(kind==='hit')return {power:3.1,color:0xffd091}
 if(kind==='echo')return {power:3.6,color:0x63fff0}
}

// As cores são compartilhadas pelo retrato, pelo rastro e pela luz do golpe.
const links=[
 {core:0x36e6e7,edge:0xd9ffff,light:0x55fff4},
 {core:0x55a4ff,edge:0xbefaff,light:0x69baff},
 {core:0xb28bff,edge:0xffd7ff,light:0xc299ff},
 {core:0xffc263,edge:0xf2ffff,light:0xffda87}
]
const mauls=[
 {core:0xffcb73,edge:0x56ffef,light:0xffb653},
 {core:0xff763d,edge:0xffaa4c,light:0xff823e},
 {core:0xffe18a,edge:0xffe5a0,light:0xffdf78}
]
// Os perfis são criados uma vez. Retrato e combate consultam o mesmo encaixe.
const enamel={storm:0xeed6ff,tide:0xc5fff2,coal:0xffc19b,dawn:0xfff6bc}
const tones=Object.create(null)
for(const rune of runes){
 const core=parseInt(rune.color.slice(1),16)
 tones[rune.id]=[1,2].map(tier=>({core,edge:tier===2?0xfffcf0:enamel[rune.id],light:core,tier,key:'rune-II-'+rune.id}))
}
export function weaponSurge(a,tone,t,reduced){
 if(reduced||!tone.tier)return 0
 const charge=a?.charge||0
 const contact=a?ease(1-Math.abs(a.t-a.impact)/.14):0
 return (.045+.035*Math.sin(4*t)) * tone.tier+charge*.22+contact*.19*tone.tier
}
const spectral={core:0x6bffff,edge:0xd9ffff,light:0x63fff0}
export function weaponTone(gear,hammer,ghost=false){
 if(ghost)return spectral
 const pair=tones[gear?.runes?.[hammer?'hammer':'elos']]
 if(pair)return pair[gear.claims?.has(pair[0].key)?1:0]
 return hammer?mauls[gear?.hammer-1]||mauls[0]:links[gear?.elos-1]||links[0]
}

// Os dois arcos já existentes cruzam o alvo ou se espalham pelo chão.
export function finishArcs(group,kind,u,reduced,hammer=false,sky=false){
 const cut=kind==='sever'
 const spread=reduced?.48:ease(u/.82)
 group.scale.setScalar(cut?.66+1.28*spread:.65+2.48*spread)
 for(let j=0;j<2;j++){
  const m=group.children[j],side=j?1:-1
  // Corte em duas passadas, espiral dos Elos pesados ou onda concêntrica do Martelo.
  const progress=reduced?.48:ease((u-j*.115)/.72)
  m.position.y=cut?(sky?1.36-.95*progress:.74-.32*progress):.04+.025*j
  const twist=hammer?0:progress*.94
  m.rotation.set(cut?Math.PI/2:0,cut?0:j*Math.PI+twist,cut?side*(.46+.69*progress):0,'ZXY')
  const size=hammer&&j?.58+.29*progress:1
  m.scale.set(size,1,cut?.22+.13*progress:size)
  m.children[0].material.opacity=(1-u)**1.4*(reduced||!j?1:ease(u/.14))
 }
}
