import {BufferGeometry,BufferAttribute,Color,Mesh,MeshBasicMaterial,DoubleSide,DynamicDrawUsage} from '../../vendor/three/three.module.js'
const {sin,cos,min,floor}=Math

// Vértices consecutivos por tufo. Cores e índices permanecem na GPU.
function field(parent,slots,shape,triangles){
 const geo=new BufferGeometry(),indices=[],colors=[],rgb=new Color()
 const positions=new BufferAttribute(new Float32Array(slots*shape.length*3),3)
 positions.setUsage(DynamicDrawUsage)
 for(let i=0;i<slots;i++){
  for(const index of triangles)indices.push(index+i*shape.length)
  for(const v of shape){
   rgb.setHex(v.color)
   colors.push(rgb.r,rgb.g,rgb.b)
  }
 }
 geo.setAttribute('position',positions)
 geo.setAttribute('color',new BufferAttribute(new Float32Array(colors),3))
 geo.setIndex(indices)
 const mesh=new Mesh(geo,new MeshBasicMaterial({vertexColors:true,side:DoubleSide}))
 mesh.frustumCulled=false
 mesh.visible=false
 parent.add(mesh)
 function commit(n){
  mesh.visible=n>0
  geo.setDrawRange(0,n*triangles.length)
  geo.userData.activeFloats=n*shape.length*3
  if(!n)return
  positions.clearUpdateRanges()
  positions.addUpdateRange(0,n*shape.length*3)
  positions.needsUpdate=true
 }
 return {mesh,positions,commit}
}

function bouquet(coast){
 const shape=[],triangles=[]
 const palette=coast?[0x467e70,0x82ab81,0x507d68,0xa9b669]:[0x397949,0x92b740,0xb4cb59,0x58a75f]
 function vertex(x,y,z,color){shape.push({x,y,z,color,bend:y*y})}
 for(let j=0;j<12;j++){
  const a=j*2.4,dx=sin(a),dz=cos(a),head=j>=9
  const h=head?(coast?.8:1.03)+.13*cos(j*3):(coast?.47:.67)+.22*sin(j*1.7)
  const r=head?.18:.41+.13*cos(j),w=head?.039:coast?.081:.12
  const i=shape.length,c=palette[j%4]
  vertex(dx*.08,.0,dz*.08,0x244838)
  vertex(dx*r*.48+w*dz,h*.48,dz*r*.48-w*dx,c)
  vertex(dx*r*.48-w*dz,h*.48,dz*r*.48+w*dx,c)
  // Pontas curvas, com reflexo frio na costa e dourado no jardim.
  const arch=head?0:.14+.06*sin(j)
  vertex(dx*(r+arch),h-arch*.55,dz*(r+arch),head?0xb6c671:coast?0x9edbc2:0xe3df78)
  triangles.push(i,i+1,i+2,i+1,i+3,i+2)
  if(head){
   const color=coast?0xe7ab72:j===10?0xf26759:0xffae30
   vertex(dx*r-.09,h+.087,dz*r,color)
   vertex(dx*r+.09,h+.087,dz*r,color)
   vertex(dx*r,h+.19,dz*r-.06,0xffeda0)
   vertex(dx*r,h+.09,dz*r+.1,color)
   triangles.push(i+4,i+3,i+7,i+5,i+3,i+7,i+4,i+7,i+6,i+5,i+7,i+6)
  }
 }
 return {shape,triangles}
}

export function reeds(parent,sites,coast){
 const {shape,triangles}=bouquet(coast)
 // Dimensiona o buffer para a seção de maior densidade, não para o mapa todo.
 const sorted=sites.slice().sort((a,b)=>a.z-b.z)
 let slots=0
 for(let i=0,j=0;i<sorted.length;i++){
  while(sorted[i].z-sorted[j].z>41)j++
  slots=Math.max(slots,i-j+1)
 }
 const batch=field(parent,slots,shape,triangles)
 let previous=-1,depth
 function update(s,time,low,reduced){
  const tick=reduced?0:floor(time*(low?15:30))+1
  const center=floor(s),key=center*2+Number(!!low)
  if(tick===previous&&depth===key)return
  previous=tick;depth=key
  const t=reduced?0:time
  let n=0,i=0
  for(const site of sites){
   const {x,y,z}=site
   if(-z<center-10||-z>center+(low?18:31))continue
   const phase=x*.71-z*.91
   const gust=reduced?0:(.5+.5*sin(.54*z+.26*x+t*1.74))**3
   const breeze=reduced?0:.055+.22*gust+.083*sin(phase+t*2.1)+.034*sin(phase*1.67+t*4.3)
   const tilt=.42*breeze,scale=.97+.16*cos(phase)
   const u=cos(phase),v=sin(phase)
   for(const a of shape){
    const shift=a.bend*breeze*(1+.36*a.x-.25*a.z)
    batch.positions.setXYZ(i++,x+(a.x*u-a.z*v)*scale+shift,y+a.y*scale-shift*tilt,z+(a.z*u+a.x*v)*scale+shift*.41)
   }
   n++
  }
  batch.commit(n)
 }
 return {mesh:batch.mesh,update}
}

// Pétalas, brasas e lascas ocupam uma única malha. Ao avançar, somente as
// partículas que já saíram atrás da câmera reaparecem à frente.
export function flakes(scene){
 const shape=[0xfffada,0xffbc72,0xfff6de,0xffdf9b].map(color=>({color}))
 const batch=field(scene,42,shape,[0,1,2,2,1,3])
 let previous=-1,region,range,count
 function update(g,t,low,reduced,focus){
  const n=reduced?0:focus?(low?4:9):low?14:42
  const zone=g.heart?5:g.fortress?4:g.archive?3:g.forge?2:g.garden?1:0
  const tick=floor(t*(low?15:30)),center=floor(g.p.s)
  if(previous===tick&&region===zone&&range===center&&count===n)return
  if(zone!==region)batch.mesh.material.color.setHex([0xffe2bc,0xffbf92,0xff7e32,0x94ffff,0xe7dbdb,0xffca66][zone])
  previous=tick;region=zone;range=center;count=n
  const rise=g.forge||g.heart,size=g.garden?.122:g.archive?.079:.056
  for(let i=0;i<n;i++){
   const a=i*2.4+t*(.86+.23*sin(i)),phase=(i*.618+t*(rise?.18:.094)*(1+.3*cos(i)))%1
   const row=i*17.31,anchor=row+36*Math.floor((center+26-row)/36)
   // Pétalas oscilam de lado, brasas sobem em espirais e cinzas derivam.
   const drift=rise?.45*cos(phase*9+i):g.garden?1.6*sin(phase*5+i):g.fortress?3*(phase-.5):0
   const x=sin(i*13.62+.5)*10+sin(a)*1.17+drift
   const y=.25+7*(rise?phase:1-phase)+(g.garden?.23*sin(a*3):0),z=-anchor+cos(a*.78)
   const fold=g.garden?.41+.32*cos(a*4):rise?.32:.55
   const h=size*min(1,phase*12,(1-phase)*12),dx=h*cos(a*2),dy=h*sin(a*2),j=i*4
   batch.positions.setXYZ(j,x-dx,y-dy,z)
   batch.positions.setXYZ(j+1,x+dy*fold,y-dx*fold,z+h*.44)
   batch.positions.setXYZ(j+2,x-dy*fold,y+dx*fold,z+h*.44)
   batch.positions.setXYZ(j+3,x+dx,y+dy,z+h*sin(a))
  }
  batch.commit(n)
 }
 return {mesh:batch.mesh,update}
}
