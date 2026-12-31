import {channel} from './namar.js'
// O identificador permanece igual mesmo se a decoração mudar de posição.
// Cada capítulo guarda um achado de maior valor entre os objetos comuns.
const chapters=[
 [
  [0,'cais',-1.8,6.35,'vase'],
  [1,'praca-oeste',-6.65,19,'crate'],[1,'praca-leste',6.65,19,'crate'],
  [2,'sal-oeste',-5.7,33,'crate'],[2,'sal-leste',5.7,33,'crate',18],
  [3,'mercado-oeste',-7.1,55,'crate'],[3,'mercado-leste',channel.x,channel.s,'crate'],
  [4,'farol-oeste',-5,79,'crate'],[4,'farol-leste',5,79,'crate']
 ],
 [
  [6,'lapides',2.24,7,'vase'],[7,'nomes',-6.45,22,'vase'],
  [8,'capela',5.7,36,'crate'],[9,'cisterna',-6.7,85,'vase',18],
  [10,'anel',8.7,109,'vase']
 ],
 [
  [12,'doca',-7,13,'crate'],[13,'oficina',6,40,'vase'],
  [14,'prisao',-7.5,62,'crate',18],[15,'vapor',-7.6,95,'crate']
 ],
 [
  [18,'vestibulo',6.7,14,'vase'],[19,'lentes',-6.9,35,'vase',18],
  [20,'espelhos',-7.6,65,'crate'],[21,'prisma',7.5,86,'vase']
 ],
 [
  [25,'escada',-2.55,4.6,'vase'],[26,'patio',-8,26,'crate'],
  [26,'selos',9.5,37,'crate',18],[28,'juramento',4.2,64,'vase']
 ],
 [
  [30,'camara',-5.7,7,'vase'],[31,'galeria',8.5,26.5,'crate'],
  [32,'ponte',-5.6,50,'crate'],[33,'santuario',-3.7,63,'vase',18]
 ]
].map(rows=>rows.map(([stage,name,x,s,type,bonus])=>({
 stage,key:'ruin-'+name,x,s,type,rare:!!bonus,value:bonus??(type==='vase'?5:8)
})))
export const objects=chapters.flat()
const rows=Array.from({length:40},(_,stage)=>objects.filter(o=>o.stage===stage))
const empty=[],market=[rows[3][0]]
export function nearby(g){
 if(g.focusObjects)return g.focusObjects
 if(g.stress||g.drill||g.visit)return empty
 if(g.stage===3&&!g.east)return market
 return rows[g.stage]||empty
}
export function discoveries(g){
 if(g.stress||g.drill||g.visit)return ''
 const list=chapters[g.heart?5:g.fortress?4:g.archive?3:g.forge?2:g.garden?1:0]
 const count=list.reduce((n,o)=>n+Number(g.arsenal.claims.has(o.key)),0)
 return 'Objetos do capítulo · '+count+' / '+list.length
}
export function separateObjects(g){
 const p=g.p
 if(p.y>1.1||p.dodge||p.action?.finish)return
 for(const o of nearby(g)){
  const dx=p.x-o.x,ds=p.s-o.s,r=o.type==='vase'?.79:1
  if(dx*dx+ds*ds>=r*r||g.arsenal.claims.has(o.key))continue
  const d=Math.hypot(dx,ds)
  if(d===0)p.s-=r
  else{p.x=o.x+dx*r/d;p.s=o.s+ds*r/d}
 }
}

// Só o impacto do golpe entra aqui. O Eco repete a mesma forma de ataque.
export function breakObjects(g,a,heavy,reach,sweep,quake){
 const move=a.action?.move,hammer=!!a.action?.hammer
 if(a.y>1.35||move==='flurry'||g.done)return
 for(const o of nearby(g)){
  if(g.arsenal.claims.has(o.key))continue
  const dx=o.x-a.x,ds=o.s-a.s,d=Math.hypot(dx,ds)
  const cone=move==='pierce'?.85:heavy?-.5:-.12
  const arc=sweep||hammer||dx*Math.sin(a.dir)+ds*Math.cos(a.dir)>d*cone
  if(!(quake&&d<3.8)&&!(arc&&d<reach+.35))continue
  const crate=o.type==='crate'
  if(crate&&!heavy&&!g.dented.has(o.key)){
   g.dented.add(o.key)
   g.pulse('crack',o,a.dir)
   continue
  }
  g.dented.delete(o.key)
  g.pulse(crate?'wood':'pot',o,a.dir)
  g.reward(o.key,o.value,null,o)
 }
}

export function objectHint(g,light,heavy){
 const p=g.p
 if(g.foes.length||g.boss||p.stun||p.dodge||p.y>.2)return ''
 for(const o of nearby(g)){
  const dx=o.x-p.x,ds=o.s-p.s
  if(dx*dx+ds*ds>3.65**2||g.arsenal.claims.has(o.key))continue
  if(dx*Math.sin(p.dir)+ds*Math.cos(p.dir)<-.05)continue
  if(o.type==='vase')return light+' · Quebrar vaso'
  if(g.dented.has(o.key))return light+' · Romper caixa'
  if(p.hammer&&dx*dx+ds*ds>2.15**2&&!g.arsenal.skills.has('quake'))return light+' ×2 · Quebrar caixa'
  return heavy+' · Quebrar caixa'
 }
 return ''
}
