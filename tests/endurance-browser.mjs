import {View} from '../js/render/scene.js'
import {Game} from '../js/game/game.js'
import {Garden} from '../js/game/garden.js'
import {Forge} from '../js/game/forge.js'
import {Archive} from '../js/game/archive.js'
import {Fortress} from '../js/game/fortress.js'
import {Heart} from '../js/game/heart.js'
import {duel} from '../js/game/duels.js'
import {Arsenal} from '../js/game/arsenal.js'
import {Timing} from '../js/render/timing.js'
const $=id=>document.getElementById(id)
const chapters=[Game,Garden,Forge,Archive,Fortress,Heart]
const names=['Porto','Jardins','Forjas','Arquivo','Fortaleza','Coração']
const points=[0,6,12,18,25,30]
const timing=new Timing(),profile=new Arsenal()
let view,g,limit,previous,carry=0,elapsed=0,cycle=-1,active=false,paused=false
let rendered=0,deaths=0,resets=0,pauses=0,frame=0,maxCalls=0,first='',peakTextures=0,peakGeo=0,caption=''
function emit(id,val){if(id==='fx')view.fx(val)}
function reset(){
 const i=cycle%13,n=i%6
 if(i<6){
  const save={cp:points[n],fortress:n===4,heart:n===5}
  g=new chapters[n]({save,arsenal:new Arsenal()},emit)
  caption=names[n]+' · travessia'
 }else if(i<12){
  g=duel(n,profile,false,emit)
  caption=names[n]+' · chefe'
 }else{
  g=new Game({stress:true},emit)
  caption='Mercado · oito inimigos'
 }
 view.reset();frame=0;carry=0;resets++
}
function stats(){
 const r=view.renderer,info=r.info
 const count=info?.memory
 const metrics=count?[count.geometries,count.textures,info.programs?.length??'—'].join(' / '):'indisponível'
 if(cycle>=13&&!first)first=metrics
 const fmt=q=>timing.count?(timing.percentile(q)>=1000?'≥1000':timing.percentile(q).toFixed(1)):'—'
 $('stats').textContent=[
  caption+' · '+(r.software?'Compatível':'WebGL 2'),
  r.domElement.width+' × '+r.domElement.height+' · '+(view.low?'Leves':view.medium?'Médios':'Detalhados'),
  Math.floor(elapsed/1000)+' / '+limit/1000+' s · '+rendered+' quadros',
  'Mediana '+fmt(.5)+' · p95 '+fmt(.95)+' · p99 '+fmt(.99)+' ms',
  'Pico '+timing.peak.toFixed(1)+' ms · '+timing.spikes+' acima de 100 ms',
  'Entradas '+resets+' · mortes '+deaths+' · pausas '+pauses,
  'Máximo de chamadas por quadro '+maxCalls,
  'Geometrias / texturas / programas',
  'Primeiro ciclo '+(first||'…')+' · agora '+metrics,
  'Picos '+peakGeo+' geometrias e '+peakTextures+' texturas'
 ].join('\n')
}
function finish(msg){
 active=false;$('stop').hidden=true;$('state').textContent=msg
 if(view){
  stats()
  const summary=['Revennent 0.9.19 · laboratório gráfico',msg,navigator.userAgent,'Entrada simulada · seis travessias, seis duelos, arena de oito inimigos','CPU / GPU / RAM / cache (preencher manualmente) __________________',new Date().toISOString(),$('stats').textContent,'Tela '+innerWidth+' × '+innerHeight,'Escala do dispositivo '+devicePixelRatio].join('\n')
  $('report').href=URL.createObjectURL(new Blob([summary],{type:'text/plain;charset=utf-8'}))
  $('report').hidden=false
 }
}
function draw(now){
 if(!active)return
 try{
  const dt=previous==null?0:Math.max(0,now-previous)
  previous=now;elapsed+=dt
  const span=limit===90000?6500:15000
  const current=Math.floor(elapsed/span)
  if(current!==cycle){cycle=current;reset();paused=false}
  const rest=elapsed%span>=span-550
  if(rest&&!paused)pauses++
  paused=rest
  if(!rest){
   timing.add(dt)
   carry+=Math.min(dt,140)
   while(carry>=1000/60){
    if(g.done||g.drill&&(!g.boss||g.boss.hp<=0)){
     if(g.done==='dead')deaths++
     reset();break
    }
    const walking=cycle%13<6
    const input={x:walking?0:Math.sin(frame/64),s:walking?1:Math.cos(frame/48),
     press:{light:frame%31===0,heavy:frame%59===0,dodge:frame%109===0,jump:frame%166===0,echo:frame%185===0,ash:frame%220===0}}
    g.step(1/60,input);frame++;carry-=1000/60
    if(!Number.isFinite(g.p.hp+g.p.x+g.p.s+g.p.y))throw Error('Estado inválido em '+g.stage)
   }
   view.frame(g,Math.min(.14,dt/1000));rendered++
   const info=view.renderer.info
   if(info?.memory){
    maxCalls=Math.max(maxCalls,info.render.calls)
    peakGeo=Math.max(peakGeo,info.memory.geometries)
    peakTextures=Math.max(peakTextures,info.memory.textures)
   }
  }
  if(elapsed>=limit)return finish('Sessão concluída')
  if(Math.floor(elapsed/1000)!==Math.floor((elapsed-dt)/1000)||!dt)stats()
  requestAnimationFrame(draw)
 }catch(e){finish('Interrompido · '+e.message);console.error(e)}
}
function start(ms){
 $('intro').hidden=true;$('state').textContent='Medindo desempenho'
 try{
  limit=ms;view=new View($('world'));view.low=$('quality').value==='Leves';view.medium=$('quality').value==='Médios';view.resize()
  view.renderer.domElement.addEventListener('webglcontextlost',()=>finish('Contexto gráfico perdido'))
  active=true;$('stop').hidden=false;requestAnimationFrame(draw)
 }catch(e){finish('Falha ao abrir · '+e.message);console.error(e)}
}
$('quick').onclick=()=>start(90000)
$('full').onclick=()=>start(3600000)
$('stop').onclick=()=>finish('Sessão encerrada')
addEventListener('resize',()=>{if(active)view.resize()})
