// Tempos em segundos de simulação. A câmera lenta preserva os passos de 1/60 s.
export const windowTime=.68
export const perfect=p=>p.dodge>=.35-1e-8&&p.dodge<.52
export function timeScale(p,enabled){
 if(!enabled||!p.reflex)return 1
 const age=windowTime-p.reflex
 return .4+.6*Math.max(0,Math.min(1,(age-.18)/.1))
}
export function openReflex(g,source){
 const p=g.p
 if(!perfect(p)||p.reflex||p.inv>0||g.done||!source)return
 g.records?.record(g,'dodge')
 p.reflex=windowTime
 p.attacker=source.hp>0?source:null
 p.riposte=0
 g.queue={}
 g.pulse('echo',p)
 g.emit('sound','ready')
}
export function closeReflex(p){
 p.reflex=0
 p.attacker=null
}
export function counterStrike(p,heavy,distance){
 const a=p.action
 // O ataque leve usa o primeiro golpe da sequência mesmo após um combo.
 a.damage*=heavy?1.35:2.5
 Object.assign(a,heavy?
  {move:'vortex',len:.69,impact:.26,reach:5.6}:
  {move:'pierce',len:.41,impact:.12,reach:Math.min(6.4,Math.max(1.3,distance))})
 p.inv=Math.max(p.inv,a.impact+.05)
 p.dodge=p.lights=p.chainTime=0
 closeReflex(p)
}
