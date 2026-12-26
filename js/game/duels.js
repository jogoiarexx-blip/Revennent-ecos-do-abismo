import {Game} from './game.js'
import {Garden} from './garden.js'
import {Forge,anvils} from './forge.js'
import {Archive} from './archive.js'
import {Fortress} from './fortress.js'
import {Heart} from './heart.js'
import {Arsenal} from './arsenal.js'
import {telegraph} from './boss.js'

// Recria a última fase com os mesmos ataques e proteções da campanha.
// O treino só encaminha eventos de apresentação e usa uma cópia do arsenal.
const rounds=[
 [Game,5,440,2.3],[Garden,11,366,1.74],[Forge,17,433,1.45],
 [Archive,24,460,1.45],[Fortress,29,400,1.24],[Heart,34,800,1.5]
]
export function duel(round,source,easy,emit){
 const [Chapter,cp,hp,t]=rounds[round]
 const save={cp,fortress:cp===29,heart:cp===34,beyond:cp===24}
 const g=new Chapter({easy,save,arsenal:new Arsenal(source.save())})
 g.drill=true
 g.emit=(id,val)=>{
  if(['sound','fx','say','move','shield'].includes(id))emit(id,val)
 }
 const b=g.boss
 Object.assign(b,{phase:round===0?2:3,hp,t,n:0,state:'change'})
 if(b.voice)b.mask=7
 if(b.glass)b.x=0
 g.p.x=0
 g.p.s=b.s-(b.smith?9:b.archon?4:5)
 g.limit(g.p)
 telegraph(g,b,anvils)
 return g
}

export function circuitResult(round,elapsed,g){
 const won=g.done!=='dead'&&g.p.hp>0
 const count=round+Number(won)
 return {count,won,complete:count===rounds.length,
  hp:won?Math.min(g.hpmax,g.p.hp+20):0,
  time:elapsed+g.time}
}
