import {Vector3,Quaternion,Matrix4} from '../../vendor/three/three.module.js'
import {hammerPose,weaponTone,weaponSurge} from './combat.js'
import {ease} from '../game/motion.js'

const down=new Vector3(0,-1,0)
const {sin,cos,PI,sqrt,max}=Math
// Dois segmentos de comprimento fixo. O cotovelo flexiona para fora do tronco.
function armSolver({arm,elbow},side){
 const unit=new Vector3(),bend=new Vector3(),fore=new Vector3()
 const upperQ=new Quaternion(),inverse=new Quaternion(),lowerQ=new Quaternion()
 const upper=.362,lower=.407
 return (hand,weight)=>{
  unit.subVectors(hand,arm.position)
  const distance=Math.min(upper+lower-.001,Math.max(.06,unit.length()))
  unit.normalize()
  const projection=(upper*upper-lower*lower+distance*distance)/(2*distance)
  bend.set(side,-.83,.15)
  bend.addScaledVector(unit,-bend.dot(unit)).normalize()
  bend.multiplyScalar(sqrt(max(0,upper*upper-projection*projection))).addScaledVector(unit,projection)
  fore.copy(unit).multiplyScalar(distance).sub(bend).normalize()
  upperQ.setFromUnitVectors(down,bend.normalize())
  lowerQ.setFromUnitVectors(down,fore).premultiply(inverse.copy(upperQ).invert())
  arm.quaternion.slerp(upperQ,weight)
  elbow.quaternion.slerp(lowerQ,weight)
 }
}

// Posições locais no peito. A empunhadura acompanha a esquiva e a inclinação.
export function animateMaul(m,arms,gem,inlay,ghost,trail){
 const world=new Matrix4()
 const solve=arms.map((a,j)=>armSolver(a,j?1:-1))
 const point=new Vector3(),rest=new Vector3(-.46,.54,.46),stowed=new Quaternion(),swing=new Quaternion()
 m.rotation.set(-.18,PI/2,.68)
 stowed.copy(m.quaternion)
 return (o,a,chest,w,t,reduced)=>{
  trail.strip.visible=false
  m.visible=!!o.hammer
  if(!m.visible)return
  rest.y=.54+.045*Math.abs(w)
  m.position.copy(rest);m.quaternion.copy(stowed)
  const tone=weaponTone(o.gear,true,ghost)
  if(inlay){
   inlay.visible=!!tone.tier
   if(inlay.visible){
    inlay.material.color.setHex(tone.core)
    inlay.scale.y=tone.tier===2?1.25:1
   }
  }
  const burning=a?.infused&&a.hammer&&!ghost
  m.scale.x=1+(ghost?0:.13*((o.gear?.hammer||1)-1))
  gem.material.color.setHex(tone.tier?tone.core:burning?0xff742e:tone.edge)
  trail.strip.material.color.setHex(burning&&!tone.tier?0xff4d16:tone.core)
  const size=ghost?.86:.86+.13*((o.gear?.hammer||1)-1)+weaponSurge(a?.hammer?a:null,tone,t,reduced)
  gem.scale.setScalar(size)
  if(!a?.hammer)return
  const {grip,load,weight,lift,angle,recover}=hammerPose(a)
  chest.rotation.x+=.16*load-.055*weight
  const u=ease(a.t/.22)*(1-ease((recover-.36)/.64))
  point.set(-.035,.36+lift+1.09*cos(angle),-.47-1.09*sin(angle))
  m.position.lerp(point,u)
  m.position.x-=.48*sin(PI*u)
  m.position.y+=.48*sin(PI*u)
  m.rotation.set(-angle,0,0)
  swing.copy(m.quaternion)
  m.quaternion.slerpQuaternions(stowed,swing,u)
  gem.scale.setScalar(size+(ghost?.45:1.5)*weight+(a.charge||0)*.84)
  const dt=a.t-a.impact
  // Distância do canto mais baixo da cabeça ao piso durante uma passada.
  // Corrige o cabo antes de resolver os braços, inclusive em uma finalização.
  if(dt>-.08&&dt<.24&&!o.dodge){
   chest.updateWorldMatrix(true,false);m.updateMatrix()
   const e=world.multiplyMatrices(chest.matrixWorld,m.matrix).elements
   const clearance=e[13]-.33*Math.abs(e[1])-.29*Math.abs(e[5])-.515*Math.abs(e[9])
   if(clearance<0)m.position.y-=clearance/max(.3,chest.matrixWorld.elements[5])
  }
  if(!reduced&&dt>-.17&&dt<.075){
   const strength=ease((dt+.17)/.105)*(1-ease((dt+.014)/.089))
   trail.strip.visible=true
   const rank=ghost?0:(o.gear?.hammer||1)-1
   trail.strip.material.opacity=(.52+.055*rank)*strength
   for(let j=0;j<=trail.segments;j++){
    const f=j/trail.segments,pose=hammerPose(a,a.t-.115*f)
    const h=.36+pose.lift+1.09*cos(pose.angle),z=-.47-1.09*sin(pose.angle)
    const span=(1-f*f)*.29*m.scale.x*(1+.11*(tone.tier||0)+.085*rank)
    // A ponta acompanha a cabeça já corrigida pelo piso.
    const y=h+(m.position.y-point.y)*(1-f)*(1-f)
    trail.attr.setXYZ(2*j,m.position.x-span,y,z)
    trail.attr.setXYZ(2*j+1,m.position.x+span,y,z)
   }
   trail.attr.needsUpdate=true
  }
  for(let j=0;j<2;j++){
   point.set(0,j?-1.23:-.95,0).applyQuaternion(m.quaternion).add(m.position)
   solve[j](point,grip)
  }
 }
}
