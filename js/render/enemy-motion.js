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
  slot.side=f.ix%2?1:-1
  root.position.setFromMatrixPosition(rig.root.matrixWorld)
  slot.x=root.position.x;slot.z=root.position.z
  slot.push=hit?.finish&&!slot.giant?(hit.heavy?.58:1.18):0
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
   const tip=ease(u/.76),sink=ease((u-.35)/.65),motion=reduced?0:tip
   const roll=kind===2||kind===4||kind===6,spirit=kind===3||kind===8
   root.rotation.set(roll||spirit?0:motion*(giant?.56:1.42),
    yaw+motion*side*(spirit?2.8:.15),motion*side*(roll?1.65:.14),'YXZ')
   root.position.y=-(giant?2.4:.42)*sink+(spirit?.6:roll?.3:0)*motion
   if(slot.push&&!reduced){
    const travel=slot.push*(1-(1-u)**3)
    root.position.x=slot.x+Math.sin(slot.dir)*travel
    root.position.z=slot.z-Math.cos(slot.dir)*travel
    root.position.y+=slot.push*.28*4*u*(1-u)
   }
   root.scale.setScalar(1-.98*sink)
   if(giant)root.scale.y*=1-.47*tip
  }
 }
}
