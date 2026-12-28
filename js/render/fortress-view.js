import {track,recoil} from './enemy-motion.js'
import {ease} from '../game/motion.js'
import {span,altitude,traps,guard,mirror,plate,lock,altar,radii} from '../game/fortress.js'
import {angle,dist} from '../game/game.js'

const {PI,sin,cos,abs,min,max}=Math
const ivory=0xeee2cc,gold=0xe4ae53,blood=0xad1732,ink=0x352938,steel=0x697486
export function createFortress(view,kit){
 const {group,box,paver,ball,cyl,tor,batch,disc,emblem,flare,shadow,warning,arcMat,glow,fire,hot,bright,angry}=kit
 const root=group(view.scene),terrain=group(root),sectors=[],towers=[]
 // A altura da escada é relativa aos pés de Iram. As arenas são planas.
 for(let start=0;start<96;start+=8){
  const floor=group(terrain),trim=group(terrain)
  for(let s=start;s<start+8;s++){
   const w=span(s),h=altitude(s),z=-s-.5
   box(floor,0x68525b,0,h-1.5,z,2*w,2.64,1)
   for(let x=-w;x<w;x+=2){
    paver(floor,(s+x)%3?0xd9caba:0xb9afb0,x+1,h-.1,z,1.985,.2,.984,'fortress',w-abs(x+1))
   }
   if(w<=6)box(trim,blood,0,h+.012,z,2.8,.025,.995)
   for(const k of [-1,1]){
    box(trim,gold,k*(w<=6?1.41:w-.8),h+.029,z,.11,.036,.99)
    box(floor,ivory,k*w,h+.11,z,.41,.34,.988)
    if(s%4===0){
     cyl(trim,ink,k*w,h+.61,z,.21,.35,1.25,6)
     cyl(trim,gold,k*w,h+1.23,z,.31,.34,.13,6)
     cyl(trim,ivory,k*w,h+1.58,z,.005,.25,.63,5)
    }
   }
  }
  batch(floor,view.stoneMat,true);batch(trim,undefined,true)
  sectors.push({start,floor,trim})
 }
 for(const s of [9,19,27,36,44,53,62,71,81,91,96]){
  const stone=group(terrain),cloth=group(terrain),h=altitude(s)
  const w=span(s)+1.52
  for(const k of [-1,1]){
   const x=k*w
   if(s<70){
    const u=x+k*2.35
    box(stone,0x916e62,u,h-1.1,-s+1.4,1.91,2.77,1.86)
    cyl(cloth,gold,u,h+.31,-s+1.4,1.17,1.06,.26,6)
    for(let j=0;j<3;j++)cyl(stone,[0x273336,0x33483f,0x486050][j],u,h+1.93+j*.88,-s+1.4,.063,1.17-j*.24,3.09,6)
   }
   cyl(stone,ivory,x,h+2,-s,1.05,1.52,12,8)
   for(const y of [.4,1,6.8,7.6])cyl(cloth,gold,x,h+y,-s,1.45,1.49,.28,8)
   cyl(stone,ink,x,h+9.9,-s,.05,1.6,4,8)
   box(cloth,blood,x,h+4.27,-s+1.32,1.7,4.9,.08)
   for(const d of [-1,1])box(cloth,gold,x+d*.79,h+4.27,-s+1.38,.06,4.9,.045)
   emblem(cloth,x,h+4.61,-s+1.46,.57,gold)
   for(let j=0;j<3;j++){
    const a=x+k*(5+j*3.3),v=5+3*cos(s+j)
    box(stone,0x9d8384,a,h-1,-s-2,3.1,2*v+2,3.1)
    cyl(stone,0x67354a,a,h+v+1.8,-s-2,.02,2.12,3.6,4).rotation.y=PI/4
    box(cloth,blood,a,h+v-2,-s-.4,.88,4,.06)
    for(const d of [-1,1]){
     box(stone,ink,a+d*.96,h+v-1.88,-s-.43,.39,2.42,.13)
     box(cloth,0xefaa69,a+d*.96,h+v-1.73,-s-.35,.16,1.86,.06)
    }
   }
  }
  if(s===44||s===96){
   box(stone,ivory,0,h+7.4,-s,2*w,1.37,1.4)
   box(cloth,gold,0,h+6.67,-s,2*w,.2,1.6)
   emblem(cloth,0,h+7.42,-s+.9,.86,blood)
  }
  batch(stone,view.stoneMat,true);batch(cloth,undefined,true)
  towers.push({s,stone,cloth})
 }
 const gate=group(terrain,0,altitude(44),-43.8)
 for(let j=-7;j<=7;j++)box(gate,j%2?ink:blood,j*.55,3.3,0,.48,6.6,.35)
 for(const y of [.48,3,6.2])box(gate,gold,0,y,.19,8.4,.18,.19)
 emblem(gate,0,3,.46,1.5,gold);batch(gate)
 const blades=traps.map(s=>{
  const y=altitude(s),row=group(terrain,0,y,-s)
  const strip=box(terrain,arcMat(0xff4325,.5),0,y+.059,-s,7.9,.032,1.68)
  for(let i=-8;i<=8;i++)cyl(row,i%2?steel:ivory,.45*i,0,0,.005,.24,1.12,4)
  batch(row)
  return {s,row,strip,y}
 })
 const fixtures=[guard,mirror,plate,lock,altar].map((o,i)=>{
  const g=group(terrain,o.x,altitude(o.s),-o.s)
  disc(g,ink,0,.039,0,1.52)
  disc(g,gold,0,.052,0,1.48,.93)
  const edge=disc(g,glow,0,.057,0,1.28,.86)
  const crest=group(g,0,1.54,0)
  if(i===2){
   box(g,glow,0,.069,0,.69,.02,.69).rotation.y=PI/4
  }else{
   cyl(g,ink,0,.37,0,.49,.87,.75,8)
   cyl(g,gold,0,.75,0,.59,.63,.12,8)
   emblem(crest,0,0,0,.66,i===1?glow:fire)
   if(i===1)box(crest,steel,0,0,-.11,.95,.95,.07).rotation.z=PI/4
  }
  const beacon=ball(g,i===2?glow:fire,0,2.88,0,.16,.42,.16)
  flare(beacon,0,0,0,3,i===2?0x83ffff:0xffc260)
  return {g,edge,crest,beacon,bit:[1,2,4,4,0][i]}
 })
 const beam=box(terrain,glow,mirror.x,altitude(30)+.13,-30,.11,.1,4)
 function knight(mage,boss){
  const actor=group(root),body=group(actor),chest=group(body),arms=[],legs=[],panels=[]
  shadow(actor,0,0,2.2,1.6)
  cyl(chest,mage?0x47264b:blood,0,.91,0,.34,mage?.68:.47,mage?1.44:.53,8)
  cyl(chest,ivory,0,1.41,0,.47,.31,.67,8)
  cyl(chest,gold,0,1.14,0,.4,.4,.12,8)
  ball(chest,ink,0,1.96,0,.26,.34,.27,1)
  cyl(chest,gold,0,2.08,0,.29,.31,.11,8)
  for(let j=-2;j<=2;j++)cyl(chest,ivory,j*.108,2.28,0,.005,.088,.64-.12*abs(j),5).rotation.z=-j*.17
  box(chest,blood,0,1.38,.31,.69,.98,.08)
  for(const k of [-1,1]){
   box(chest,gold,k*.186,1.48,-.34,.083,.55,.08).rotation.z=k*.54
   box(chest,ivory,k*.135,1.87,-.211,.14,.34,.07).rotation.z=-k*.25
   for(let j=0;j<3;j++){
    if(mage)cyl(chest,j===1?gold:ivory,k*(.32+j*.099),1.94-.12*j,.12,.023,.081,.77,5).rotation.z=-k*(.24+j*.28)
    else box(chest,j===1?gold:steel,k*.29,1.48-.16*j,-.27,.303,.084,.123).rotation.z=k*.34
   }
   const arm=group(body,k*.47,1.61,0),leg=group(body,k*.2,.87,0)
   ball(arm,gold,0,0,0,.25,.23,.27,1)
   cyl(arm,steel,0,-.42,0,.158,.117,.65,8)
   box(leg,ink,0,-.39,0,.26,.84,.32)
   box(leg,ivory,0,-.54,-.12,.29,.47,.17)
   if(!mage&&k===1){
    cyl(arm,gold,0,-.71,-.7,.054,.054,2.26,6).rotation.x=PI/2
    cyl(arm,ivory,0,-.71,-1.98,.003,.19,.85,4).rotation.x=-PI/2
   }else if(!mage){
    box(arm,blood,0,-.49,-.32,.69,1.27,.16)
    for(const d of [-1,1])box(arm,gold,d*.316,-.49,-.413,.061,1.29,.062)
    box(arm,ivory,0,-.49,-.424,.377,.377,.061).rotation.z=PI/4
    box(arm,ink,0,-.49,-.461,.231,.231,.045).rotation.z=PI/4
   }
   else tor(arm,gold,0,-.59,-.19,.34,.11)
   for(const d of [-1,1]){
    box(arm,ivory,k*.064,d*.07,-.22,.38,.065,.085).rotation.z=k*.24
    box(leg,gold,d*.102,-.54,-.21,.046,.41,.052).rotation.z=d*.18
   }
   batch(arm);batch(leg);arms.push(arm);legs.push(leg)
   if(boss){
    const wing=group(body,k*.44,1.33,.29)
    box(wing,ink,k*.33,.38,0,.69,2.39,.16)
    box(wing,blood,k*.33,.36,-.09,.48,2.08,.05)
    box(wing,gold,k*.66,.41,0,.066,2.56,.23)
    for(let j=0;j<3;j++)cyl(wing,j===1?gold:ivory,k*(.14+j*.2),1.61,0,.018,.131,.73-j*.14,5).rotation.z=-k*.32
    emblem(wing,k*.33,.75,-.13,.23,gold);batch(wing).userData.detach=k;panels.push(wing)
   }
  }
  const coat=batch(chest)
  coat.userData.coat=coat.material
  const face=box(body,angry,0,1.99,-.252,.38,.062,.056)
  const gem=ball(body,fire,0,1.43,-.41,.135)
  if(mage)tor(body,glow,0,1.92,.25,.56,.06)
  actor.scale.setScalar(boss?1.62:mage?1.21:1)
  return (f,t)=>{
   actor.visible=!!f;if(!f)return
   track(f,actor)
   const wind=f.mode==='warn'||f.state==='wind',weak=f.state==='weak',guarding=f.state==='guard'
   const q=wind?1-max(0,f.t/f.period):0
   const shock=recoil(f),load=ease(q*1.72),cut=ease((q-.74)/.26)
   const follow=f.mode==='recover'?ease(1-((mage?.72:1.16)-f.t)/.33):0
   actor.position.set(f.x,0,-f.s);actor.rotation.y=-f.dir
   body.position.y=mage?.36+.16*sin(t*3):.067*abs(sin(f.step))
   body.rotation.x=(f.state==='dash'?-.57:weak?-.37:.15*load-.36*cut-.21*follow)+.24*shock
   body.rotation.y=(mage?0:.55*load-1.11*cut-.56*follow)+.17*shock*(f.hitSide||1)
   const sidestep=f.evadeTime?sin(PI*f.evadeTime/.23):0
   body.position.y+=(f.air?f.y/actor.scale.y:0)-.15*sidestep
   body.rotation.z=-.13*shock*(f.hitSide||1)+(f.evadeSide||0)*.21*sidestep
   face.material=weak?glow:wind?fire:angry;gem.material=weak?glow:wind?angry:fire
   coat.material=f.flash>0?bright:coat.userData.coat
   for(let i=0;i<2;i++){
    const k=i*2-1
    legs[i].rotation.x=k*sin(f.step)*f.run*.49
    arms[i].rotation.x=guarding?.92:wind?sin(q*PI*.94)*1.48:weak?-.44:.2-k*sin(f.step)*f.run*.44
    arms[i].rotation.z=k*(mage?.91+load-.6*cut:.21+.24*load)
    arms[i].rotation.y=k*(mage?.42*cut:.31*load-.65*cut)
    arms[i].rotation.x+=(mage?.52*load:i?.63*load-.67*cut:.37*load)+.31*follow-.48*shock
    if(boss)panels[i].rotation.set(0,guarding?k*1.77:k*(.74*load-.51*cut),-k*(weak?1.27:.22+.21*f.phase+.16*shock))
   }
  }
 }
 const soldiers=[knight(false,false),knight(false,false)],weaver=knight(true,false),veyr=knight(false,true)
 const cones=[warning(root,4,PI),warning(root,4,PI)]
 const marks={mage:warning(root,2.7),vow:warning(root,radii.vow,PI),cut:warning(root,radii.cut,PI),ring:warning(root,radii.ring)}
 const line=box(root,arcMat(0xff350e,.51),0,.08,0,3,.034,1)
 return {root,show(g,t){
  const p=g.p,b=g.boss
  const y=-altitude(p.s)
  if(view.renderer.software&&terrain.position.y!==y)view.renderer.last=null
  terrain.position.y=y
  for(const c of sectors)c.floor.visible=c.trim.visible=c.start>p.s-21&&c.start<p.s+37
  for(const a of towers)a.stone.visible=a.cloth.visible=a.s>p.s-2&&a.s<p.s+38
  gate.visible=g.seals!==7&&p.s>12
  for(const {s,row,strip,y} of blades){
   const time=g.trap(s),active=time>=2&&time<2.48
   row.visible=active;row.position.y=y+.51
   strip.material.opacity=active?.81:time>1.25?.35+.23*sin(t*14):.13
  }
  fixtures.forEach(({g:node,edge,crest,beacon,bit},i)=>{
   node.visible=i===4?g.stage===28:g.stage===26
   const done=!!(bit&g.seals)
   beacon.visible=!done&&!g.wing
   beacon.position.y=(i===2?1:2.87)+.13*sin(t*3)
   crest.visible=!done
   edge.material=done?hot:i===2&&g.held?fire:glow
   if(i===1)crest.rotation.y=g.turn*PI/4
  })
  beam.visible=g.stage===26&&g.lens&&!(g.seals&2)
  beam.rotation.y=g.turn*PI/4
  beam.position.set(mirror.x-2*sin(beam.rotation.y),altitude(30)+.13,-30-2*cos(beam.rotation.y))
  beam.material=g.turn===2?glow:fire
  for(const obj of Object.values(marks))obj.visible=false
  line.visible=false
  const mage=g.foes.find(f=>f.kind===8)
  weaver(mage,t);veyr(b?.hp>0?b:null,t)
  soldiers.forEach((show,i)=>{
   const f=g.foes[i]?.kind===7?g.foes[i]:null
   show(f,t);cones[i].visible=f?.mode==='warn'
   if(f){cones[i].position.set(f.x,.09,-f.s);cones[i].rotation.y=-f.dir}
  })
  if(mage?.mode==='warn'){marks.mage.visible=true;marks.mage.position.set(mage.aim.x,.1,-mage.aim.s)}
  if(b?.hp<=0||b?.state!=='wind'&&b?.state!=='dash')return
  if(b.type==='charge'){
   line.visible=true;line.scale.z=dist(b,b.aim)+3;line.rotation.y=-angle(b,b.aim)
   line.position.set((b.x+b.aim.x)/2,.09,-(b.s+b.aim.s)/2)
  }else{
   const zone=marks[b.type];zone.visible=true;zone.rotation.y=-b.dir;zone.position.set(b.x,.1,-b.s)
  }
 }}
}
