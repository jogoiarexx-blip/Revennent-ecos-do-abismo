import {wall,channel as canal,ladder,lower,upper,winch} from '../game/namar.js'

// Geometria agrupada na montagem. Durante a partida só variam a visibilidade
// e a altura das plataformas, sem alocar texturas, luzes ou partículas.
export function createPortRoute(view,{group,box,bud,cyl,batch,glow,fire}){
 const root=view.portTools
 const iron=0x31464a,sand=0xab9979,bronze=0xca8442,gold=0xf0cc82,wood=0x855036
 function deck(s,length){
  const deck=group(root,0,0,-s-length/2)
  for(let i=0;i<length*2;i++)box(deck,i%2?wood:0x9e7050,0,-.12,length/2-.25-i*.5,6.9,.24,.48)
  for(const side of [-1,1]){
   box(deck,bronze,side*2.86,.012,0,.14,.02,length)
   box(deck,iron,side*3.38,.27,0,.15,.52,length)
   for(let z of [-1,1])box(deck,gold,side*3.38,.63,z*(length/2-.15),.25,.56,.25)
  }
  batch(deck,view.woodMat)
  return deck
 }
 function room(edge,end,start,len,entry){
  const floor=group(root),x=(edge+end+2)/2,z=-start-len/2
  box(floor,0x887f70,edge+1,-.45,-entry,2,.9,4)
  for(let i=0;i<len;i++)box(floor,i%2?0x64817c:0x768985,x,-.45,-start-i-.5,end-edge-2,.9,.983)
  for(let side of [-1,1]){
   box(floor,sand,x,.24,z+side*(len/2-.12),end-edge-2,.48,.25)
   box(floor,bronze,edge+1,.02,-entry+side*1.94,2,.05,.12)
   for(let i=0;i<3;i++){
    const dx=edge+2+i*(end-edge-2)/2
    box(floor,iron,dx,.64,z+side*len/2,.6,1.54,.61)
    box(floor,gold,dx,1.4,z+side*len/2,.67,.15,.68)
   }
  }
  box(floor,sand,end,.49,z,.42,1,len)
  batch(floor,view.stoneMat)
  return floor
 }
 const bridge=deck(46,5),lift=deck(70,2)
 const cellar=room(7.4,16,35,9,39),channel=room(canal.edge,canal.end,57,10,canal.entry)
 const barrier=group(root,wall.x,0,-wall.s)
 for(let i=0;i<4;i++){
  box(barrier,i%2?0x81735c:sand,0,.32+i*.64,0,.65,.62,4)
  box(barrier,0xf6cc6a,-.35,.32+i*.64,0,.07,.82,.105).rotation.x=i%2?.55:-.55
  box(barrier,0x493a27,-.34,.32+i*.64,i%2?.47:-.47,.05,.93,.067).rotation.x=i%2?-.94:.94
 }
 batch(barrier)
 const salt=group(root)
 for(let i=0;i<7;i++){
  const b=bud(salt,i%2?0xaad9ce:0x70c1c2,15.2-i*.78,.47,-43.53,.46,.6+i%3*.4,.51)
  b.rotation.z=(i%3-1)*.3
 }
 batch(salt)
 const flood=group(root)
 box(flood,0x24677a,canal.x,.06,-62,6,.18,10)
 box(flood,0x24677a,canal.edge+1,.06,-59,2,.18,4)
 for(let i=0;i<9;i++)box(flood,i%2?0x85c5bb:0x54a1a6,canal.x-2+(i%3)*1.35,.17,-57.65-i,1.85,.05,.17)
 for(let i=-3;i<=3;i++)box(flood,iron,canal.edge+.22,.75,-59+i*.54,.14,1.5,.13)
 box(flood,bronze,canal.edge+.22,1.51,-59,.21,.15,3.94)
 batch(flood)
 const steps=group(root,ladder.x,0,-ladder.s-.86)
 for(let side of [-1,1])box(steps,wood,side*.71,1.6,0,.18,3.5,.21)
 for(let i=0;i<7;i++)box(steps,gold,0,.4+i*.44,.02,1.45,.12,.18)
 batch(steps)
 function handle(point){
  const base=group(root,point.x,0,-point.s)
  cyl(base,iron,0,.23,0,.5,.68,.46,8)
  cyl(base,bronze,0,.56,0,.29,.49,.24,8)
  box(base,gold,0,.98,0,.12,.95,.12).rotation.z=.42
  batch(base)
  const gem=bud(base,fire,-.18,1.47,0,.24,.35,.24)
  return {base,gem}
 }
 const latch=handle(upper),rope=handle(lower),crank=handle(winch)
 const house=group(root)
 for(const side of [-1,1]){
  const x=side*5.14
  box(house,iron,x,.5,-74.4,.6,1.12,4.5)
  for(let i=0;i<3;i++){
   const h=1.7+i*.61,z=-73.25-i*1.18
   cyl(house,iron,x,h/2,z,.41,.41,h,8)
   cyl(house,bronze,x,h,z,.48,.48,.18,8)
   cyl(house,bronze,x,1.05,z,.47,.47,.25,8)
   cyl(house,0x50c2bd,x,h+.13,z,.32,.32,.1,8)
  }
 }
 batch(house)
 function raise(part,up,dt){
  const y=up?0:-3
  part.position.y=view.reduced?y:part.position.y+(y-part.position.y)*Math.min(1,dt*10)
  if(Math.abs(part.position.y-y)<.01)part.position.y=y
  part.visible=part.position.y>-2.9
 }
 return function update(g,dt){
  const {s}=g.p,range=view.low?16:26
  const depot=s>35-range&&s<53,market=s>57-range&&s<78
  barrier.visible=depot&&!g.cellar
  cellar.visible=depot
  salt.visible=depot&&(!view.low||g.p.x>3)
  channel.visible=market
  flood.visible=market&&!g.east
  flood.position.y=g.west?-.1:0
  steps.visible=market&&g.east
  house.visible=s>72-range&&s<88
  rope.base.visible=g.shortcut&&s>46-range&&s<60
  latch.base.visible=g.lift&&house.visible
  latch.gem.material=g.shortcut?glow:fire
  crank.base.visible=market&&g.east&&!g.lift
  raise(bridge,g.counter,dt)
  raise(lift,g.lift,dt)
  if(s<46-range||s>62)bridge.visible=false
  if(s<70-range||s>82)lift.visible=false
 }
}
