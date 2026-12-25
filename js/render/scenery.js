import {BoxGeometry,BufferGeometry,Float32BufferAttribute} from '../../vendor/three/three.module.js'
const {abs,max,sin,cos,PI}=Math

// A câmera sempre olha na direção de -Z. As lajes assentam sobre uma base
// contínua. Na periferia preservamos as duas laterais para as vistas oblíquas.
const slabs=[]
export function slabGeometry(border){
 const key=border?1:0
 if(slabs[key])return slabs[key]
 const box=new BoxGeometry(),geometry=new BufferGeometry()
 const faces=border?[2,4,0,1]:[2,4],indices=[]
 for(const name of ['position','normal','uv']){
  const {itemSize,array}=box.attributes[name],size=4*itemSize
  const values=new Float32Array(size*faces.length)
  faces.forEach((face,i)=>values.set(array.subarray(face*size,(face+1)*size),i*size))
  geometry.setAttribute(name,new Float32BufferAttribute(values,itemSize))
 }
 for(let i=0;i<faces.length*4;i+=4)indices.push(i,i+2,i+1,i+2,i+3,i+1)
 geometry.setIndex(indices)
 slabs[key]=geometry
 return geometry
}

// Luz indireta gravada nas cores das lajes ao criar o capítulo.
// A distância à margem determina a influência da água, lava ou das luminárias.
export function pavingTone(region,x,s,margin){
 const edge=max(0,1-max(0,margin)/4.8)**2
 const pool=(period,offset)=>.5+.5*cos(2*PI*(s-offset)/period)
 switch(region){
  case 'garden':{
   const sun=.75+.16*sin(s*.73+x*.45)+.13*sin(s*.37-x*.83)-.29*edge
   return [sun*.95,sun+.16*edge,sun*.78+.12*edge]
  }
  case 'forge':{
   const heat=edge*(.55+.85*pool(6,2))
   return [.66+heat*1.34,.61+.18*heat,.67-.19*heat]
  }
  case 'archive':{
   const light=edge*(.42+pool(4,.5))
   return [.65+.08*light,.74+.52*light,.93+.96*light]
  }
  case 'fortress':{
   const shade=.79+.18*sin(s*.72+x*.22)-.27*edge
   return [shade+.08,shade,shade+.06]
  }
  case 'heart':{
   const glow=edge*(.45+.77*pool(7,4))
   return [.74+1.14*glow,.68+.47*glow,.85+.07*glow]
  }
  default:{
   const lamp=edge*pool(10,0)
   return [.9-.49*edge+1.22*lamp,.93-.29*edge+.55*lamp,.97-.14*edge+.07*lamp]
  }
 }
}

// Os tufos, brotos e pétalas entram na mesma malha das pedras da margem.
export function foliage(parent,bud,x,y,z,coast=false){
 const leaves=coast?[0x2b5551,0x749674,0x446c55,0x9fa967]:[0x275e45,0x739335,0xabc34c,0x388054]
 for(let j=0;j<8;j++){
  const a=z+j*2.4,r=.16+.13*sin(j*1.7+z),h=(coast?.39:.51)+.17*cos(j+z)
  const m=bud(parent,leaves[j%4],x+sin(a)*r,y+h*.54,z+cos(a)*r,coast?.054:.107,h*.77,.055)
  m.rotation.set(0,a,-.25-r*1.7,'YXZ')
 }
 for(let j=0;j<3;j++){
  const h=(coast?.59:.83)+.15*sin(z+3*j)
  const u=x+.15*cos(j*2),v=z+.18*sin(j*2)
  bud(parent,0x53723b,u,y+h*.5,v,.024,h*.63,.027)
  bud(parent,coast?0xd7a37c:j?0xf2be53:0xff8756,u,y+h,v,.085,.145,.085)
 }
}
