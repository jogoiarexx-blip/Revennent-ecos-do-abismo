import {weaponTone} from './combat.js'
import {CylinderGeometry,IcosahedronGeometry,TorusGeometry} from '../../vendor/three/three.module.js'

// As primitivas de cada peça são reduzidas antes de unir a malha. Conservamos
// o raio, o arco e as proporções dos cones, inclusive em armas assimétricas.
const simple=new WeakMap()
export function compactShape(g){
 if(simple.has(g))return simple.get(g)
 const p=g.parameters
 let result=g
 if(g.type==='IcosahedronGeometry'&&p.detail>0)
  result=new IcosahedronGeometry(p.radius,p.detail-1)
 if(g.type==='CylinderGeometry'&&p.radialSegments>6)
  result=new CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,6)
 if(g.type==='TorusGeometry')
  result=new TorusGeometry(p.radius,p.tube,3,Math.max(5,Math.ceil(p.tubularSegments*.55)),p.arc)
 simple.set(g,result)
 return result
}

// O eixo mais longo da sombra segue a luz do capítulo, mesmo quando o
// personagem gira. A sombra real do WebGL já faz essa projeção no modo alto.
const angle=Math.atan2(8,9)
export function groundShadow(mesh,yaw,width,depth,height,project){
 const lift=Math.min(1,height*.58)
 const x=project?.34+height*.36:0,z=x*8/9
 mesh.position.x=Math.cos(yaw)*x-Math.sin(yaw)*z
 mesh.position.z=Math.sin(yaw)*x+Math.cos(yaw)*z
 mesh.rotation.z=project?-yaw-angle:0
 mesh.scale.set(width+(project?.74:0)+.42*lift,depth+.34*lift,1)
}

// Uma só luz móvel acompanha a arma. A força vem da distância ao instante
// de contato e diminui antes de a arma voltar ao repouso.
export function weaponLight(light,p,echo,time,reduced,model){
 const a=p.action
 let power=p.rage?5:echo.rec?3.7+(reduced?0:Math.sin(time*8)):.36
 light.position.set(p.x,p.y+1.02,-p.s+.4)
 light.color.setHex(p.rage?0xff8833:0x55fff4)
 if(!a||reduced)return power
 const heavy=a.hammer||a.type==='heavy'&&a.move!=='sweep'
 const charge=Math.max(0,1-Math.abs(a.t-a.impact)/(heavy?.24:.16))
 const u=charge*charge*(3-2*charge)
 // A pose já foi calculada neste quadro. A luz usa a cabeça do martelo
 // ou o Elo da mão ativa, inclusive ao girar, saltar e atacar de lado.
 const tip=a.hammer?model.maul:model.tips[p.chain%2?0:1]
 const wind=a.charge||(a.charged&&a.t<a.impact?1-u:0)
 if(u>0||wind>0){
  tip.getWorldPosition(light.position)
  light.position.y=Math.max(.39,light.position.y)
 }
 const flame=a.hammer||a.move==='vortex'
 const tone=weaponTone(p.gear,flame)
 if(tone.tier)light.color.setHex(tone.light)
 else if(a.infused||a.follow)light.color.setHex(flame?0xff6828:0x59caff)
 else if(!p.rage){
  const classic=heavy&&!a.hammer&&!(p.gear?.elos>1)
  light.color.setHex(classic?0xffb653:weaponTone(p.gear,a.hammer).light)
 }
 if(wind)power=Math.max(power,.36+5.39*wind)
 return Math.max(power,.36+u*(a.charged?6.8:heavy?5:3.9))
}
