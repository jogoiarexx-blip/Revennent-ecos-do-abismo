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
