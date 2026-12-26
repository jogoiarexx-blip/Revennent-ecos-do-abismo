import {Group} from '../../vendor/three/three.module.js'
import {nearby} from '../game/breakables.js'
import {altitude} from '../game/fortress.js'

// As três formas são montadas uma vez. Cada objeto visível usa uma só malha.
export function pottery(scene,{box,bud,cyl,tor,mesh,merged,normalMat}){
 const gold=0xfac472,green=0x208387,ink=0x123c45
 function emblem(p,y,z){
  bud(p,gold,0,y,z,.19,.24,.08)
  bud(p,0x7af9eb,0,y,z+.052,.105,.15,.06)
 }
 function vase(){
  const p=new Group()
  cyl(p,gold,0,.07,0,.29,.34,.14)
  cyl(p,green,0,.4,0,.49,.26,.56)
  cyl(p,ink,0,.75,0,.48,.49,.14)
  cyl(p,green,0,.93,0,.20,.48,.23)
  cyl(p,gold,0,.82,0,.49,.495,.055)
  cyl(p,ink,0,1.10,0,.235,.205,.14)
  cyl(p,gold,0,1.2,0,.29,.25,.09)
  cyl(p,0x0a171a,0,1.246,0,.221,.22,.01)
  for(const side of [-1,1])tor(p,gold,.38*side,.96,0,.172,.235,Math.PI*2,10).scale.y=.214
  emblem(p,.695,.476)
  return merged(p,normalMat).geometry
 }
 function crate(broken){
  const p=new Group()
  box(p,0x482719,0,.56,0,1.19,1.08,1.12)
  for(let i=-2;i<=2;i++){
   const wood=i%2?0x98512c:0xb66b37
   if(broken&&i===0)continue
   box(p,wood,.235*i,.56,.568,.22,1.04,.05).rotation.z=broken?i*.065:0
   box(p,wood,.235*i,1.11,0,.22,.056,1.12).rotation.x=broken?i*.087:0
  }
  for(const side of [-1,1]){
   box(p,0x694333,.505*side,.58,0,.124,1.16,1.22)
   box(p,0xd0924d,0,.57+side*.473,0,1.27,.14,1.25)
   for(const sign of [-1,1])bud(p,gold,sign*.51,.57+side*.47,.63,.061)
  }
  if(broken){
   for(const side of [-1,1])box(p,0xdb9552,.35*side,.53+side*.26,.65,.55,.14,.07).rotation.z=side>0?.98:.32
  }else box(p,0xc88146,0,.57,.644,1.32,.146,.07).rotation.z=.68
  emblem(p,.57,.68)
  return merged(p,normalMat).geometry
 }
 const forms={vase:vase(),crate:crate(false),broken:crate(true)}
 const slots=[0,1].map(()=>mesh(scene,forms.vase,normalMat,0,0,0))
 function show(g){
  const list=nearby(g)
  for(let i=0;i<slots.length;i++){
   const m=slots[i],o=list[i]
   m.visible=!!o&&o.s-g.p.s<24&&o.s-g.p.s> -8&&!g.arsenal.claims.has(o.key)
   if(!m.visible)continue
   m.geometry=forms[g.dented.has(o.key)?'broken':o.type]
   m.position.set(o.x,g.fortress?altitude(o.s)-altitude(g.p.s):0,-o.s)
   m.rotation.y=-Math.sign(o.x)*.28
  }
 }
 return {show,slots}
}
