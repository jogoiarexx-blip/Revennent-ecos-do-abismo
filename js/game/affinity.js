import {upgraded} from './runes.js'
// 0 é neutro. Alvos metálicos conduzem o raio e resistem ao fogo.
// Mastins, cantores, asas e tecelãs têm a afinidade inversa.
const conductivity=[0,1,-1,-1,1,1,-1,1,-1]
export function affinity(f,fire){
 if(f.phase)return 0
 const value=conductivity[f.kind]||0
 return value&&fire?-value:value
}

// Apenas o bônus muda na carga. O dano físico e a projeção ficam intactos.
export function weaponDamage(g,f,src,damage){
 const a=src.action
 if(src!==g.p||!a?.contacts)return damage
 if(a.follow)return damage*(1+.2*affinity(f,a.move==='vortex'))
 return damage*(1.15+.1*affinity(f,a.hammer))
}

export function inflict(g,f,fire){
 if(f.hp<=0||f===g.boss||f.phase)return
 const strength=affinity(f,fire)
 if(strength<0)return
 const rune=g.arsenal?.runes?.[fire?'hammer':'elos']
 const enhanced=upgraded(g.arsenal,rune)
 const duration=fire?3:(strength?2.5:2)+(rune==='storm'?(enhanced?1:.6):0)
 // A última aplicação válida renova ou substitui o efeito, sem empilhar.
 f.status={fire,duration,left:duration,ticks:0,damage:(strength?6:4)+(rune==='coal'?(enhanced?4:2):0)}
 if(!fire)f.evadeTime=0
}

export function spreadDamage(g,f,fire,damage){
 const before=f.hp
 g.wound(f,damage*(1+.25*affinity(f,fire)),g.p,false,fire?.34:.55)
 if(f.hp<before)inflict(g,f,fire)
}

// A queimadura usa segundos de simulação, não o relógio da IA sob o Véu.
// Não reaplica recuo, interrupção, mana, dueto, combo ou pausa de impacto.
export function advanceStatus(g,dt){
 for(const f of g.foes){
  const state=f.status
  if(!state||f.hp<=0||g.p.action?.finish===f)continue
  state.left=Math.max(0,state.left-dt)
  if(state.fire){
   while(state.ticks<3&&state.duration-state.left+1e-8>=state.ticks+1){
    state.ticks++
    secondaryLoss(g,f,state.damage)
    if(!f.hp)break
   }
  }
  if(state.left<1e-8||!f.hp)f.status=null
 }
}


// Dano sem novo acerto físico, recuo ou ganho de essência.
function secondaryLoss(g,f,amount,kind='burn'){
 const loss=Math.min(f.hp,amount)
 f.hp-=loss
 g.emit('burn',{kind,x:f.x,s:f.s,y:f.y,other:{loss}})
 if(!f.hp){
  g.records?.record(g,'burnKill',{kind:f.kind})
  g.defeat(f,g.p,false,false)
 }
}

// O segundo golpe canaliza a runa da outra arma sobre um estado ainda ativo.
// Um único centro, mesmo quando o giro atinge mais de um alvo.
export function overload(g,hit,fire){
 const slots=g.arsenal.runes
 if(!slots?.elos||!slots.hammer)return
 for(const center of hit){
  if(!center.status||center.status.left<=0||center.phase||center===g.boss)continue
  if(fire!==undefined&&center.status.fire===fire)continue
  const radius=3.2
  g.pulse('overload',center,1,{radius})
  for(const f of g.foes){
   if(f.hp<=0||f.phase||f===g.boss||g.p.action?.finish===f)continue
   if(Math.hypot(f.x-center.x,f.s-center.s)<=radius)secondaryLoss(g,f,22,'surge')
  }
  return true
 }
}
