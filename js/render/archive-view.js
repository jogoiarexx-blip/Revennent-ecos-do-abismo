import {track,recoil} from './enemy-motion.js'
import * as A from '../game/archive.js'
const {PI,sin,cos,min,max,abs}=Math,TAU=2*PI
export function createArchive(view,kit){
 const {T,V,group,box,paver,inlay,ball,cyl,tor,rod,flat,batch,disc,emblem,flare,shadow,warning,arcMat,normalMat,glow,fire,hot,bright,light,bronze,iron,dark,leather,ease}=kit
 const root=group(view.scene),pearl=0xdecfea,ink=0x282443,blue=0x5379a0,violet=0x916dc2
 const amethyst=flat(0xc2a0ff),mint=flat(0x83fff8),ripple=arcMat(0x8af7ff,.28),unlit=new T.MeshBasicMaterial({vertexColors:true})
 const here=o=>group(root,o.x,0,-o.s)
 const sectors=[],detail=[],gates=[]
 // A pedra e as incrustações usam os materiais do porto. A névoa oculta o fim dos setores.
 for(let s0=0;s0<164;s0+=8){
  const mesh=group(root),metal=group(root),spark=group(root)
  let count=0
  for(let s=s0;s<min(s0+8,164);s++){
   if(s===91||s===92)continue
   const w=A.span(s),z=-s-.5
   box(mesh,ink,0,-.85,z,w*2,1.55,1)
   for(let x=-w,j=0;x<w;x+=2.5,j++){
    let dx=min(2.5,w-x)
    paver(mesh,[0x83869c,0x9798ae,0x9299a9,0x838a97][(j*13+s*7)%4],x+dx/2,-.09,z,dx-.016,.178,.989,'archive',w-abs(x+dx/2))
   }
   for(let k of [-1,1]){
    const edge=k*w
    if(k<0&&s>=42&&s<46||k>0&&s>=96&&s<100)continue
    box(metal,bronze,edge*.95,.018,z,.074,.035,.991)
    box(mesh,0x555377,edge,.078,z,.32,.21,.99)
    if(s%4===0){
     cyl(metal,ink,edge,.46,z,.16,.235,.87,7)
     cyl(metal,light,edge,.84,z,.221,.226,.076,7)
     ball(spark,pearl,edge,1.08,z,.145,.29,.145);count++
    }
    if(s%8===2&&s<130){
     let x=edge+2.55*k
     cyl(mesh,ink,x,2.4,z,.58,.88,9.4,8)
     for(let h of [.2,1,5.8,6.28])cyl(metal,bronze,x,h,z,.875,.89,.24,8)
     cyl(mesh,pearl,x,7.52,z,.021,1.12,2.43,6)
     box(spark,amethyst,x-k*.74,3.32,z,.09,4.36,.11);count++
     // Losangos de vidro fosco, encaixados no eixo de cada arcada.
     for(const h of [2.4,4.6]){
      box(metal,bronze,x-k*.68,h,z+.55,.82,.82,.16).rotation.z=PI/4
      box(spark,0x9ad9f6,x-k*.69,h,z+.65,.57,.57,.07).rotation.z=PI/4
     }
     const back=x+k*8
     cyl(mesh,ink,back,1,z-3,1.04,2.38,15,6)
     cyl(mesh,blue,back,10,z-3,.02,1.41,3.2,6)
     box(spark,0x75bcda,back,4.9,z-1.61,.32,4.86,.26)
     // Arcadas laterais com aduelas e fecho de cristal.
     for(const side of [-1,1]){
      for(let j=0;j<5;j++){
       const angle=(j+.5)*PI/10
       const height=3.44+2.62*sin(angle),depth=z+side*(3.1-3.1*cos(angle))
       const block=box(mesh,j%2?0x706889:0x9686a5,x,height,depth,.66,.96,.49)
       block.rotation.x=side*angle
      }
      box(metal,bronze,x,6.08,z+side*3.49,.79,.45,.93)
      ball(spark,0x98efff,x-k*.42,6.04,z+side*3.49,.154,.38,.23)
     }
    }
   }
  }
  batch(mesh,view.stoneMat,true);batch(metal,normalMat,true)
  if(count)batch(spark,unlit,true)
  sectors.push({s0,mesh,metal,spark})
 }
 // Estantes rebaixadas nas paredes da sala, com lombadas em bronze e violeta.
 for(let [s,w] of [[17,12],[36,11],[68,13],[85,13],[118,16],[172,15],[193,18]]){
  for(let d of [-1,1]){
   const shelf=group(root),x=d*w
   box(shelf,ink,x,2.6,-s,1,9,9)
   for(let j=0;j<6;j++){
    box(shelf,bronze,x-d*.45,.12+j*1.08,-s,1.33,.12,8.8)
    for(let i=0;i<18;i++){
     const h=.68+.22*sin(7*i+j*23)
     box(shelf,[blue,leather,violet,bronze,ink][(j*3+i)%5],x-d*.74,.17+j*1.08+h/2,-s+4.02-i*.47,.56,h,.37)
    }
   }
   for(let n=-1;n<=1;n++)box(shelf,light,x-d*1.04,3.21,-s+n*4.29,.19,6.55,.11)
   batch(shelf,normalMat,true);detail.push({s,shelf})
  }
 }
 for(let s of [16,41,68,88,121]){
  let g=group(root)
  for(let r of [3.1,3.37,3.52])inlay(g,r===3.37?light:bronze,.018,-s,r,.016)
  for(let j=0;j<16;j++){
   const a=j*PI/8
   box(g,light,3.83*sin(a),.024,-s+3.83*cos(a),.13,.025,.47).rotation.y=a
  }
  batch(g,normalMat,true);detail.push({s,shelf:g})
 }
 for(let s of A.end.slice(0,5)){
  let wall=group(root,0,0,-s)
  for(let j=-5;j<=5;j++)box(wall,j%2?blue:ink,j*.49,1.68,0,.47,3.38-.13*abs(j),.32)
  for(let y of [.33,2.56])box(wall,bronze,0,y,0,5.53,.14,.44)
  batch(wall);emblem(wall,0,1.54,.27,.79,amethyst);gates.push(wall)
 }
 function glassPath(x,s,width,length){
  const g=group(root,x,0,-s),slabs=group(g)
  for(let j=0;j<length;j++){
   const z=j-length/2+.5
   box(slabs,j%2?0x4386a3:0x576497,0,-.084,z,width,.146,.944)
   const tiles=Math.ceil(width/2)
   for(let i=0;i<tiles;i++){
    const cx=width*((i+.5)/tiles-.5)
    box(slabs,(j+i)%2?0x54719c:0x42688c,cx,-.003,z,width/tiles-.058,.023,.891)
    box(slabs,0xaccafa,cx,.012,z,.13,.019,.13).rotation.y=PI/4
   }
   for(let k of [-1,1])box(slabs,0x95fff7,k*(width/2-.12),.022,z,.094,.04,.97)
  }
  batch(slabs,unlit);return g
 }
 const left=glassPath(-12.5,44,7,4),right=glassPath(14,98,6,4),path=glassPath(0,92,22,2)
 function lens(o,r){
  const g=here(o),rig=group(g),rings=group(g,0,r+1.12,0)
  cyl(rig,ink,0,.37,0,.77,1.25,.8,9)
  cyl(rig,light,0,.8,0,1.07,1.08,.124,9)
  for(let k of [-1,1])cyl(rig,bronze,k*r,.78+r*.5,0,.092,.17,r+.5,8)
  batch(rig);tor(rings,light,0,0,0,r,.07)
  tor(rings,bronze,0,0,0,r*.91,.044).rotation.y=.56
  for(let j=0;j<8;j++)box(rings,pearl,r*sin(j*PI/4),r*cos(j*PI/4),0,r*.12,r*.19,.1).rotation.z=-j*PI/4
  batch(rings)
  let core=ball(rings,amethyst,0,0,0,r*.34,r*.67,r*.34,1)
  flare(rings,0,0,0,r*3.5,0xad95ff)
  return {g,rings,core}
 }
 const altar=lens(A.pedestal,1.1),lenses=A.lenses.map(o=>lens(o,1.42))
 const giant=lens({x:0,s:204},7.8)
 const prism=here(A.prism)
 cyl(prism,ink,0,.52,0,.78,.96,1.04,7)
 cyl(prism,light,0,1.06,0,1.12,1.13,.09)
 batch(prism)
 const gem=ball(prism,amethyst,0,1.85,0,.6,.83,.6)
 const beam=box(prism,mint,0,1.54,0,.084,.084,1)
 const pad=here(A.plate),weight=here(A.weight)
 cyl(pad,iron,0,.08,0,1.62,1.73,.15,12);disc(pad,mint,0,.167,0,1.61,.85)
 const rune=group(pad,0,.189,0);rune.rotation.x=-PI/2;emblem(rune,0,0,0,.92,mint)
 box(weight,ink,0,.92,0,1.57,1.84,1.57)
 for(let y of [.13,1.71])box(weight,bronze,0,y,0,1.7,.17,1.7)
 batch(weight);tor(weight,fire,0,1,.88,.42,.19)
 const seal=here(A.seal),book=here(A.memory)
 emblem(seal,0,1.21,0,.66,fire);flare(seal,0,1.21,0,3)
 box(book,leather,0,1.13,0,1.12,.9,.15).rotation.y=.48
 emblem(book,0,1.15,.19,.32,fire);flare(book,0,1.14,0,3)
 const wheel=here(A.release)
 tor(wheel,light,0,1.13,0,1.06,.146)
 for(let i=0;i<4;i++)box(wheel,bronze,0,1.13,0,.109,2.5,.15).rotation.z=PI/4*i
 batch(wheel);emblem(wheel,0,1.13,.23,.47,glow)
 const wave=group(root)
 for(let j=-8;j<=8;j++){
  ball(wave,j%3?0x2d85ac:0x76d9e4,j*.69,.12,.35*sin(j),1.33,2.28+.4*sin(j*11),1.56,1)
  ball(wave,0xceffff,j*.69,2.12+.33*sin(j*11),-.58,.84,.47,.76,1)
 }
 batch(wave,unlit)
 function witness(o,spirit){
  const g=here(o),m=group(g),skin=spirit?0x8ae5fb:0xb76741,hair=spirit?0x495392:0x281522,coat=spirit?0x7569c5:0xe6cea2
  for(let d of [-1,1]){
   cyl(m,ink,d*.152,.42,0,.153,.119,.78,7)
   box(m,leather,d*.152,.12,.043,.24,.23,.38)
   cyl(m,coat,d*.329,1.26,0,.117,.088,.62,7).rotation.z=d*.14
   ball(m,skin,d*.374,.949,.042,.093,.129,.112,1)
  }
  cyl(m,coat,0,.99,0,.242,.419,.51,9)
  cyl(m,coat,0,1.39,0,.343,.214,.562,10)
  cyl(m,leather,0,1.144,0,.298,.314,.12,9)
  box(m,bronze,.286,1.087,.155,.223,.245,.13)
  box(m,leather,0,1.414,.252,.11,.615,.105).rotation.z=.77
  ball(m,skin,0,1.868,.036,.241,.324,.245,2)
  ball(m,hair,0,1.96,-.036,.282,.3,.29,1)
  ball(m,hair,.117,2.197,-.172,.17,.162,.162,1)
  for(let d of [-1,1]){
   box(m,ink,d*.088,1.904,.26,.069,.023,.027)
   box(m,bronze,d*.213,1.8,.078,.044,.167,.045)
  }
  cyl(m,leather,0,2.053,0,.277,.275,.061)
  tor(m,light,0,2.062,.278,.107,.26)
  if(spirit)cyl(m,coat,0,.67,0,.274,.624,1.034,10)
  batch(m,spirit?unlit:normalMat)
  emblem(m,0,1.45,.333,.118,glow);ball(m,mint,0,2.06,.286,.08,.08,.043)
  if(spirit){tor(m,amethyst,0,1.93,-.36,.65,.048);flare(m,0,1.34,-.32,3.3,0x9387ff)}
  shadow(g,0,0,1.96)
  return {g,m,o,spirit}
 }
 const people=[witness(A.sira,true),witness(A.nara,false)]
 function flyer(){
  let g=group(root),body=group(g),fins=[],circle=warning(root,2.14)
  ball(body,ink,0,0,0,.476,.537,.672,1)
  ball(body,pearl,0,.158,-.421,.32,.393,.367,1)
  for(let d of [-1,1]){
   for(let j=0;j<3;j++)cyl(body,bronze,d*(.276+.107*j),.44,.12,.023,.088,.79-j*.11,5).rotation.z=-d*.44
   cyl(body,pearl,d*.19,-.09,.89,.026,.139,1.1,4).rotation.set(1.33,0,-d*.27)
   box(body,bronze,d*.17,.27,-.725,.31,.061,.093).rotation.z=d*.31
   const fin=group(g,d*.33,.17,0)
   for(let j=0;j<6;j++){
    let l=1.68-j*.151
    let blade=cyl(fin,j%2?0x85c4ef:violet,d*(.17+l*.43),.04,.2*j-.39,.012,.178,l,4)
    blade.rotation.z=-d*(1.07+.11*j);blade.rotation.x=-.24
   }
   rod(fin,light,new V(0,.06,-.32),new V(1.41*d,.78,-.63),.056)
   batch(fin).userData.detach=d;fins.push(fin)
  }
  batch(body).userData.coat=normalMat;ball(body,fire,0,.16,-.783,.173,.044,.047)
  flare(body,0,.17,-.78,.86)
  return (f,t)=>{
   g.visible=!!f;circle.visible=f?.mode==='warn'||f?.mode==='dive'
   if(!f)return
   track(f,g)
   if(circle.visible)circle.position.set(f.aim.x,.086,-f.aim.s)
   g.position.set(f.x,.79+f.y+.088*sin(t*5),-f.s);g.rotation.y=-f.dir
   body.children[0].material=f.flash>0?hot:normalMat
   const charge=f.mode==='warn'?ease(1-f.t/f.period):0,dive=f.mode==='dive'?ease(f.t/.32):0
   g.rotation.x=.34*charge-.52*dive+.4*recoil(f)
   g.rotation.z=.31*recoil(f)*(f.hitSide||1)
   const flap=f.mode==='stun'?-.78:dive?.92:.55*sin(t*9)*(1-charge)+.9*charge
   for(let i=0;i<2;i++){
    const side=i?1:-1
    fins[i].rotation.set(0,-side*(.87*dive+.34*charge),side*flap)
   }
  }
 }
 const flyers=[flyer(),flyer()]
 const aura=disc(root,ripple,0,.087,0,9,.956)
 const islands=group(root)
 for(const [x,s] of [[0,170],[-6,190],[6,190]]){
  let base=group(islands,x,0,-s)
  box(base,ink,0,-1.32,0,12,2.44,12)
  for(let i=0;i<6;i++)for(let j=0;j<6;j++)box(base,(i+j)%2?0x747392:0x8689a6,2*i-5,-.107,2*j-5,1.98,.212,1.98)
  for(let r of [3.74,3.93,5.43])tor(base,light,0,.018,0,r,.011).rotation.x=PI/2
  for(let d of [-1,1])for(let a of [-1,1])box(base,bronze,d*5.46,.023,a*5.46,.66,.05,.66).rotation.y=PI/4
  batch(base,view.stoneMat,true)
 }
 const end=here(A.exit);disc(end,glow,0,.077,0,1.83,.91);flare(end,0,1,0,4,0x91eeff)
 const bridge=glassPath(0,180,4.72,8)
 const leviathan=makeSerpent(root,kit)
 return {root,show(g,t,dt){
  const p=g.p,s=p.s
  for(let c of sectors)c.mesh.visible=c.metal.visible=c.spark.visible=c.s0>s-18&&c.s0<s+32
  for(let c of detail)c.shelf.visible=c.s>s-9&&c.s<s+30
  for(let i=0;i<gates.length;i++)gates[i].visible=g.stage===i+18&&!g.canPass
  for(let {g:m,m:body,o,spirit} of people){
   m.visible=abs(s-o.s)<23
   if(m.visible){body.rotation.y=-Math.atan2(p.x-o.x,p.s-o.s)+PI;body.position.y=spirit?.34+.096*sin(t*3):.013*sin(t*2)}
  }
  left.visible=!!g.revealed&&abs(s-44)<26;seal.visible=left.visible&&!g.mark
  right.visible=!!g.fixed&&abs(s-98)<26;book.visible=right.visible&&!g.record
  seal.rotation.y=book.rotation.y=.49*sin(t*2)
  altar.g.visible=abs(s-33)<25;altar.rings.rotation.y=t*.53
  altar.core.material=g.veil?mint:amethyst
  lenses.forEach(({g:m,core,rings},i)=>{
   m.visible=g.revealed&&abs(s-41)<25;const on=g.lenses&(1<<i)
   core.material=on?mint:amethyst;rings.rotation.y=on?0:.86*sin(t*1.5+i)
  })
  giant.g.visible=s>149;giant.rings.rotation.z=.063*t
  weight.visible=pad.visible=prism.visible=abs(s-90)<24
  path.visible=g.solid&&prism.visible
  gem.rotation.y=t;gem.material=g.aligned?mint:amethyst
  beam.rotation.y=[PI,.0,PI/2,0][g.rotation]
  const len=[4,5,6,16][g.rotation]
  beam.scale.z=len;beam.position.set(-sin(beam.rotation.y)*len/2,1.54,-cos(beam.rotation.y)*len/2)
  weight.position.y=g.fixed?3.52:g.held?.55:0
  wheel.visible=g.stage===22
  wave.visible=g.stage===23
  if(wave.visible){wave.position.z=-g.wave;wave.position.y=.17*sin(t*6)}
  let j=0
  for(const f of g.foes)if(f.kind===6)flyers[j++](f,t)
  while(j<2)flyers[j++](null,t)
  aura.visible=g.slow>0;aura.position.set(p.x,.093,-s)
  islands.visible=s>135;bridge.visible=!!g.crossing&&g.support
  end.visible=g.stage===24&&!g.boss&&!g.shatter
  leviathan(g,t,dt)
 }}
}

function makeSerpent(root,kit){
 const {T,V,group,box,ball,cyl,tor,rod,flat,batch,disc,emblem,flare,shadow,warning,arcMat,normalMat,glow,fire,hot,bright,light,bronze,iron,dark,leather,ease}=kit
 const indigo=0x323369,silver=0xb8dafa,blue=0x5874aa,pearl=0xf1e4ff
 const body=group(root),head=group(body),skull=group(head),jaw=group(head,0,-.32,-.21)
 ball(skull,blue,0,.37,0,1.52,1.37,1.84,2)
 ball(skull,indigo,0,.05,-1.08,1.31,.64,1.29,1)
 ball(skull,silver,0,.29,-1.27,1.22,.47,1.19,1)
 ball(jaw,blue,0,-.27,-.91,1.14,.36,1.39,1)
 ball(jaw,0x351830,0,-.042,-.97,.94,.107,1.21,1)
 for(let k of [-1,1]){
  for(let j=0;j<6;j++){
   const x=k*(.978-.015*j*j),z=-.65-j*.29,h=j===3?.944:.39
   let tooth=cyl(skull,pearl,x,-.21-h*.42,z,.121,.012,h,5)
   tooth.rotation.x=.17
   cyl(jaw,pearl,x*.93,.127,z+.193,.01,.08,.34,5)
  }
  for(let j=0;j<6;j++){
   let fin=cyl(skull,j%2?blue:silver,k*(1.38-j*.12),.03+j*.372,.42,.013,.366,2.67,5)
   fin.rotation.z=-k*(1.43-j*.221);fin.rotation.x=.93
  }
  for(let j=0;j<3;j++)box(skull,silver,k*1.33,.27+j*.22,-.44+j*.19,.23,.14,.99).rotation.x=.44
  rod(skull,light,new V(.65*k,.86,-1.59),new V(1.51*k,1.35,-.08),.107)
  ball(skull,indigo,1.1*k,.62,-1.01,.397,.272,.435,1)
  tor(skull,bronze,.75*k,1.66,.46,.43,.2).rotation.y=.61*k
 }
 for(let j=0;j<3;j++)box(skull,light,0,.91+j*.345,-1.3+j*.21,.59-j*.086,.58-j*.086,.25).rotation.z=PI/4
 for(const d of [-1,1])for(let j=0;j<3;j++){
  box(skull,j===1?light:silver,d*(.49+.19*j),1.1+.17*j,-1.36+j*.22,.41,.09,.21).rotation.z=d*.62
 }
 const skin=batch(skull);batch(jaw)
 const eyes=[]
 for(let d of [-1,1]){
  eyes.push(ball(skull,fire,d*1.18,.61,-1.218,.292,.166,.235,1))
  flare(skull,d*1.18,.61,-1.32,1.71,0x73f6ff)
 }
 const gem=ball(skull,glow,0,1.18,-1.292,.247,.444,.221,1)
 const breath=flare(jaw,0,.1,-1.23,2.7,0xd893ff)
 const segments=[]
 const first=group(body)
 ball(first,indigo,0,0,0,1.34,1.22,1.58,1)
 for(let d of [-1,1]){
  for(let j=0;j<3;j++){
   const piece=ball(first,j%2?blue:silver,d*(1.02-j*.226),.133+j*.37,0,.542,.351,1.29,1)
   piece.rotation.z=d*(.7-j*.2);piece.rotation.y=d*.24
  }
  cyl(first,pearl,d*.87,.93,.32,.023,.243,1.3,5).rotation.z=-d*.68
 }
 tor(first,bronze,0,0,-.6,1.189,.078)
 cyl(first,silver,0,1.29,.22,.022,.285,1.41,5).rotation.x=.44
 batch(first)
 ball(first,glow,0,1.19,-.48,.227,.208,.29)
 for(let i=0;i<13;i++){
  const part=i?first.clone():first
  if(i)body.add(part)
  segments.push(part)
 }
 const bite=warning(root,2.85),cone=warning(root,19,.94),tail=warning(root,15)
 const lines=A.lineOffsets.map(()=>box(root,arcMat(0xff555e,.51),0,.13,0,1.46,.08,12))
 const ray=box(root,fire,0,.23,0,.082,.09,19)
 const sweep=box(root,bright,0,.44,0,24,.12,.23)
 let lastX=0,lastS=173,lastDir=PI,lastY=0
 return (g,t,dt)=>{
  const b=g.boss,wind=b?.state==='wind',q=wind?1-b.t/b.period:0
  body.visible=!!b||g.shatter>0
  const terrain=g.beyond?190:170
  bite.visible=wind&&b.type==='bite'
  if(bite.visible)bite.position.set(b.aim.x,.113,-b.aim.s)
  ray.visible=cone.visible=wind&&b.type==='gaze'
  if(cone.visible){
   cone.position.set(b.x,.13,-b.s);cone.rotation.y=-b.dir
   ray.position.set(b.x+9.5*sin(b.dir),.21,-b.s-9.5*cos(b.dir));ray.rotation.y=-b.dir
   ray.material=b.t>.92?fire:hot;cone.children[0].material.opacity=b.t>.92?.14:.44
  }
  tail.visible=sweep.visible=wind&&b.type==='tail'
  if(tail.visible){
   tail.position.set(0,.09,-190);sweep.position.z=-196+12*q
   sweep.material=b.t<.62?hot:bright
   tail.children[0].material.opacity=b.t<.62?.48:.14+.15*q
  }
  lines.forEach((m,i)=>{
   m.visible=wind&&b.type==='shards'
   if(m.visible)m.position.set(A.shardX(b,i),.13,-terrain)
  })
  if(!body.visible)return
  const jump=bite.visible?ease((q-.73)/.27):0,open=b?.state==='open'
  if(b){
   lastX=b.x+(bite.visible?jump*(b.aim.x-b.x):0)
   lastS=b.s+(bite.visible?jump*(b.aim.s-b.s):0)
  }
  const x=g.crossing?0:lastX,s=g.crossing?184:lastS,sink=g.shatter?1-g.shatter/1.35:0
  const y=sink?lastY:g.crossing?-2.5:open?1.14:2.37+.22*sin(t*3)+q*1.13-jump*2.05
  if(b){lastDir=b.dir;lastY=y}
  const shock=recoil(b),fall=ease(sink/.84)
  head.position.set(x,y-fall*6+.26*shock,-s)
  head.rotation.y=-lastDir
  head.rotation.x=(open?-.14:.078*sin(t*2))+.34*q-.52*jump+.27*shock-.51*fall
  head.rotation.z=.18*shock*(b?.hitSide||1)+.8*fall
  jaw.rotation.x=-.09-(wind?.82*ease(q*2)*(1-jump):open?.38:.12)-.25*shock-.41*sin(sink*PI)
  gem.material=g.slow?bright:open?glow:fire
  for(let m of eyes)m.material=cone.visible?hot:glow
  skin.material=b?.flash>0?hot:normalMat
  breath.visible=wind||g.slow>0
  for(let i=0;i<segments.length;i++){
   let seg=segments[i],z=i+1,scale=1.15-i*.048
   if(g.crossing){
    seg.position.set(0,-1.28,-184+z*.69);seg.rotation.set(0,PI,0);seg.scale.set(1.32,.52,.92)
   }else{
    const curl=sin(z*.29),d=x>0?-1:1,submerge=ease((sink-i*.032)/.6)
    seg.position.set(x+d*curl*z*.9,y+sin(z*.51+t*.9)*min(z*.29,1.4)-z*.26-submerge*(6+i*.53),-s-z*1.77)
    seg.rotation.set(.22*cos(t+z*.6),-d*curl*.64,wind&&b.type==='shards'?.18*sin(t*28+i):.19*sin(t+z)+submerge*1.17+.31*shock/z)
    seg.scale.setScalar(scale*(1-submerge*.72))
   }
  }
 }
}
