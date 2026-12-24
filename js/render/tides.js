import {Mesh,PlaneGeometry,ShaderMaterial,Vector3} from '../../vendor/three/three.module.js'

// Cores em sRGB de 8 bits compartilhadas com o renderizador de CPU.
const seas={
 heart:{deep:[12,8,21],crest:[57,34,39],glint:[255,183,72],mist:[48,35,56],drift:.31},
 fortress:{deep:[58,24,40],crest:[154,63,67],glint:[255,204,124],mist:[183,148,145],drift:.5},
 port:    {deep:[6,37,54],crest:[25,112,123],glint:[255,196,112],mist:[137,150,154],drift:1},
 garden:  {deep:[9,38,36],crest:[53,114,83],glint:[218,243,156],mist:[82,108,101],drift:.57},
 archive: {deep:[19,22,59],crest:[69,80,148],glint:[124,230,255],mist:[103,100,142],drift:.72},
 forge:   {deep:[88,22,26],crest:[223,56,12],glint:[255,183,52],mist:[132,60,42],drift:.43,lava:true}
}
export const tideFor=g=>g.heart?seas.heart:g.fortress?seas.fortress:g.forge?seas.forge:g.archive?seas.archive:g.garden?seas.garden:seas.port

const vertexShader=`
uniform float clock;
uniform float lava;
varying vec3 world;
void main(){
 world=(modelMatrix*vec4(position,1.)).xyz;
 float swell=.17*sin(world.x*.69+world.z*.32+clock)
             +.09*sin(world.z*1.52-clock*1.3)+.05*sin(2.1*world.x+clock*2.);
 world.y+=swell*(1.-.79*lava);
 gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
}`
const fragmentShader=`
uniform float clock;
uniform float lava;
uniform vec3 deep,crest,glint,mist;
varying vec3 world;
void main(){
 float d=length(cameraPosition-world);
 if(d>56.)discard;
 float x=world.x,z=world.z,t=clock;
 float swell=sin(x*.87+z*.68+t*.71);
 float q=sin(z*1.37+.86*sin(x*1.75+t)+swell-t);
 vec3 c;
 if(lava>.5){
  float flow=abs(q*.57+swell*.43+.12*sin(z*4.7+x*3.1+t));
  c=mix(deep,crest,smoothstep(.09,.79,flow));
  c=mix(c,glint,1.-smoothstep(.015,.13,flow));
 }else{
  float rip=sin(z*7.6+q*2.+sin(x*2.3+t)+t*1.5)*.39+swell*.42+q*.25;
  float fine=sin(z*33.+sin(x*6.+t)*2.5+t*2.)*(1.-smoothstep(7.,24.,d));
  float ridge=rip+(world.y+1.15)*.74+fine*.14;
  float reflection=1.-smoothstep(.035,.43,abs(x-cameraPosition.x)/max(1.,d));
  c=mix(deep,crest,clamp(.44+ridge*.54,0.,1.));
  c=mix(c,mix(vec3(.68,.9,.93),glint,reflection),smoothstep(.62,1.06,ridge)*.85);
  c+=vec3(.18,.23,.22)*smoothstep(.88,1.06,ridge);
 }
 c=mix(c,mist,smoothstep(15.,55.,d)*.86);
 gl_FragColor=vec4(c,1.-smoothstep(26.,56.,d));
}`

export function makeTide(scene){
 const uniforms={clock:{value:0},lava:{value:0}}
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
 function update(game,camera,time){
  const sea=tideFor(game)
  if(sea!==current){
   current=sea
   for(const k of colors)uniforms[k].value.fromArray(sea[k]).multiplyScalar(1/255)
   uniforms.lava.value=sea.lava?1:0
   scene.userData.sea=sea
  }
  // Os vértices se deslocam por células inteiras. A fase depende da posição no mundo.
  const {x,z}=camera.position
  plane.position.set(Math.round(x/step)*step,sea.lava?-4.12:-1.15,Math.round(z/step)*step)
  uniforms.clock.value=scene.userData.seaTime=time*sea.drift
 }
 return {plane,update}
}
