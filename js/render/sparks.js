import {InstancedMesh,MeshBasicMaterial,DynamicDrawUsage,Color} from '../../vendor/three/three.module.js'

// As transformações são calculadas pela mesma simulação nos dois renderizadores.
// No WebGL, somente a faixa ocupada do buffer é enviada para a placa de vídeo.
export function sparkBatch(particles){
 const mesh=new InstancedMesh(particles[0].m.geometry,new MeshBasicMaterial(),particles.length)
 const tint=new Color()
 mesh.count=0
 mesh.visible=false
 mesh.frustumCulled=false
 mesh.setColorAt(0,tint)
 mesh.instanceMatrix.setUsage(DynamicDrawUsage)
 mesh.instanceColor.setUsage(DynamicDrawUsage)
 function upload(attr,n){
  attr.clearUpdateRanges()
  attr.addUpdateRange(0,n*attr.itemSize)
  attr.needsUpdate=true
 }
 function sync(){
  let n=0
  for(const v of particles){
   if(!v.m.visible)continue
   v.m.updateMatrix()
   mesh.setMatrixAt(n,v.m.matrix)
   tint.copy(v.m.material.color)
   if(v.streak)tint.multiplyScalar(.35+.65*Math.min(1,v.life*8))
   mesh.setColorAt(n++,tint)
  }
  mesh.count=n
  mesh.visible=n>0
  if(n){
   upload(mesh.instanceMatrix,n)
   upload(mesh.instanceColor,n)
  }
 }
 return {mesh,sync}
}

// Setores de brasa e lascas seguem trajetórias diferentes, sem novos objetos.
// A integração da gravidade usa o tempo real entre quadros.
export function advanceSpark(v,dt,up,velocity){
 const m=v.m
 v.life=Math.max(0,v.life-dt)
 m.visible=v.life>0
 if(!m.visible)return
 const p=m.position
 if(v.curl){
  const a=v.curl*dt,c=Math.cos(a),s=Math.sin(a),x=v.vx
  v.vx=c*x-s*v.vz
  v.vz=s*x+c*v.vz
 }
 p.x+=v.vx*dt;p.z+=v.vz*dt
 p.y+=dt*(v.vy-.5*v.gravity*dt);v.vy-=dt*v.gravity
 if(v.rebound&&p.y<.048&&v.vy<0){
  p.y=.048;v.vy*=-.38;v.vx*=.71;v.vz*=.71;v.rebound=false
 }
 const r=(.13*v.life+.017)*Math.min(1,v.life*21)
 if(v.streak){
  m.scale.set(r*.52,r*3.49,r*.52)
  m.quaternion.setFromUnitVectors(up,velocity.set(v.vx,v.vy,v.vz).normalize())
 }else m.scale.setScalar(r)
}
