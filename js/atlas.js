import {areas} from './game/game.js'
const sites=[
 [91,294,'I','Porto','lighthouse'],[174,156,'II','Jardins','ashRune'],[295,306,'III','Forjas','forge'],
 [498,236,'IV','Arquivo','eye'],[438,75,'V','Fortaleza','guard'],[282,65,'VI','Coração','sigil']
]
const kinds={chest:['chest','Baús'],relic:['eye','Relíquias'],object:['fragment','Objetos']}
const icon=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>'

// Curvas de nível e rota em um único desenho vetorial estático.
function drawChart(){
 let land=''
 for(const [i,[x,y]] of sites.entries()){
  let pts=[]
  for(let j=0;j<62;j++){
   const a=j*Math.PI/31,r=1+.12*Math.sin(5*a+i)+.09*Math.cos(9*a+i)+.06*Math.cos(17*a+3*i)
   pts.push(Math.round(70*r*Math.cos(a))+','+Math.round(55*r*Math.sin(a)))
  }
  land+='<g transform="translate('+x+' '+y+') rotate('+(i%2?22:-21)+')"><path id="coast'+i+'" d="M'+pts.join(' ')+'Z" fill="#163b3c"/>'+
   [1.23,1.1,.84,.66,.48].map(n=>'<use href="#coast'+i+'" transform="scale('+n+')" fill="none" opacity=".32"/>').join('')+'</g>'
 }
 return '<svg class="sea" aria-hidden="true" viewBox="0 0 600 420"><defs><pattern id="waves" width="46" height="28" patternUnits="userSpaceOnUse"><path d="M5 6q5 4 10 0t10 0M26 20q4 3 8 0t8 0" stroke="#669b9c" opacity=".18"/></pattern></defs>'+
  '<rect width="600" height="420" fill="url(#waves)" stroke="none"/><g stroke="#497573" stroke-width="1">'+land+'</g>'+
  '<path stroke="#e1bf85" stroke-width="2" stroke-dasharray="3 7" d="M91 294Q58 181 174 156C311 145 186 319 295 306S385 183 498 236Q566 90 438 75Q376 27 282 65"/>'+
  '<g transform="translate(62 61)" stroke="#dfbc80" stroke-width="1" opacity=".8"><circle r="22"/><circle r="28" stroke-dasharray="1 5"/><path d="M0-36L6-6L32 0L6 6L0 36L-6 6L-32 0L-6-6Z M0-36V36M-32 0H32"/><path fill="#dfbc80" d="M0-36L6-6L0 0Z M0 0L-6 6L0 36Z"/></g></svg>'
}
let chart
export function atlasSheet(data,index,stage,goal,canVisit){
 chart??=drawChart()
 const region=data[index],current=region.stages.find(s=>s.current)
 const active=region.stages.find(s=>s.stage===stage)||current||region.stages[0]
 const markers=sites.map(([x,y,n,name,symbol],i)=>{
  const d=data[i]
  return '<button class="site" data-region="'+i+'" style="left:'+x/6+'%;top:'+y/4.2+'%" aria-label="'+d.title+' · '+d.done+' de '+d.total+'" aria-pressed="'+(i===index)+'">'+
   '<i>'+icon(symbol)+'</i><span>'+n+' · '+name+'</span><b>'+(d.playing?'Aqui · ':'')+d.done+' / '+d.total+'</b></button>'
 }).join('')
 const stats=region.stats.map(({kind,total,done})=>'<span>'+icon(kinds[kind][0])+kinds[kind][1]+' '+done+'/'+total+'</span>').join('')
 const rows=region.stages.map(s=>{
  const open=active===s,missing=s.items.filter(o=>!o.done).length
  const status=s.current&&region.playing?'Você está aqui':s.past?'Percorrido':s.current?'Salvo':'Adiante'
  const items=s.items.map(o=>'<div class="find'+(o.done?' got':'')+'">'+icon(kinds[o.kind][0])+'<div>'+o.name+
   (!o.done?'<div>'+o.hint+'</div>':'')+'</div>'+(o.done?'<b>Coletado</b>':canVisit&&o.visit?'<button data-visit="'+o.visit.id+'">Visitar</button>':'')+'</div>').join('')
  const task=s.current&&region.playing&&goal?goal:s.goal
  return '<section class="stop'+(open?' expanded':'')+'"><button class="area" data-stage="'+s.stage+'" aria-expanded="'+open+'">'+
   '<i>'+(s.past?'✓':String(s.stage-region.first+1).padStart(2,'0'))+'</i><span>'+areas[s.stage]+'</span><em>'+(s.current?status:missing?missing+(missing===1?' pendente':' pendentes'):s.items.length?'Completo':status)+'</em></button>'+
   (open?'<div class="detail"><div class="task">'+(s.past?'Trecho percorrido':task)+'</div>'+items+'</div>':'')+'</section>'
 }).join('')
 const sum=key=>data.reduce((v,d)=>v+d[key],0)
 return '<div class="atlas"><header><div><small>ECOS DO ABISMO</small><h2>Mapa da jornada</h2></div><div class="overall">'+icon('fragment')+sum('done')+' / '+sum('total')+' achados</div><button data-journal>Memórias</button><button data-close>Voltar</button></header>'+
  '<div class="atlasBody"><div class="chart"><div class="isles">'+chart+markers+'</div></div>'+
  '<div class="region"><div class="regionHead"><small>CAPÍTULO '+sites[index][2]+(region.boss?' · CHEFE VENCIDO':'')+'</small><h3>'+region.title+'</h3>'+
  '<div class="tally">'+stats+'</div><div class="progress"><div style="width:'+100*region.done/region.total+'%"></div></div></div>'+
  '<div class="itinerary">'+rows+'</div></div></div></div>'
}
