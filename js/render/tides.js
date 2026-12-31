import {Mesh,PlaneGeometry,ShaderMaterial,Vector3} from '../../vendor/three/three.module.js'

import {channel} from '../game/namar.js'
import {width} from '../game/game.js'
import {span,isSide} from '../game/garden.js'
import {caches} from '../game/arsenal.js'

export const lamps=[4,10,24,30,46,51,70,77,87,93]

// Uma linha por metro de cais, incluindo as passarelas laterais dos baús.
// O modo compatível lê a tabela uma vez por linha de pixels.
function coast(garden){
 const rows=new Float32Array((garden?161:115)*3)
 for(let i=0;i<rows.length;i+=3){
  const s=i/3-3,w=garden?span(s):width(s)
  rows[i]=rows[i+1]=w
  const side=garden?isSide(s):s>=57&&s<61?1:0
  if(side)rows[i+(side>0?1:0)]=garden?15:channel.end
  if(!garden&&s>=37&&s<41)rows[i+1]=16
  for(const c of caches){
   if((c.stage>=6)===garden&&s>=c.s-2&&s<c.s+2)rows[i+(c.x>0?1:0)]=Math.abs(c.x)+1.5
  }
  if(!garden)for(const lamp of lamps){
   const delta=lamp-s-.5
   if(delta>=-1&&delta<5)rows[i+2]=Math.max(rows[i+2],1-Math.abs(delta-.7)/4.3)
  }
 }
 return rows
}

// Cores em sRGB de 8 bits compartilhadas com o renderizador de CPU.
const seas={
 heart:{angle:-.24,deep:[12,8,21],crest:[57,34,39],glint:[255,183,72],mist:[48,35,56],drift:.31},
 fortress:{angle:.33,deep:[58,24,40],crest:[154,63,67],glint:[255,204,124],mist:[183,148,145],drift:.5},
 port:    {angle:-.31,banks:coast(false),deep:[6,37,54],crest:[25,112,123],glint:[255,196,112],mist:[137,150,154],drift:1},
 garden:  {angle:.18,banks:coast(true),deep:[9,38,36],crest:[53,114,83],glint:[218,243,156],mist:[82,108,101],drift:.57},
 archive: {angle:.26,deep:[19,22,59],crest:[69,80,148],glint:[124,230,255],mist:[103,100,142],drift:.72},
 forge:   {angle:0,deep:[49,21,30],crest:[232,54,9],glint:[255,206,76],mist:[132,60,42],drift:.43,lava:true}
}
export const tideFor=g=>g.heart?seas.heart:g.fortress?seas.fortress:g.forge?seas.forge:g.archive?seas.archive:g.garden?seas.garden:seas.port

const vertexShader=`
uniform float clock;
uniform float lava;
varying vec3 world;
void main(){
 world=(modelMatrix*vec4(position,1.)).xyz;
 float swell=.17*sin(world.x*.69+world.z*.32+clock)
             +.09*sin(world.z*1.52-clock*1.3)+.055*sin(1.75*world.x-world.z*.84+clock*2.);
 world.y+=swell*(1.-.79*lava);
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
const fragmentShader=`
uniform float clock;
uniform float lava;
uniform vec3 deep,crest,glint,mist;
uniform vec3 banks[64];
uniform float origin, angle;
uniform bool shore, lite;
varying vec3 world;
void main(){
 float d=length(cameraPosition-world);
 if(d>56.)discard;
 float x=world.x,z=world.z,t=clock;
 float swell=sin(x*.87+z*.68+t*.71);
 float q=sin(z*1.37+.86*sin(x*1.75+t)+swell-t);
 vec3 c;
 if(lava>.5){
  // Placas de basalto sobre canais incandescentes. As fissuras finas
  // desaparecem à distância para evitar cintilação.
  float detail=lite?0.:1.-smoothstep(9.,28.,d);
  float warp=.42*q+.28*swell;
  float grain=detail>0.?sin(9.7*x+6.2*z+5.*warp+2.*sin(z*8.3-x*4.8+t)):0.;
  float channel=abs(.62*q+.38*swell+.085*sin(z*4.7+x*3.1+t)+.034*grain);
  float crack=abs(sin(x*2.54-z*1.31+warp*3.+t*.34));
  float seam=min(channel,crack*.84+.08+.09*swell);
  float heat=1.-smoothstep(.045,.38,seam);
  float blur=min(.18,fwidth(seam)*.55);
  float core=(1.-smoothstep(.012,.106+.039*q+blur,seam))*(1.-3.*blur);
  c=mix(deep,crest,clamp(heat+.10*swell+.07*grain,0.,1.));
  c=mix(c,glint,core*(.81+.16*q));
 }else{
  float rip=sin(z*7.6+q*2.+sin(x*2.3+t)+t*1.5)*.39+swell*.42+q*.25;
  float fine=lite?0.:sin(z*33.+sin(x*6.+t)*2.5+t*2.)*(1.-smoothstep(7.,24.,d));
  float crossWave=lite?0.:sin(3.6*x-4.8*z+1.3*q-t*1.7);
  float ridge=rip+(world.y+1.15)*.74+fine*.14+.14*crossWave;
  float reflection=1.-smoothstep(.035,.43,abs((x-cameraPosition.x)/max(1.,d)-angle+.055*q+.026*crossWave));
  c=mix(deep,crest,clamp(.44+ridge*.54,0.,1.));
  c=mix(c,mix(vec3(.68,.9,.93),glint,reflection),smoothstep(.62,1.06,ridge)*.85);
  c=mix(c,glint,.24*reflection*reflection*smoothstep(.04,.72,ridge));
  float sparkle=smoothstep(.72,1.09,ridge+.32*fine);
  c+=mix(vec3(.12,.18,.18),glint*.48,reflection)*sparkle;
  c=mix(c,mist,.17*smoothstep(6.,30.,d));
  if(shore && d<32.){
   int row=int(floor(-z)-origin);
   if(row>=0 && row<64){
    vec3 bank=banks[row];
    float edge=abs(x)-(x<0.?bank.x:bank.y);
    if(edge>=0. && edge<3.){
     float fade=1.-smoothstep(18.,32.,d);
     float surge=.5+.5*sin(z*.83-t*1.72+q);
     float band=abs(edge-.12-.36*surge-.13*q-.08*fine);
     float foam=(1.-smoothstep(.025,.31,band))*(.48+.24*rip+.22*fine);
     float wash=abs(edge-.64-.53*surge-.21*q+.13*swell);
     foam+=max(0.,.31-wash)*smoothstep(-.34,.62,rip+fine*.27);
     c*=1.-.22*fade*(1.-smoothstep(0.,.95,edge));
     float lamp=bank.z*(1.-smoothstep(.12,1.65,abs(edge-.58+.33*q)));
     c=mix(c,glint,lamp*fade*smoothstep(-.38,.78,rip+fine*.26)*.94);
     c=mix(c,vec3(.79,.99,.93),clamp(foam*fade,0.,1.));
    }
   }
  }
 }
 c=mix(c,mist,smoothstep(15.,55.,d)*.86);
 gl_FragColor=vec4(c,1.-smoothstep(26.,56.,d));
}`

export function makeTide(scene){
 const uniforms={angle:{value:0},clock:{value:0},lava:{value:0},shore:{value:false},lite:{value:false},
  banks:{value:new Float32Array(64*3)},origin:{value:Infinity}}
 const colors=['deep','crest','glint','mist']
 for(const k of colors)uniforms[k]={value:new Vector3()}
 const material=new ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false})
 const size=120,step=1.5
 const geo=new PlaneGeometry(size,size,size/step,size/step)
 geo.rotateX(-Math.PI/2)
 const plane=new Mesh(geo,material)
 plane.renderOrder=-10
 scene.add(plane)
 let current
 function update(game,camera,time,low=false){
  const sea=tideFor(game)
  if(sea!==current){
   current=sea
   uniforms.angle.value=sea.angle
   uniforms.shore.value=!!sea.banks
   uniforms.origin.value=1e4
   for(const k of colors)uniforms[k].value.fromArray(sea[k]).multiplyScalar(1/255)
   uniforms.lava.value=sea.lava?1:0
   scene.userData.sea=sea
  }
  // Os vértices se deslocam por células inteiras. A fase depende da posição no mundo.
  const {x,z}=camera.position
  plane.position.set(Math.round(x/step)*step,sea.lava?-4.12:-1.15,Math.round(z/step)*step)
  const origin=Math.floor(-z)-32
  if(sea.banks&&origin!==uniforms.origin.value){
   uniforms.origin.value=origin
   const table=uniforms.banks.value
   for(let i=0,j=(origin+3)*3;i<table.length;i++,j++)table[i]=sea.banks[j]??80
  }
  uniforms.lite.value=low
  uniforms.clock.value=scene.userData.seaTime=time*sea.drift
 }
 return {plane,update}
}
