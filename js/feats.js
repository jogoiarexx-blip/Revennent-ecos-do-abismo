import {elites} from './game/elites.js'
import {entries,known,pending} from './game/bestiary.js'
import {feats} from './game/feats.js'

const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const metrics=[
 ['kills','Inimigos derrotados'],['hits','Acertos com dano'],['echo','Acertos do Eco'],['finishes','Finalizações'],
 ['parries','Aparos perfeitos'],['dodges','Esquivas perfeitas'],['thrusts','Estocadas de raio'],['wheels','Giros de fogo'],
 ['finishBest','Finalizações em um trecho'],['combo','Maior combo'],['rush','Abates em 12 segundos'],
 ['parryBest','Aparos em um trecho'],['dodgeBest','Esquivas em um trecho']
]
function statistics(r){
 return '<div class="ledgerStats">'+metrics.map(([key,name])=>'<div><span>'+name+'</span><b>'+r.totals[key].toLocaleString('pt-BR')+'</b></div>').join('')+'</div>'
}
function tile(r,f,pin){
 const ready=r.ready.has(f.id),paid=r.paid(f),tracked=pin===f
 const value=paid?f.target:Math.min(f.target,r.value(f))
 const text=paid?'Recebido':ready?'Resgatar':tracked?'Desafixar':'Acompanhar'
 const attr=paid?'div':'button data-feat="'+f.id+'"'
 return '<'+attr+' class="medal '+(paid?'paid':ready?'earned':tracked?'pinned':'')+'">'+
  '<i>'+icon(f.icon)+'</i><div class="featInfo"><strong>'+f.name+'</strong><span>'+f.detail+'</span>'+
  '<div class="featBar"><div><div style="width:'+100*value/f.target+'%"></div></div>'+value+' / '+f.target+'</div></div>'+
  '<div class="fee"><span>'+icon('fragment')+f.prize+'</span><b>'+text+'</b></div></'+(paid?'div':'button')+'>'
}
export function featSheet(r,tab,pin,message){
 const earned=feats.filter(f=>r.paid(f)||r.ready.has(f.id)).length
 const tabs=['Jornada','Combate','Estatísticas','Bestiário'].map((name,i)=>{
  const n=i===3?pending(r):feats.filter(f=>f.tab===i&&r.ready.has(f.id)).length
  return '<button data-tab="'+i+'" aria-pressed="'+(tab===i)+'">'+name+(n?' · '+n:'')+'</button>'
 }).join('')
 const content=tab===3?bestiary(r):tab===2?statistics(r):'<div class="medals">'+feats.filter(f=>f.tab===tab).map(f=>tile(r,f,pin)).join('')+'</div>'
 const tip=tab===3?'Derrote cada tipo de inimigo na campanha e resgate 10 Ecos por ficha.':tab===2?'Combate na campanha desde a v0.9.6 · Os cinco últimos valores são recordes.':
  tab===1?'Na campanha, segure o pesado por 1,1 s e solte. Após acertar, toque no pesado de novo. Cada prêmio vale uma vez.':
  'Escolha uma conquista para acompanhar durante a jornada. Cada prêmio pode ser resgatado uma vez.'
 const discovered=entries.filter(e=>known(r,e)).length
 const progress=tab===3?discovered/entries.length:earned/feats.length
 const title=tab===3?discovered+' DE '+entries.length+' DESCOBERTAS':earned+' DE '+feats.length+' CONCLUÍDAS'
 return '<div class="ledger"><header><div class="laurel" style="--earned:'+360*progress+'deg">'+icon('sigil')+'</div>'+
  '<div><small>'+title+'</small><h2>'+(tab===3?'Bestiário':'Conquistas')+'</h2></div>'+
  '<div class="balance">'+icon('fragment')+r.arsenal.coins+' Ecos</div><button data-exit>Voltar</button></header>'+
  '<nav>'+tabs+'</nav><div class="featBody">'+content+'</div><footer role="status">'+(message||tip)+'</footer></div>'
}

function bestiary(r){
 return '<div class="medals codex">'+entries.map((e,i)=>{
  const open=known(r,e),paid=r.arsenal.claims.has(e.key)
  const match=e.weakness?'Fraco a '+e.weakness+' · Resiste a '+(e.weakness==='raio'?'fogo':'raio'):'Neutro a fogo e raio'
  const elite=elites.find(o=>o.kind===i)
  const medal=elite&&r.arsenal.claims.has(elite.key)
  const hunt=elite&&(open||medal)?'<span class="hunt">'+(medal?'◆ '+elite.trophy+' · +' +elite.prize+' Ecos': '◇ '+elite.place+' · '+elite.prize+' Ecos')+'<br>'+elite.name+' · '+elite.move+'</span>':''
  const info=open?'<strong>'+e.name+'</strong><em>'+match+'</em><span>'+e.tip+'</span>':
   '<strong>Ficha selada</strong><span>Derrote este inimigo na campanha.</span>'
  return '<button data-entry="'+i+'" class="medal '+(paid?'paid':open?'earned':'sealed')+'">'+
   '<i>'+icon(open?e.icon:'lock')+'</i><div class="featInfo"><small>0'+(i+1)+' · '+e.region+'</small>'+info+hunt+
   (open?'<small>Abates · '+r.totals[e.stat]+'</small>':'')+'</div>'+
   '<div class="fee"><span>'+icon('fragment')+e.prize+'</span><b>'+(paid?'Recebido':open?'Resgatar':'Pista')+'</b></div></button>'
 }).join('')+'</div>'
}
