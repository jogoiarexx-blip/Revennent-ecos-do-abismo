import {Group,Mesh,Matrix4} from '../../vendor/three/three.module.js'
import {ease} from '../game/motion.js'

// O modelo de um inimigo pode ser reutilizado por outro já no próximo quadro.
const rigs=new WeakMap()
export function track(f,root,extra){
 if(rigs.get(f)?.root!==root)rigs.set(f,{root,extra})
}
export function recoil(f){
 return ease((f?.flash||0)/.14)
}

// Guarda a pose em coordenadas locais. Geometrias e materiais continuam
// compartilhados com os personagens vivos, inclusive no modo compatível.
export class Defeats{
 constructor(scene){
  this.scene=scene
  this.pool=[]
  this.inverse=new Matrix4()
 }
 get bossFalling(){
  return this.pool.some(slot=>slot.giant&&slot.root.parent)
 }
 reset(){
  for(const slot of this.pool)slot.root.removeFromParent()
 }
 capture(f,hit){
  const rig=rigs.get(f)
  if(!rig?.root.visible)return
  rigs.delete(f)
  let slot=this.pool.find(o=>!o.root.parent)
  if(!slot){
   if(this.pool.length<4){
    slot={root:new Group()}
    this.pool.push(slot)
   }else slot=this.pool.reduce((a,b)=>a.age/a.duration>b.age/b.duration?a:b)
  }
  const {root}=slot
  slot.age=0
  slot.giant=!!f.phase
  slot.duration=slot.giant?.78:.52
  slot.kind=f.kind
  slot.yaw=rig.root.rotation.y
  slot.side=f.hitSide||(f.ix%2?1:-1)
  slot.heavy=!!hit?.heavy
  slot.elite=!!f.elite
  root.position.setFromMatrixPosition(rig.root.matrixWorld)
  slot.x=root.position.x;slot.z=root.position.z
  slot.push=hit?.finish&&!slot.giant?(hit.heavy?.58:1.18):0
  slot.style=!slot.push?null:hit.hammer?'hammer':hit.sky?'sky':hit.heavy?'rupture':'cut'
  slot.dir=hit?.dir??0
  root.position.y=0
  root.rotation.set(0,slot.yaw,0,'YXZ')
  root.scale.setScalar(1)
  root.updateMatrix()
  this.inverse.copy(root.matrix).invert()
  let count=0
  const copy=m=>{
   if(!m.isMesh||m.material.transparent||m.material.map)return
   const material=m.userData.finish||m.userData.coat||m.material
   let part=root.children[count++]
   if(!part){
    part=new Mesh(m.geometry,material)
    part.matrixAutoUpdate=false
    root.add(part)
   }
   part.visible=true
   part.geometry=m.geometry
   part.material=material
   part.matrix.multiplyMatrices(this.inverse,m.matrixWorld)
   // Só os adornos rígidos se soltam. As demais peças conservam a pose.
   part.userData.detach=m.userData.detach||0
   if(part.userData.detach){
    part.userData.base??=new Matrix4()
    part.userData.base.copy(part.matrix)
   }
   part.matrixWorldNeedsUpdate=true
  }
  rig.root.traverseVisible(copy)
  rig.extra?.traverseVisible(copy)
  for(let i=count;i<root.children.length;i++)root.children[i].visible=false
  if(!root.parent)this.scene.add(root)
 }
 step(dt,reduced){
  for(const slot of this.pool){
   const {root,kind,giant,side,yaw}=slot
   if(!root.parent)continue
   slot.age+=dt
   const u=slot.age/slot.duration
   if(u>=1){root.removeFromParent();continue}
   const tip=ease(u/.76),sink=ease((u-.35)/.65)
   const collapse=ease((u-.16)/.63),brace=Math.sin(Math.PI*ease(u/.42))
   const motion=reduced?0:giant?collapse:tip
   const tilt=reduced?0:brace*(slot.heavy?.19:.1)
   const roll=kind===2||kind===4||kind===6,spirit=kind===3||kind===8
   root.rotation.set(roll||spirit?0:motion*(giant?.56:1.42)-tilt,
    yaw+motion*side*(spirit?2.8:.15),side*(motion*(roll?1.65:slot.elite?.39:.14)+tilt),'YXZ')
   root.position.y=-(giant?2.4:.42)*sink+(spirit?.6:roll?.3:0)*motion
   root.position.x=slot.x;root.position.z=slot.z
   if(!reduced&&!roll&&!spirit)root.position.y-=brace*(giant?.38:.12)
   if(slot.push&&!reduced){
    const travel=slot.push*(1-(1-u)**3)
    root.position.x=slot.x+Math.sin(slot.dir)*travel
    root.position.z=slot.z-Math.cos(slot.dir)*travel
    // O martelo comprime o alvo, a corrente o ergue e o corte o gira.
    const arc=4*u*(1-u)
    if(slot.style==='hammer'){
     root.position.y-=.24*brace
     root.rotation.x+=.42*brace
    }else if(slot.style==='sky'){
     root.position.y-=.28*brace
     root.rotation.z+=side*.51*tip
    }else if(slot.style==='rupture'){
     root.position.y+=.51*arc
     root.rotation.x-=.32*arc
    }else{
     root.position.y+=.27*arc
     root.rotation.y+=side*.94*tip
    }
   }
   root.scale.setScalar(1-.98*sink)
   if(giant)root.scale.y*=1-.47*tip
   for(const part of root.children){
    const d=part.userData.detach
    if(!part.visible||!d)continue
    const flight=reduced?0:ease((u-.08)/.68)
    const matrix=part.matrix.copy(part.userData.base)
    if(flight){
     matrix.makeRotationZ(d*flight*2.3)
     matrix.multiplyMatrices(part.userData.base,matrix)
     matrix.elements[12]+=d*flight*(giant?2.5:1.16)
     matrix.elements[13]+=flight*(1-1.9*flight)
     matrix.elements[14]+=flight*(giant?1.1:.54)
    }
    part.matrixWorldNeedsUpdate=true
   }
  }
 }
}
