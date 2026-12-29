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
 // Luz filtrada pelas copas e pelos vãos das estruturas. Calculada só na construção.
 const aperture=.5+.5*cos(s*.86-x*.52)
 const pool=(period,offset)=>.5+.5*cos(2*PI*(s-offset)/period)
 switch(region){
  case 'garden':{
   const sun=.75+.16*sin(s*.73+x*.45)+.13*sin(s*.37-x*.83)-.29*edge
   const spot=aperture**4*(.5+.5*sin(x*1.71+s*.57))
   return [sun*.91+.52*spot,sun+.16*edge+.36*spot,sun*.78+.12*edge+.13*spot]
  }
  case 'forge':{
   const heat=edge*(.55+.85*pool(6,2))+.18*aperture**4
   return [.66+heat*1.34,.61+.18*heat,.67-.19*heat]
  }
  case 'archive':{
   const light=edge*(.42+pool(4,.5))+.15*aperture**5
   return [.65+.08*light,.74+.52*light,.93+.96*light]
  }
  case 'fortress':{
   const shade=.72+.18*sin(s*.72+x*.22)-.27*edge+.32*aperture**3
   return [shade+.08,shade,shade+.06]
  }
  case 'heart':{
   const glow=edge*(.45+.77*pool(7,4))+.26*aperture**4
   return [.74+1.14*glow,.68+.47*glow,.85+.07*glow]
  }
  default:{
   const lamp=edge*pool(10,0)+.14*aperture**3
   return [.9-.49*edge+1.22*lamp,.93-.29*edge+.55*lamp,.97-.14*edge+.07*lamp]
  }
 }
}

// Quatro amostras por laje. A interpolação das cores cria penumbra
// contínua entre pedras, inclusive no renderizador sem mapa de sombras.
export function slabLight(region,x,s,margin,w,d){
 const edge=abs(x)+margin,corners=[]
 for(const dz of [-.5,.5])for(const dx of [-.5,.5]){
  const u=x+dx*w,v=s-dz*d,bank=max(0,edge-abs(u))
  const color=pavingTone(region,u,v,bank)
  const seam=max(0,1-bank/1.28)
  const grove=region==='garden'
  const period=grove?4:5
  const axis=v+(u+edge)*8/9-(grove?.5:0)
  const bar=max(0,1-abs(axis-period*Math.round(axis/period))/1.08)
  const cast=(grove||region==='port')&&u<0?.38*bar*max(0,1-bank/2.7):0
  const leaf=grove?(.5+.5*sin(u*2.23+v*.79)*cos(v*1.72-u*.47)):0
  const shade=1-.17*seam-cast-.29*leaf
  color[0]*=shade+.17*leaf**4
  color[1]*=shade+.08*leaf
  color[2]*=shade+.18*leaf+.07*seam
  corners.push(color)
 }
 return corners
}
