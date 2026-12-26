import {Game,clamp} from './game.js'
import {Garden} from './garden.js'
import {Forge} from './forge.js'
import {Archive} from './archive.js'
import {Fortress} from './fortress.js'
import {Heart} from './heart.js'
import {chapterOf} from './atlas.js'

// Cada visita usa o cenário do capítulo sem executar a história, armadilhas ou IA.
// O arsenal é o único estado compartilhado com a partida suspensa.
const visits=[Game,Garden,Forge,Archive,Fortress,Heart].map(Chapter=>class extends Chapter{
 get cache(){return null}
 get interact(){return this.visit&&this.arsenal.claims.has(this.visit.id)?'Voltar à jornada':''}
 step(dt,input={}){
  const {act,light,heavy,jump,dodge}=input.press||{}
  if(act&&this.interact){this.emit('return');return}
  this.time+=dt;this.elapsed+=dt
  Game.prototype.hero.call(this,dt,{x:input.x,s:input.s,heavy:input.heavy,press:{light,heavy,jump,dodge}})
 }
 strike(...args){Game.prototype.strike.apply(this,args)}
 limit(a){
  if(!this.visit)return super.limit(a)
  const {x,s}=this.visit.object
  a.s=clamp(a.s,s-2.2,s+.8)
  const dir=Math.sign(x)
  a.x=dir*clamp(dir*a.x,Math.abs(x)-1.55,Math.abs(x)+.1)
 }
})
export function revisit(point,arsenal,emit){
 const o=point.object,Chapter=visits[chapterOf(o.stage)]
 const g=new Chapter({arsenal,save:{cp:o.stage,marketClear:true,patio:true,pack:true,ring:true,
  hammer:true,cooled:true,solid:true,fixed:true,spoken:true,fortress:true,heart:true}})
 g.visit=point;g.focusObjects=[o];g.foes=[];g.boss=null;g.emit=emit
 Object.assign(g.p,{x:o.x,s:o.s-1.5,dir:0})
 return g
}
