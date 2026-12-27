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
export const element=(id,level)=>powers[id]?.[level]||null
const distance=(a,b)=>Math.hypot(a.x-b.x,a.s-b.s)

// Só um acerto direto inicia o efeito. O Abalo pode atingir outros alvos
// no mesmo golpe e também os retira da lista de candidatos.
export function elementalStrike(g,a){
 const p=g.p,e=a.element
 a.contacts=new Set()
 g.strike(p,a.type,a.damage*1.15)
 const hit=a.contacts
 delete a.contacts
 let origin=null
 for(const f of hit){
  if(a.hammer&&!a.direct?.has(f))continue
  if(!origin||distance(p,f)<distance(p,origin))origin=f
 }
 delete a.direct
 if(!origin||g.done)return
 const eligible=f=>f.hp>0&&!f.phase&&f!==g.boss&&!hit.has(f)
 if(a.hammer){
  for(const f of g.foes)
   if(eligible(f)&&distance(origin,f)<=e.radius)g.wound(f,e.damage,p,false,.34)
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
  g.wound(next,e.damage,p,false,.55)
  origin=next
 }
}
