import {chargeTime} from './elements.js'
// A carga segura a pose de preparação, sem atrasar o início do golpe curto.
const {min,max,hypot}=Math
const distance=(p,f)=>hypot(f.x-p.x,f.s-p.s)
export const launchable=f=>!!f&&f.hp>0&&!f.phase&&!f.armor&&f.kind!==5&&f.kind!==6
export const names={pierce:'Presa da maré',vortex:'Redemoinho',sweep:'Maré circular',sky:'Corte aéreo',riposte:'Resposta do Eco',
 rise:'Ascensão',flurry:'Corte suspenso',dive:'Queda da maré'}

export function holdStrike(a,held,dt,emit){
 if(!a.canCharge||a.hit||a.released)return false
 if(held&&a.held<1.4){
  a.held+=dt
  if(a.held>=.7&&!a.charged){
   a.charged=true
   emit('sound','ready')
  }
  if(a.element&&!a.infused&&a.held+1e-8>=chargeTime){
   a.infused=true
   emit('sound','duet')
  }
  if(a.t>=.18){
   a.charge=min(1,(a.held-.18)/.52)
   return true
  }
  return false
 }
 a.released=true
 a.charge=0
 if(a.charged)a.damage*=1.5
 return false
}

// A altura segue um arco com velocidade inicial contínua a cada novo contato.
// Um alvo recebe no máximo dois cortes antes da queda.
export function flight(g,dt){
 const p=g.p
 p.airTarget=null
 let nearest=4.25
 for(const f of g.foes){
  if(!f.air||f.hp<=0)continue
  f.air=max(0,f.air-dt)
  f.y=max(0,f.y+dt*(f.vy-9*dt))
  f.vy-=18*dt
  f.t=.3;f.mode='stun';f.knock=0;f.run=0
  if(!f.air||f.y<=0){
   f.y=f.air=f.vy=0
   f.t=.19
   continue
  }
  const d=distance(p,f)
  if(d<nearest){p.airTarget=f;nearest=d}
 }
}
export function airborneHit(g,f,a){
 const p=g.p
 if(!launchable(f))return
 if(a.move==='dive'&&f.air){
  f.air=f.vy=f.y=0
  f.knock=.2;f.t=.67
  if(f===p.airTarget)p.airTarget=null
  return
 }
 if(a.move==='flurry'&&f.air&&f.cuts<2){
  f.cuts++
  f.vy=Math.sqrt(max(0,36*(2.35-f.y)))
  f.air=(f.vy+Math.sqrt(f.vy*f.vy+36*f.y))/18
 }else if((a.move==='rise'||a.charged)&&!f.air){
  f.air=1;f.cuts=0;f.vy=9;f.y=0
  // Permite iniciar o próximo golpe ainda durante a recuperação do lançamento.
  a.len=min(a.len,a.impact+(a.hammer?.29:.18))
 }else return
 f.mode='stun';f.t=.3;f.knock=0;f.run=0;f.evadeTime=0
 if(!p.airTarget||distance(p,f)<distance(p,p.airTarget))p.airTarget=f
}

export function airAction(p,a,f,heavy){
 const dive=heavy||f.cuts>=2
 a.move=dive?'dive':'flurry'
 a.type=dive?'heavy':'light'
 a.impact=dive?.2:.135
 a.len=dive?.55:.3
 a.damage=(dive?44:12)*p.gear.damage*(p.rage?1.35:1)
 a.reach=max(1.2,distance(p,f))
 p.lights=0
 if(dive)p.vy=min(0,-p.y/a.impact+10*a.impact)
 else p.vy=Math.sqrt(max(0,40*(1.9-p.y)))
}
