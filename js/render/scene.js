import {createPortRoute} from './namar-view.js'
import {ladder,winch,channel,channelKey} from '../game/namar.js'
import {pottery} from './pottery.js'
import {wardrobe} from './wardrobe.js'
import {compactShape,groundShadow,weaponLight} from './figure.js'
import {slabGeometry,slabLight} from './scenery.js'
import {Defeats,track,recoil as impact} from './enemy-motion.js'
import {createHeart} from './heart-view.js'
import {createFortress} from './fortress-view.js'
import {flakes,reeds} from './breeze.js'
import {makeTide,lamps as quayLamps} from './tides.js'
import {sparkBatch,advanceSpark,launchFragment,collectFragment} from './sparks.js'
import {animateMaul} from './maul.js'
import {finishArcs,weaponTone,weaponSurge,impactLight,contact,trailStrength,cameraPulse,recoil} from './combat.js'
import {prepareSurface,lightChapter,daylight,followSun} from './finish.js'
import {resizeSurface} from './resolution.js'
import {createArchive} from './archive-view.js'
import {caches,pad} from '../game/arsenal.js'
import * as F from '../game/forge.js'
import {finishFocus,swing,bodyPose,combatStance,ease,unit,rollPose,landingPose,flinch} from '../game/motion.js'
import {span,isSide,plate,lens,relic,lamps,pyres,crypt,memory,map} from '../game/garden.js'
import {Compat} from './compat.js'
import * as T from '../../vendor/three/three.module.js'
import {width,angle,stone,weight,seal,altar,west,east,brake,sin,cos,PI,clamp,abs,max,min,dist} from '../game/game.js'
const tau=2*PI,V=T.Vector3,C=T.Color,up=new V(0,1,0)
let seed=57072
function rng(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const cache=new Map(),mats=new Map()
function geom(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key)}
function mat(c){if(c.isMaterial)return c
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.74,metalness:.15,flatShading:true}))
 return mats.get(c)
}
function add(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
// O Three atualiza também os descendentes invisíveis. A primeira visita após
// a reativação recalcula toda a cadeia usando a matriz atual do pai.
class SceneGroup extends T.Group{
 updateMatrixWorld(force){if(this.visible)super.updateMatrixWorld(force)}
}
class SceneMesh extends T.Mesh{
 updateMatrixWorld(force){if(this.visible)super.updateMatrixWorld(force)}
}
function group(p,...pos){return add(p,new SceneGroup(),...pos)}
function mesh(p,g,c,x,y,z){return add(p,new SceneMesh(g,mat(c)),x,y,z)}
function box(p,c,x,y,z,w,h,d){let a=mesh(p,geom('b',()=>new T.BoxGeometry()),c,x,y,z);a.scale.set(w,h,d);return a}
// Um octaedro afilado serve para folhas, botões e pequenos seixos.
function bud(p,c,x,y,z,w,h=w,d=w){
 const m=mesh(p,geom('bud',()=>new T.OctahedronGeometry(1)),c,x,y,z)
 m.scale.set(w,h,d)
 return m
}
function paver(p,c,x,y,z,w,h,d,region,margin){
 const m=mesh(p,slabGeometry(margin<=w*.5+.06),c,x,y,z)
 m.scale.set(w,h,d)
 m.userData.corners=slabLight(region,x,-z,margin,w,d)
 return m
}
function inlay(p,c,y,z,r,ratio){
 const key='inlay'+ratio
 const m=mesh(p,geom(key,()=>new T.RingGeometry(1-ratio,1+ratio,36)),c,0,y,z)
 m.scale.setScalar(r);m.rotation.x=-PI/2
}
function ball(p,c,x,y,z,w,h=w,d=w,detail=0){let a=mesh(p,geom('s'+detail,()=>new T.IcosahedronGeometry(1,detail)),c,x,y,z);a.scale.set(w,h,d);return a}
function cyl(p,c,x,y,z,a,b,h,n=10){const r=a/b;let m=mesh(p,geom('c'+n+'_'+r,()=>new T.CylinderGeometry(r,1,1,n)),c,x,y,z);m.scale.set(b,h,b);return m}
function tor(p,c,x,y,z,r,w=.06,arc=tau,segments=r<.25?Math.max(9,Math.ceil(18*arc/tau)):32){
 let m=mesh(p,geom('t'+w+'_'+arc+'_'+segments,()=>new T.TorusGeometry(1,w,segments===7||segments===10||segments===14?4:5,segments,arc)),c,x,y,z)
 m.scale.setScalar(r);return m
}
function rod(p,c,a,b,r){let h=a.distanceTo(b),m=cyl(p,c,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r,r,h,6);m.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize());return m}
function flat(c,opacity=1){return new T.MeshBasicMaterial({color:c,opacity,transparent:opacity<1,depthWrite:opacity===1,side:T.DoubleSide})}
const bronze=0xb57842,light=0xe8b968,iron=0x354449,dark=0x20252a,teal=0x126168,leather=0x472a21,skin=0xa86440,red=0x872a25,cloth=0x15353c,limestone=0x988874
const chips=[flat(0xc88644),flat(0xffbf71),flat(0x48babe),flat(0xb9f6ef)]
const glow=flat(0x75fff3),fire=flat(0xffd77e),angry=flat(0xff5020)
function merged(obj,material,compact=false){
 const positions=[],normals=[],colors=[],uv=[],indices=[],pos=new V(),nor=new V()
 obj.updateWorldMatrix(true,true)
 let inv=obj.matrixWorld.clone().invert(),mx=new T.Matrix4(),nm=new T.Matrix3()
 obj.traverse(m=>{
 if(!m.isMesh||compact&&m.userData.fullOnly)return
 let g=compact?compactShape(m.geometry):m.geometry,attr=g.attributes,base=positions.length/3
 mx.multiplyMatrices(inv,m.matrixWorld);nm.getNormalMatrix(mx)
 for(let i=0;i<attr.position.count;i++){
 pos.fromBufferAttribute(attr.position,i).applyMatrix4(mx);nor.fromBufferAttribute(attr.normal,i).applyMatrix3(nm).normalize()
 positions.push(pos.x,pos.y,pos.z);normals.push(nor.x,nor.y,nor.z)
 let col=m.material.color
 // Sombreado permanente nas laterais das tábuas e blocos.
 const tone=material.userData.surface ? .84+.16*nor.y : material.userData.figure ? .92+.22*nor.y+.065*abs(nor.x) : 1
 const tint=m.userData.corners?.[(attr.position.getZ(i)>0?2:0)+(attr.position.getX(i)>0?1:0)]
 if(tint)colors.push(col.r*tone*tint[0],col.g*tone*tint[1],col.b*tone*tint[2])
 else colors.push(col.r*tone,col.g*tone,col.b*tone)
 if(material.userData.surface){
  let top=abs(nor.y)>.65,oak=material.userData.surface==='oak'
  let u=top||abs(nor.z)>.65?pos.x:pos.z
  uv.push(u/(oak?5.7:3.8), (top?-pos.z:pos.y)/(oak?3.6:3.8))
 }else if(material.map&&material.userData.figure)uv.push(3*pos.x+1.7*pos.z,3*pos.y-1.3*pos.z)
 else if(!material.userData.figure)uv.push(attr.uv.getX(i),attr.uv.getY(i))
 }
 if(g.index)for(let i of g.index.array)indices.push(i+base)
 else for(let i=0;i<attr.position.count;i++)indices.push(i+base)
 })
 const geo=new T.BufferGeometry()
 for(let [key,a,n] of [['position',positions,3],['normal',normals,3],['color',colors,3],['uv',uv,2]])if(a.length)geo.setAttribute(key,new T.Float32BufferAttribute(a,n))
 geo.setIndex(indices);geo.computeBoundingSphere()
 if(compact)return geo
 obj.clear()
 return mesh(obj,geo,material,0,0,0)
}
function texture(size,paint){let el=document.createElement('canvas');el.width=el.height=size;paint(el.getContext('2d'),size);let tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;return tex}
// A mesma textura de luminância alimenta o relevo WebGL e o amostrador em CPU.
function surface(wood,view){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:wood?.61:.86,metalness:.015})
 m.userData.surface=wood?'oak':'stone'
 let src=new Image()
 src.onload=()=>{
  if(view.renderer.software){
   const canvas=document.createElement('canvas')
   canvas.width=canvas.height=256
   const ctx=canvas.getContext('2d')
   ctx.drawImage(src,0,0,256,256)
   m.userData.tile=prepareSurface(ctx,wood,true)
   view.renderer.last=null
   return
  }
  const map=texture(768,(ctx,n)=>{
   ctx.drawImage(src,0,0,n,n)
   prepareSurface(ctx,wood,false)
  })
  map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
  m.map=map;m.bumpMap=map;m.bumpScale=wood?.052:.081;m.needsUpdate=true
 }
 src.src=new URL(wood?'../../assets/textures/madeira.webp':'../../assets/textures/pedra.webp',import.meta.url).href
 return m
}
const gradient=(color)=>texture(128,(ctx)=>{let g=ctx.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,color);g.addColorStop(1,'transparent');ctx.fillStyle=g;ctx.fillRect(0,0,128,128)})
const white=gradient('white'),shadowMat=new T.MeshBasicMaterial({map:gradient('#041118'),transparent:true,opacity:.88,depthWrite:false})
function shadow(g,x,z,w,d=w,y=.04){let m=mesh(g,geom('p',()=>new T.PlaneGeometry()),shadowMat,x,y,z);m.rotation.x=-PI/2;m.scale.set(w,d,1);return m}
const flares={}
function flare(g,x,y,z,size,c=0xffa04c){
 if(!flares[c])flares[c]=new T.SpriteMaterial({map:white,color:c,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending})
 let m=add(g,new T.Sprite(flares[c]),x,y,z);m.scale.set(size,size,1);return m
}
function disc(g,c,x,y,z,r,inner=0){let m=mesh(g,geom('ring'+inner,()=>new T.RingGeometry(inner,1,48)),c,x,y,z);m.scale.setScalar(r);m.rotation.x=-PI/2;return m}
function column(g,x,z,h,r=.55,broken=false){
 const col=rng()>.4?0x99917f:0x79766b
 cyl(g,col,x,h*.5,z,r*.8,r,h,10)
 if(broken){
  // Substitui o capitel por pedra partida, sem criar colisões ou novos materiais.
  const side=Math.sign(x)||1
  cyl(g,iron,x,.12,z,r*1.4,r*1.4,.24)
  cyl(g,limestone,x,.31,z,r*1.21,r*1.26,.18)
  cyl(g,bronze,x,.46,z,r*1.09,r*1.09,.12)
  for(let k=-1;k<=1;k++){
   const chip=box(g,k===0?limestone:col,x+k*r*.49,h+.07+k*side*.095,z,r*.48,.4,r*(k===0?1.3:.92))
   chip.rotation.z=side*.18-k*.11
   chip.rotation.y=k*.24
  }
  return
 }
 for(let [y,w,dh,c] of [[.14,1.44,.28,iron],[.38,1.27,.2,limestone],[.64,1.08,.24,bronze],[h-.35,.98,.2,bronze],[h-.12,1.19,.29,col]])cyl(g,c,x,y,z,w*r,w*r,dh)
 box(g,col,x,h+.12,z,r*2.4,.23,r*2.4)
}
function lamp(g,lit,x,z,h){
 cyl(g,iron,x,h/2,z,.085,.14,h);cyl(g,bronze,x,h,z,.39,.16,.35)
 cyl(g,light,x,h+.17,z,.44,.44,.06)
 for(let i=0;i<4;i++)cyl(lit,fire,x+(rng()-.5)*.35,h+.4,z+(rng()-.5)*.35,.02,.14,.5+rng()*.56,6).rotation.z=rng()*.4-.2
 flare(lit,x,h+.53,z,2.8)
}
function emblem(g,x,y,z,size,c=glow){
 for(let i=0;i<2;i++){let r=tor(g,c,x,y,z,size,.092,PI*.81,size<.25?undefined:14);r.rotation.z=i*PI+.31}
 box(g,c,x,y,z,size*.61,size*.61,.052).rotation.z=PI/4
}
function banner(g,x,z,h){
 box(g,teal,x,h-1.52,z,1.4,3,.08)
 for(let a of [-1,1])box(g,light,x+.58*a,h-1.5,z+.05,.046,3,.04)
 emblem(g,x,h-1.45,z+.07,.4,light)
 box(g,bronze,x,h,z,2.05,.09,.11)
}
// O halo em WebGL ocupa um único desenho. A ordem por profundidade permite
// escolher o trecho visível sem reconstruir a lista de posições.
function quayGlow(lit){
 const halos=lit.children.filter(o=>o.isSprite&&o.scale.x===2.8)
 halos.sort((a,b)=>b.position.z-a.position.z)
 const geo=new T.BufferGeometry().setFromPoints(halos.map(o=>o.position))
 const mat=new T.PointsMaterial({color:0xffa04c,map:white,opacity:.85,
  transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const points=new T.Points(geo,mat)
 const depths=halos.map(o=>-o.position.z)
 lit.remove(...halos)
 lit.add(points)
 return (s,camera,t)=>{
  let first=0,end=0
  while(first<depths.length&&depths[first]<=s-15)first++
  end=first
  while(end<depths.length&&depths[end]<s+40)end++
  geo.setDrawRange(first,end-first)
  points.visible=end>first
  mat.size=(2.8+.08*sin(t*4.2)+.045*cos(t*7.4))*camera.projectionMatrix.elements[5]
 }
}
function staticWorld(view){
 const sites=[]
 let {scene}=view,stoneMat=surface(false,view),woodMat=surface(true,view),g=new T.Group(),deck=new T.Group(),lit=group(scene)
 view.stoneMat=stoneMat;view.woodMat=woodMat
 function section(){
  for(let part of [g,deck])if(part.children.length){
   let m=merged(part,part===deck?woodMat:stoneMat)
   m.geometry.computeBoundingBox()
   m.castShadow=true;m.receiveShadow=true;m.userData.fixed=true;m.updateMatrix();m.matrixAutoUpdate=false;scene.add(part)
  }
  g=new T.Group();deck=new T.Group()
 }
 let walls=[0x958b7e,0x9c9282,0x888886,0x888476,0x81807c,0x999687]
 for(let s=-3;s<112;s++){
 let w=width(s),wood=w<4
 if(s%16===0&&s>0)section()
 if(s>=46&&s<51||s>=70&&s<72)continue // Plataformas móveis do Porto
 // Rochas de basalto fora das passarelas. O topo claro acompanha o corte da pedra.
 if([7,29,49,74,90].includes(s))for(const side of [-1,1]){
  if(s===7&&side===1)continue
  for(let j=0;j<6;j++){
   const x=side*(w+2.6+j*.74),z=-s+.87*cos(j*2.2),h=1.44+.77*sin(j*1.47+s)
   const base=group(g,x,-2.05,z)
   base.rotation.z=side*.13
   cyl(base,0x35565a,0,h/2,0,.73,1.06,h,6)
   cyl(base,0x718381,0,h+.11,0,.66,.74,.22,6)
   cyl(base,0xa9ab91,0,h+.237,0,.62,.66,.034,6)
   if(h>1.46)sites.push(base.localToWorld(new V(0,h+.25,0)))
  }
 }
 box(g,wood?0x463128:0x464c4b,0,-1.07,-s-.5,w*2,1.91,1)
 if(wood){
 for(let j=0;j<3;j++){let m=box(deck,[0xac8768,0x926f59,0xa37d61][Math.floor(rng()*3)],rng()*.1,-.076,-s-j/3-.16,w*2-.08,.15,.316);m.rotation.z=(rng()-.5)*.006}
 }else{
 for(let x=-w;x<w-.04;){let dx=min(w-x,1.02+Math.floor(rng()*4)*.46)
 if(w-x-dx<.65)dx=w-x
 let m=paver(g,walls[Math.floor(rng()*walls.length)],x+dx/2,-.092-rng()*.008,-s-.5,dx-.025,.18,.973,'port',w-abs(x+dx/2));m.rotation.y=(rng()-.5)*.01;x+=dx}
 }
 for(let a of [-1,1]){
 let x=a*(w-.18)
 if(a>0&&(s>=4&&s<8||s>=37&&s<41||s>=57&&s<61)||a<0&&s>=34&&s<38)continue
 if(!wood)box(g,0xb3a185,x,.07,-s-.5,.38,.22,.984)
 // Blocos de contenção com a linha úmida da maré na base dos cais.
 if(!wood&&s%3===0&&width(s+1)===w){
  const bank=x+a*.42
  box(g,0x3d6662,bank,-.95,-s-.5,.89,.65,1.83)
  box(g,0x777769,bank,-.43,-s-.5,.74,.38,1.74)
  box(g,0xb39768,bank,-.18,-s-.5,.84,.12,1.88)
 }
 if(wood&&s%2===0){
 cyl(deck,0x674532,x,.06,-s,.13,.19,1.95,9)
 for(let h of [.48,.54,.60])cyl(g,0xb59d7a,x,h,-s,.17,.166,.05,9)
 for(let z of [.17,.81,1.17,1.81])cyl(g,iron,x*.72,.002,-s-z,.035,.046,.03,6)
 cyl(g,bronze,x,.72,-s,.155,.155,.13,7)
 if(width(s+1)<4){rod(g,0x594235,new V(x,.75,-s),new V(x,.54,-s-1),.048);rod(g,0x594235,new V(x,.54,-s-1),new V(x,.75,-s-2),.048)}
 }
 if(!wood&&s%5===2&&s!==57&&width(s+1)===w)sites.push(new V(x,.17,-s-.5))
 if(!wood&&s%5===0&&s!==60){
 let h=.63+rng()**2*3.64;column(g,x+a*.42,-s,h,.49,s%10!==0)
 if(s%10===0)lamp(g,lit,x,-s,h+.17)
 }
 }
 }
 section()
 // Reúne objetos da mesma praça, preservando a ordem de geração das variações.
 const plazas=Array.from({length:5},()=>new T.Group())
 const plaza=s=>plazas[s<=24?0:s<=46?1:s<=70?2:s<=91?3:4]
 for(let s of [10,16,20,33,38,43,54,56,64,79,84,98,104]){
 g=plaza(s)
 for(let a of [-1,1]){
 let xx=(width(s)-.59)*a
 for(let j=0;j<11;j++){let r=rng()*.29+.065
 bud(g,j%2?0x63574b:0x3b4744,xx-a*rng()**2,.06,-s+rng()*2,r,r*.47,r*.87).rotation.y=rng()*2}

 }
}
 for(let s of quayLamps){
  for(let a of [-1,1])lamp(plaza(s),lit,a*(width(s)-.22),-s,1.3)
 }
 for(let s of [24,46,70,91]){
 g=plaza(s)
 for(let a of [-1,1]){
 let x=a*3.68
 // Mísulas e vergas sobre os estandartes.
 box(g,0xb89b71,x+a*1.24,3.65,-s,3.46,.33,.94)
 box(g,bronze,x+a*1.24,3.9,-s,3.57,.14,.99)
 box(g,limestone,x+a*2.32,2.82,-s,.39,1.9,.69)
 box(g,0xb49772,x+a*1.54,3.04,-s,1.62,.26,.56).rotation.z=-a*.62
 column(g,x,-s,5,.78);banner(g,x,-s+1,4.68);box(g,0x585955,x+a*2.4,.95,-s,4,2,1.32)
 box(g,0xa58d66,x+a*2.4,2,-s,4,.18,1.5)
 }
 }
 for(let s of [15,35,55,80,100])for(let a of [-1,1]){
 g=plaza(s)
 if(s===35&&a===-1)continue
 let x=width(s)*a
 for(let j=0;j<5;j++){let h=rng()+.27;ball(g,0x696966,x+(rng()-.45),.06, -s+rng()*2,h,h*.85,h)}
 }
 for(let s of [17,40,60,82,102]){
  for(let r of [3.2,3.4,3.53])inlay(plaza(s),r===3.4?bronze:0x625948,.014,-s,r,.013)
 }
 for(const part of plazas){g=part;section()}
 // Os detalhes do fundo ficam no panorama. Só o costão mais próximo exige paralaxe.
 for(let s of [8,23,36,51,67,82,96,111]){
  for(let a of [-1,1])for(let j=0;j<4;j++){
   let x=a*(15+rng()*6),z=-s-rng()*6
   ball(g,0x455557,x,-2.6,z,1.6+rng()*2,1.57+rng()*2.28,2+rng()*2,1).rotation.y=rng()*3
   if(j===2){
    // Ruínas do quebra-mar em uma segunda linha atrás dos barcos.
    const h=4.7+2.55*sin(s*a)
    box(g,0x42565b,x+a*5,h*.5-1,z,3.2,h+3,3.7)
    box(g,0x8b8880,x+a*5,h+.57,z,3.7,.3,4.1)
    for(let u=-1;u<=1;u++)box(g,0x687478,x+a*5+1.43*u,h+1,z+1.55,.71,.8,.89)
   }
  }
  section()
 }
 for(let a of [-1,1]){for(let j=0;j<11;j++){
 let x=a*(13+j*4.2);column(g,x,-130,16,1.55);box(g,0x786c5e,x,16.75,-130,4.22,1.3,3.95)
 }}
 for(let j=0;j<19;j++)ball(g,0x465050,rng()*27-13,-2,-131+rng()*10,4,6+rng()*6,5)
 cyl(g,limestone,0,15,-133,3.5,6,27,14)
 for(let j=0;j<6;j++)cyl(g,j%2===0?bronze:iron,0,8+j*4,-133,5.91-j*.39,5.97-j*.39,.66,14)
 cyl(g,bronze,0,29,-133,5.3,3.6,1.5,14);cyl(g,iron,0,34,-133,.16,5,4)
 cyl(lit,fire,0,31,-133,3.6,3.6,4);flare(lit,0,31,-128,21)
 section()
 for(let [s,a] of [[12,-1],[34,1],[58,-1],[82,1],[100,-1]]){
 let x=a*(14+rng()*2)+(a===1&&(s===34||s===58)?8:0)
 cyl(deck,0x554433,x,1.4,-s,.092,.155,8.9)
 box(g,bronze,x,4.7,-s,4.2,.095,.095)
 for(let y=0;y<9;y++)box(deck,y%2?0x934938:0x954b39,x+.22*sin(y*.42),4.45-y*.56,-s+.58*sin(y*.42),3.98-.098*y,.58,.078)
 for(let j=0;j<4;j++)box(deck,j%2?0x593526:0x49372b,x,-1.23+j*.29,-s,2.75+j*.38,.33,5.8+j*.45)
 for(let k of [-1,1])rod(g,0x33261c,new V(x,5.67,-s),new V(x+k*2,0,-s+3.31),.043)
 section()
 }
 // Agrupa as chamas por trecho. Os halos continuam voltados à câmera.
 const flames=new Map()
 for(const item of [...lit.children]){
  if(!item.isMesh)continue
  const sector=Math.floor(-item.position.z/12)
  if(!flames.has(sector))flames.set(sector,group(lit))
  flames.get(sector).add(item)
 }
 for(const cluster of flames.values())merged(cluster,fire)
 if(!view.renderer.software)view.halos=quayGlow(lit)
 view.portLights=lit.children.filter(o=>!o.isPoints)
 for(const m of view.portLights){
  if(m.isSprite)m.userData.depth=-m.position.z
  else m.userData.depth=-m.children[0].geometry.boundingSphere.center.z
 }
 view.port=group(scene)
 for(let obj of [...scene.children])if(obj!==view.port)view.port.add(obj)
 view.coast=reeds(view.port,sites,true)
 view.flakes=flakes(scene)
 view.water=makeTide(scene)
 let sun=new T.DirectionalLight(0xffd298,3.08)
 sun.position.set(-9,15,-10);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
 Object.assign(sun.shadow.camera,{left:-16,right:16,top:16,bottom:-16,near:.5,far:56});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0006;sun.shadow.normalBias=.035
 view.hemi=new T.HemisphereLight(0xc0e2f7,0x9b8572,1.53)
 scene.add(sun,sun.target,view.hemi);view.sun=sun
 scene.fog=new T.FogExp2(0x879298,.031)
 const rim=new T.DirectionalLight(0xffc077,1.36)
 view.rim=rim;rim.position.set(7,2.7,3);scene.add(rim)
 view.aurora=new T.PointLight(0x55fff4,0,5.5,1.8);scene.add(view.aurora)
}
const normalMat=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.62,metalness:.28})
// Os metais polidos compartilham o acabamento entre o jogo e o retrato.
const alloy=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.32,metalness:.56})
const fabric=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.94,metalness:.03})
const armorMat=new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.49,metalness:.34})
for(const m of [alloy,fabric,armorMat])m.userData.figure=true
// Grão escovado, escamas sobrepostas e trama. Uma textura por conjunto.
function surfaceCoat(kind){
 const m=(kind==='leaves'?fabric:alloy).clone(),data=new Uint8Array(32*32*4)
 for(let y=0;y<32;y++)for(let x=0;x<32;x++){
  const u=(x+4*((y>>3)&1))%8-4
  const grain=sin(x*31+y*137)*7
  const shade=kind==='leaves'?(((x+y)%4<2)===!!(y&2)?250:206):
   kind==='scales'?(y%8===Math.round(6-u*u*.25)?171:249-y%8*4):
   233+12*sin(y*19+x*.22)
  const i=4*(32*y+x)
  data[i]=data[i+1]=data[i+2]=Math.min(255,shade+grain)
  data[i+3]=255
 }
 const map=new T.DataTexture(data,32,32)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 m.map=map
 return m
}
const bronzeCoat=surfaceCoat('shell'),scaleCoat=surfaceCoat('scales'),weave=surfaceCoat('leaves')
scaleCoat.roughness=.41
const steel=alloy.clone()
steel.roughness=.23
steel.metalness=.67
function finish(id,hero){
 if(id.startsWith('gearshell'))return bronzeCoat
 if(id.startsWith('gearscales'))return scaleCoat
 if(id.startsWith('gearleaves'))return weave
 if(/^(elo|fin|limiar)/.test(id))return steel
 if(/^gear(claw|ember|prism)/.test(id))return alloy
 if(/^(tail|thigh)/.test(id)||hero&&id==='chest')return fabric
 return armorMat
}
const elementCount=(fire,lite)=>fire?(lite?10:22):(lite?4:7)
const lightning=flat(0x58bfff),bright=flat(0x99fff6),hot=flat(0xffc079),ghostMat=flat(0x60e8dd,.43)
const translucentFist=normalMat.clone()
translucentFist.transparent=true;translucentFist.opacity=.21
const eliteCoats=[0xffab58,0x72cafe,,0x51f6bc].map(color=>{
 const coat=armorMat.clone()
 coat.color.setHex(color)
 coat.emissive.setHex(color).multiplyScalar(.19)
 return coat
})
const runeGlow={storm:flat(0xbe9bff),tide:flat(0x59efca),coal:flat(0xff4762),dawn:flat(0xffdf75)}
const avCache={}
// Fita reutilizada por cada Elo. A largura diminui até o ponto mais antigo.
function ribbon(root,color,opacity){
 const segments=16,geo=new T.BufferGeometry(),positions=new Float32Array(6*(segments+1))
 const attr=new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage),idx=[]
 for(let i=0;i<segments;i++){let j=i*2;idx.push(j,j+1,j+2,j+1,j+3,j+2)}
 geo.setAttribute('position',attr);geo.setAttribute('normal',new T.BufferAttribute(new Float32Array(positions.length).fill(.577),3))
 geo.setIndex(idx)
 // Gradiente fixo do fio claro até a cauda. Só as posições mudam no golpe.
 const colors=[]
 for(let i=0;i<=segments;i++){
  const value=1-.93*(i/segments)**1.35
  colors.push(value,value,value,value*.57,value*.78,value)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 let strip=mesh(root,geo,arcMat(color,opacity),0,0,0)
 strip.material.vertexColors=true
 strip.material.userData.trail=true
 strip.frustumCulled=false;strip.renderOrder=4
 return {strip,attr,segments}
}
function drawTrail(wake,edge,a,chain,side,y,hand,strength,tier){
 const n=wake.segments
 wake.strip.visible=edge.strip.visible=true
 wake.strip.material.opacity=.48*strength
 edge.strip.material.opacity=.97*strength
 for(let j=0;j<=n;j++){
  const u=j/n,q=swing(a,chain,side,a.t-(a.type==='heavy'?.139:.106)*u)
  const x=hand.x+(q.x-hand.x)*q.power
  const z=hand.z-.11+(q.z-hand.z+.11)*q.power
  const h=hand.y-.16+(y+q.y-hand.y+.16)*q.power
  // O fio se estreita na cauda e abre na passagem da lâmina.
  const width=(1-u*u)*q.power*(q.heavy?.43:.32)*(1+tier*.12)*(.76+.4*sin(u*PI))
  const dx=-x*width*.42,dy=q.heavy?width:-width*.48,dz=-z*width*.42+(q.heavy?width:0)
  wake.attr.setXYZ(j*2,x,h,z)
  edge.attr.setXYZ(j*2,x,h,z)
  wake.attr.setXYZ(j*2+1,x+dx,h+dy,z+dz)
  const rim=.09+.13*(1-u)+tier*.025
  edge.attr.setXYZ(j*2+1,x+dx*rim,h+dy*rim,z+dz*rim)
 }
 wake.attr.needsUpdate=edge.attr.needsUpdate=true
}
// Uma malha por corrente. Os seis trechos compartilham os anéis das extremidades.
function chainMesh(root,side){
 const geo=new T.CylinderGeometry(1,1,1,4,6,true)
 const pos=geo.attributes.position.setUsage(T.DynamicDrawUsage)
 const cord=mesh(root,geo,glow.clone(),0,0,0)
 cord.name='chain'+side
 cord.frustumCulled=false
 const xAxis=new V(),zAxis=new V(),dir=new V(),rotation=new T.Quaternion()
 function bend(hand,end,power,width,reduced){
  dir.subVectors(end,hand)
  const length=dir.length()
  rotation.setFromUnitVectors(up,dir.normalize())
  xAxis.set(width,0,0).applyQuaternion(rotation)
  zAxis.set(0,0,width).applyQuaternion(rotation)
  const slack=reduced?0:min(.32,.19*length)*(1-power)
  for(let row=0;row<=6;row++){
   const u=1-row/6,arc=4*u*(1-u)*slack
   const x=hand.x+(end.x-hand.x)*u+side*arc*.58
   const y=hand.y+(end.y-hand.y)*u-arc
   const z=hand.z+(end.z-hand.z)*u
   const n=row*5
   pos.setXYZ(n,x+zAxis.x,y+zAxis.y,z+zAxis.z)
   pos.setXYZ(n+1,x+xAxis.x,y+xAxis.y,z+xAxis.z)
   pos.setXYZ(n+2,x-zAxis.x,y-zAxis.y,z-zAxis.z)
   pos.setXYZ(n+3,x-xAxis.x,y-xAxis.y,z-xAxis.z)
   pos.copyAt(n+4,pos,n)
  }
  pos.needsUpdate=true
 }
 return {cord,bend}
}
function resonance(root,arm,i,bake,ghost,tips){
 const chroma=ghost?0x6bffff:0x36e6e7
 const anchor=group(arm,0,-.43,-.042),head=group(root)
 tips.push(head)
 let ring=tor(head,bronze,0,0,0,.215,.28,PI*.82);ring.rotation.z=.26
 ring=tor(head,light,0,0,0,.215,.23,PI*.82);ring.rotation.z=PI+.26
 for(let k of [-1,1]){
  let tip=cyl(head,i===1?0xbbc3c0:light,0,.246*k,0,.018,.088,.156,5)
  if(k<0)tip.rotation.z=PI
 }
 for(const k of [-1,1])box(head,0x93d6da,k*.201,0,0,.079,.093,.125).rotation.z=PI/4
 box(head,iron,0,0,0,.19,.22,.18).rotation.z=.785
 // Garras opostas fundidas à malha do Elo.
 for(const side of [-1,1]){
  bud(head,light,side*.126,side*.128,0,.047,.105,.053).rotation.z=-.76
  bud(head,0xa5bfca,side*.205,-side*.096,0,.048,.107,.056).rotation.z=-.46
 }
 bake(head,'elo'+i)
 const teeth=[]
 for(let level=2;level<=4;level++){
  const tooth=group(head)
  for(let d of [-1,1]){
   const a=(level-2)*.68-.68
   let t=cyl(tooth,level===4?0xaaffef:light,d*.28*cos(a),d*.28*sin(a),0,.005,.065,.14+(level-2)*.042,5)
   t.rotation.z=a-d*PI/2
  }
  bake(tooth,'fin'+level);teeth.push(tooth)
 }
 const jewel=bud(head,glow.clone(),0,0,0,.134,.153,.14)
 const {cord,bend}=chainMesh(root,i),spark=flare(head,0,0,0,.79,chroma)
 // A textura é compartilhada. Só a cor muda em cada arma.
 spark.material=spark.material.clone()
 const wake=ribbon(root,chroma,.48),edge=ribbon(root,0xfff3cc,.97)
 const hand=new V(),end=new V()
 return (o,y,t,reduced)=>{
  head.visible=cord.visible=!o.action?.hammer
  if(!head.visible){wake.strip.visible=edge.strip.visible=false;return}
  for(let j=0;j<3;j++)teeth[j].visible=(o.gear?.elos||1)>=2+j
  let a=o.action,q=a?swing(a,o.chain,i):null
  root.worldToLocal(anchor.getWorldPosition(hand))
  const sway=reduced?0:(o.gait||0)*sin((o.step||0)-.56)
  end.copy(hand);end.y-=.16;end.z-=.11+i*.084*sway
  end.x+=i*.035*abs(sway)
  if(q?.power>0){
   end.x+=(q.x-end.x)*q.power;end.y+=(y+q.y-end.y)*q.power
   end.z+=(q.z-end.z)*q.power
  }
  const power=q?.power||0,spin=power*(q?.sweep||0)
  head.position.copy(end);head.rotation.set(spin*PI,i*.46+spin*1.4,i*.42+.18*sway*(1-power))
  const charged=!ghost&&(a?.infused||a?.follow),flame=charged&&a.move==='vortex'
  const tone=weaponTone(o.gear,flame,ghost)
  const surge=weaponSurge(a,tone,t,reduced)
  const rank=ghost?0:(o.gear?.elos||1)-1
  jewel.material.color.setHex(tone.edge)
  jewel.rotation.z=i*(.785+surge)
  cord.material.color.setHex(tone.core)
  if(tone.tier===2&&!reduced)head.rotation.z+=i*.16*sin(t*4)
  head.scale.setScalar(1+rank*.07)
  bend(hand,end,power,.025*(1+rank*.13+(charged?.7:0)),reduced)
  spark.material.color.setHex(tone.tier?tone.core:flame?0xff8c43:charged?0x90dbff:tone.core)
  spark.scale.setScalar(.59+surge+(a?.charge||0)*.77+(q?.power||0)*.78+(ghost?0:.08*((o.gear?.elos||1)-1)))
  wake.strip.visible=edge.strip.visible=false
  const strength=!reduced&&q?.power?trailStrength(a,q.power,q.heavy):0
  if(strength>0){
   const fireTrail=!ghost&&(o.rage||q.heavy&&!(o.gear?.elos>1))
   wake.strip.material.color.setHex(tone.tier?tone.core:flame?0xff6124:charged?0x4dafff:fireTrail?0xffaa3d:(a.move==='pierce'||a.move==='vortex'||a.move==='riposte')&&!ghost?0x94ffea:tone.core)
   edge.strip.material.color.setHex(tone.tier?tone.edge:flame?0xffdb87:charged?0xf3ffff:fireTrail?0xfff0ac:tone.edge)
   drawTrail(wake,edge,a,o.chain,i,y,hand,strength,Math.min(3,(tone.tier||0)+rank*.55))
  }
 }
}
function iram(root,body,chest,bake,ghost){
 let arms=[],legs=[],weapons=[],tips=[],parts=[],hair=0x261b19,linen=0xdbc6a2,navy=0x243c42,steel=0x879da4
 const armor=(obj,name)=>{parts.push(bake(obj,name))}
 // Casaco naval cruzado, cinto e fecho de família.
 cyl(chest,navy,0,.162,0,.383,.248,.578,10).scale.z=.247
 cyl(chest,cloth,0,-.122,0,.247,.336,.278,11).scale.z=.227
 cyl(chest,leather,0,-.053,0,.312,.308,.129,11).scale.z=.256
 for(let k of [-1,1]){
  box(chest,bronze,.288*k,-.04,0,.073,.115,.22)
  for(let side of [-1,1]){
   let band=box(chest,leather,.15*k,.238,.22*side,.113,.494,.056)
   band.rotation.z=-k*.52
   let stud=box(chest,light,.19*k,.31,.253*side,.096,.05,.024)
   stud.rotation.z=-k*.52
  }
 }
 box(chest,light,0,-.058,-.26,.146,.093,.04)
 // A insígnia acompanha a inclinação do peito, sem entrar na gola.
 for(const k of [-1,1]){
  const badge=group(chest,0,.209,k*.342)
  badge.rotation.x=.23*k
  emblem(badge,0,0,0,.16,light)
  bud(badge,0xffdb8c,0,0,k*.03,.044,.194,.024)
  bud(badge,light,0,0,k*.03,.156,.039,.024)
  bud(badge,0x39bdbc,0,0,k*.057,.041,.064,.026)
 }
 ball(chest,skin,0,.5,0,.134,.166,.117,1)
 cyl(chest,teal,0,.459,0,.206,.347,.142,11).scale.z=.26
 cyl(chest,navy,0,.526,0,.201,.268,.078,11).scale.z=.208
 // Rosto, barba e mecha prateada.
 ball(chest,0xb77150,0,.696,-.021,.182,.235,.204,2)
 ball(chest,hair,0,.602,-.109,.153,.144,.142,1)
 ball(chest,hair,0,.816,.019,.204,.174,.216,2)
 ball(chest,hair,0,.716,.099,.181,.156,.129,1)
 for(let j=-3;j<=3;j++){
  let lock=ball(chest,j===-2?linen:j%2?0x31231d:hair,j*.049,.869-.006*j*j,.017,.063,.112,.216-.006*j*j)
  lock.rotation.x=-.24;lock.rotation.z=-.19
 }
 for(let i of [-1,1]){
  ball(chest,skin,.175*i,.698,0,.038,.06,.039,1)
  box(chest,hair,.078*i,.744,-.202,.101,.027,.033).rotation.z=i*.19
  box(chest,0x241812,.074*i,.708,-.21,.071,.024,.017)
  box(chest,linen,.077*i,.709,-.222,.051,.011,.009)
  box(chest,hair,.154*i,.655,-.074,.046,.15,.073).rotation.x=.31
 }
 bud(chest,skin,0,.678,-.23,.032,.061,.037)
 box(chest,0x803f31,0,.613,-.249,.065,.012,.009).userData.fullOnly=true
 for(const d of [-1,1]){
  box(chest,0xc78155,.072*d,.709,-.228,.018,.012,.006)
  box(chest,0x271710,.072*d,.709,-.232,.009,.011,.004).userData.fullOnly=true
  bud(chest,0xce8660,.112*d,.671,-.173,.049,.032,.034).userData.fullOnly=true
  for(let j=0;j<3;j++){
   const lock=bud(chest,d<0&&j===1?0xd5bfa1:0x493329,.145*d,.856-j*.017,-.105+j*.063,.042,.128,.057)
   lock.rotation.set(.69,.12*d,-.24*d)
   lock.userData.fullOnly=true
  }
 }
 // Argolas de navegante, mechas da barba, bandoleira e bainha bordada.
 for(let d of [-1,1]){
  tor(chest,light,.185*d,.646,-.028,.032,.21,tau,10)
  bud(chest,0xffdc97,.067*d,.712,-.235,.004,.004,.003).userData.fullOnly=true
  box(chest,bronze,.266*d,-.104,-.118,.109,.126,.145).rotation.y=-d*.37
  for(let j=0;j<3;j++){
   let braid=cyl(chest,j===2?0x463128:hair,d*(.016+.029*j),.535+.008*j,-.184,.036,.019,.122-.019*j,6)
   braid.rotation.x=.38
   bud(chest,light,.126*d,.195+j*.098,-.266,.013)
  }
  for(let j=0;j<4;j++){
   let flap=box(chest,j%2?0x31545a:navy,d*(.046+j*.084),-.209,-.225+.012*j*j,.085,.183,.06)
   flap.rotation.z=.12*d
  }
 }
 cyl(chest,0x31545a,0,.795,.006,.205,.21,.045,14).scale.z=.222
 box(chest,light,0,.795,-.222,.064,.064,.017).rotation.z=PI*.25
 // Gola bordada e duas presilhas visíveis de frente e de costas.
 cyl(chest,light,0,.501,0,.242,.259,.022,11).scale.z=.227
 for(const k of [-1,1]){
  box(chest,light,.264*k,.383,.168,.145,.027,.128).rotation.z=-k*.21
  box(chest,steel,.244*k,.085,-.184,.11,.081,.054).rotation.z=-k*.44
 }
 // Gola de viagem, filete de latão e forro azul-petróleo.
 for(const k of [-1,1]){
  for(let j=0;j<3;j++){
   const y=.432-j*.057
   box(chest,j===1?0xe3af62:0x187879,k*.19,y,.213,.365,j===1?.026:.068,.093).rotation.z=k*.26
   box(chest,j===1?light:0x216166,k*.19,y,-.205,.298,j===1?.018:.065,.075).rotation.z=k*.33
  }
  box(chest,light,k*.242,.052,.221,.031,.198,.042).rotation.z=-k*.37
  box(chest,0x306775,k*.245,-.161,.165,.16,.21,.092).rotation.z=k*.18
 }
 armor(chest,'chest')
 const crest=group(chest)
 for(const k of [-1,1]){
  const ring=group(crest,0,.206,k*.361)
  ring.rotation.x=.23*k
  for(const i of [-1,1]){
   const arc=tor(ring,glow,0,0,0,.114,.099,PI*.72,7)
   arc.rotation.z=i*PI/2-.36*PI
  }
 }
 if(avCache.crest){crest.clear();mesh(crest,avCache.crest,glow,0,0,0)}
 else avCache.crest=merged(crest,glow).geometry
 const tails=[]
 for(let i of [-1,1]){
  let f=group(chest,.115*i,.446,.282)
  let length=i===1?.68:.934
  for(let j=-2;j<=2;j++){
   let l=length+.04*j*i-.014*j*j
   let strip=box(f,j==-2*i?0xcd9255:i>0?navy:teal,j*.053,-l/2,.016*cos(j),.056,l,.035)
   strip.rotation.z=j*.014
   // Divisa bordada na ponta de cada faixa, fundida ao tecido.
   box(f,j===0?0x89ebda:light,j*.053,-l+.069+.026*abs(j),.024+.016*cos(j),.055,.032,.012).rotation.z=-j*.25
  }
  // Duas divisas em relevo acompanham cada ponta do casaco.
  for(const k of [-1,1]){
   const line=box(f,k<0?light:0x70d7ce,0,-length*.55+k*.052,.04,.042,.21,.017)
   line.rotation.z=i*PI/3
  }
  armor(f,'tail'+i);tails.push(f)
  let thigh=group(body,i*.164,.98,0)
  cyl(thigh,0x2b3032,0,-.2,0,.154,.102,.45,9)
  cyl(thigh,leather,0,-.3,0,.133,.128,.06,9)
  box(thigh,bronze,i*.106,-.186,-.084,.068,.195,.086).rotation.z=i*.11
  armor(thigh,'thigh'+i)
  let knee=group(thigh,0,-.437,0)
  ball(knee,bronze,0,0,-.067,.124,.151,.112,1)
  cyl(knee,0x402b26,0,-.246,0,.117,.084,.44,9)
  box(knee,iron,0,-.199,-.082,.129,.292,.056)
  for(let h of [-.115,-.361])cyl(knee,bronze,0,h,0,.13,.111,.048,9)
  for(const k of [-1,1]){
   box(knee,light,k*.051,-.17,-.114,.018,.126,.018).rotation.z=k*.41
   bud(knee,bronze,k*.094,-.31,-.068,.029)
  }
  armor(knee,'shin')
  const ankle=group(knee,0,-.437,0)
  ankle.name='ankle'+i
  ball(ankle,leather,0,.007,-.067,.129,.096,.209,1)
  box(ankle,0x211f1c,0,-.057,-.067,.21,.063,.361)
  box(ankle,iron,0,-.012,-.206,.207,.078,.106).rotation.x=.15
  box(ankle,bronze,0,.027,-.174,.212,.023,.031)
  armor(ankle,'boot');legs.push({thigh,knee,ankle})
  let arm=group(chest,i*.374,.36,0),metal=i===-1?0x99693c:steel
  ball(arm,i===-1?metal:navy,.03*i,0,0,.191,.18,.215,1)
  if(i===-1){
   for(let j=0;j<3;j++){
    let m=cyl(arm,j===1?light:metal,-.039,-.041*j,0,.197,.24-j*.009,.105,9)
    m.rotation.z=-.17
   }
   for(let j=-1;j<=1;j++)bud(arm,light,-.218,-.065,j*.093,.029)
  }else cyl(arm,leather,.024,-.064,0,.165,.175,.064,10)
  ball(arm,skin,0,-.218,0,.128,.218,.141,1)
  cyl(arm,leather,0,-.278,0,.134,.122,.083,9)
  // O brasão e as lâminas da ombreira são fundidos ao braço.
  for(const k of [-1,1]){
   box(arm,light,i*.056,.014,k*.188,.206,.044,.046).rotation.z=-i*.23
   box(arm,teal,i*.06,.021,k*.202,.069,.069,.042).rotation.z=PI/4
  }
  box(arm,light,i*.179,-.019,0,.04,.083,.296).rotation.z=i*.31
  armor(arm,'shoulder'+i)
  let elbow=group(arm,0,-.362,0)
  ball(elbow,skin,0,-.04,0,.117,.133,.118,1)
  cyl(elbow,metal,0,-.206,0,.162,.105,.324,9)
  for(let h of [-.082,-.165,-.32])cyl(elbow,h===-.165?iron:light,0,h,0,h===-.32?.139:.173,h===-.32?.132:.163,.046,10)
  ball(elbow,leather,0,-.397,-.018,.112,.129,.137,1)
  for(const k of [-1,1]){
   box(elbow,iron,0,-.235,k*.136,.107,.124,.028)
   box(elbow,light,0,-.231,k*.154,.071,.071,.026).rotation.z=PI/4
  }
  armor(elbow,'bracer'+i)
  cyl(elbow,glow,0,-.118,0,.158,.156,.027,9)
  elbow.name=i<0?'leftForearm':'rightForearm'
  arms.push({arm,elbow});weapons.push(resonance(root,elbow,i,bake,ghost,tips))
 }
 const dress=wardrobe(chest,arms,bake,{group,box,bud,cyl,tor,light,bronze,iron})
 const maul=makeMaul(chest,bake,arms,ghost)
 const legMatrix=new T.Matrix4()
 let sh=shadow(root,0,0,2.2,1.38);sh.visible=!ghost
 if(!ghost)sh.material=shadowMat.clone()
 return {root,tips,maul:chest.getObjectByName('maul'),show(o,t,reduced=false){
  root.visible=!!o;if(!o)return
  const y=o.y||0,a=o.action,guard=o.guard
  const {turn,tuck,settle,dir}=rollPose(o)
  const run=o.gait??o.run??0,step=o.step||0,jump=unit(y*2)
  const land=reduced?0:landingPose(o.landing)
  const air=jump*clamp((o.vy||0)/7,-1,1)
  const wave=sin(step),strideWave=wave*run,w=strideWave*(o.forward??1),side=strideWave*(o.side||0)
  let recoil=o.stun?sin(o.stun/.23*PI):0,pose=bodyPose(a,o.chain),{drive,lift,brace}=pose
  root.position.set(o.x,0,-o.s);root.rotation.y=-dir
  if(!ghost){
   const liftOff=unit(y*.58)
   sh.material.opacity=.88-.59*liftOff
   groundShadow(sh,root.rotation.y,2.2,1.38,y,root.userData.projectShadow)
   sh.position.z-=.25*drive
  }
  body.rotation.x=turn
  body.rotation.y=a?.move==='sweep'||a?.move==='vortex'?tau*ease(a.t/a.len):0
  body.position.set(.037*strideWave,y+.98*(1-cos(turn))-.36*tuck-.085*settle-.045*brace+.052*strideWave*wave-.106*run-.108*drive-(guard?.087:0)+.014*sin(t*3),-.98*sin(turn)-.31*drive)
  chest.rotation.set(-.136*run-.17*settle-(guard?.24:0)-tuck*.85+.29*recoil+pose.bend+.019*cos(t*2.67),pose.twist+w*.206,.052*w-.105*side+recoil*.23,'YXZ')
  body.position.y-=.058*land
  chest.rotation.x+=.102*air-.136*land
  const rollSide=reduced?0:tuck*sin((o.roll??o.dir)-o.dir)
  chest.rotation.z+=.18*rollSide
  body.position.x+=.09*rollSide
  const stance=a?combatStance(a,o.chain):null
  if(stance){
   body.position.x+=stance.shift
   body.position.y-=stance.crouch*(1-jump)
   chest.rotation.y+=stance.follow
   chest.rotation.z+=stance.hip*.26
  }
  if(a?.move==='rise'){
   body.position.y-=.18*(1-lift)*pose.brace
   chest.rotation.x+=.23*lift
  }
  if(a?.move==='sky')chest.rotation.x+=.38*lift-.47*drive
  if(a?.move==='riposte'||a?.move==='pierce')body.position.z-=.36*drive
  if(a?.finish&&a.move==='sky'){
   const jump=ease(a.t/(a.impact*.58))*(1-ease((a.t-a.impact*.58)/(a.impact*.44)))
   body.position.y+=.98*jump
  }
  let sole=Infinity
  const support=(1-jump)*(1-ease(tuck*3))
  const lag=a?sin(PI*unit(a.t/a.len))*sin(PI*(a.t-a.impact)/a.len):0
  for(let j=0;j<2;j++){
   let i=j?1:-1,{arm,elbow}=arms[j],{thigh,knee,ankle}=legs[j],q=a?swing(a,o.chain,i):null
   let power=q?.power||0
   let flex=run*(.41+.8*max(0,-cos(step)*i))+.87*jump+1.67*tuck+.48*settle+.21*brace+.51*drive+(guard?.58:.11)
   thigh.rotation.set(.48*flex+i*(w*.61+.56*jump+.34*drive+.13*(1-run)),0,i*(.094+.44*side+.17*drive+(guard?.17:0)))
   if(stance){
    flex+=stance.crouch*4*(1-jump)
    thigh.rotation.x+=(i*stance.lead+stance.crouch*2)*(1-jump)
    thigh.rotation.y=i*.13*brace+stance.hip
    thigh.rotation.z+=i*.12*stance.cover
   }
   // A bota gira sobre o tornozelo. No apoio, compensa a inclinação da canela.
   const push=run*max(0,-i*cos(step))*(1-jump)
   flex+=.55*land+.2*air
   thigh.rotation.x+=.275*land+.1*air+i*.16*air
   knee.rotation.x=-flex
   const level=clamp(flex-thigh.rotation.x,-.6,.85)
   ankle.rotation.x=level*(1-.76*tuck)*(1-.67*jump)-.38*push-.24*jump
   ankle.rotation.z=-thigh.rotation.z*(1-jump)*.57
   arm.rotation.set(-.16-i*w*.59+.78*jump+.46*tuck+.33*settle,0,i*(.21+.045*sin(2*t)+.34*jump))
   if(support>0){
    // Extremo inferior da sola na pose local, sem percorrer vértices por quadro.
    thigh.updateMatrix();knee.updateMatrix();ankle.updateMatrix()
    const m=legMatrix.multiplyMatrices(thigh.matrix,knee.matrix).multiply(ankle.matrix).elements
    const base=m[13]-.057*m[5]-.067*m[9]
    sole=min(sole,base-.105*abs(m[1])-.0315*abs(m[5])-.1805*abs(m[9]))
   }
   arm.rotation.x+=i*(.18*air+.24*rollSide)-.21*land
   arm.rotation.z-=i*.27*tuck
   elbow.rotation.x=.48+.62*run+1.15*tuck+.22*land
   if(guard){
    const block=o.block>=0?1-ease(o.block/.18):0
    arm.rotation.set(.73+.14*block,i*.54,-i*.22);elbow.rotation.x=1.46+.18*block
   }
   else if(o.pull>0){arm.rotation.x=1.37*sin(o.pull/.48*2.1);elbow.rotation.x=.31+.94*(1-o.pull/.48)}
   else if(a){
    if(!q.enabled&&stance.cover){
     arm.rotation.x+=.66*stance.cover
     arm.rotation.y+=i*.46*stance.cover
     elbow.rotation.x+=1.04*stance.cover
    }
    let sweep=q.sweep
    arm.rotation.x+=power*(a.move==='rise'?.33+2.57*sweep:q.heavy?3.04-2.28*ease(sweep*1.87):1.34)
    arm.rotation.z+=i*power*(q.heavy?.25:.83)
    if(a.finish&&!q.heavy){
     arm.rotation.y+=i*power*(sweep-.5)*2.14
     arm.rotation.z-=i*power*ease(sweep*1.72)*1.27
    }else arm.rotation.y+=(q.pair&&!q.heavy?1:i)*power*(sweep-.5)*1.94
    const reach=.49+.63*lift-.38*power+.82*drive*(1-power)
    elbow.rotation.x+=(reach-elbow.rotation.x)*q.load*(1-q.release)
   }
   tails[j].visible=o.gear?.armor!=='leaves'
   // Nas couraças o tecido sai debaixo da última placa.
   tails[j].position.y=o.gear?.armor?-.039:.446
   tails[j].rotation.set(-.23-.89*run-.6*drive-.45*tuck+.14*settle+(reduced?0:.09*sin(6*t+i)+.05*run*sin((o.step||0)+i))-.24*lag,
    -.16*side+.19*lag,i*.19+(reduced?0:sin(t*4+i*.7)*.13)-.28*pose.twist-.26*lag)
  }
  if(support>0){
   const gap=sole+body.position.y-y
   const flight=.068*strideWave*strideWave
   body.position.y+=support*max(0,.008-gap)
   const planted=a?1-ease(a.t/.1)*ease((a.len-a.t)/.16):1
   if(!guard&&!o.dodge)body.position.y-=support*planted*max(0,gap-flight-.008)
  }
  for(let part of parts)part.material=!ghost&&o.flash>.21?hot:part.userData.finish
  maul(o,a,chest,w,t,reduced)
  dress(o,t,run,pose,tuck,side,reduced)
  for(let animate of weapons)animate(o,y,t,reduced)
 }}
}

function actor(scene,type){
 let root=group(scene),body=group(root),arms=[],legs=[],shield=type==='shield',hero=type==='hero'||type==='echo',boss=type==='boss',ghost=type==='echo'
 let chest=group(body,0,1.14,0)
 let metal=shield?0xb08254:boss?0x608285:0x5c4a49,clothc=shield?0x543237:0x9b3623
 const key=type==='echo'?'hero':type
 function bake(obj,id){let key2=key+id,material=ghost?ghostMat:finish(id,hero)
 let m
 if(avCache[key2]){obj.clear();m=mesh(obj,avCache[key2].full,material,0,0,0)}
 else {
  const simplify=!boss&&!id.startsWith('fin')&&!id.startsWith('tail')
  const lite=simplify?merged(obj,material,true):null
  m=merged(obj,material)
  avCache[key2]={full:m.geometry,lite}
 }
 if(avCache[key2].lite)m.userData.variants=avCache[key2]
 m.userData.finish=material
 m.castShadow=!ghost&&!id.startsWith('fin');m.receiveShadow=!ghost;return m}
 bake.has=id=>!!avCache[key+id]
 if(hero)return iram(root,body,chest,bake,ghost)
 for(let i of [-1,1]){
 let leg=group(body,i*.18,.9,0)
 cyl(leg,dark,0,-.19,0,.168,.133,.45,8)
 cyl(leg,leather,0,-.59,0,.144,.105,.42,8)
 ball(leg,metal,0,-.4,-.057,.144,.171,.154)
 for(let h of [-.76,-.52])cyl(leg,bronze,0,h,0,.138,.126,.054,8)
 box(leg,0x291e19,0,-.79,-.059,.252,.21,.406);bake(leg,'leg');legs.push(leg)
 }
 cyl(chest,leather,0,.132,0,.381,.26,.58,9)
 cyl(chest,metal,0,.25,0,.445,.317,.42,8)
 cyl(chest,clothc,0,-.308,0,.291,.471,.42,9)
 for(let i=-2;i<=2;i++){
 let m=box(chest,i%2?metal:leather,.14*i,-.295,-.314+.029*i*i,.126,.33,.063)
 m.rotation.x=.28;m.rotation.z=i*.125}
 cyl(chest,0x361f19,0,-.115,0,.34,.341,.147,9)
 cyl(chest,light,0,-.085,0,.35,.35,.049,9)
 ball(chest,light,0,-.128,-.34,.084,.102,.062)
 ball(chest,dark,0,.51,0,.16,.2,.15)
 ball(chest,metal,0,.714,-.019,.225,.27,.227,1)
 cyl(chest,metal,0,.858,0,.218,.29,.258,7)
 cyl(chest,light,0,.768,0,.283,.274,.047,7)
 box(chest,dark,0,.681,-.206,.354,.127,.1)
 for(const d of [-1,1]){
  box(chest,light,d*.192,.24,-.334,.316,.052,.077).rotation.z=d*.48
  box(chest,clothc,d*.168,.107,-.349,.227,.061,.067).rotation.z=d*.48
  box(chest,bronze,d*.232,.138,.286,.24,.06,.083).rotation.z=-d*.42
 }
 if(shield||boss)box(chest,red,0,1.042,.056,.08,.251,.499)
 else {for(let i of [-1,1])cyl(chest,0xc7b287,i*.188,1.01,0,.001,.062,.34,6).rotation.z=-i*.44}
 box(chest,metal,0,.58,-.229,.217,.098,.1)
 for(let i of [-1,1]){
  box(chest,boss?0x84fff4:shield?0xffc864:0xff7146,.078*i,.691,-.259,.105,.026,.018).rotation.z=i*.18
  let horn=box(chest,shield?light:0xc3bca0,.139*i,.632,-.232,.073,.296,.064)
  horn.rotation.z=-i*.31
  for(let j=0;j<3;j++){
   let gill=box(chest,j===2?bronze:dark,(.043+.014*j)*i,.543+.068*j,-.29,.077,.026,.05)
   gill.rotation.z=.41*i
  }
  if(shield){
   for(let j=0;j<4;j++)cyl(chest,j%2?bronze:light,i*(.047+.069*j),1.042-.012*j,.043,.006,.069,.56-.063*j,5).rotation.z=-i*(.17+j*.16)
  }else if(!boss){
   for(let j=0;j<3;j++)box(chest,j===1?bronze:0x6f2c29,.32*i,.3-j*.126,-.21,.28,.081,.084).rotation.z=i*.44
  }
 }
 // Divisas no dorso e cristas distintas para os dois guardiões.
 if(!boss)for(const d of [-1,1]){
  for(let j=0;j<3;j++){
   const x=d*(.11+.067*j),h=.29-.114*j
   const band=box(chest,shield?(j===1?iron:bronze):clothc,x,h,.366-.023*j,.236,.087,.052)
   band.rotation.z=-d*.47
   bud(chest,shield?light:0xd4653a,x,h,.404-.023*j,.025,.035,.024)
  }
  bud(chest,shield?0xd7a456:0xb83726,d*.146,.894,.14,.082,shield?.165:.245,.115).rotation.z=d*.64
 }
 if(boss){
 for(let i of [-1,1])for(let j=0;j<3;j++){
  let rib=box(chest,j%2?bronze:0x708687,i*(.39-j*.029),.252-.14*j,-.231,.271,.083,.146)
  rib.rotation.z=i*.51
 }
 for(let j=-2;j<=2;j++)cyl(chest,light,j*.115,1.044,-.069,.001,.062,.44-abs(j)*.094,5).rotation.z=-j*.186
 ball(chest,iron,0,.174,-.25,.43,.44,.217,1)
 tor(chest,light,0,.174,-.46,.306,.14)
 for(let i of [-1,1])for(let h=0;h<3;h++)cyl(chest,bronze,i*(.36+h*.059),.856-h*.1,.046,.035,.115,.66,6).rotation.z=-i*(.29+.32*h)
 }
 for(const d of [-1,1]){
  // Gola em camadas e abas laterais do elmo.
  box(chest,light,d*.216,.438,-.19,.39,.066,.106).rotation.z=d*.38
  box(chest,metal,d*.237,.643,.018,.081,.34,.262).rotation.z=d*.19
  if(boss)cyl(chest,bronze,d*.56,.56,.137,.018,.106,.79,5).rotation.z=-d*.86
 }
 // Peitoral e rebites incorporados à geometria compartilhada.
 for(const side of [-1,1]){
  for(let j=0;j<3;j++){
   const x=side*(boss?.42:.29),h=.31-j*.115
   const stud=bud(chest,j===1?bronze:light,x,h,boss?-.32:-.272,.039,.058,.049)
   stud.rotation.z=side*.49
   stud.userData.fullOnly=true
  }
  box(chest,boss?light:bronze,side*.146,.78,-.24,.25,.043,.064).rotation.z=side*.26
 }
 // Insígnias incorporadas ao peitoral, sem malhas adicionais em cena.
 const crest=boss?0x75ffef:shield?0xffcf76:0xff7648
 if(!boss){
  bud(chest,iron,0,.223,-.412,.128,.19,.055)
  bud(chest,crest,0,.223,-.46,.068,.132,.024)
 }
 for(const d of [-1,1]){
  const fin=bud(chest,shield?bronze:metal,d*.243,.854,.025,.076,shield?.129:.235,.124)
  fin.rotation.z=-d*(shield?.35:.86)
  fin.userData.fullOnly=true
  for(let j=0;j<3;j++){
   const trim=bud(chest,j===1?crest:light,d*(.248+.011*j),.74-.073*j,-.089,.021,.034,.072)
   trim.rotation.x=.32
   trim.userData.fullOnly=true
  }
 }
 bake(chest,'chest')
 for(let i of [-1,1])box(chest,angry,i*.073,.698,-.263,.106,.034,.025).rotation.z=i*.16
 let core=boss?ball(chest,fire,0,.17,-.476,.25,.25,.12,1):null
 if(boss){
 let dial=group(chest,0,.17,-.613)
 emblem(dial,0,0,0,.172,iron)
 for(let i=0;i<8;i++){
 let rivet=ball(chest,bronze,.32*sin(i*PI/4),.17+.32*cos(i*PI/4),-.501,.039);rivet.scale.z=.04
 }
 }
 let grip,hammer
 for(let i of [-1,1]){
 let arm=group(chest,.43*i,.345,0);arms.push(arm)
 let r=.214
 ball(arm,metal,.04*i,0,.021,r,.212,r*1.17,1)
 cyl(arm,light,i*.029,-.089,0,r,r+.004,.05,8)
 cyl(arm,dark,i*.027,-.236,0,.137,.125,.31)
 cyl(arm,metal,.026*i,-.464,-.051,.165,.127,.326,8).rotation.x=.31
 for(let h of [-.35,-.57])cyl(arm,light,.026*i,h,-.065,.16,.16,.05,8).rotation.x=.31
 ball(arm,leather,0,-.688,-.127,.135,.153,.157)
 if(shield&&i===-1){
 box(arm,iron,.14,-.55,-.37,.85,1.39,.174)
 for(let a of [-1,1])box(arm,light,.14+a*.39,-.55,-.462,.056,1.38,.046)
 box(arm,metal,.14,-.55,-.48,.51,.51,.092).rotation.z=PI/4
 tor(arm,light,.14,-.55,-.541,.215,.093,tau,14)
 bud(arm,0xffd382,.14,-.55,-.565,.095,.39,.057)
 bud(arm,0x9b3326,.14,-.55,-.615,.064,.115,.032)
 for(const k of [-1,1]){
  box(arm,bronze,.14,-.55+k*.624,-.46,.77,.068,.056)
  for(const d of [-1,1]){
   box(arm,light,.14+d*.23,-.55+k*.42,-.476,.24,.04,.038).rotation.z=-d*k*.74
   bud(arm,light,.14+d*.32,-.55+k*.555,-.5,.039,.04,.031)
  }
  box(arm,red,.14,-.55+k*.485,-.48,.172,.172,.067).rotation.z=PI/4
 }
 }else if(!boss){
 cyl(arm,leather,0,-.69,-.16,.057,.057,.65).rotation.x=PI/2
 box(arm,bronze,0,-.69,-.374,.311,.079,.1)
 for(const d of [-1,1]){
  const hook=bud(arm,light,d*.145,-.69,-.423,.039,.053,.127)
  hook.rotation.y=-d*.49
  hook.userData.fullOnly=true
 }
 bud(arm,crest,0,-.69,-.403,.058,.091,.083)
 cyl(arm,0xbbc7bf,0,-.69,-.855,.012,.135,.94,4).rotation.x=-PI/2
 }else{
 for(let row=0;row<3;row++){
  let radius=.272-row*.02
  cyl(arm,row===1?bronze:iron,.03*i,.055-row*.076,0,radius-.058,radius,.112,10).rotation.z=i*.24
 }
 for(let j=0;j<4;j++)cyl(arm,j%2?light:iron,.05*i,-.31-.058*j,-.062,.179+j*.019,.193+j*.018,.052,9).rotation.x=.24
 let fist=i===1?group(scene):group(arm,.08*i,-.71,-.134)
 ball(fist,iron,0,0,0,.29,.31,.297,1)
 cyl(fist,light,0,.21,.023,.29,.31,.075,10)
 cyl(fist,metal,0,.122,.023,.311,.298,.087,10)
 for(let d=-1;d<=1;d++){
  let finger=box(fist,metal,d*.157,-.062,-.217+.048*abs(d),.143,.277,.189)
  finger.rotation.z=d*.099
  box(fist,bronze,d*.157,-.199,-.128,.137,.103,.192).rotation.x=.31
  ball(fist,light,d*.157,-.051,-.314+.048*abs(d),.031)
 }
 ball(fist,bronze,i*.257,-.059,-.054,.116,.192,.138,1)
 tor(fist,light,0,-.27,-.023,.167,.173).rotation.x=PI/2
 if(i===1){
  bake(fist,'hammer');fist.scale.setScalar(5.3);fist.visible=false;hammer=fist
  emblem(hammer,0,-.037,.299,.146,fire)
 }
 }
 bake(arm,'arm'+i)
 if(boss&&i===1)grip=group(arm,.08,-.71,-.134)
 }
 let sh=shadow(root,0,0,2.45,1.38)
 if(ghost)sh.visible=false
 if(boss){body.scale.set(5.3,5.3,5.3);sh.scale.set(11,6,1)}
 if(shield)body.scale.setScalar(1.18)
 return {root,type,grip,hammer,show(o,t,reduced=false){
 root.visible=!!o;if(hammer)hammer.visible=!!o;if(!o)return
 track(o,root,hammer)
 root.position.set(o.x,0,-o.s);root.rotation.y=-o.dir
 let w=sin(o.step)*o.run
 if(!boss)groundShadow(sh,root.rotation.y,shield?2.75:2.3,shield?1.68:1.34,o.air?o.y:0,root.userData.projectShadow)
 const sidestep=o.evadeTime?sin(PI*o.evadeTime/.23):0
 const side=o.hitSide||1
 let stunned=o.mode==='stun',recoil=impact(o)*(shield?.68:1),sag=stunned?ease(o.t/.17):0
 let wind=o.mode==='warn'?ease((1-o.t/o.period)*1.7):0
 let cut=o.mode==='warn'?1-ease(o.t/.139):0
 let recover=o.mode==='recover'?ease(o.t/(shield?1.3:.92)):0
 // Conserva a pose de contato ao entrar na recuperação.
 const follow=o.mode==='recover'?ease(((shield?1.3:.92)-o.t)/.18):0
 const through=follow*recover
 const load=wind*(1-cut)
 const stagger=reduced?0:recoil*(o.heavyHit?.19:.09)
 let down=boss&&o.state==='weak',aim=boss&&o.state==='wind'?1-o.t/o.period:0
 let raise=ease(aim*1.47),slam=ease((aim-.79)/.21),sweep=o.type==='braço'
 body.position.y=(o.air?o.y:0)+abs(w)*.071+.015*sin(t*2.7+o.x)-.098*(wind+recover)-.05*through-.095*sag-.031*recoil-.16*sidestep
 chest.rotation.set(-.08*o.run+(.45*recoil-.23*sag)+.13*(wind+recover)-.52*(cut+recover)+.22*sidestep,
    .119*w+.62*wind-1.25*cut-.63*recover-.18*through+.36*recoil*side,.19*sag-.12*recoil*side+(o.evadeSide||0)*.24*sidestep)
 if(!boss){
  // O guarda adianta o ombro no contato e retoma o apoio após o corte.
  const surge=cut+recover,plant=load
  body.position.z=.105*plant-(shield?.265:.19)*surge+.085*recoil+stagger
  body.position.x=.084*(surge-plant)-side*stagger*.48
  chest.rotation.z+=(shield?-.16:.14)*(plant-surge)
  chest.rotation.x+=stagger
  if(shield&&o.mode==='walk')chest.rotation.y-=.25
 }
 if(o.air){
  chest.rotation.x+=.22*o.y
  chest.rotation.z-=.12*o.y
 }
 if(boss){
  body.position.y=-1.08+sin(t*1.45)*.21-(down?1.58:0)-.52*slam
  chest.rotation.x=down?-.55:o.state==='chain'?-.43:.21*raise-.57*slam
  chest.rotation.x+=.18*recoil
  chest.rotation.y=(sweep?-.9*raise+1.85*slam:0)-.21*recoil*side
  chest.rotation.z=.09*recoil*side
  core.material=down?glow:o.state==='wind'?angry:fire
  core.scale.setScalar(.251+.013*sin(t*(down?19:4)));core.scale.z=.121
 }
 for(let [j,arm] of arms.entries()){
  let u=j?1:-1
  legs[j].rotation.x=w*.65*u+u*(.23*(wind+recover)+.08*through)
  arm.rotation.set(-u*w*.5+.23,0,u*(.17+.048*sin(2*t)))
  if(!boss){
   legs[j].rotation.z=u*(.063+.13*(wind+recover))
   if(shield&&!j&&o.mode==='walk'){
    arm.rotation.x+=.29
    arm.rotation.y-=.22
   }
  }
  if(!boss){
   if(stunned)arm.rotation.x-=.67*recoil
   arm.rotation.z+=u*stagger*(u===side?1.8:.65)
   if(shield&&!j&&!stunned)arm.rotation.x+=.48*recoil+.17*(wind+recover)
   if(!shield)arm.rotation.y+=u*(.44*wind-.68*cut)
   if(wind>0){arm.rotation.x+=(shield&&!j?.21:2.69)*wind-1.68*cut;arm.rotation.z+=u*.51*wind}
   if(recover>0){
    arm.rotation.x+=((shield&&!j?-1.47:1.01)*(1-follow)+.89*follow)*recover
    arm.rotation.y=(shield?0:-u*.24)*recover*(1-follow)+.72*through
    arm.rotation.z+=u*.51*recover*(1-follow)
   }
  }else{
   arm.rotation.x=.46+sin(t*2+u)*.18;arm.rotation.z=u*.42
   if(sweep){arm.rotation.z+=u*1.07*raise;arm.rotation.x+=.86*raise}
   else if(o.type==='punho'&&j){arm.rotation.x+=2.67*raise-2.16*slam}
   else if(o.type==='sal'){arm.rotation.z+=u*.95*raise;arm.rotation.x+=1.64*raise}
   else if(o.type==='onda')arm.rotation.x+=2.52*raise-2.26*slam
   if(o.state==='chain'&&j)arm.rotation.x=1.22
   if(down){arm.rotation.z=u*.89;arm.rotation.x=.18}
   arm.rotation.z+=u*.25*recoil
  }
 }
 const material=o.flash>.067?bright:o.elite?eliteCoats[o.kind]:armorMat
 chest.children[0].material=material
 for(let arm of arms)arm.children[0].material=material
 }}
}
function gate(scene,s){
 let g=group(scene,0,0,-s)
 for(let i=-6;i<=6;i++){
 box(g,iron,i*.453,1.83,0,.105,3.7,.13)
 cyl(g,light,i*.453,3.85,0,0,.147,.45,5)}
 for(let y of [.3,2.8,3.25])box(g,bronze,0,y,0,6,.13,.2)
 emblem(g,0,1.8,.14,.765,light)
 merged(g,normalMat).castShadow=true
 return g
}
function arcMat(color,opacity){return new T.MeshBasicMaterial({color,opacity,transparent:true,side:T.DoubleSide,depthWrite:false})}
function arc(scene,r,theta=PI*1.1,c=0x93ffff){
 let g=group(scene);let geo=geom('a'+r+theta,()=>new T.RingGeometry(r*.83,r,36,1,PI/2-theta/2,theta))
 let m=mesh(g,geo,arcMat(c,.86),0,.015,0);m.rotation.x=-PI/2;return g
}
function warning(scene,r,angle=tau){
 let g=group(scene);let m=mesh(g,geom('danger'+r+angle,()=>new T.RingGeometry(0,r,38,1,PI/2-angle/2,angle)),arcMat(0xfc4a14,.31),0,.002,0);m.rotation.x=-PI/2
 let ring=arc(g,r,angle,0xff9d51);ring.children[0].material.opacity=.66
 return g
}

// Três discos reutilizados em todas as arenas. O anel interno marca
// a contagem regressiva e o externo fica sobre a borda da colisão.
function phaseMarks(view,b){
 const attack=b?.state==='change'&&b.special
 if(!attack&&!view.marks)return
 if(!view.marks)view.marks=Array.from({length:3},()=>{
  const zone=warning(view.scene,1)
  const clock=arc(zone,1,tau,0xfff7bc)
  clock.position.y=.023
  return {zone,clock}
 })
 for(let i=0;i<3;i++){
  const {zone,clock}=view.marks[i],o=attack&&attack.spots[i]
  zone.visible=!!o
  if(!o)continue
  const q=unit(1-b.t/attack.duration)
  zone.position.set(o.x,.17,-o.s)
  zone.scale.setScalar(o.r)
  zone.children[0].material.opacity=.19+.33*q
  zone.children[1].children[0].material.color.setHex(attack.style.color)
  zone.children[1].children[0].material.opacity=.94
  clock.visible=!view.low&&!view.reduced
  clock.scale.setScalar(.06+.74*q)
 }
}
export class View {
 constructor(container){
 const canvas=document.createElement('canvas')
 const context=canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'high-performance'})
 const renderer=this.renderer=context?new T.WebGLRenderer({canvas,context,antialias:true,alpha:true}):new Compat()
 this.sky=document.createElement('div')
 this.sky.id='horizon'
 container.replaceChildren(this.sky,renderer.domElement)
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 let scene=this.scene=new T.Scene()
 this.defeats=new Defeats(scene)
 this.camera=new T.PerspectiveCamera(54,1,.19,59)
 this.auto=1;this.t=0;this.shake=0
 staticWorld(this)
 this.pottery=pottery(scene,{box,bud,cyl,tor,mesh,merged,normalMat})
 this.vaults=expeditions(this)
 this.bossChain=group(scene);this.riptide=group(scene)
 for(let i=0;i<13;i++){let t=tor(this.bossChain,i%2?light:bronze,0,0,-i*.34,.181,.335);t.rotation.y=PI/2;t.rotation.z=i*PI/2}
 merged(this.bossChain,normalMat)
 for(let i of [-1,1]){
 box(this.riptide,0x175763,i*8.68,.006,-103.15,2.56,.28,17.7)
 for(let j=0;j<65;j++){let xx=(7.6+rng()*2.21)*i;ball(this.riptide,j%4?0x4f9fa0:0xa2cec6,xx,.088,-94.55-j*.264,.38,.26+rng()*.41,.64)}
 }
 merged(this.riptide,normalMat)
 this.gates=[24,46,70,91].map(s=>gate(scene,s))
 this.player=actor(scene,'hero');this.echo=actor(scene,'echo');this.boss=actor(scene,'boss')
 this.foes=Array.from({length:8},()=>({man:actor(scene,'man'),shield:actor(scene,'shield'),warn:warning(scene,2.42,PI*.97),big:warning(scene,3,PI*.97)}))
 this.spots=[warning(scene,3.45),warning(scene,2.05),warning(scene,2.05),warning(scene,2.05),warning(scene,7),warning(scene,15)]
 this.pad=group(scene,stone.x,.064,-stone.s)
 cyl(this.pad,iron,0,.012,0,1.57,1.69,.16,24)
 disc(this.pad,glow,0,.107,0,1.52,.922)
 let logo=group(this.pad,0,.121,0);logo.rotation.x=-PI/2;emblem(logo,0,0,0,.975,glow)
 this.padGlow=flare(this.pad,0,.4,0,3.6,0x30ffe0)
 this.mass=group(scene,weight.x,0,-weight.s)
 box(this.mass,iron,0,.8,0,1.38,1.6,1.4)
 for(let y of [.15,1.45])box(this.mass,bronze,0,y,0,1.54,.12,1.54)
 emblem(this.mass,0,.85,.736,.45,fire);flare(this.mass,0,1,.73,2.4)
 this.portChoir=group(scene)
 this.portSolo=choir(this.portChoir)
 this.portAim=lineZone(this.portChoir,.68,16)
 this.portBolts=Array.from({length:2},()=>{
  const shot=group(this.portChoir)
  ball(shot,hot,0,0,0,.219,.219,.44,1);flare(shot,0,0,0,1.81,0xff5627)
  return shot
 })
 this.resetArm=group(scene,west.x+.86,1.43,-west.s+.75)
 cyl(this.resetArm,bronze,0,.36,0,.057,.062,.72,6)
 ball(this.resetArm,fire,0,.76,0,.155)
 this.resetArm.rotation.z=-.61
 this.ratchet=group(scene,brake.x,.072,-brake.s)
 cyl(this.ratchet,iron,0,.012,0,1.49,1.58,.16,20)
 disc(this.ratchet,glow,0,.107,0,1.49,.93)
 let mark=group(this.ratchet,0,.122,0);mark.rotation.x=-PI/2;emblem(mark,0,0,0,.94,glow)
 this.wheels=[west,east].map(({x,s})=>{
 let base=group(scene,x,0,-s)
 box(base,iron,0,.93,0,1.12,2.04,.81);box(base,bronze,0,2.033,0,1.37,.24,1.02)
 let wheel=group(base,0,1.31,.62)
 tor(wheel,bronze,0,0,0,1.026,.143);tor(wheel,light,0,0,.093,1.02,.045)
 for(let j=0;j<4;j++)box(wheel,0x945934,0,0,0,.135,2.62,.158).rotation.z=j*PI/4
 cyl(wheel,bronze,0,0,.15,.32,.3,.48).rotation.x=PI*.5
 merged(wheel,normalMat)
 let gem=ball(wheel,fire,0,0,.42,.23)
 return {base,wheel,gem}
 })
 this.treasure=group(scene,seal.x,1,-seal.s)
 emblem(this.treasure,0,0,0,.62,fire);flare(this.treasure,0,0,0,3.5)
 let shrine=group(scene,0,0,-altar.s)
 for(let i=0;i<4;i++)cyl(shrine,i%2?bronze:iron,0,.2+i*.28,0,1.47-i*.23,1.53-i*.23,.28,8)
 this.blessing=group(shrine,0,2.15,0);emblem(this.blessing,0,0,0,.76,glow);flare(this.blessing,0,0,0,4,0x4affec)
 this.portTools=group(scene);this.portTools.add(this.portChoir,this.resetArm,this.pad,this.mass,this.ratchet,shrine,this.treasure,...this.gates,...this.wheels.map(o=>o.base))
 this.portRoute=createPortRoute(this,{group,box,bud,cyl,batch,glow,fire})
 this.inferno=group(scene)
 for(let i=0;i<2;i++){
  let m=arc(this.inferno,1,PI*.81,i?0xffee95:0xff6216);m.position.y=i*.32+.056;m.rotation.z=i*.093
 }
 this.aura=group(scene)
 disc(this.aura,flat(0xffb334,.84),0,.09,0,1.08,.95)
 flare(this.aura,0,1.2,0,3.71,0xe55620)
 this.cutGeometry=this.inferno.children[0].children[0].geometry
 this.aura.visible=this.inferno.visible=false
 this.path=group(scene);for(let j=0;j<40;j++)ball(this.path,glow,0,.07,0,.079)
 this.target=group(scene)
 cyl(this.target,fire,0,.45,0,.22,0.0001,.5,4)
 let halo=tor(this.target,fire,0,.94,0,.29,.11);halo.rotation.z=PI*.25;flare(this.target,0,.7,0,1.65)
 this.effects=Array.from({length:9},()=>({life:0,ring:arc(scene,1,tau),enemy:arc(scene,2.43,PI,0xe18545),link:box(scene,glow,0,0,0,.055,.055,1)}))
 this.particles=Array.from({length:120},()=>{let m=ball(scene,fire,0,0,0,.052);m.visible=false;return {life:0,m}})
 if(!renderer.software){
  for(const v of this.particles)v.m.removeFromParent()
  this.sparks=sparkBatch(this.particles)
  scene.add(this.sparks.mesh)
 }
 this.targetPoint=new V();this.chainAim=new V();this.flashAt=new V();this.flashTint=new C()
 this.pt=0;this.et=0;this.spray=new V()
 let geo=new T.BufferGeometry(),dust=[]
 for(let i=0;i<650;i++)dust.push(rng()*35-17,rng()*6,rng()*-206)
 geo.setAttribute('position',new T.Float32BufferAttribute(dust,3));this.dust=new T.Points(geo,new T.PointsMaterial({color:0xffdea3,size:.065,opacity:.76,transparent:true}));scene.add(this.dust)
 this.resize();this.reset()
 }
 reset(){this.absorb=0;this.forged=null;this.defeats.reset();this.flashTime=this.flashPower=0;this.snap=true;this.burst=0;if(this.renderer.software)this.renderer.last=null;this.shake=0;this.pulseAge=1;this.pulsePower=0;for(let f of [...this.effects,...this.particles])f.life=0}
 resize(){
 let w=max(1,innerWidth),h=max(1,innerHeight);this.camera.aspect=w/h;this.camera.fov=w/h<.9?65:53;this.camera.updateProjectionMatrix()
 resizeSurface(this.renderer,w,h,devicePixelRatio||1,this.low,this.auto,this.medium)
 const lite=!!this.low
 if(this.lite!==lite||this.wasMedium!==this.medium){
  this.wasMedium=this.medium
  this.lite=lite
  const change=m=>{
   const pair=m.userData.variants
   if(pair)m.geometry=lite?pair.lite:pair.full
  }
  // O retrato usa sempre a versão completa, fora da cena da partida.
  for(const actor of [this.player,this.echo,...this.foes.flatMap(f=>[f.man,f.shield])]){
   actor.root.traverse(change)
   actor.root.userData.projectShadow=lite||this.medium||!!this.renderer.software
  }
 }
 }
 // Só usa espaços ociosos do lote. A coleta e os impactos têm prioridade.
 statusSparks(slot,f,dt){
  if(this.reduced||!f?.status){slot.sparkDelay=0;return}
  const lite=this.low||this.renderer.software
  slot.sparkDelay=(slot.sparkDelay||0)-dt
  if(slot.sparkDelay>0)return
  const burning=f.status.fire,side=slot.side=slot.side===1?-1:1
  slot.sparkDelay=lite?.46:burning?.22:.34
  const n=burning?(lite?1:2):3
  for(let i=0;i<n;i++){
   const v=this.particles[this.pt%this.particles.length]
   if(v.life>0)return
   this.pt++
   v.collect=v.debris=v.rebound=false
   v.streak=true;v.curl=v.bolt=0
   const base=(f.y||0)+(f.kind===5?.68:.3)
   if(burning){
    v.m.position.set(f.x+side*(i?-.36:.32),base,-f.s+.28)
    v.life=.38;v.m.material=i?fire:angry
    v.vx=side*(i?-.32:.46);v.vz=.21;v.vy=2.6+i;v.gravity=2
   }else{
    const tilt=i===1?-1:1
    v.m.position.set(f.x+side*.47,base+.22+i*.36,-f.s+.25)
    v.life=.17;v.bolt=.32;v.m.material=i===1?bright:lightning
    v.m.quaternion.setFromUnitVectors(up,this.spray.set(.32*side*tilt,.36,0).normalize())
   }
  }
 }
 fx(info){
 const {kind,k,other}=info
 if(kind==='overload'){
  if(this.reduced)return
  // Dois anéis do lote existente, sem novas partículas ou luzes.
  for(let i=0;i<2;i++){
   const e=this.effects[this.et++%this.effects.length]
   e.enemy.visible=e.link.visible=false
   const ring=e.obj=e.ring
   ring.visible=true
   e.life=e.total=i?.31:.45
   e.radius=other.radius*(i?.8:1)
   ring.position.set(info.x,i?.35:.09,-info.s)
   ring.rotation.set(0,0,0)
   ring.children[0].material.color.setHex(i?0xff803d:0x76eeff)
  }
  return
 }
 if(kind==='arc'||kind==='ember'){
  if(this.reduced)return
  const lite=this.low||this.renderer.software,arc=kind==='arc'
  const n=elementCount(!arc,lite),tint=runeGlow[info.rune]
  let x=other.x,y=(other.y||0)+1,z=-other.s
  for(let i=1;i<=n;i++){
   const v=this.particles[this.pt++%this.particles.length]
   if(v.collect&&v.life>0)continue
   v.debris=v.collect=v.rebound=false
   v.streak=true;v.curl=v.bolt=0
   if(arc){
    const t=i/n,j=i===n?0:i%2?.16:-.16
    const X=other.x+(info.x-other.x)*t+j*.5,Y=1+(other.y||0)*(1-t)+info.y*t+j,Z=-other.s+(other.s-info.s)*t-j
    const d=this.spray.set(X-x,Y-y,Z-z)
    v.life=.21;v.bolt=Math.max(.01,d.length()*.61)
    v.m.position.set((x+X)/2,(y+Y)/2,(z+Z)/2)
    v.m.material=i%2?(tint||lightning):bright
    v.m.quaternion.setFromUnitVectors(up,d.normalize())
    x=X;y=Y;z=Z
   }else{
    const a=i*tau/n,speed=other.radius/.38
    v.m.position.set(info.x,.14,-info.s)
    v.m.material=i%2?(tint||angry):fire
    v.life=.4;v.vx=cos(a)*speed;v.vz=sin(a)*speed;v.vy=3+i%3*.6;v.gravity=16
   }
  }
  if(arc)return
 }
 if(kind==='crack'||kind==='pot'||kind==='wood'){
  if(this.reduced)return
  const count=kind==='crack'?3:this.low||this.renderer.software?5:10
  for(let i=0;i<count;i++){
   const v=this.particles[this.pt++%this.particles.length]
   if(v.collect&&v.life>0)continue
   const a=(i+rng())*tau/count,r=.9+rng()*1.6
   v.bolt=0;v.debris=kind;v.collect=v.streak=false;v.rebound=true
   v.curl=0;v.life=.72+.19*rng();v.gravity=15
   v.vx=r*sin(a)+.6*sin(k);v.vz=r*cos(a)-.6*cos(k);v.vy=1.4+rng()*2
   v.m.position.set(info.x,.61,-info.s)
   v.m.rotation.set(a,0,a)
   v.m.material=chips[(kind==='pot'?2:0)+i%2]
  }
  return
 }
 if(kind==='gold'&&other?.fragments){
  if(this.reduced)return
  const count=this.low||this.renderer.software?4:other.fragments>=100?9:6
  for(let i=0;i<count;i++)for(let tail=0;tail<2;tail++){
   const particle=this.particles[this.pt++%this.particles.length]
   launchFragment(particle,info,i,count,tail)
   particle.m.material=particle.prize?(tail?hot:fire):i%3?(tail?glow:bright):fire
  }
  return
 }
 if(kind==='fall'&&other?.defeated)this.defeats.capture(other.defeated,other)
 // A execução já tem um efeito próprio. Preserve a queda e o número de dano.
 if(other?.finish&&(kind==='fall'||kind==='hit'))return
 const final=kind==='crush'||kind==='sever'
 const tone=final?weaponTone(other?.gear,other?.hammer):null
 const {x,s,y}=contact(info)
 const flash=other?.duet?{power:6,color:0x71faff}:final?{power:6.4,color:tone.light}:impactLight(kind,other?.hammer,other?.gear)
 if(flash&&!this.reduced&&flash.power>=this.flashPower*(this.flashTime/.21)){
  this.flashPower=flash.power;this.flashTime=.21
  this.flashAt.set(x,max(.66,y+.95),-s)
  this.flashTint.setHex(flash.color)
 }
 const block=kind==='guard'||kind==='parry'
 const ground=kind==='smash'||kind==='impact'||kind==='ember'
 if(!this.reduced&&(final||kind==='hit'||kind==='parry'||kind==='smash')){
  const force=final?.038:kind==='parry'?.034:kind==='smash'?.026:k>1?.021:.012
  if(this.pulseAge>.09||force>=this.pulsePower){
   this.pulseAge=0;this.pulsePower=force
   this.kickX=kind==='hit'?clamp(x-(other?.x??x),-1,1):final?sin(k):0
   this.kickY=kind==='smash'||kind==='crush'?-.94:kind==='parry'?.45:.26
  }
 }
 if(['ash','crush','sever','rage'].includes(kind)){
  this.finishHammer=final&&!!other?.hammer
  this.finishSky=final&&!!other?.sky
  this.burst=.41;this.spin=kind;this.inferno.position.set(x,.08,-s);this.inferno.rotation.y=-k
  this.inferno.children.forEach((m,j)=>{
   m.children[0].geometry=this.finishHammer?this.effects[0].ring.children[0].geometry:this.cutGeometry
   m.children[0].material.color.setHex(final?(j?tone.edge:tone.core):(j?0xffee95:0xff6216))
   m.scale.setScalar(1)
   m.position.y=j*.32+.056
   m.rotation.set(0,0,j*.093)
  })
  if(!this.reduced&&!final)this.shake=.146
 }
 if(['hurt','impact','fall'].includes(kind))this.shake=this.reduced?0:max(this.shake,.125)
 if(block||ground||kind==='badslash'||kind==='link'){
 let e=this.effects[(this.et++)%this.effects.length]
 for(let m of [e.ring,e.enemy,e.link])m.visible=false
 let obj=e.obj=kind==='link'?e.link:kind==='badslash'?e.enemy:e.ring
 obj.visible=true;e.life=e.total=kind==='link'?.34:.219
 if(obj===e.ring){
  const parry=kind==='parry'
  e.total=e.life=kind==='ember'?.42:parry?.32:ground?.29:.2
  e.radius=parry?1.32:block?.79:(other?.radius??1.58)
  obj.position.set(x,block?y+1.16:.08,-s)
  obj.rotation.set(block?PI/2:0,0,0)
  obj.children[0].material.color.setHex(kind==='ember'?0xff5722:parry?0x69fff3:block?0xffe8a2:kind==='impact'||other?.ground?0xff6934:0xffc35c)
 }else if(kind==='link'){
 let a=new V(x,1.34,-s),b=other.phase?this.boss.hammer.position.clone():new V(other.x,1,-other.s)
 obj.position.copy(a).lerp(b,.5);obj.scale.z=a.distanceTo(b);obj.lookAt(b)
 }else{
 obj.position.set(x,y+1,-s);obj.rotation.set(.15,-k,.22,'YXZ');obj.scale.setScalar(kind==='badslash'&&!this.garden&&!this.archive&&s>100?2.76:1)
 obj.children[0].material.color.setHex(0xff632c)
 }}
 if(kind==='ember')return
 let hit=kind==='hit'||kind==='parry'||kind==='impact'
 let num=['fall','crush','sever','rage','ash'].includes(kind)?39:hit?k>1?29:16:kind==='dash'?5:kind==='wave'?50:kind==='slash'||kind==='eslash'?4:13
 if(this.low||this.renderer.software)num=Math.ceil(num*.6)
 // Troca faíscas pelas partículas do elemento dentro do mesmo orçamento.
 if(final&&!this.reduced&&other?.gear?.[other.hammer?'hammer':'elos']>=2){
  const lite=this.low||this.renderer.software
  num-=elementCount(other.hammer,lite)
 }
 if(this.reduced)num=Math.ceil(num*.5)
 const swirl=!this.reduced&&(kind==='echo'||kind==='rage'||kind==='ash')
 const shattered=kind==='hit'&&other?.broken
 const fallen=kind==='fall'&&other?.defeated
 const shards=this.reduced?0:shattered?4*shattered:fallen?.phase?10:fallen?.elite?7:fallen&&[1,5,7].includes(fallen.kind)?4:0
 const directional=kind==='hit'&&other&&!other.giant
 const angle=directional?Math.atan2(x-other.x,other.s-s):0
 for(let j=0;j<num;j++){
 let v=this.particles[this.pt++%this.particles.length],a=directional&&j%3?angle+(rng()-.5)*1.6:rng()*tau,r=rng()*4
 if((v.collect||v.bolt)&&v.life>0)continue
 v.bolt=0;v.collect=v.debris=false
 v.life=.15+rng()*.46;v.rebound=ground&&!this.reduced&&j%2===0
 v.vx=sin(a)*r;v.vz=cos(a)*r;v.vy=rng()*5
 v.streak=block||hit||kind==='smash'||kind==='crush'||kind==='sever'
 if(v.streak){v.vx*=1.53;v.vz*=1.53;v.vy*=1.3;v.life*=.78}
 if(v.rebound){v.vy*=.22;v.life+=.14}
 v.m.position.set(x,y+(block?1.16:.73),-s)
 v.curl=swirl?(kind==='echo'?6:-4):0
 v.gravity=swirl?2.6:10
 if(j<shards){
  v.debris='armor';v.streak=false;v.rebound=true
  v.m.material=chips[j%2+(fallen?.elite||fallen?.glass?2:0)]
  v.m.position.y=y+(shattered?(other.prime?2.56:1.73):fallen.phase?3.1:1.26)
  v.vy=1+r*.62;v.gravity=22;v.life=.82+r*.044
  continue
 }
 if(swirl){
  v.vx*=.72;v.vz*=.72;v.vy=1.2+v.vy*.55
  v.m.position.y=y+.18;v.life+=.12
 }
 if(kind==='wave'){v.m.position.x=rng()*16-8;v.vz=26}
 if(final){
  // A pancada espalha brasas baixas. O corte lança dois leques diagonais.
  if(kind==='crush'){v.vy*=.52;v.rebound=!this.reduced}
  else{
   const across=(j%2?1:-1)*(2+r)
   v.vx=across*cos(k)+sin(k)*r
   v.vz=across*sin(k)-cos(k)*r
   v.vy=other?.sky?-r:r
  }
  v.m.material=j%3===0?bright:kind==='sever'?glow:fire
 }else v.m.material=hit&&j%3===0?bright:kind==='hurt'||kind==='badslash'?angry:['echo','dash','slash','eslash','parry','wave'].includes(kind)?glow:fire
 }}
 screen(f,off=2.55){
 let pos=this.targetPoint.set(f.x,off,-f.s).project(this.camera)
 return {x:50+pos.x*50,y:50-pos.y*50,visible:pos.z<1&&pos.z>0}
 }
 forgePulse(id,now){
  this.forged=!this.reduced&&(id==='hammer'||id==='elos')?{id,now}:null
 }
 portrait(gear,now,yaw=0,hammer=false){
  if(!this.model){
   const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.05,40)
   scene.fog=new T.FogExp2(0x123c43,0)
   scene.userData.portrait=true
   scene.add(new T.HemisphereLight(0xf2f8ff,0xa09998,1.62))
   const key=new T.DirectionalLight(0xffdfad,3.1),rim=new T.DirectionalLight(0x98fffa,4.1)
   key.position.set(4,5,3);rim.position.set(-3,3,-3)
   scene.add(key,rim)
   const stand=group(scene)
   for(let j=0;j<3;j++)cyl(stand,[iron,bronze,dark][j],0,-.035-j*.049,0,.849+.051*j,.864+.051*j,.054,36)
   for(let r of [.63,.74,.773])tor(stand,light,0,-.004,0,r,.009).rotation.x=PI/2
   batch(stand)
   this.model={scene,cam,rim,hero:actor(scene,'hero')}
  }
  let {scene,cam,hero}=this.model,w=innerWidth,h=innerHeight,vertical=w/h<.91
  let height=vertical?min(h*.326,w*.87):min(h*.755,w*.435)
  let dist=2.22*h/(height*2*Math.tan(PI/10))
  cam.position.set(0,1.29,dist);cam.lookAt(0,1.065,0)
  cam.setViewOffset(w,h,vertical?0:w*.27,vertical?h*.311:0,w,h)
  const t=this.reduced?0:now/1000
  hero.show({x:0,s:0,hammer:hammer||gear.claims.has('limiar'),dir:PI+.26+.13*sin(t*.66)+yaw,gear},t,this.reduced)
  const pulse=this.forged
  const age=pulse?(now-pulse.now)/920:1
  if(age>=1||this.reduced)this.forged=null
  const power=this.forged?sin(PI*ease(age)):0
  const maul=pulse?.id==='hammer'
  const rim=this.model.rim
  rim.color.setHex(power?weaponTone(gear,maul).light:0x98fffa)
  rim.intensity=4.1+power*3
  scene.userData.exposure=1+.22*power
  if(power){
   if(maul)hero.maul.scale.x*=1+.17*power
   else for(const tip of hero.tips)tip.scale.multiplyScalar(1+.23*power)
  }
  this.renderer.render(scene,cam)
 }
 frame(g,dt){
 let t=this.t+=dt,p=g.p,e=g.e,b=g.heart||g.fortress||g.garden||g.forge||g.archive?null:g.boss,cam=this.camera,cs=cam.aspect,tree=!!g.boss?.tree
 const shot=g.finale
 const cut=shot&&!shot.reduced?ease(shot.age/.42)*(1-ease((shot.age-.91)/.53)):0
 this.defeats.step(shot&&!shot.reduced?dt*.52:dt,this.reduced)
 phaseMarks(this,g.boss)
 const falling=this.defeats.bossFalling
 if(g.garden&&falling)tree=true
 this.pottery.show(g)
 this.vaults(g,t)
 if(g.heart&&!this.machine)this.machine=createHeart(this,{group,box,paver,ball,cyl,tor,batch,disc,emblem,flare,warning,arcMat,glow,fire,bright,angry})
 if(this.machine)this.machine.root.visible=!!g.heart
 if(g.fortress&&!this.citadel)this.citadel=createFortress(this,{group,box,paver,ball,cyl,tor,batch,disc,emblem,flare,shadow,warning,arcMat,glow,fire,hot,bright,angry})
 if(this.citadel)this.citadel.root.visible=!!g.fortress
 if(g.archive&&!this.stacks)this.stacks=createArchive(this,{T,V,group,box,paver,inlay,ball,cyl,tor,rod,flat,batch,disc,emblem,flare,shadow,warning,arcMat,normalMat,glow,fire,hot,bright,light,bronze,iron,dark,leather,ease})
 if(this.stacks)this.stacks.root.visible=!!g.archive
 this.scene.userData.archive=!!g.archive
 if(g.forge&&!this.foundry)this.foundry=forgeWorld(this)
 if(this.foundry)this.foundry.root.visible=!!g.forge
 this.scene.userData.forge=!!g.forge
 if(g.garden&&!this.grove)this.grove=grove(this)
 if(this.grove)this.grove.root.visible=!!g.garden
 this.port.visible=this.portTools.visible=!g.heart&&!g.fortress&&!g.garden&&!g.forge&&!g.archive
 if(this.heart!==!!g.heart||this.fortress!==!!g.fortress||this.garden!==!!g.garden||this.forge!==!!g.forge||this.archive!==!!g.archive){
  // O Three percorre as matrizes até nos grupos ocultos. Mantenha só o capítulo atual na cena.
  for(const part of [this.port,this.portTools,this.grove?.root,this.foundry?.root,this.stacks?.root,this.citadel?.root,this.machine?.root]){
   if(!part)continue
   if(!part.visible)part.removeFromParent()
   else if(!part.parent)this.scene.add(part)
  }
  if(this.renderer.software)this.renderer.last=null
  this.heart=!!g.heart;this.sky.classList.toggle('heartSky',this.heart)
  this.fortress=!!g.fortress;this.sky.classList.toggle('fortressSky',this.fortress)
  this.archive=!!g.archive;this.sky.classList.toggle('archiveSky',this.archive)
  this.forge=!!g.forge;this.sky.classList.toggle('forgeSky',this.forge)
  this.garden=!!g.garden;this.sky.classList.toggle('grove',this.garden)
  lightChapter(this,g)
  this.dust.material.color.setHex(g.heart?0xffbd55:g.fortress?0xffddd4:g.forge?0xff964b:g.archive?0xa1f3ff:g.garden?0xffec8a:0xffdea3)
  this.dust.material.size=g.forge?.096:g.garden?.085:.061
 }
 this.burst=max(0,(this.burst||0)-dt);this.inferno.visible=this.burst>0
 if(this.burst){
  let u=1-this.burst/.41
  if(this.spin==='sever'||this.spin==='crush')finishArcs(this.inferno,this.spin,u,this.reduced,this.finishHammer,this.finishSky)
  else{
   this.inferno.scale.setScalar(.74+(this.spin==='ash'?g.arsenal.reach-.72:3.3)*u)
   for(let m of this.inferno.children)m.children[0].material.opacity=1-u
   if(this.spin!=='ash'&&!this.reduced)this.inferno.rotation.y+=dt*13
  }
 }
 this.aura.visible=p.rage>0;this.aura.position.set(p.x,p.y,-p.s);this.aura.scale.setScalar(1+sin(t*9)*.116)
 const snap=this.snap
 let a=snap?1:1-Math.exp(-dt*7.5)
 let battle=g.foes.length>0
 let mid=p.s+(b?clamp((108-p.s)*.41,3.3,5.1):battle?2.25:3.6)
 let intro=g.stage===0||g.stage===6?clamp((12-p.s)/3.35,0,1):0
 let high=b?13.7:battle?7.6:g.stage===2?7.35:5.65-2.35*intro
 let far=cs<.95?min(6,(.95-cs)*11)*(1-intro*.79):0
 let offset=b?15:battle?7.9:7.1-.35*intro
 if(g.forge){
  const wide=g.boss||falling
  high=wide?13.6:8.8;offset=wide?12.8:8.3;mid=p.s+(wide?clamp((149-p.s)*.49,-4,5):2.55)
 }
 if(tree){mid=p.s+clamp((145-p.s)*.43,-4,5.3);high=15.7;offset=14.7}
 if(g.pressure||g.stage===8){high=8.09;offset=8.25}
 if(g.garden&&g.foes.length){high=9.4;offset=9.06;mid=p.s+1.62}
 if(g.archive){
  const wide=g.boss||g.shatter>0
  high=wide?11.45:g.stage===23?6.1:battle?8.7:7.4
  offset=wide?10.9:8.5
  mid=p.s+(g.boss&&!g.crossing?clamp((g.boss.s-p.s)*.5,-2,3.1):g.stage===23?1.35:2.64)
  if(g.stage===18&&p.s<10){let a=ease((10-p.s)/6);high-=4.4*a;intro=a}
 }
 if(g.heart){
  high=g.boss?16:g.stage>=36?7.8:10;offset=g.boss?13:9
  mid=p.s+(g.boss?clamp((g.boss.s-p.s)*.55,-4,4):3)
  if(g.stage===30&&p.s<9){intro=ease((9-p.s)/6);high-=5*intro}
 }
 if(g.fortress){
  high=g.boss?12:g.stage===26?10.2:6.3;offset=g.boss?11:8.3
  mid=p.s+(g.boss?clamp((g.boss.s-p.s)*.46,-3,3):3.4)
  if(g.stage===25&&p.s<9){intro=ease((9-p.s)/6);high-=2.7*intro}
 }
 const room=.48+.52*ease((cs-.54)/.64)
 const action=p.action,framing=this.reduced||g.boss||falling?0:finishFocus(action)*room
 let focusX=0,side=0,focusY=0
 if(framing){
  // A câmera abre de lado para separar as silhuetas. No martelo olha
  // de baixo, na queda prismática acompanha o arco pelo alto.
  const sky=action.move==='sky',heavy=action.type==='heavy'
  // Freia o giro no contato antes de acompanhar a recuperação.
  const turn=.54*ease(action.t/action.impact)+.46*ease((action.t-action.impact)/(action.len-action.impact))
  const sign=cos(p.dir)>=0?1:-1
  side=sign*framing*(action.hammer?-2.3+turn:sky?1.7:heavy?2.6-turn:1.2+2.1*turn)
  high+=((action.hammer?2.45:sky?6.4:heavy?3.8:3.05)-high)*framing
  offset+=((sky?4.3:5.25)-offset)*framing
  mid+=(p.s+cos(p.dir)*action.reach*.5-mid)*framing
  focusX=sin(p.dir)*action.reach*.5*framing
  focusY=framing*(sky?.72:action.hammer?.38:.17)
 }
 let branch=g.stage===2&&p.x>6.8||g.stage===3&&p.x>channel.edge-.5||g.cache&&abs(p.s-g.cache.s)<2.35&&Math.sign(g.cache.x)*p.x>g.cache.edge-.65
 if(branch){high=max(high,6);intro=0;mid=p.s+1.65}
 let target=new V(p.x*(branch?1:tree?.57:b?.41:battle?.78:.86),high+far,-p.s+offset+far*.6)
 if(framing){
  target.x+=(p.x-target.x)*framing+side+focusX
  a=max(a,1-Math.exp(-dt*14))
 }
 if(cut){
  const orbit=.68*shot.age-.48
  target.lerp(new V(shot.x+sin(orbit)*10,shot.height+5.6+far,-shot.s+cos(orbit)*10+far),cut)
 }
 cam.position.lerp(target,a)
 if(!this.at)this.at=new V()
 if(g.archive&&g.boss&&!g.crossing)target.x=p.x*.76+g.boss.x*.24
 const aimX=g.archive&&g.boss&&!g.crossing?target.x:p.x*(branch?1:tree?.53:b?.46:.91)
 const lift=!this.reduced&&p.airTarget?p.airTarget.y*.42:0
 const look=new V(aimX+(p.x-aimX)*framing+focusX,tree?2.05:b?3.14:.85+.97*intro+lift+focusY,-mid)
 if(cut)look.lerp(new V(shot.x,shot.height,-shot.s),cut)
 this.at.lerp(look,a)
 this.pulseAge+=dt
 if(this.reduced){this.shake=0;this.pulsePower=0}
 const kick=recoil(this.pulseAge)*this.pulsePower*room*4
 const zoom=1+.085*framing+room*cameraPulse(this.pulseAge,this.pulsePower)
 if(cam.zoom!==zoom){cam.zoom=zoom;cam.updateProjectionMatrix()}
 this.shake*=Math.exp(-dt*15)
 cam.lookAt(this.at.x+kick*(this.kickX||0)+this.shake*sin(t*110),this.at.y+kick*(this.kickY||0)+this.shake*cos(t*89),this.at.z)
 cam.updateMatrixWorld();this.snap=false
 const eye=cam.matrixWorld.elements
 let hz=.5-.5*cam.projectionMatrix.elements[5]*eye[9]/eye[5]
 // Desloca apenas a camada do panorama, sem recalcular o layout.
 const horizon=(tree?max(.073,hz+.041):hz+.041)*100
 const shift=this.reduced?0:clamp(-p.x*3.1,-innerWidth*.033,innerWidth*.033)
 this.sky.style.transform='translate3d(calc(-50% + '+shift+'px),calc(-66% + '+horizon+'vh),0)'
 this.flashTime=this.reduced?0:max(0,this.flashTime-dt)
 const flash=ease(this.flashTime/.21)
 this.player.show(p,t,this.reduced)
 const basePower=weaponLight(this.aurora,p,e,t,this.reduced,this.player)
 this.aurora.position.lerp(this.flashAt,flash)
 this.aurora.intensity=basePower+(this.flashPower-basePower)*flash
 this.aurora.color.lerp(this.flashTint,flash)
 this.scene.userData.pulse=flash
 this.scene.userData.weaponLight=this.aurora
 followSun(this.sun,p.x,p.s)
 this.water.update(g,cam,this.reduced?t*.24:t,!!this.low)
 const drift=this.reduced?0:t
 daylight(this,p,drift,g.boss||falling||g.shatter>0)
 const focus=g.boss?.special||g.boss?.state==='wind'||g.boss?.state==='rings'
 if(this.port.visible){
  this.portRoute(g,snap?1:dt)
  this.coast.update(p.s,t,this.low,this.reduced)
  this.halos?.(p.s,cam,drift)
 }
 this.flakes.update(g,t,this.low,this.reduced,focus)
 this.dust.material.opacity=focus?.29:.76
 this.dust.geometry.setDrawRange(0,focus?(this.low?96:240):this.low?240:650)
 this.dust.position.set(sin(drift*.2)*1.7,(g.forge?1.4:.6)*sin(drift*(g.forge?.85:.47)),cos(drift*.4))
 let gates=[g.stage>1||g.stage===1&&g.ready,g.plateOpen,g.lift,!!g.gift]
 this.gates.forEach((m,i)=>{m.position.y+=(gates[i]?-4.3-m.position.y:-m.position.y)*min(1,dt*8);m.visible=m.position.y>-4&&abs(m.position.z+p.s)<34})
 if(this.port.visible)for(const light of this.portLights){
  const distance=light.userData.depth-p.s
  light.visible=distance>-15&&distance<40
 }
 if(e.ghost)e.ghost.gear=g.arsenal;this.echo.show(e.ghost,t,this.reduced)
 if(b?.hp<=0)b=null
 this.boss.show(b,t)
 this.mass.visible=!g.counter&&p.s>12&&p.s<42;this.pad.visible=g.counter&&p.s<52;this.padGlow.scale.setScalar(3.8+.56*sin(t*3))
 this.treasure.position.y=1.16+.13*sin(t*3);this.treasure.rotation.y=sin(t*2)*.54;this.treasure.visible=g.cellar&&!g.seal&&g.stage===2
 this.ratchet.visible=g.pressure
 this.resetArm.visible=!!g.pressure
 this.portChoir.visible=this.port.visible&&g.stage===3&&!g.marketClear&&!g.stress
 if(this.portChoir.visible){
  const singer=g.foes.find(f=>f.kind===3&&f.hp>0)
  this.portSolo(singer||null,t)
  this.portAim.visible=singer?.mode==='warn'
  if(this.portAim.visible){this.portAim.position.set(singer.x,.065,-singer.s);this.portAim.rotation.y=-singer.dir}
  this.portBolts.forEach((m,i)=>{
   const a=g.shots[i]
   m.visible=!!a
   if(a){m.position.set(a.x,a.y,-a.s);m.rotation.y=-Math.atan2(a.vx,a.vs)}
  })
 }
 this.wheels.forEach(({base,wheel,gem},i)=>{
 base.visible=g.marketClear&&p.s>42&&p.s<78
 let open=i?g.east:g.west
 wheel.rotation.z+=((open?-3.75:0)-wheel.rotation.z)*min(1,dt*3)
 gem.material=open?glow:fire
 })
 this.blessing.parent.visible=g.stage===4&&g.patio&&!g.gift
 this.blessing.visible=!g.gift;this.blessing.position.y=2.27+.14*sin(2*t);this.path.visible=!!e.frames
 if(e.frames)this.path.children.forEach((m,i)=>{let v=e.frames[i];m.visible=!!v;if(v)m.position.set(v.x,.217,-v.s)})
 let dest=g.stage===2&&!g.counter?weight:g.stage===2&&!g.opened&&!e.frames?stone:g.stage===4&&g.patio&&!g.gift?altar:null
 if(!g.garden&&g.ready&&!b)dest={x:0,s:[13,27,51,75,93][g.stage]}
 if(g.stage===2&&e.frames&&!g.opened)dest={x:0,s:45.3}
 if(g.stage===3&&g.marketClear&&!g.east)dest=!g.west?west:e.frames?east:brake
 if(g.stage===2&&p.x>7.4)dest=g.seal?{x:7,s:39}:seal
 if(g.stage===3&&g.east){
  if(!g.lift)dest=winch
  if(p.x>channel.edge)dest=g.arsenal.claims.has(channelKey)?ladder:channel
 }
 if(g.garden){this.grove.show(g,t,dt);dest=g.destination}
 if(g.archive){this.stacks.show(g,t,dt);dest=null}
 if(g.heart){this.machine.show(g,t);dest=null}
 if(g.fortress){this.citadel.show(g,t);dest=null}
 if(g.forge){this.foundry.show(g,t);dest=null}
 if(g.visit)dest=null
 this.target.visible=!!dest&&g.stage!==0;if(dest)this.target.position.set(dest.x,(g.garden&&dest.x!==0?1.93:dest===winch?2.15:dest===weight?1.69:dest===altar?3.24:dest===west||dest===east?2.62:.43)+.17*sin(t*3.5),-dest.s)
 if(this.eliteWave)this.eliteWave.visible=false
 this.foes.forEach((o,i)=>{
 let f=g.foes[i];if(f?.hp<=0)f=null
 this.statusSparks(o,f,dt)
 o.man.show(f&&!f.kind?f:null,t,this.reduced);o.shield.show(f&&f.kind===1?f:null,t,this.reduced)
 o.warn.visible=o.big.visible=false
 if(f&&f.kind<2&&f.mode==='warn'){
  let m=f.kind?o.big:o.warn
  if(f.specialMove&&f.kind===1)m=this.eliteWave??=warning(this.scene,f.specialMove.range)
  else if(!f.kind)m.scale.setScalar(f.specialMove?f.specialMove.range/2.42:1)
  m.visible=true;m.rotation.y=-f.dir;m.position.set(f.x,.049,-f.s);m.children[0].material.opacity=.23+.2*(1-f.t/f.period)
 }
 })
 this.riptide.visible=b?.phase===2;this.riptide.position.y=sin(t*2.4)*.088
 this.bossChain.visible=false
 if(b){
  let {grip,hammer}=this.boss,origin=grip.getWorldPosition(this.bossChain.position)
  hammer.children[0].material=normalMat
  hammer.position.copy(origin);grip.getWorldQuaternion(hammer.quaternion)
  if(b.type==='punho'){
   const launch=b.state==='chain'?1:b.state==='wind'?ease(1-b.t/.24):b.state==='weak'?ease((b.t-4.5)/.5):0
   if(launch>0){
    let target=new V(b.aim.x,1.11,-b.aim.s)
    hammer.position.lerp(target,launch)
    // Mantém a silhueta de Iram legível quando o punho cobre a câmera.
    if(abs(hammer.position.x-p.x)<2.17&&abs(hammer.position.z+p.s)<2.8&&hammer.position.y-p.y<3.2)
     hammer.children[0].material=translucentFist
    let length=origin.distanceTo(hammer.position)
    if(length>.36){
     this.bossChain.visible=true
     this.bossChain.lookAt(this.chainAim.copy(origin).multiplyScalar(2).sub(hammer.position))
     this.bossChain.scale.z=length/4.13
    }
   }
  }
 }
 this.spots.forEach(m=>m.visible=false)
 if(b&&b.state==='wind'){
 let set=(i,pos)=>{let m=this.spots[i];m.visible=true;m.position.set(pos.x,.072,-pos.s);m.children[0].material.opacity=.17+.26*(1-b.t/b.period)}
 if(b.type==='sal')b.shots.forEach((o,i)=>set(1+i,o))
 else if(b.type==='punho')set(0,b.aim)
 else set(b.type==='onda'?5:4,b)
 }
 this.absorb=this.reduced?0:max(0,this.absorb-dt)
 for(const v of this.particles){
  if(v.life<=0)v.m.visible=false
  else if(v.collect){
   const arrived=collectFragment(v,this.reduced?v.life:dt,p,up,this.spray)
   if(arrived&&!this.reduced){
    this.rareGlow=v.prize||this.absorb>0&&this.rareGlow
    this.absorb=.28
   }
  }else advanceSpark(v,dt,up,this.spray)
 }
 // A luz do golpe, da Fúria e da gravação tem prioridade sobre a coleta.
 if(this.absorb&&!flash&&!p.action&&!p.rage&&!e.rec){
  this.aurora.color.setHex(this.rareGlow?0xffbc59:0x64fff2)
  this.aurora.intensity+=(this.rareGlow?3.6:2.45)*ease(this.absorb/.28)
 }
 this.sparks?.sync()
 for(let e of this.effects){
 e.life-=dt
 if(!e.obj){for(let m of [e.ring,e.enemy,e.link])m.visible=false;continue}
 e.obj.visible=e.life>0
 if(e.life>0&&e.obj===e.ring){
  const u=1-e.life/e.total
  e.ring.scale.setScalar(e.radius*(.18+.82*(1-(1-u)**3)))
  e.ring.children[0].material.opacity=.82*(1-u)**2
 }else if(e.life>0&&e.obj!==e.link){e.obj.children[0].material.opacity=e.life/e.total*.85;e.obj.rotation.y-=dt*4.5}
 }
 if(!g.heart&&!g.fortress&&!g.forge&&!g.archive)for(let item of (g.garden?this.grove.root:this.port).children)if(item.children[0]?.userData.fixed){
  // A largura das copas e dos penhascos não deve aumentar a distância de desenho.
  const part=item.children[0],geo=part.geometry
  if(!geo.boundingBox)geo.computeBoundingBox()
  const bounds=geo.boundingBox,s=p.s+item.position.z
  const reach=item.userData.treeLine?37:33
  item.visible=-bounds.max.z<s+reach&&-bounds.min.z>s-12
  if(item.userData.treeLine&&item.userData.treeLine<p.s-1.14)item.visible=false
 }
 this.renderer.render(this.scene,cam)
 }
}

// Capítulo II. Os jardins só são construídos na primeira visita.
const bark=0x52372a,sage=0x567143,moss=0x314f39,ivory=0xd1cba9,jade=0x47c9ab
function bough(g,a,b,r,c=bark){
 if(!a.isVector3||!b.isVector3||!Number.isFinite(r))throw new TypeError('Segmento inválido da malha')
 let dir=b.clone().sub(a),m=cyl(g,c,(a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2,r*.56,r,dir.length(),7)
 m.quaternion.setFromUnitVectors(up,dir.normalize());return m
}
function batch(g,material=normalMat,fixed=false){
 let m=merged(g,material);m.castShadow=m.receiveShadow=true;m.userData.fixed=fixed;if(fixed){m.updateMatrix();m.matrixAutoUpdate=false}return m
}
function memorial(g,x,z,h){
 let m=group(g,x,0,z);m.rotation.y=(rng()-.5)*.5
 box(m,0x455348,0,.25,0,1.1,.55,.91)
 box(m,0x88917b,0,h*.5,0,.78,h,.41)
 box(m,0x435344,0,h*.64,.223,.61,h*.57,.047)
 for(let j=0;j<5;j++)box(m,0xbbad7c,0,h*(.42+j*.065),.261,.2+rng()*.24,.035,.03)
 for(let k of [-1,1])box(m,0x9a9271,k*.38,h*.7,.22,.054,h*.75,.1)
 cyl(m,0xb3955e,0,h+.16,0,.021,.54,.55,4).rotation.y=PI/4
}
function grove(view){
 const sites=[]
 const root=group(view.scene),stone=view.stoneMat
 for(let start=-3;start<158;start+=10){
  let g=group(root)
  for(let s=start;s<min(158,start+10);s++){
   let w=span(s),side=isSide(s)
   box(g,0x35483f,0,-1.02,-s-.5,2*w,1.87,1)
   for(let x=-w;x<w-.01;){
    let len=min(1.55+rng()*1.35,w-x)
    if(w-x-len<.59)len=w-x
    let col=[0x888576,0x797e69,0x7d846f,0x96937a][Math.floor(rng()*4)]
    paver(g,col,x+len/2,-.091,-s-.499,len-.016,.18,.982,'garden',w-abs(x+len/2));x+=len
   }
   for(let i of [-1,1]){
    let x=i*w,z=-s-.5
    if(i<0&&s>=4&&s<8||i>0&&s>=110&&s<114)continue
    if(side===i){
     box(g,0x778775,i*(w+15)/2,-.21,z,15-w,.42,.98)
     continue
    }
    box(g,0x637458,x,.067,z,.41,.225,.98)
    if(w<4)box(g,0xba9858,x*.86,.004,z,.052,.025,.98)
    if(s%4===0&&s<130)memorial(g,x+i*.15,z,1.4+rng()*1.73)
    if(s%3===1){
     sites.push(new V(x-i*.16,.17,z-.25))
     // Folhas afiladas com o caule preso à borda de pedra.
     for(let j=-2;j<=2;j+=2){
      const h=.46+.24*cos(j+s)
      const leaf=cyl(g,[0x527936,0x80a449,0xaeb94c,0x668339,0x2d633f][j+2],
       x+i*.17,.16+h*.41,z+j*.112,.008,.114,h,4)
      leaf.rotation.set(j*.39,.24*s,-i*.44)
     }
     for(let j=0;j<4;j++){
      let size=.16+rng()*.33
      bud(g,j%2?sage:moss,x-i*rng()*.27,.21,z+rng(),size,.23+size*.5,size)
      if(j%2)bud(g,j===1?0xffac34:ivory,x-i*.38,.526,z+rng(),.098)
     }
    }
   }
  }
  batch(g,stone,true).geometry.computeBoundingBox()
 }
 for(let s of [5,13,24,36,54,65,81,92,106,119,128,143,154]){
  let g=group(root)
  for(let i of [-1,1]){
   if(s===5&&i<0)continue
   let x=i*(span(s)+1.85+rng()*2),z=-s
   let base=new V(x,-1,z),joint=new V(x+i*.38,2.71,z-.33)
   bough(g,base,joint,.67)
   for(let n=0;n<3;n++){
    const b=new V(x+i*(n-1)*1.61,4.18+rng()*2,z+(n-1)*1.2)
    bough(g,joint,b,.32)
    for(let j=0;j<5;j++){
     const crown=ball(g,[moss,sage,0x728037,0xb79b36,0x997739][j],b.x+rng()*2-1,b.y+j*.22,b.z+rng()*2-1,1.22+rng(),.76,1.66,0)
     if(j>=2)continue
     // Cada ramo nasce dentro de uma copa e acompanha o mesmo setor.
     const {x:u,y:h,z:v}=crown.position,l=1.72+.54*cos(s+j*1.41+n)
     cyl(g,j?0x46733e:0x77913a,u,h-l/2,v,.124,.027,l,4)
     bud(g,j?0x9eaf50:0xe6b85d,u,h-l,v,.081,.149,.083)
     if(!j)for(let leaf=1;leaf<5;leaf++){
      const side=leaf%2?1:-1
      bud(g,leaf%2?0x6d973e:0x94ab45,u+.114*side,h-l*leaf/5,v,.181,.079,.09).rotation.z=-side*.58
     }
    }
   }
   for(let j=0;j<4;j++)bough(g,new V(x,.71,z),new V(x-i*(1.3+j*.47),-.64,z+j*.68),.34)
   for(let j=0;j<3;j++){
    let h=3+rng()*5,x2=x+i*(3+j*1.2)
    cyl(g,0x1d4431,x2,h*.5,z+j*2,.035,.94,h,7)
    ball(g,0x214731,x2,h*.25,z+j*2,.9,2,.88)
   }
  }
  g.userData.treeLine=s;batch(g,stone,true).geometry.computeBoundingBox()
 }
 for(let s of [19,41,64,86,111,143]){
  let floor=group(root,0,.012,-s)
  for(let r of [3.14,3.31,4.02])inlay(floor,r===3.31?bronze:0xb99c61,0,0,r,.012)
  for(let j=0;j<24;j++){
   let a=j*PI/12
   let m=box(floor,j%3===0?light:0x524d37,3.67*sin(a),0,3.67*cos(a),.13,.02,j%3===0?.52:.18)
   m.rotation.y=a
  }
  batch(floor,normalMat,true).geometry.computeBoundingBox()
 }
 let walls=[28,48,73,95,121].map((s,n)=>{
  let post=group(root),vines=group(root,0,0,-s)
  for(let a of [-1,1]){
   column(post,3.76*a,-s,3.9,.62)
   for(let j=0;j<6;j++){
    let v=new V(a*3.7,.16+j*.45,0),h=new V(a*1.31,.48+j*.47,-.44+.14*j)
    bough(vines,v,h,.37,j%2?bark:0x364426)
    bough(vines,h,new V(-a*2.17,.23+j*.38,.16),.27,j%2?0x54301d:0x3c4f33)
    bough(vines,h,h.clone().add(new V(a*.4,.89,.19)),.125,bronze)
   }
  }
  batch(post,stone,true).geometry.computeBoundingBox();batch(vines,view.woodMat)
  emblem(vines,0,1.62,.69,.62,n%2?fire:glow)
  return vines
 })
 const lanterns=[...lamps,...pyres].map(({x,s})=>{
  let base=group(root,x,0,-s)
  cyl(base,0x26382d,0,.34,0,.46,.68,.68,8);cyl(base,bronze,0,.85,0,.73,.32,.45)
  cyl(base,light,0,1.09,0,.78,.78,.104);batch(base)
  let flame=group(base,0,1.15,0)
  for(let i=-1;i<=1;i++)cyl(flame,i?fire:hot,i*.251,.43,0,.017,.262,1.21-abs(i)*.4,6).rotation.z=-i*.234
  flare(flame,0,.62,0,4.1)
  let mark=disc(base,flat(0xffbc55,.79),0,.053,0,1.46,.935)
  return {flame,base,mark}
 })
 const at=(v,c,r=.78)=>{
  let b=group(root,v.x,.98,-v.s);emblem(b,0,0,0,r,c)
  flare(b,0,0,0,2.75,c===glow?0x36ccbd:0xff961e)
  return b
 }
 let power=at(relic,fire),book=at(memory,glow),heart=at(crypt,fire),reward=at(map,fire)
 let pad=group(root,plate.x,.045,-plate.s)
 disc(pad,iron,0,0,0,1.66);disc(pad,glow,0,.026,0,1.61,.92)
 let mark=group(pad,0,.065,0);mark.rotation.x=-PI/2;emblem(mark,0,0,0,.86,glow)
 let sender=group(root,lens.x,1.06,-lens.s)
 tor(sender,bronze,0,0,0,1.05,.113);tor(sender,light,0,0,0,.835,.083)
 let lensGem=ball(sender,fire,0,0,0,.45,.58,.36,1)
 let beam=rod(root,glow,new V(plate.x,.12,-plate.s),new V(lens.x,1.06,-lens.s),.043)
 let bridge=group(root)
 for(let j=0;j<10;j++){
  let x=-3.15+j*.7
  bough(bridge,new V(x,-.52,-156),new V(x,-.36,-164),.62,j%2?0x65452a:0x4e5231)
 }
 batch(bridge,view.woodMat)
 const meadow=reeds(root,sites,false)
 const wings=[]
 const foes=Array.from({length:5},()=>({dog:jackal(root),singer:choir(root),hit:warning(root,2.25),line:lineZone(root,.68,16)}))
 const bolts=Array.from({length:8},()=>{
  let shot=group(root);ball(shot,hot,0,0,0,.219,.219,.44,1);flare(shot,0,0,0,1.81,0xff5627);return shot
 })
 const tree=matriarch(root)
 return {root,meadow,show(g,t,dt){
  let b=g.boss,p=g.p
  walls.forEach((m,i)=>{
   let open=[g.stage>7||g.stage===7&&g.ready,g.stage>8||g.stage===8&&g.ready,g.pack,g.aligned,g.ring][i]
   m.position.y+=((open?-4.8:0)-m.position.y)*min(1,dt*6)
   m.visible=m.position.y>-4&&abs(m.position.z+p.s)<25
  })
  power.visible=!g.torch;heart.visible=g.stage===8&&g.ready&&!g.bloom
  book.visible=g.aligned&&!g.letter;bridge.visible=reward.visible=g.bridge
  for(let m of [power,book,heart,reward]){m.position.y=1.15+.216*sin(t*2);m.rotation.y=.46*sin(t)}
  pad.visible=sender.visible=g.pack;sender.rotation.y=g.aligned?1.4:.32*sin(t*2)
  lensGem.material=g.held||g.aligned?glow:fire;beam.visible=!!g.held
  lanterns.forEach(({base,flame,mark},i)=>{
   base.visible=abs(base.position.z+p.s)<27
   flame.visible=!!(i<2?g.lamps[i]:b?.flames[i-2])
   flame.scale.y=1+.14*sin(t*8+i);mark.visible=!flame.visible&&!g.bridge
  })
  meadow.update(p.s,t,view.low,view.reduced)
  for(const line of wings)line.visible=false
  foes.forEach((slot,i)=>{
   let f=g.foes[i]
   slot.dog(f?.kind===2?f:null,t);slot.singer(f?.kind===3?f:null,t)
   slot.hit.visible=f?.kind===2&&(f.mode==='warn'||f.mode==='leap')
   if(slot.hit.visible)slot.hit.position.set(f.aim.x,.06,-f.aim.s)
   slot.line.visible=f?.kind===3&&f.mode==='warn'
   if(slot.line.visible){
    slot.line.position.set(f.x,.065,-f.s);slot.line.rotation.y=-f.dir
    if(f.specialMove)for(let j=0;j<2;j++){
     if(!wings[j])root.add(wings[j]=slot.line.clone())
     const line=wings[j]
     line.visible=true;line.position.copy(slot.line.position)
     line.rotation.y=-f.dir+(j?1:-1)*f.specialMove.spread
    }
   }
  })
  bolts.forEach((m,i)=>{let a=g.shots[i];m.visible=!!a;if(a){m.position.set(a.x,a.y,-a.s);m.rotation.y=-Math.atan2(a.vx,a.vs)}})
  tree(b,t,p)
 }}
}
function lineZone(g,w,length){
 const zone=group(g)
 box(zone,flat(0xff542b,.38),0,0,-length/2,w*2,.032,length)
 for(let i of [-1,1])box(zone,hot,w*i,.027,-length/2,.052,.032,length)
 return zone
}

function jackal(scene){
 let root=group(scene),torso=group(root),paws=[]
 shadow(root,0,0,2.3,3.2)
 ball(torso,0x3a3e49,0,.86,.08,.47,.49,.94,1)
 ball(torso,0x566567,0,1.04,-.36,.53,.59,.57,1)
 ball(torso,0x747575,0,1.16,-.81,.36,.37,.46,1)
 box(torso,0x27232a,0,1,-1.14,.51,.29,.54)
 for(let i of [-1,1]){
  box(torso,ivory,i*.19,1.324,-1.09,.35,.073,.128).rotation.z=i*.34
  for(let n=0;n<3;n++)box(torso,n===0?bronze:ivory,i*.451,1.04-.08*n,-.55+.21*n,.111,.52,.13).rotation.x=.43
  bough(torso,new V(i*.24,1.32,-.72),new V(i*.34,1.77,-.55),.145,ivory)
  for(let j=0;j<4;j++){
   let d=.17+j*.04
   cyl(torso,j%2?ivory:0x7bb9ba,i*d,1.59-j*.085,j*.333-.53,.006,.23,.74-j*.065,5).rotation.set(.58,0,-i*.46)
   cyl(torso,ivory,i*.208,.89,-1.31+.08*j,.044,.004,.21,5)
  }
 }
 bough(torso,new V(0,.97,.67),new V(.27,1.29,1.49),.164,iron)
 batch(torso).userData.coat=normalMat
 for(let i of [-1,1]){
  ball(torso,angry,i*.169,1.239,-1.139,.087,.046,.05)
  for(let j of [-1,1]){
   let leg=group(torso,i*.307,.91,j*.49)
   ball(leg,0x4e595a,0,-.19,0,.215,.378,.25,1)
   cyl(leg,iron,0,-.59,.052,.123,.083,.533,7).rotation.x=.16
   ball(leg,0x9f9985,0,-.777,-.051,.167,.132,.24)
   batch(leg);paws.push(leg)
  }
 }
 return (f,t)=>{
  root.visible=!!f;if(!f)return
  root.position.set(f.x,0,-f.s);root.rotation.y=-f.dir
  track(f,root)
  let poised=f.mode==='warn',leap=f.mode==='leap'
  const load=poised?ease(1-f.t/f.period):0
  torso.position.y=f.y+(poised?-.27*load:f.mode==='stun'?-.29:.038*sin(t*6))
  torso.rotation.z=.22*flinch(f)*(f.hitSide||1)
  torso.rotation.x=(leap?-.39*cos(f.t*PI/.39):-.15*load)+.28*flinch(f)
  torso.children[0].material=f.flash>.065?bright:normalMat
  paws.forEach((m,i)=>m.rotation.x=leap?(i%2?-1:1):load?(i%2?.43:-.43)*load:sin(f.step*1.7)*f.run*(i===0||i===3?.69:-.69))
 }
}
function choir(scene){
 let root=group(scene),body=group(root),discs=[]
 shadow(root,0,0,2.17,1.56)
 ball(body,0x3b212d,0,2.32,0,.289,.39,.301,1)
 box(body,ivory,0,2.26,-.206,.31,.37,.164)
 for(let i of [-1,1]){
  for(let j=0;j<3;j++)cyl(body,j===1?bronze:ivory,i*(.39+.14*j),2.37-.11*j,.132,.025,.103,.75,5).rotation.z=-i*(.37+j*.28)
  box(body,bronze,i*.111,2.165,-.304,.055,.31,.04).rotation.z=-i*.29
  bough(body,new V(.19*i,2.43,.05),new V(.58*i,2.96,.12),.119,bronze)
  bough(body,new V(.22*i,2,0),new V(.86*i,1.43,.15),.162,0x65434e)
  bough(body,new V(.86*i,1.43,.15),new V(.74*i,1.15,-.69),.12,ivory)
 }
 for(let i=-3;i<=3;i++){
  let m=box(body,i%2?0x5a223d:0x802f41,i*.126,.717,.108,.149,.99+.12*cos(i*3),.178)
  m.rotation.z=i*.076
 }
 tor(body,bronze,0,1.66,0,.49,.151)
 batch(body).userData.coat=normalMat
 box(body,angry,0,2.29,-.291,.26,.048,.03)
 for(let j=0;j<3;j++)discs.push(tor(body,j===1?fire:light,0,1.66,0,.424+j*.102,.065))
 const heart=ball(body,angry,0,1.66,0,.157);flare(body,0,1.66,0,1.62,0xff5428)
 return (f,t)=>{
  root.visible=!!f;if(!f)return
  root.position.set(f.x,0,-f.s);root.rotation.y=-f.dir
  track(f,root)
  const chant=f.mode==='warn'?ease(1-f.t/f.period):0
  const release=f.mode==='recover'?ease((f.t-.81)/.35):0
  body.rotation.x=.27*flinch(f)+.14*chant-.25*release
  body.rotation.z=.14*flinch(f)*(f.hitSide||1)
  body.position.y=(f.air?f.y:0)+.24*chant+.112*sin(t*3+f.ix)+(f.mode==='stun'?-.21:.15)
  body.children[0].material=f.flash>.065?bright:f.elite?eliteCoats[f.kind]:normalMat
  let q=f.mode==='warn'?1-f.t/f.period:0
  discs.forEach((m,i)=>m.rotation.set((1-q)*sin(t+i)*1.4,(1-q)*cos(t+i)*1.2,t))
  heart.scale.setScalar(.126+.32*q)
 }
}
function matriarch(scene){
 const root=group(scene,0,0,-147),trunk=group(root),arms=[],masks=[]
 shadow(root,0,0,10,7)
 const wood=0x40272b
 for(let j=0;j<12;j++){
  let a=j*PI/6
  let base=new V(sin(a)*1.56,.1,cos(a)*1.32),tip=new V(4.41*sin(a),.03,3.27*cos(a))
  bough(trunk,base,tip,.61,j%2?wood:0x674734)
  let mid=new V(.77*sin(a+.92),3.25,.78*cos(a+.92))
  bough(trunk,base,mid,.83,j%2?wood:bark)
  bough(trunk,mid,new V(2.58*sin(a+1.43),5.62,1.57*cos(a+1.43)),.57,j%2?bark:wood)
 }
 for(let i of [-1,1]){
  let arm=group(root,i*1.04,2.67,0);arms.push(arm)
  let joint=new V(2.62*i,2.66,-.4)
  bough(arm,new V(),joint,.77,wood)
  bough(arm,joint,new V(4.9*i,.73,.24),.48)
  for(let j=-1;j<=1;j++){
   bough(arm,new V(4.8*i,1,.24),new V((5.05+j*.49)*i,-1.15,.81+j*.43),.242,0x8d7446)
   bough(arm,joint,new V((2.88+j*.89)*i,3.71-.38*j,-.56),.213,bronze)
  }
  batch(arm)
 }
 for(let j=0;j<13;j++){
  let a=(j-6)*.384
  let x=3.44*sin(a),y=6+2.76*cos(a)
  bough(trunk,new V(x*.62,4.82,.03),new V(x,y,-.19),.34,wood)
  ball(trunk,j%3===0?0xb36a1f:j%3===1?0xbd9632:sage,x,y,-.3,1.14,.82,.92,1)
 }
 tor(trunk,bronze,0,5.88,.28,2.11,.069)
 tor(trunk,light,0,3.14,1.17,1.21,.144)
 batch(trunk).userData.coat=normalMat
 let core=ball(trunk,fire,0,3.15,1.26,.93,1.14,.7,1)
 let halo=flare(trunk,0,3.14,1.94,4.7,0xfa6723)
 for(let j=-2;j<=2;j++){
  let x=j*1.09,y=4.71-.27*j*j
  let mask=group(trunk,x,y,1.31)
  ball(mask,ivory,0,0,0,.47,.645,.24,1)
  for(let i of [-1,1])box(mask,wood,i*.178,.04,.219,.19,.093,.05).rotation.z=i*.28
  for(const d of [-1,1]){
   cyl(mask,bronze,d*.23,.53,0,.015,.144,.57,5).rotation.z=-d*.39
   box(mask,bronze,d*.236,-.22,.164,.056,.38,.072).rotation.z=-d*.35
  }
  ball(mask,dark,0,-.29,.21,.104,.18,.058)
  box(mask,light,0,.275,.216,.159,.159,.055).rotation.z=PI/4
  batch(mask).userData.detach=Math.sign(j);masks.push(mask)
 }
 const thorns=Array.from({length:15},(_,i)=>{
  const part=group(scene)
  bough(part,new V(),new V(.22*sin(i*6.387),1.05+.48*cos(i),.26),.26,0x603425)
  bough(part,new V(0,.06,0),new V(.28,.86,.29),.151,0xbc722b)
  batch(part);return part
 })
 const zone=group(scene),spear=lineZone(zone,1.23,19),spots=Array.from({length:3},()=>warning(zone,2.24))
 const jaws=[-1,1].map(i=>{
  let m=group(zone)
  box(m,flat(0xea3720,.32),i*10,.045,0,20,.048,28)
  box(m,fire,0,.097,0,.112,.087,28)
  return m
 })
 const blocks=[-1,1].map(i=>{
  const g=group(scene)
  for(let j=0;j<11;j++){
   let z=-143+2+j*.85
   bough(g,new V(9*i,.03,z),new V(8*i,1.7+sin(j),z+.27),.55,bark)
  }
  batch(g);return g
 })
 return (b,t,p)=>{
  root.visible=!!b;zone.visible=b?.state==='wind'
  thorns.forEach((obj,i)=>{
   obj.visible=!!(b?.bloom&&b.type!=='chamado')
   if(!obj.visible)return
   let d=(i+1)*1.21
   if(b.type==='lança')obj.position.set(b.x+sin(b.dir)*d,0,-b.s-cos(b.dir)*d)
   if(b.type==='semeadura'){
    const spot=b.lastSpots[i%b.lastSpots.length]
    obj.position.set(spot.x+1.27*sin(i*1.23),0,-spot.s+1.27*cos(i*1.23))
   }
   if(b.type==='abraço')obj.position.set(b.aim.x+(i%2?1:-1)*2.26,0,-131-i*1.71)
   obj.scale.y=.08+1.82*sin(PI*b.bloom/.64)
  })
  blocks.forEach((m,j)=>{m.visible=b?.phase===3;m.scale.z=b?.sector===j?-1:1;m.position.z=m.scale.z===1?0:-286})
  if(!b)return
  track(b,root)
  const wind=b.state==='wind',k=wind?1-b.t/b.period:0
  const strike=ease((k-.79)/.21),shock=impact(b)
  let behind=p.s>146&&abs(p.x)<5
  trunk.rotation.x=(b.open?.39:0)+.034*sin(1.57*t)-.21*k+.31*strike-.12*shock
  trunk.rotation.z=.085*shock*(b.hitSide||1)
  trunk.scale.y=behind?.34:b.open?.75:1
  trunk.children[0].material=b.flash>.051?hot:normalMat
  arms.forEach((m,i)=>{m.rotation.z=(i?1:-1)*(.13*sin(t*1.74)+k*.61-.84*strike+.18*shock-(b.open?.52:0));m.rotation.y=(i?1:-1)*k*.78})
  masks.forEach((m,i)=>{
   m.rotation.z=sin(t*2.37+i)*(.15+k*.37)
   m.position.z=1.31+.54*k-.29*shock+.11*sin(t*2+i)
   m.rotation.y=(i-2)*(.31*k-.2*shock)
  })
  halo.scale.setScalar(4+sin(t*4)+k*2)
  core.material=b.open?glow:wind?angry:fire
  if(!wind)return
  spear.visible=b.type==='lança';spear.position.set(0,.09,-147);spear.rotation.y=-b.dir
  spots.forEach((m,i)=>{let a=b.shots[i];m.visible=!!a;if(a)m.position.set(a.x,.082,-a.s)})
  jaws.forEach((m,i)=>{m.visible=b.type==='abraço';m.position.set(b.aim.x+(i?1:-1)*1.75,0,-143)})
 }
}

function expeditions(view){
 const rows=caches.map(c=>{
  const root=group(view.scene,0,0,-c.s),floor=group(root),base=group(root),lit=group(root)
  const d=Math.sign(c.x),end=abs(c.x)+1.5,width=end-c.edge,oak=c.stage===0
  const tiles=oak?24:10,mid=d*(end-width*.5)
  box(floor,0x403a33,mid,-.68,0,width,1.1,4.36)
  for(let j=0;j<tiles;j++){
   const x=d*(c.edge+width*(j+.5)/tiles)
   box(floor,oak?j%2?0x916f52:0x785c49:j%2?0x82806f:0x8a8475,x,-.09,0,width/tiles-.017,.18,4.24)
   if(j%2===0)for(let v of [-1,1])cyl(base,bronze,x,.009,v*1.81,.057,.062,.034,7)
  }
  batch(floor,oak?view.woodMat:view.stoneMat||normalMat)
  for(let v of [-1,1]){
   box(base,bronze,mid,.016,v*1.95,width,.12,.14)
   for(let j=0;j<4;j++){
    let x=d*(c.edge+.23+j*(width-.41)/3)
    cyl(base,iron,x,.176,v*2.014,.136,.229,.52,8)
    cyl(base,light,x,.46,v*2.014,.174,.16,.064,8)
   }
   column(base,c.x+d*.74,v*1.66,v===1?1.42:3.45,.384)
   lamp(base,lit,c.x+d*.74,v*1.66,v===1?1.6:3.64)
   if(c.stage>=6)for(let n=0;n<5;n++)ball(base,n%2?0xac8227:0x617333,c.x+d*n*.18,.21+.08*cos(n),v*1.46,.33,.36,.33,1)
  }
  for(let j=0;j<4;j++){
   let x=d*(c.edge+.61+1.21*j)
   for(let v of [-1,1])box(base,light,x,.019,v*.19,.094,.028,.523).rotation.y=-d*v*.71
  }
  let chest=group(base,c.x,.08,0)
  chest.rotation.y=-d*1.15
  box(chest,iron,0,.31,0,1.76,.61,1)
  for(let j=0;j<3;j++)box(chest,teal,0,.162+.178*j,0,1.7,.153,1.05)
  for(let v of [-1,1]){
   box(chest,bronze,.713*v,.314,0,.134,.704,1.108)
   box(chest,light,0,.327+v*.301,0,1.878,.079,1.11)
  }
  const lid=group(root,c.x,.73,0);lid.rotation.y=chest.rotation.y
  const hinge=group(lid,0,0,-.51)
  box(hinge,0x18454e,0,.135,.51,1.88,.27,1.085)
  for(let k of [-1,0,1])box(hinge,light,k*.715,.135,.51,.133,.301,1.127)
  box(hinge,light,0,0,1.076,.32,.32,.077).rotation.z=PI*.25
  batch(hinge)
  const seal=group(root,c.x,1.75,0)
  emblem(seal,0,0,0,.46,c.id==='prism'?glow:fire)
  const aura=flare(seal,0,0,0,2.64,c.id==='prism'?0x4eeafa:0xffbf40)
  let lock,trigger
  if(c.id==='claw'){
   lock=group(root,c.x,0,0)
   for(let j=-2;j<=2;j++)cyl(lock,j%2?0xdce9ec:0x73aeb7,.47,.76,j*.331,.001,.316,2.16-abs(j)*.411,6).rotation.z=-.22
   batch(lock)
  }
  if(c.id==='prism'){
   cyl(base,iron,pad.x,.051,0,1.38,1.48,.112,24)
   disc(root,glow,pad.x,.132,0,1.39,.937)
   trigger=flare(root,pad.x,.36,0,3,0x76ffee)
   const m=group(root,pad.x,.145,0);m.rotation.x=-PI/2;emblem(m,0,0,0,.86)
  }
  batch(base)
  return (g,t)=>{
   root.visible=!g.heart&&!g.fortress&&!g.archive&&!g.forge&&(c.stage>=6)===!!g.garden&&abs(g.p.s-c.s)<31
   if(!root.visible)return
   let open=g.arsenal.owned.has(c.id)
   hinge.rotation.x=open?-1.86:0
   seal.visible=!open
   seal.position.y=1.77+.13*sin(t*2.85)
   seal.rotation.y=.63*sin(t*1.83)
   aura.scale.setScalar(2.42+.4*sin(t*3))
   if(lock)lock.visible=!open&&!g.cracked
   if(trigger)trigger.visible=g.onPad
  }
 })
 return (g,t)=>{for(let row of rows)row(g,t)}
}

let inlayGeometry
function makeMaul(root,bake,arms,ghost){
 const m=group(root)
 m.name='maul'
 cyl(m,leather,0,-.74,0,.058,.07,1.48,8)
 for(let j=0;j<5;j++)cyl(m,light,0,-.12-j*.29,0,.08,.08,.055,8)
 box(m,iron,0,0,0,.53,.47,.86)
 for(let k of [-1,1]){
  box(m,bronze,0,0,k*.39,.66,.58,.165)
  box(m,light,0,0,k*.49,.56,.47,.05)
  box(m,0x628692,k*.27,0,0,.049,.30,.30).rotation.x=PI/4
  for(const side of [-1,1])box(m,light,k*.277,0,side*.263,.042,.465,.035)
  box(m,0xbeffff,k*.294,0,0,.038,.215,.215).rotation.x=PI/4
 }
 for(let k of [-1,1]){
  for(let i=-1;i<=1;i++)box(m,light,k*.295,i*.09,.306,.035,.046,.065)
  for(let d of [-1,1])box(m,bronze,k*.289,d*.194,0,.047,.066,.42)
  box(m,teal,k*.304,0,0,.027,.13,.13).rotation.x=PI/4
 }
 // Frisos em relevo dentro dos limites usados pelo cálculo de contato.
 for(const side of [-1,1]){
  for(const sign of [-1,1]){
   const ridge=bud(m,0xffd480,side*.304,sign*.11,0,.024,.075,.18)
   ridge.rotation.x=sign*.42
   box(m,iron,sign*.155,0,side*.502,.035,.32,.022).rotation.z=sign*.45
  }
  bud(m,0x78c8cd,0,0,side*.495,.094,.144,.019)
 }
 bake(m,'limiar')
 // Um único desenho compartilhado pelas duas faces e pelo retrato.
 let inlay=null
 if(!ghost){
  if(!inlayGeometry){
   const marks=new T.Group()
   for(const side of [-1,1]){
    bud(marks,light,side*.32,0,0,.009,.076,.076)
    for(const d of [-1,1])for(const k of [-1,1]){
     const stroke=box(marks,light,side*.321,k*.045,d*.115,.009,.148,.02)
     stroke.rotation.x=-k*d*.8
    }
   }
   inlayGeometry=merged(marks,glow).geometry
  }
  inlay=mesh(m,inlayGeometry,glow.clone(),0,0,0)
  inlay.name='runeInlay'
 }
 const gem=flare(m,0,0,0,1.4,0x56ffef)
 gem.material=gem.material.clone()
 return animateMaul(m,arms,gem,inlay,ghost,ribbon(root,ghost?0x67fff1:0xffcb73,.52))
}
function furnaceActor(root,beetle,boss){
 const model=group(root),body=group(model),limbs=[],plates=[],arms=[]
 shadow(model,0,0,beetle?3.4:3,2.6)
 if(beetle){
  ball(body,iron,0,.65,0,.92,.62,1.06,1)
  for(let d of [-1,1]){
   for(let j=-1;j<=1;j++)box(body,bronze,d*.41,1.28-.061*j*j,.12+j*.35,.68,.078,.093).rotation.z=-d*.27
   ball(body,0xc04219,.39*d,.88,.11,.52,.51,.88,1).rotation.z=-d*.26
   cyl(body,light,.32*d,.61,-1,.016,.132,.8,5).rotation.x=-1.87
   for(let j=-1;j<=1;j++){
    const leg=group(model,d*.68,.61,j*.46)
    box(leg,bronze,d*.236,.1,0,.65,.145,.16).rotation.z=d*.45
    cyl(leg,dark,d*.57,-.21,0,.12,.025,.853,5).rotation.z=d*.33
    batch(leg);limbs.push(leg)
   }
  }
  batch(body)
  for(let d of [-1,1])ball(body,fire,d*.25,.73,-.934,.134,.069,.092)
  flare(body,0,.75,-.96,1.63)
 }else{
  for(let d of [-1,1]){
   const arm=group(model,.79*d,2.03,0)
   cyl(arm,iron,0,-.31,0,.238,.186,.61,7)
   cyl(arm,bronze,0,-.51,0,.239,.232,.13,7)
   box(arm,iron,0,-.76,-.14,.49,.49,.59)
   for(let j=-1;j<=1;j++)box(arm,bronze,j*.141,-.79,-.415,.104,.31,.12)
   batch(arm);arms.push(arm)
   if(boss)for(let j=0;j<3;j++)cyl(body,j===1?light:iron,d*(.35+j*.21),2.73-j*.12,-.11,.017,.184,.86,6).rotation.z=-d*(.31+.32*j)
   cyl(body,iron,.34*d,.61,0,.32,.25,1.16,8)
   box(body,dark,.34*d,.19,-.132,.62,.35,.86)
   cyl(body,bronze,.34*d,.75,0,.32,.34,.15,8)
   cyl(body,iron,.52*d,2.41,.31,.167,.205,1.04,7)
   cyl(body,bronze,.52*d,2.91,.31,.189,.177,.16,7)
   for(let j=0;j<3;j++)box(body,bronze,.68*d,2.12-j*.14,0,.61,.17,.86).rotation.z=-d*.17
  }
  cyl(body,dark,0,1.62,0,.806,.52,1.28,10)
  cyl(body,bronze,0,1.12,0,.6,.68,.18)
  ball(body,boss?0xffc58b:0x895d43,0,2.47,-.15,.37,.5,.394,1)
  if(!boss)for(let j=-2;j<=2;j++)box(body,dark,j*.117,2.45,-.48,.057,.415,.1)
  for(const d of [-1,1])for(let j=0;j<3;j++){
   box(body,j===1?light:iron,d*.59,1.97-.21*j,-.52,.46,.116,.176).rotation.z=d*.49
   bud(body,light,d*.59,1.97-.21*j,-.62,.056,.067,.042)
  }
  tor(body,light,0,1.759,-.68,.437,.155)
  batch(body)
  for(let j=0;j<3;j++){
   let m=box(body,bronze,0,1.52+j*.24,-.982,.853,.135,.093)
   m.userData.detach=j%2?1:-1
   plates.push(m)
  }
 }
 body.children[0].userData.coat=normalMat
 const core=ball(body,fire,0,1.76,-.71,.407,.406,.222,1)
 core.visible=!beetle
 const tool=group(model)
 if(!beetle){
  box(tool,iron,0,0,0,1.32,1.01,1.07)
  for(let i of [-1,1])box(tool,bronze,i*.586,0,0,.26,1.18,1.26)
  batch(tool).userData.coat=normalMat;emblem(tool,0,0,.565,.36,fire)
 }
 const handle=cyl(model,bronze,0,0,0,.134,.134,1,7),v=new V(),grip=new V()
 handle.visible=!beetle
 return (f,t)=>{
  model.visible=!!f;if(!f)return
  track(f,model)
  const size=boss?2.31:f.prime?1.47:1
  model.scale.setScalar(size)
  let wind=boss?f.state==='wind':f.mode==='warn',q=wind?unit(1-f.t/f.period):0
  let u=beetle?ease((q-.45)/.55):0
  let x=f.x+(u?(f.aim.x-f.x)*u:0),s=f.s+(u?(f.aim.s-f.s)*u:0)
  model.position.set(x,0,-s);model.rotation.y=-f.dir
  body.position.y=(f.air?f.y:0)+.061*sin(t*4)+.085*abs(sin(f.step))*f.run+(beetle?1.85*sin(u*PI):0)
  const shock=impact(f)
  body.rotation.x=f.mode==='stun'?-.26*ease(f.t/.13)+.43*shock:wind?.19*sin(q*PI):0
  body.rotation.z=shock*(boss?.061:.135)*(f.hitSide||1)
  body.children[0].material=f.flash>0?hot:normalMat
  if(beetle){
   body.rotation.x+=.45*sin(2*PI*u)
   limbs.forEach((m,i)=>{
    m.rotation.z=(i<3?1:-1)*(.62*sin(u*PI)+.31*shock)
    m.rotation.x=.47*sin(t*12+i*PI);m.position.y=.61+body.position.y
   })
   return
  }
  plates.forEach((m,i)=>m.visible=boss?!f.open&&f.phase<3:f.armor>i)
  core.material=f.open||f.phase===3?glow:fire
  const recovery=f.mode==='recover'?ease((f.t-.97)/.43):0
  let raise=ease(q*1.72),slam=ease((q-.76)/.24)+recovery
  body.rotation.x+=.093*shock-.11*slam
  arms[0].rotation.set(.34+.4*raise-.44*shock,0,-.38-.31*raise)
  arms[1].rotation.set(.61+1.98*(raise+recovery)-1.51*slam,0,.42-.31*slam)
  for(const arm of arms)arm.position.y=2.03+body.position.y
  tool.position.set(1.23,1.44+2.21*raise,-.66)
  if(slam&&(!boss||f.type==='drop'||f.type==='double')){
   const a=boss?angle(f,f.aim)-f.dir:0,r=boss?dist(f,f.aim)/size:2.3
   tool.position.lerp(v.set(sin(a)*r,.62,-cos(a)*r),slam)
  }
  tool.children[0].material=wind&&f.type==='drop'?bright:normalMat
  // O cabo acompanha a manopla durante a preparação e a descida.
  grip.set(0,-.76,-.14).applyQuaternion(arms[1].quaternion).add(arms[1].position)
  handle.position.copy(grip).lerp(tool.position,.5)
  v.subVectors(tool.position,grip);handle.scale.y=v.length();handle.quaternion.setFromUnitVectors(up,v.normalize())
 }
}
function forgeWorld(view){
 const root=group(view.scene),chunks=[],tools=[],gates=[],belts=[]
 const furnaceLight=new T.MeshBasicMaterial({vertexColors:true})
 const coal=0x33252b,copper=0xa8532c
 const block=(o,build)=>{
  const m=group(root,o.x,0,-o.s);build(m);return m
 }
 for(let start=0;start<162;start+=9){
  const floor=group(root),frame=group(root),heat=group(root)
  for(let s=start;s<start+9;s++){
   const w=F.span(s),l=s>=94&&s<99?10:w,r=s>=42&&s<47?8:w
   box(floor,coal,(r-l)/2,-.84,-s-.5,l+r,1.5,1)
   for(let x=-l;x<r;x+=2){
    let dx=min(2,r-x)
    paver(floor,(s+Math.floor(x))%3?0x84706a:0x665452,x+dx/2,-.109,-s-.5,dx-.023,.217,.98,'forge',min(x+dx/2+l,r-x-dx/2))
   }
   for(let d of [-1,1]){
    const x=d<0?-l:r
    box(frame,copper,x,.047,-s-.5,.24,.176,.97)
    box(heat,fire,x*.94,.026,-s-.5,.061,.024,.836)
    if(s%6===2){
     const xx=x+d*.51
     // Tubos de descarga e grelhas quentes compartilhando as malhas da passarela.
     const duct=xx+d*.73
     cyl(frame,copper,duct,-1.92,-s,.38,.38,3.73,8)
     for(const y of [-3.26,-1.29,-.32])cyl(frame,iron,duct,y,-s,.47,.47,.16,8)
     box(frame,iron,xx,-.23,-s,1.86,.29,.73)
     box(frame,iron,x-d*.39,-.013,-s,.81,.04,1.47)
     for(let i=-2;i<=2;i++)box(heat,0xff9e48,x-d*.39,.014,-s+.26*i,.57,.018,.096)
     for(let j=-1;j<=1;j++)box(heat,fire,duct+j*.15,-.071,-s,.066,.038,.47)
     cyl(frame,iron,xx,.27,-s,.31,.51,2.8,8)
     cyl(frame,bronze,xx,1.52,-s,.43,.43,.25,8)
     cyl(heat,fire,xx,1.83,-s,.21,.32,.51,7)
    }
    if(s%9===4){
     const xx=d*(17+s%5)
     // Silhuetas de chaminés e canais incandescentes atrás das correntes.
     const stack=xx+d*6.4,h=8+4*sin(s*.41+d)
     cyl(frame,coal,stack,h*.5-3,-s-3,1.52,2.65,h+6,6)
     cyl(heat,0xff8037,stack,h,-s-3,1.61,1.61,.4,6)
     box(frame,iron,xx+d*3.2,2.2,-s-3,7,.7,1.24)
     for(const k of [-1,1])box(heat,0xeb6929,stack+k*.55,h-2.2,-s-1.47,.29,3.4,.34)
     cyl(frame,dark,xx,1,-s,1.67,2.5,14,9)
     for(let j=0;j<4;j++)cyl(frame,bronze,xx,j*2,-s,2.47-j*.13,2.5-j*.13,.35,9)
     cyl(heat,fire,xx,8,-s,1.37,1.49,.97,9)
     for(let j=0;j<10;j++)tor(frame,iron,xx-d*3,j*1.13-3,-s,.71,.23,tau,7).rotation.y=j*PI/2
     box(heat,fire,xx-d*2,1,-s,.22,9,.32)
     for(let j=-1;j<=1;j++){
      box(heat,0xff9637,xx+j*.73,3.04,-s+2.15,.31,4.62,.28)
      box(frame,copper,xx+j*.73+.26,3.04,-s+2.15,.14,4.77,.34)
     }
    }
   }
  }
  batch(floor,view.stoneMat,true);batch(frame,normalMat,true)
  batch(heat,furnaceLight,true)
  chunks.push({start,floor,frame,heat})
 }
 for(let s of [16,36,65,89,120,149]){
  const trim=group(root)
  for(let r of [3.6,3.83,4.6])inlay(trim,r===3.83?light:bronze,.024,-s,r,.009)
  for(let j=0;j<24;j++){
   const a=j*PI/12
   box(trim,j%3?bronze:light,sin(a)*4.22,.022,-s+cos(a)*4.22,.087,.02,j%3?.28:.61).rotation.y=a
  }
  batch(trim,normalMat,true)
 }
 for(let s of F.ends.slice(0,5)){
  const gate=group(root,0,0,-s)
  for(let j=-5;j<=5;j++)box(gate,iron,j*.46,1.56,0,.226,3.2,.21)
  for(let y of [.24,2.8])box(gate,copper,0,y,0,5.26,.31,.34)
  batch(gate);emblem(gate,0,1.58,.19,.67,fire);gates.push(gate)
 }
 for(let [i,o] of [...F.weights,F.rack,F.seal,F.plate,F.valve,F.letter,...F.anvils,F.lift].entries()){
  const m=block(o,m=>{
   if(i===4||i===10){
    cyl(m,iron,0,.052,0,1.68,1.72,.14,16)
   }else if(i===5){
    cyl(m,bronze,0,.66,0,.48,.76,1.31,8)
    tor(m,red,0,1.39,0,.8,.18).rotation.x=PI/2
    for(let j=0;j<3;j++)box(m,light,0,1.39,0,.09,.11,1.51).rotation.y=j*PI/3
   }else if(i<2){
    box(m,iron,0,1,0,1.66,2,1.66)
    for(let y of [.23,1.76])box(m,bronze,0,y,0,1.8,.19,1.8)
    cyl(m,dark,0,5,0,.087,.087,6)
   }else{
    box(m,iron,0,.37,0,1.1,.78,.89)
    box(m,bronze,0,.83,0,1.91,.28,1.12)
    if(i===2){box(m,light,0,1.51,0,.18,1.6,.15);box(m,iron,0,2.14,0,1.67,.59,.63)}
    if(i===3)for(let j=-2;j<=2;j++)cyl(m,copper,j*.44,1,0,.04,.39,3-.28*abs(j),5)
    if(i===6)box(m,0xfff0ca,0,1.44,0,.9,.76,.08).rotation.x=-.44
   }
   batch(m)
   disc(m,i<4?fire:glow,0,.145,0,i>=7?2.22:1.62,.93)
   if(i<4)emblem(m,0,1.12,.91,.37,fire)
   flare(m,0,1.2,0,2.4,i<4?0xff8833:0x44ebff)
  })
  tools.push(m)
 }
 for(let s of [120,147])for(let d of [-1,1]){
  const belt=group(root,6*d,0,-s),arrows=group(root,6*d,0,-s)
  box(belt,iron,0,.012,0,3.7,.04,18)
  for(let i=-8;i<=8;i++)for(let k of [-1,1])box(arrows,light,.64*k,.053,i,1.55,.033,.11).rotation.y=-d*k*.41
  batch(arrows);belts.push({belt,arrows,d,s})
 }
 const furnace=group(root,0,0,-166)
 cyl(furnace,iron,0,9,0,6,3,9,12)
 for(let j=0;j<4;j++)cyl(furnace,bronze,0,5+j*2.4,0,3.63+j*.78,3.69+j*.78,.43,12)
 batch(furnace);cyl(furnace,fire,0,4.36,0,2.76,2.5,.54,12);flare(furnace,0,4,2.5,12)
 const foes=[true,true,false].map(bug=>({draw:furnaceActor(root,bug,false),warn:warning(root,bug?1.95:4.2,bug?tau:3.54)}))
 const smith=furnaceActor(root,false,true),circle=warning(root,3.4),cone=warning(root,17,1.24)
 const jet=box(root,arcMat(0xff5615,.61),0,.13,-146,4.2,.06,30)
 const vapor=Array.from({length:6},(_,i)=>cyl(root,arcMat(0xffdebd,.32),-2.5+i,.7,-100,.54,.27,1.46,6))
 return {root,show(g,t){
  const p=g.p,b=g.boss
  for(let z of chunks)z.frame.visible=z.floor.visible=z.heat.visible=z.start>p.s-22&&z.start<p.s+34
  gates.forEach((m,i)=>{m.visible=g.stage===12+i&&!g.readyToLeave})
  tools.forEach((m,i)=>m.visible=abs(-m.position.z-p.s)<28)
  for(let i=0;i<2;i++)tools[i].position.y=g.weights&(1<<i)?3.6:0
  tools[2].visible&&=!g.hammer;tools[3].visible&&=!g.vigor;tools[6].visible&&=g.cooled&&!g.letter
  tools[10].visible&&=!b
  furnace.visible=p.s>118
  const moving=g.belts
  for(let {belt,arrows,d,s} of belts){
   belt.visible=arrows.visible=abs(p.s-s)<29
   arrows.position.z=-s-(moving.includes(d*6)?d*(t*2.1%1):0)
  }
  vapor.forEach((m,i)=>{m.visible=g.pressure;m.scale.y=1.32+sin(t*6+i)*.65})
  let n=0
  const bugs=g.foes.filter(f=>f.kind===4)
  for(let slot of foes){
   let f=n===2?g.foes.find(f=>f.kind===5):bugs[n];n++
   slot.draw(f,t);slot.warn.visible=f?.mode==='warn'
   if(slot.warn.visible){let a=f.kind===4?f.aim:f;slot.warn.position.set(a.x,.14,-a.s);slot.warn.rotation.y=-f.dir}
  }
  smith(b,t)
  const danger=b&&(b.state==='wind'||b.state==='fire')
  jet.visible=!!danger&&b.type==='steam';cone.visible=!!danger&&b.type==='breath'
  circle.visible=!!danger&&!jet.visible&&!cone.visible
  if(jet.visible)jet.position.x=b.lane
  if(cone.visible){cone.position.set(b.x,.17,-b.s);cone.rotation.y=-b.dir}
  if(circle.visible){circle.position.set(b.aim.x,.16,-b.aim.s);circle.scale.setScalar(b.type==='drop'?1:2.5/3.4);circle.children[0].material.opacity=.2+.48*(1-b.t/b.period)}
 }}
}
