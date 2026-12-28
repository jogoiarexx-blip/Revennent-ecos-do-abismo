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
 if(v.bolt){
  const r=.052*Math.min(1,v.life*9)
  m.scale.set(r,v.bolt,r)
  return
 }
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
 if(v.debris){
  const size=(v.debris==='crack'?.052:.097)*Math.min(1,v.life*6)
  if(p.y<.042){p.y=.042;v.vx=v.vy=v.vz=0}
  else{m.rotation.x+=dt*9;m.rotation.z+=dt*v.vx*6}
  m.scale.set(size*.72,size*(v.debris==='pot'?1.13:1.95),size*.41)
  return
 }
 const r=(.13*v.life+.017)*Math.min(1,v.life*21)
 if(v.streak){
  m.scale.set(r*.52,r*3.49,r*.52)
  m.quaternion.setFromUnitVectors(up,velocity.set(v.vx,v.vy,v.vz).normalize())
 }else m.scale.setScalar(r)
}

// Os fragmentos ocupam os mesmos espaços das faíscas de combate. O crédito
// é imediato na simulação, mesmo se a partida terminar durante a animação.
export function launchFragment(v,source,index,count,tail=false){
 v.bolt=0;v.collect=true
 v.streak=v.rebound=v.debris=false
 v.prize=!!source.other?.rare||source.other?.fragments>=100
 v.total=.63+.055*index
 v.lag=tail?.043:0
 v.life=v.total+v.lag
 v.startX=source.x;v.startY=(source.y||0)+.78;v.startZ=-source.s
 v.phase=index*2*Math.PI/count
 v.m.position.set(v.startX,v.startY,v.startZ)
}

export function collectFragment(v,dt,hero,up,axis){
 const {m}=v
 v.life=Math.max(0,v.life-dt)
 m.visible=v.life>0
 if(!m.visible){v.collect=false;return !v.lag}
 if(v.life>v.total){m.visible=false;return false}
 const t=Math.max(0,1-v.life/v.total),arc=Math.sin(Math.PI*t)
 // Primeiro separam-se da fonte, depois fecham a espiral sobre o peito.
 const phase=v.phase+(v.prize?-1:1)*(2.4*t+3*t*t)
 const u=t*t*(3-2*t),radius=arc*((v.prize?1.46:1.08)-.62*t)
 const x=v.startX+(hero.x-v.startX)*u+Math.cos(phase)*radius
 const y=v.startY+(hero.y+1.18-v.startY)*u+arc*(1.28+.29*Math.cos(v.phase))
 const z=v.startZ+(-hero.s-v.startZ)*u+Math.sin(phase)*radius
 const pos=m.position
 if(dt>0)m.quaternion.setFromUnitVectors(up,axis.set(x-pos.x,y-pos.y,z-pos.z).normalize())
 pos.set(x,y,z)
 const r=(v.lag?.04:(v.prize?.116:.087)+.025*arc)*Math.min(1,10*(1-t))
 m.scale.set(r,r*(v.lag?3.8:1.23+u),r)
}
