// Renderização da mesma cena Three.js em navegadores sem WebGL 2.
// Profundidade recíproca interpolada na tela. Reutiliza buffers em cada quadro.
import {Matrix4,Matrix3,Frustum,Vector3,Color} from '../../vendor/three/three.module.js'
const {min,max,sqrt,abs,sin,cos,exp,floor,ceil}=Math
// Um período amostrado evita cinco chamadas trigonométricas por par de pixels.
const waves=Float32Array.from({length:16384},(_,i)=>sin(i*Math.PI/8192))
const wave=r=>waves[(r*(8192/Math.PI)|0)&16383]
function pack(r,g,b){return 0xff000000|(min(255,b)<<16)|(min(255,g)<<8)|min(255,r)}
function blend(a,b,k){
 let j=1-k
 return 0xff000000|((a&255)*j+(b&255)*k)|(((a>>8&255)*j+(b>>8&255)*k)<<8)|(((a>>16&255)*j+(b>>16&255)*k)<<16)
}
const palette=new Map()
function rgb(c){let col=palette.get(c);if(!col){let v=c.clone().convertLinearToSRGB();col=[v.r*255,v.g*255,v.b*255];palette.set(c,col)}return col}
function meshData(geo){
 let p=geo.attributes.position,c=geo.attributes.color,idx=geo.index?.array
 let length=idx?idx.length:p.count
 let indices=new Uint32Array(length),projected=new Float32Array(p.count*3),shade=c?new Uint8ClampedArray(length):null
 for(let i=0;i<length;i++){indices[i]=(idx?idx[i]:i)*3}
 if(shade)for(let i=0;i<length;i+=3){
 let n=indices[i];let col=new Color(c.array[n],c.array[n+1],c.array[n+2]).convertLinearToSRGB()
 shade[i]=col.r*255;shade[i+1]=col.g*255;shade[i+2]=col.b*255
 }
 return {pos:p.array,indices,projected,shade,norm:geo.attributes.normal?.array}
}
export class Compat {
 constructor(){
 this.domElement=document.createElement('canvas');this.ctx=this.domElement.getContext('2d',{alpha:true})
 this.shadowMap={};this.ratio=1;this.proj=new Matrix4();this.local=new Matrix4();this.normal=new Matrix3();this.fru=new Frustum();this.invisible=[];this.sprites=[];this.cache=new WeakMap()
 this.software=true
 }
 setPixelRatio(r){this.ratio=r}
 setSize(w,h){let scale=min(this.ratio,sqrt((this.shadowMap.enabled?580000:315000)/(w*h))*(this.auto||1),1)
 if(this.w===Math.round(w*scale)&&this.h===Math.round(h*scale))return
 this.w=this.domElement.width=Math.round(w*scale);this.h=this.domElement.height=Math.round(h*scale)
 this.image=this.ctx.createImageData(this.w,this.h);this.pixels=new Uint32Array(this.image.data.buffer);this.z=new Float32Array(this.w*this.h)
 this.staticZ=new Float32Array(this.w*this.h);this.back=new Uint32Array(this.w*this.h)
 this.last=null;this.moving=[]
 }
 sea(cam,t,{deep,crest,glint,mist,lava,banks,angle=0}){
 const level=lava?4.12:1.15
 const {w,h,pixels,z}=this,e=cam.matrixWorld.elements,m=cam.projectionMatrix.elements,px=cam.position.x,pz=cam.position.z
 for(let y=0;y<h;y++){
 let b=(1-2*y/h)/m[5],rayY=b*e[5]-e[9],d=rayY<-.001?-(cam.position.y+level)/rayY:1e4
 if(d>48)continue
 let depth=1/d,blendAlpha=min(1,(48-d)/25),a255=255*blendAlpha*blendAlpha*(3-2*blendAlpha)<<24
 let sz=pz+d*(b*e[6]-e[10]),sx=px+d*(b*e[4]-e[8]-e[0]/m[0]),inc=2*d/w/m[0],foam=max(0,(d-12)/36)
 let ph=sz*3.8+sin(t*.78+sz*2.3)*2,ph2=sz*1.27-t
 const axis=px+angle*d+.048*d*wave(ph2),spread=2.77/d
 const surge=banks ? .5+.5*wave(sz*.83-t*1.72) : 0
 const row=(floor(-sz)+3)*3
 const coast=banks&&d<32&&row>=0&&row<banks.length
 const left=coast?banks[row]:0,right=coast?banks[row+1]:0
 const fade=coast?min(1,(32-d)/14):0
 for(let x=0;x<w;x+=2,sx+=inc*2){
 let j=y*w+x
 if(z[j]>=depth&&(x+1>=w||z[j+1]>=depth))continue
 let f
 let tone,shine
 if(lava){
  const swell=wave(sx*.87+sz*.68+t*.71)
  const q=wave(sz*1.37+.86*wave(sx*1.75+t)+swell-t)
  f=q+swell*.7
  const channel=abs(.62*q+.38*swell+.085*wave(sz*4.7+sx*3.1+t))
  const crack=abs(wave(sx*2.54-sz*1.31+f*1.37+t*.34))
  const seam=min(channel,crack*.84+.08+.05*f)
  tone=min(1,max(0,1.15-seam*2.83))
  shine=min(1,max(0,1-seam*8.4))*(.81+.09*f)
 }else{
  f=wave(ph+wave(1.07*sx+t)*2.1+.47*wave(2.53*sx-t))+wave(sx*.68+ph2)*.72
  const crestLine=f+.24*wave(sz*24+sx*5+f+t)*(1-foam)
  tone=min(1,max(0,.43+crestLine*.31))
  const beam=max(0,1-abs(sx-axis+.024*d*f)*spread)
  shine=min(1,max(0,crestLine-1.12)*(.57+.43*beam)+.27*beam*beam*max(0,crestLine))
 }
 const a=(1-foam)*(1-shine),b0=a*(1-tone),b1=a*tone,b2=shine*(1-foam)
 let col=pack(deep[0]*b0+crest[0]*b1+glint[0]*b2+mist[0]*foam,
              deep[1]*b0+crest[1]*b1+glint[1]*b2+mist[1]*foam,
              deep[2]*b0+crest[2]*b1+glint[2]*b2+mist[2]*foam)
 if(coast){
  const edge=abs(sx)-(sx<0?left:right)
  if(edge>=0&&edge<3){
   const froth=max(0,1-abs(edge-.12-.36*surge-.13*f)*3.7)+max(0,.31-abs(edge-.64-.53*surge-.18*f))*max(0,f)
   const lamp=banks[row+2]*max(0,1-abs(edge-.58+.3*f)*.85)
   if(lamp>0)col=blend(col,0xff70c4ff,fade*lamp*min(1,max(0,.37+.59*f)))
   if(froth>0)col=blend(col,0xffedffca,min(1,fade*froth*(.48+.16*f)))
  }
 }
 if(z[j]<depth)pixels[j]=z[j]?col:(col&0xffffff)|a255
 if(x+1<w&&z[j+1]<depth)pixels[j+1]=z[j+1]?col:(col&0xffffff)|a255
 }}
 }
 // Pontos de luz distantes usam o mesmo buffer de profundidade da cena.
 motes(obj){
  const m=this.local.multiplyMatrices(this.proj,obj.matrixWorld).elements
  const {w,h,pixels,z}=this,geo=obj.geometry,a=geo.attributes.position.array
  const color=0xff000000|obj.material.color.getHex()
  const tint=(color&0xff00ff00)|((color>>16)&255)|((color&255)<<16)
  const end=min(geo.drawRange.count,geo.attributes.position.count)*3
  for(let i=0;i<end;i+=3){
   const x=a[i],y=a[i+1],v=a[i+2],d=m[3]*x+m[7]*y+m[11]*v+m[15]
   if(d<2||d>28)continue
   const u=floor((.5+.5*(m[0]*x+m[4]*y+m[8]*v+m[12])/d)*w)
   const r=floor((.5-.5*(m[1]*x+m[5]*y+m[9]*v+m[13])/d)*h)
   const index=r*w+u
   if(u<0||u>=w||r<0||r>=h||z[index]>1/d||!pixels[index])continue
   pixels[index]=blend(pixels[index],tint,obj.material.opacity*.91*(1-d/28))
  }
 }
 render(scene,cam){
 const mark0=performance.now()
 scene.updateMatrixWorld();cam.updateMatrixWorld()
 this.proj.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);this.fru.setFromProjectionMatrix(this.proj)
 this.moving.length=0;this.sprites.length=0;this.invisible.length=0
 const fog=scene.fog.density**2
 if(fog!==this.fog)this.last=null
 this.fog=fog
 this.rim=scene.userData.rim
 this.balance=scene.userData.balance
 this.exposure=scene.userData.exposure??1
 this.weaponLight=scene.userData.weaponLight
 const tint=scene.fog.color.getHex()
 this.fogR=tint>>16;this.fogG=(tint>>8)&255;this.fogB=tint&255
 // Reutiliza cor e profundidade dos elementos imóveis se a câmera parou.
 let redraw=!this.last||!this.proj.elements.every((v,i)=>abs(v-this.last.elements[i])<.0001)
 if(redraw){this.z.fill(0);this.pixels.fill(0)}
 let dust
 scene.traverseVisible(obj=>{
 if(obj.isPoints)dust=obj
 if(obj.isSprite)this.sprites.push(obj)
 if(!obj.isMesh||obj.userData.fixed&&!redraw||obj.material.isShaderMaterial||obj.frustumCulled&&!this.fru.intersectsObject(obj))return
 if(obj.userData.fixed){if(redraw)this.draw(obj)}
 else if(obj.material.transparent)this.invisible.push(obj)
 else this.moving.push(obj)
 })
 if(redraw){
  this.staticZ.set(this.z);this.back.set(this.pixels)
  this.last=this.proj.clone()
 }else{
  this.z.set(this.staticZ);this.pixels.set(this.back)
 }
 for(let obj of this.moving)this.draw(obj)
 if(scene.userData.sea)this.sea(cam,scene.userData.seaTime,scene.userData.sea)
 for(let obj of this.invisible)this.draw(obj)
 if(dust)this.motes(dust)
 this.ctx.putImageData(this.image,0,0)
 this.ctx.globalCompositeOperation='lighter'
 for(let spr of this.sprites){
 const p=new Vector3().setFromMatrixPosition(spr.matrixWorld),d=p.distanceTo(cam.position)
 if(d>45)continue
 p.project(cam)
 if(p.z>1||p.z<0||abs(p.x)>1.2||abs(p.y)>1.2)continue
 let x=(p.x+1)*this.w*.5,y=(1-p.y)*this.h*.5,r=spr.scale.x*this.h*.53/d
 if(this.z[floor(y)*this.w+floor(x)]>1/(d*.68))continue
 let grad=this.ctx.createRadialGradient(x,y,0,x,y,r)
 grad.addColorStop(0,'#'+spr.material.color.getHexString()+'ad');grad.addColorStop(.45,'#'+spr.material.color.getHexString()+'30');grad.addColorStop(1,'#00000000')
 this.ctx.fillStyle=grad;this.ctx.fillRect(x-r,y-r,r*2,r*2)
 }
 this.ctx.globalCompositeOperation='source-over'
 this.slow=performance.now()-mark0>31
 }
 draw(obj){
 let geo=obj.geometry,attr=this.cache.get(geo)
 if(!attr){attr=meshData(geo);this.cache.set(geo,attr)}
 let {pos,indices:I,projected:v,shade,norm}=attr
 let M=this.local.multiplyMatrices(this.proj,obj.matrixWorld).elements,N=this.normal.getNormalMatrix(obj.matrixWorld).elements
 let {w,h,pixels,z}=this,mat=obj.material,plain=mat.isMeshBasicMaterial,base=mat.userData.trail?null:rgb(mat.color),colored=mat.vertexColors&&shade,alpha=mat.opacity,texture=!!mat.map,shadow=texture&&mat.transparent,tile=mat.userData.tile,uv=geo.attributes.uv?.array
 const balance=obj.userData.fixed&&!plain&&this.balance
 const tint=(mat.userData.trail||plain&&colored)?mat.color:null
 const tr=tint?sqrt(tint.r):1,tg=tint?sqrt(tint.g):1,tb=tint?sqrt(tint.b):1
 const exposure=mat.userData.figure?this.exposure:1
 const polished=mat.userData.figure&&mat.metalness>.3
 // A contribuição da arma é calculada por peça, sem luz extra por pixel.
 const light=mat.userData.figure&&this.weaponLight
 let lr=0,lg=0,lb=0
 if(light&&light.intensity>.36){
  const e=obj.matrixWorld.elements,p=light.position
  const d2=(p.x-e[12])**2+(p.y-e[13])**2+(p.z-e[14])**2
  const power=max(0,1-d2/(light.distance*light.distance))*(light.intensity-.36)*11/(1+d2*.38)
  lr=light.color.r*power;lg=light.color.g*power;lb=light.color.b*power
 }
 const end=min(I.length,geo.drawRange.count)
 const limit=geo.userData.activeFloats??pos.length
 for(let i=0;i<limit;i+=3){
 let x=pos[i],y=pos[i+1],u=pos[i+2],d=M[3]*x+M[7]*y+M[11]*u+M[15]
 v[i+2]=1/d
 v[i]=(.5+.5*(M[0]*x+M[4]*y+M[8]*u+M[12])/d)*w
 v[i+1]=(.5-.5*(M[1]*x+M[5]*y+M[9]*u+M[13])/d)*h
 }
 if(shadow){
 // A ordem dos cantos muda ao girar o personagem. Recorte só após obter o centro.
 if(min(v[2],v[5],v[8],v[11])<=0)return
 const left=min(v[0],v[3],v[6],v[9]),right=max(v[0],v[3],v[6],v[9])
 const top=min(v[1],v[4],v[7],v[10]),bottom=max(v[1],v[4],v[7],v[10])
 // Os quatro vértices do plano formam dois eixos em perspectiva.
 // Inverta os eixos uma vez por sombra, mantendo a inclinação do sol.
 const cx=(v[0]+v[3]+v[6]+v[9])*.25,cy=(v[1]+v[4]+v[7]+v[10])*.25
 const ax=(v[3]+v[9]-v[0]-v[6])*.25,ay=(v[4]+v[10]-v[1]-v[7])*.25
 const bx=(v[6]+v[9]-v[0]-v[3])*.25,by=(v[7]+v[10]-v[1]-v[4])*.25
 const det=ax*by-ay*bx
 if(abs(det)<.01)return
 const du=by/det,dv=-ay/det
 const depth=(v[2]+v[5]+v[8]+v[11])*.25
 const da=(v[5]+v[11]-v[2]-v[8])*.25,db=(v[8]+v[11]-v[2]-v[5])*.25
 const start=max(0,floor(left)),end=min(w,right)
 for(let y=max(0,floor(top));y<min(h,bottom);y++){
  let u=(start-cx)*du-(y-cy)*bx/det,t=(start-cx)*dv+(y-cy)*ax/det
  for(let x=start;x<end;x++,u+=du,t+=dv){
   const q=1-u*u-t*t
   if(q>0){
    const j=y*w+x
    if(z[j]<(depth+da*u+db*t)*1.012)pixels[j]=blend(pixels[j],0xff141109,q*q*alpha*.86)
   }
  }
 }return
 }
 for(let i=0;i<end;i+=3){
 let a=I[i],b=I[i+1],c=I[i+2],az=v[a+2],bz=v[b+2],cz=v[c+2]
 if(az<=0||bz<=0||cz<=0||max(az,bz,cz)<.026)continue
 let ax=v[a],ay=v[a+1],bx=v[b],by=v[b+1],cx=v[c],cy=v[c+1]
 if(min(ax,bx,cx)>w||max(ax,bx,cx)<0||min(ay,by,cy)>h||max(ay,by,cy)<0)continue
 let area=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay)
 if(abs(area)<.085||area>0&&mat.side===0)continue
 let dx,dy,dz,len,dot,brightness=1
 if(!plain){
  const nx=norm[a],ny=norm[a+1],nz=norm[a+2]
  dx=N[0]*nx+N[3]*ny+N[6]*nz;dy=N[1]*nx+N[4]*ny+N[7]*nz;dz=N[2]*nx+N[5]*ny+N[8]*nz
  len=1/sqrt(dx*dx+dy*dy+dz*dz)
  dot=max(0,(-dx*.42+dy*.69-dz*.59)*len)
  brightness=(.64+dy*len*.096+.62*dot)*exposure
 }
 let fog=1-exp(-this.fog*(3/(az+bz+cz))**2)
 let r=colored?shade[i]:base[0],g=colored?shade[i+1]:base[1],bl=colored?shade[i+2]:base[2]
 if(mat.userData.trail){
  // A cor do material muda com a Fúria, o gradiente continua em cache.
  r*=tr;g*=tg;bl*=tb
 }
 let red=r*brightness*(plain?1:.90+dot*.32),green=g*brightness,blue=bl*brightness*(plain?1:1.14-dot*.31)
 if(balance){red*=balance[0];green*=balance[1];blue*=balance[2]}
 const fr=fog*this.fogR,fg=fog*this.fogG,fb=fog*this.fogB
 if(polished){
  // Brilho lateral aproximado por face, sem custo de iluminação por pixel.
  const h=max(0,(dx*.67+dy*.46+dz*.58)*len),h2=h*h,h4=h2*h2
  const shine=h4*h4*mat.metalness*(mat.roughness<.3?205*h4:146)
  red+=shine*.76;green+=shine*.94;blue+=shine
 }
 if(this.rim&&mat.userData.figure){
  const edge=max(0,1-abs(dz*len)),amount=edge*edge*(polished?40:20)
  red+=amount*this.rim[0]+lr;green+=amount*this.rim[1]+lg;blue+=amount*this.rim[2]+lb
 }
 let col=pack(red*(1-fog)+fr,green*(1-fog)+fg,blue*(1-fog)+fb)
 let ux,uy,u0,vx,vy,v0,detail=tile&&fog<.74
 if(detail){
  let ta=a/3*2,tb=b/3*2,tc=c/3*2
  let u=uv[ta]*az*256,vv=uv[ta+1]*az*256
  let du=uv[tb]*bz*256-u,eu=uv[tc]*cz*256-u,dv=uv[tb+1]*bz*256-vv,ev=uv[tc+1]*cz*256-vv
  ux=(du*(cy-ay)-eu*(by-ay))/area;uy=(eu*(bx-ax)-du*(cx-ax))/area;u0=u-ux*ax-uy*ay
  vx=(dv*(cy-ay)-ev*(by-ay))/area;vy=(ev*(bx-ax)-dv*(cx-ax))/area;v0=vv-vx*ax-vy*ay
 }
 let gradient=((bz-az)*(cy-ay)-(cz-az)*(by-ay))/area,slope=((cz-az)*(bx-ax)-(bz-az)*(cx-ax))/area
 if(ay>by){let tx=ax,ty=ay;ax=bx;ay=by;bx=tx;by=ty;az=bz}
 if(ay>cy){let tx=ax,ty=ay;ax=cx;ay=cy;cx=tx;cy=ty;az=cz}
 if(by>cy){let tx=bx,ty=by;bx=cx;by=cy;cx=tx;cy=ty}
 const long=(cx-ax)/(cy-ay),short=(bx-ax)/(by-ay),end=(cx-bx)/(cy-by)
 let maxY=min(h,ceil(cy))
 for(let y=max(0,ceil(ay));y<maxY;y++){
 let L=ax+(y-ay)*long,R=y<by?ax+(y-ay)*short:bx+(y-by)*end
 if(L>R){let temp=R;R=L;L=temp}
 let x=max(0,ceil(L)),xr=min(w,ceil(R)),d=az+(x-ax)*gradient+(y-ay)*slope
 for(let j=y*w+x,jr=y*w+xr;j<jr;j++,d+=gradient){
 if(d<z[j])continue
 if(alpha<1){pixels[j]=blend(pixels[j],col,alpha);if(mat.depthWrite)z[j]=d}
 else{z[j]=d
 if(detail){
  let u=j-y*w,q=1/d,index=(((ux*u+uy*y+u0)*q)&255)|((((vx*u+vy*y+v0)*q)&255)<<8)
  let k=(tile[index]/255)*(1-fog)
  pixels[j]=pack(red*k+fr,green*k+fg,blue*k+fb)
 }
 else pixels[j]=col
 }
 }
 }
 }
 }
}
