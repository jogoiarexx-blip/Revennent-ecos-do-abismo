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
