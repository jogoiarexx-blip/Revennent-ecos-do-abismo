import {upgraded} from './runes.js'
import {inflict,spreadDamage,overload} from './affinity.js'
// O nível da arma já é persistido no arsenal. Não há uma segunda compra.
export const chargeTime=1.1
const powers={
 elos:[null,null,...[1,2,3].map(jumps=>({
  name:'Arco da Tempestade',jumps,radius:4.5,damage:12+6*jumps,
  detail:'Raio em até '+jumps+(jumps===1?' alvo extra':' alvos extras')
 }))],
 hammer:[null,null,...[4.3,5.2].map((radius,i)=>({
  name:'Brasa Sísmica',radius,damage:26+10*i,
  detail:'Fogo em um raio de '+radius.toFixed(1).replace('.',',')+' m'
 }))]
}
// Perfis compartilhados. Trocar a runa não altera os atributos da arma base.
const ranges={
 elos:powers.elos.map(e=>e&&({...e,radius:e.radius+1.2})),
 hammer:powers.hammer.map(e=>e&&({...e,radius:e.radius+1}))
}
const greater={
 elos:powers.elos.map(e=>e&&({...e,radius:e.radius+2})),
 hammer:powers.hammer.map(e=>e&&({...e,radius:e.radius+1.6}))
}
export function element(id,level,rune,arsenal){
 const extended=id==='elos'&&rune==='tide'||id==='hammer'&&rune==='dawn'
 return (extended?(upgraded(arsenal,rune)?greater:ranges):powers)[id]?.[level]||null
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.s-b.s)

// Só um acerto direto inicia o efeito. O Abalo pode atingir outros alvos
// no mesmo golpe e também os retira da lista de candidatos.
export function elementalStrike(g,a){
 const p=g.p,id=a.hammer?'hammer':'elos'
 // Alcance e efeito usam a mesma configuração, mesmo se a pausa ocorrer durante a carga.
 const e=element(id,g.arsenal[id],g.arsenal.runes?.[id],g.arsenal)||a.element
 a.contacts=new Set()
 g.strike(p,a.type,a.damage)
 const hit=a.contacts
 delete a.contacts
 a.overload=overload(g,a.hammer?a.direct||[]:hit,!!a.hammer)
 let origin=null
 for(const f of hit){
  if(a.hammer&&!a.direct?.has(f))continue
  inflict(g,f,!!a.hammer)
  if(!origin||distance(p,f)<distance(p,origin))origin=f
 }
 delete a.direct
 if(!origin||g.done)return
 openFollow(g,a.hammer,a.overload)
 const eligible=f=>f.hp>0&&!f.phase&&f!==g.boss&&!hit.has(f)
 if(a.hammer){
  for(const f of g.foes)
   if(eligible(f)&&distance(origin,f)<=e.radius)spreadDamage(g,f,true,e.damage)
  g.pulse('ember',origin,1,{radius:e.radius})
  return
 }
 g.pulse('arc',origin,1,{x:p.x,s:p.s,y:p.y})
 for(let i=0;i<e.jumps;i++){
  let next=null,best=e.radius
  for(const f of g.foes){
   if(!eligible(f))continue
   const d=distance(origin,f)
   if(d<=best){best=d;next=f}
  }
  if(!next)break
  hit.add(next)
  g.pulse('arc',next,1,{x:origin.x,s:origin.s,y:origin.y})
  spreadDamage(g,next,false,e.damage)
  origin=next
 }
}

// O segundo toque usa a arma que originou a carga, mesmo na Maré circular.
export const followTime=1.6
const thrust={name:'Fenda Azul',move:'pierce',stat:'thrusts',reach:6.1,impact:.16,len:.46}
const wheel={name:'Coroa de Fogo',move:'vortex',stat:'wheels',reach:4.4,impact:.24,len:.64}
export function openFollow(g,hammer,discharged=false){
 g.p.aftershock={power:hammer?wheel:thrust,left:followTime,stage:g.stage,discharged}
}
export function startFollow(p,power){
 const a=p.action
 a.move=power.move;a.follow=power
 a.reach=power.reach;a.impact=power.impact;a.len=power.len
 a.damage*=power===wheel?1.16*p.gear.hammerDamage/p.gear.damage:1.24
 p.lights=p.chainTime=0
}
export function strikeFollow(g,a){
 const hit=a.contacts=new Set()
 g.strike(g.p,a.type,a.damage)
 delete a.contacts
 if(!hit.size)return
 a.connected=true
 a.overload=!a.discharged&&overload(g,hit)
 for(const f of hit)inflict(g,f,a.follow===wheel)
 // Uma ação vale uma vez, inclusive se atravessar vários inimigos.
 g.records?.record(g,a.follow.stat)
 if(a.follow===wheel)g.pulse('ember',g.p,1,{radius:a.reach})
 else{
  let far=null
  for(const f of hit)if(!far||distance(g.p,f)>distance(g.p,far))far=f
  g.pulse('arc',far,1,{x:g.p.x,s:g.p.s,y:g.p.y})
 }
}
