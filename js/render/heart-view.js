import {recoil} from './enemy-motion.js'
import {ease} from '../game/motion.js'
import {width,plate,receiver,sanctuary,core,memoryPlate,boat,gallery,sockets,secrets,gaps} from '../game/heart.js'
const {PI,sin,cos,abs}=Math
const gold=0xf2ba58,ink=0x1d1828,bronze=0x965534,ivory=0xffe2ae
export function createHeart(view,kit){
 const {group,box,paver,ball,cyl,tor,batch,disc,emblem,flare,warning,arcMat,glow,fire,bright,angry}=kit
 const root=group(view.scene),parts=[],arches=[]
 for(let start=0;start<160;start+=8){
  const floor=group(root),trim=group(root)
  for(let s=start;s<start+8;s++){
   if(s>=66&&s<100)continue
   const w=s===100?4:width(s),z=-s-.5
   const gap=gaps.find(v=>s===v.s||s===v.s-1)
   if(gap){
    box(trim,gold,gap.x,-.13,z,2.36,.25,1)
    for(const k of [-1,1])box(trim,ivory,gap.x+k*1.1,.01,z,.1,.05,1)
    continue
   }
   box(floor,ink,0,-.85,z,w*2,1.4,1)
   for(let x=-w;x<w;x+=2)paver(floor,(x+s)%3?0x504757:0x3f384a,x+1,-.09,z,1.98,.18,.98,'heart',w-abs(x+1))
   for(const k of [-1,1]){
    box(trim,gold,k*(w-.23),.04,z,.18,.12,1)
    box(trim,bronze,k*1.64,.01,z,.076,.03,1)
   }
   if(s%4===0)box(trim,gold,0,.016,z,.52,.033,.52).rotation.y=PI/4
  }
  if(!floor.children.length){floor.removeFromParent();trim.removeFromParent();continue}
  batch(floor,view.stoneMat,true);batch(trim,undefined,true);parts.push({floor,trim,start})
 }
 // Costelas inclinadas e anéis concêntricos em torno do eixo da máquina.
 for(const s of [5,11,18,22,29,37,43,50,58,64,72,82,92,99,106,118,134,150]){
  const frame=group(root,0,0,-s),w=width(s)+.9
  for(const k of [-1,1]){
   const x=k*w
   cyl(frame,ink,x,1,0,.76,1.4,13,7)
   for(const y of [.4,1.1,5.5,7])cyl(frame,gold,x,y,0,1.22,1.22,.24,8)
   for(let i=0;i<3;i++){
    const rib=group(frame,x,5+i*.86,-i*.76)
    rib.rotation.z=k*(.48+i*.21)
    cyl(rib,i===1?gold:bronze,0,w*.39,0,.1,.78,w*.78,6)
   }
   for(let j=1;j<=3;j++){
    const h=5+4*sin(j*4+s)
    cyl(frame,ink,x+k*j*3,h-7,-2,.85,1.4,14,5)
    cyl(frame,gold,x+k*j*3,h,-2,.05,.93,2,5)
    box(frame,0xe99f53,x+k*j*3,h-2.22,-1.16,.18,3.8,.21)
    box(frame,bronze,x+k*j*3,h-4.18,-1.1,.61,.61,.19).rotation.z=PI/4
   }
   // Adornos de bronze, suspensos entre as nervuras da máquina.
   for(let j=0;j<3;j++){
    box(frame,bronze,x+k*(2+j*1.42),3.71+sin(s+j),-.7,.052,6+j,.052)
    const r=.24+.12*j
    box(frame,gold,x+k*(2+j*1.42),.71+sin(s+j)-j*.5,-.7,r,r,r).rotation.z=PI/4
   }
   emblem(frame,x,3,1,.84,gold)
  }
  if(s===22||s===43||s===64||s===150){
   tor(frame,bronze,0,0,0,w-.4,.085,PI)
   tor(frame,gold,0,0,.4,w-1,.02,PI)
  }
  batch(frame,undefined,true);arches.push({frame,s})
 }
 const arena=group(root,0,0,-core.s)
 cyl(arena,0x49394a,0,-1,0,18,17.3,2,64)
 for(const r of [2,3,8,8.3,13,17.7])disc(arena,gold,0,.023,0,r,1-.09/r)
 for(let i=0;i<24;i++){
  const arm=group(arena);arm.rotation.y=i*PI/12
  box(arm,i%3?bronze:gold,0,.026,10,.06,.032,15)
  box(arm,gold,0,.03,15,.57,.04,.57).rotation.y=PI/4
 }
 batch(arena,view.stoneMat,true)
 const gates=[20,42,59].map(s=>{
  const node=group(root,0,0,-s)
  for(let i=-width(s);i<=width(s);i++)cyl(node,bronze,i,2,0,.08,.19,4,5)
  box(node,gold,0,2,0,width(s)*2,.18,.18)
  emblem(node,0,2,.3,1.26,gold);batch(node)
  return node
 })
 const pads=[plate,receiver,...gallery,...sockets,sanctuary,memoryPlate,...secrets].map(o=>{
  const node=group(root,o.x,0,-o.s),blue=o===plate||o===memoryPlate
  const r=blue?1.7:1.33
  disc(node,ink,0,.056,0,r)
  const rim=disc(node,blue?glow:fire,0,.074,0,r,.88)
  const sign=group(node,0,1.6,0)
  if(blue)box(node,glow,0,.09,0,.9,.04,.9).rotation.y=PI/4
  else{
   cyl(node,bronze,0,.35,0,.44,.71,.67,8)
   cyl(node,gold,0,.71,0,.55,.52,.12,8)
   if(o.skill==='pull'){
    for(const k of [-1,1])tor(sign,fire,k*.21,k*.21,0,.35,.18)
   }else if(o.skill==='veil'){
    tor(sign,glow,0,0,0,.75,.1).scale.y=.38;ball(sign,glow,0,0,0,.22)
   }else if(o.skill==='ash'){
    for(const k of [-1,0,1])cyl(sign,angry,k*.3,0,0,.02,.2,1.22-abs(k)*.43,5)
   }else emblem(sign,0,0,0,.64,fire)
   flare(sign,0,0,0,2.65,o.skill==='veil'?0x55ffff:0xffb036)
  }
  return {node,rim,sign,o,blue}
 })
 const axis=group(root,0,0,-core.s),heart=group(axis,0,3,0)
 const seed=ball(heart,fire,0,0,0,1.45,1.78,1.45,2)
 const corona=flare(heart,0,0,0,7)
 const rings=[0,1,2].map(i=>tor(heart,i===1?bronze:gold,0,0,0,2.12+i*.33,.043))
 const faces=[]
 for(let i=0;i<6;i++){
  const face=group(heart)
  ball(face,ivory,0,0,0,.57,.78,.35,1)
  for(const k of [-1,1])box(face,ink,k*.23,.09,.3,.26,.086,.07).rotation.z=k*.31
  for(const d of [-1,1]){
   box(face,gold,d*.31,-.21,.26,.085,.51,.103).rotation.z=-d*.47
   cyl(face,bronze,d*.34,.62,0,.018,.151,.73,5).rotation.z=-d*.51
  }
  box(face,ink,0,-.32,.29,.12,.27,.09)
  cyl(face,gold,0,.84,0,.04,.35,.7,5)
  for(const d of [-1,1])box(face,gold,d*.17,.28,.295,.33,.052,.083).rotation.z=d*.52
  batch(face);faces.push(face)
 }
 const palm=group(root)
 ball(palm,gold,0,0,0,1.3,.48,1.3)
 for(let i=-2;i<=2;i++)box(palm,ivory,i*.48,-.49,1,.36,1.32,1.25).rotation.x=.39
 batch(palm)
 const hand=warning(root,3),shade=warning(axis,8,PI),crush=warning(axis,18,1.5*PI),safe=warning(axis,18,PI/2)
 safe.children[0].material.color.setHex(0xffdf50);safe.children[1].children[0].material.color.setHex(0xffed84)
 const phantom=group(shade,0,0,-2.5)
 cyl(phantom,ink,0,1,0,.46,.63,2);ball(phantom,ink,0,2.34,0,.49)
 box(phantom,angry,0,2.32,-.42,.57,.085,.08)
 box(phantom,gold,.81,2.4,0,.18,3,.22).rotation.z=-.42
 batch(phantom)
 const ray=group(axis)
 box(ray,arcMat(0xff431b,.55),0,.08,-9,2.2,.05,18)
 box(ray,fire,0,.13,-9,.09,.08,18)
 const waves=[0,1].map(()=>disc(axis,angry,0,.14,0,1,.9))
 const ferry=group(root,0,0,-boat.s)
 cyl(ferry,ink,0,-.23,-2,3.48,2.46,1.43,10).scale.z=2.62
 for(let j=0;j<9;j++)box(ferry,j%2?bronze:0xad7340,0,.46,-.48*j,6,.12,.46)
 for(const k of [-1,1]){
  box(ferry,bronze,k*2.88,.81,-2.11,.23,.66,4.7)
  box(ferry,gold,k*2.88,1.15,-2.11,.24,.09,4.8)
  box(ferry,ink,k*2.4,1.65,-2.7,.14,2.72,.14)
  box(ferry,gold,k*2.4,3,-2.7,.52,.1,.52)
  box(ferry,ivory,k*2.4,2.66,-2.7,.38,.53,.38)
 }
 cyl(ferry,ink,0,3.4,-3,.07,.14,6,8)
 for(let j=0;j<8;j++){
  const w=3.3-j*.34
  box(ferry,0xd29851,w*.51+.08,3.31+j*.38,-3+.12*sin(j),w,.392,.1)
 }
 for(let j=0;j<18;j++){
  const k=j%2?1:-1,h=1.7+1.5*cos(j*13.6)
  box(ferry,ink,k*(4+j*1.54),h-2,-24+sin(j)*5,2.4,2*h+2,2.4)
  cyl(ferry,bronze,k*(4+j*1.54),2*h,-24+sin(j)*5,.08,1.78,2,4).rotation.y=PI/4
  box(ferry,ivory,k*(4+j*1.54),2*h-1.8,-22.75+sin(j)*5,.3,.6,.1)
 }
 for(const k of [-1,1])box(ferry,gold,k*3,.48,-1,.2,.65,3)
 cyl(ferry,0x287678,0,1.32,0,.32,.53,1.64)
 ball(ferry,0x9e5841,0,2.39,0,.29,.36,.31,1)
 ball(ferry,ink,0,2.58,-.08,.36,.27,.34)
 box(ferry,gold,0,1.84,0,.92,.16,.58)
 for(const k of [-1,1])box(ferry,0x287678,k*.43,1.63,0,.19,.91,.24).rotation.z=k*.26
 batch(ferry)
 for(const k of [-1,1])flare(ferry,k*2.4,2.66,-2.4,3)
 let lastBattle=null
 return {root,show(g,t){
  const c=g.stage,s=g.p.s,b=g.boss,wind=b?.state==='wind'?b.type:''
  if(view.reduced)t=0
  for(const part of parts)part.floor.visible=part.trim.visible=part.start>s-25&&part.start<s+39
  for(const a of arches)a.frame.visible=a.s>s-2&&a.s<s+39
  ferry.visible=s>119
  arena.visible=s>27&&s<120;axis.visible=s>40&&s<103
  gates[0].visible=!g.dual||g.stage===30&&g.foes.length>0
  gates[1].visible=g.links!==7||g.stage===31&&g.foes.length>0
  gates[2].visible=g.stage===32&&g.foes.length>0
  for(const {node,sign,o,rim,blue} of pads){
   node.visible=blue?(o===plate?g.pressure:!!b):o===receiver?g.pressure:o===sanctuary?c===33:
    secrets.includes(o)?c===30+secrets.indexOf(o)&&(c===30?g.dual:g.links===7)&&!(g.relics&(1<<secrets.indexOf(o))):
    gallery.includes(o)?c===31:!!b&&b.phase===1
   if(!node.visible)continue
   sign.visible=!((b?b.mask:g.links)&o.bit)
   sign.position.y=1.66+.13*sin(t*3+o.x)
   rim.material=blue?(g.heldAt(o)?fire:glow):sign.visible?fire:glow
  }
  if(c===34)lastBattle=g
  else if(c!==35)lastBattle=null
  const released=c===35&&lastBattle===g&&!view.reduced
  const settle=c===35?(released?ease(g.elapsed/1.12):1):0
  const burst=released?sin(PI*settle):0
  const shock=recoil(b),charge=wind?ease(1-b.t/b.period):0
  heart.position.y=(3.1+.24*sin(t*2))*(1-settle)+1.45*settle
  const size=s>core.s+1&&abs(g.p.x)<3?.48:1+.055*sin(t*4)
  heart.scale.setScalar(size*(1-settle)+.53*settle-.11*shock+.13*charge)
  seed.material=b?.flash>0?bright:b?.state==='weak'||c===35?glow:wind==='crush'?angry:fire
  corona.visible=!wind
  rings.forEach((m,i)=>{
   m.rotation.set(t*.4+i+charge,t*.56+i*1.9+burst*(i-1),t*.12+.33*shock*(b?.hitSide||1))
   m.scale.setScalar(1+.31*burst*(i+1)-.13*charge)
  })
  faces.forEach((m,i)=>{
   const a=i*PI/3+t*.38+settle*1.7,r=3.4+2*burst
   m.position.set(r*sin(a),sin(a*2+t)*.86+settle*7,r*cos(a))
   m.scale.setScalar(released?Math.max(.001,burst):1)
   m.rotation.y=a;m.visible=burst>.01||(!wind&&b?.phase===1&&!(b.mask&(1<<(i%3))))
  })
  hand.visible=palm.visible=wind==='hand'
  if(hand.visible){hand.position.set(b.aim.x,.09,-b.aim.s);palm.position.set(b.aim.x,.7+4*b.t,-b.aim.s)}
  ray.visible=wind==='ray';shade.visible=wind==='shade'
  ray.rotation.y=shade.rotation.y=-(b?.dir||0);shade.position.y=.1
  crush.visible=safe.visible=wind==='crush'
  if(crush.visible){safe.rotation.y=-b.safe;crush.rotation.y=PI-b.safe;crush.position.y=safe.position.y=.08}
  waves.forEach((m,i)=>{
   const r=b?.state==='rings'?b.rings[i]:wind==='wave'?2+i:0
   m.visible=r>0&&r<18
   if(m.visible)m.scale.setScalar(r+.5)
  })
 }}
}
