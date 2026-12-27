import {entries} from './bestiary.js'
import {caches} from './arsenal.js'
import {objects} from './breakables.js'
import {bossClaims} from './atlas.js'

const journey=[
 ['trace','Primeiro vestígio','Quebre um vaso ou uma caixa.','fragment','objects',1,10],
 ['chests','Chaves de Namar','Abra os quatro baús secretos.','chest','chests',4,40],
 ['rare','Tesouros do abismo','Quebre o objeto raro de cada capítulo.','eye','rare',6,50],
 ['student','Aprendiz da Forja','Aprenda três habilidades.','forge','skills',3,25],
 ['guardian','Queda de um guardião','Vença um chefe na campanha.','guard','bosses',1,25],
 ['return','O último eco','Vença os cinco primeiros chefes e conclua o Coração.','sigil','bosses',6,80]
]
const combat=[
 ['pair','Dois vereditos','Faça 2 finalizações no mesmo trecho.','heavy','finishBest',2,25],
 ['bolt','Fenda Azul','Elos II · Acerte o raio e toque no pesado outra vez para acertar a estocada.','sigil','thrusts',1,35],
 ['flame','Coroa de Fogo','Martelo II · Acerte a brasa e toque no pesado outra vez para acertar o giro.','ashRune','wheels',1,40],
 ['chain','Maré crescente','Alcance um combo de 8 acertos.','blade','combo',8,25],
 ['counter','Muralha de aço','Faça 3 aparos perfeitos no mesmo trecho.','guard','parryBest',3,35],
 ['reflex','Entre dois instantes','Faça 2 esquivas perfeitas no mesmo trecho.','dash','dodgeBest',2,35],
 ['shadow','Lâmina gêmea','Acerte inimigos 5 vezes com o Eco projetado.','sigil','echo',5,30],
 ['end','Golpe de misericórdia','Execute 3 finalizações.','heavy','finishes',3,30],
 ['rush','Doze segundos','Derrote 3 inimigos em até 12 s no mesmo trecho.','rageRune','rush',3,45]
]
export const feats=[journey,combat].flatMap((list,tab)=>list.map(([id,name,detail,icon,stat,target,prize])=>({id,name,detail,icon,stat,target,prize,tab,key:'feat-'+id})))
const counters=[...entries.map(e=>e.stat),'kills','hits','echo','finishes','parries','dodges','combo','parryBest','dodgeBest','rush','finishBest','thrusts','wheels']
const rare=objects.filter(o=>o.rare)
const count=(list,fn)=>list.reduce((n,o)=>n+Number(fn(o)),0)

export class Records{
 constructor(arsenal,saved,dirty=()=>{},unlock=()=>{}){
  this.arsenal=arsenal
  this.dirty=dirty
  this.unlock=unlock
  this.totals={}
  for(const key of counters){
   const n=saved?.[key]
   this.totals[key]=Number.isSafeInteger(n)&&n>=0?n:0
  }
  this.ready=new Set()
  this.refresh(false)
  this.check(1,false)
 }
 refresh(notify=true){
  const a=this.arsenal,found=o=>a.claims.has(o.key)
  this.progress={
   objects:count(objects,found),rare:count(rare,found),skills:a.skills.size,
   chests:count(caches,c=>a.owned.has(c.id)||a.claims.has('chest-'+c.id)),
   bosses:count(bossClaims,k=>a.claims.has(k))
  }
  this.check(0,notify)
 }
 value(f){return (f.tab?this.totals:this.progress)[f.stat]}
 // O painel exibe a melhor marca e o HUD mostra a tentativa em curso.
 current(g,f){
  const run=g.runStats?.stage===g.stage?g.runStats:null
  switch(f.stat){
   case 'combo':return g.p.combo>0?g.p.n:0
   case 'finishBest':return run?.finishes||0
   case 'parryBest':return run?.parries||0
   case 'dodgeBest':return run?.dodges||0
   case 'rush':return run?count(run.times,t=>g.time-t<=12+1e-8):0
   default:return this.value(f)
  }
 }
 paid(f){return this.arsenal.claims.has(f.key)}
 check(tab,notify=true){
  for(const f of feats){
   if(f.tab!==tab||this.ready.has(f.id)||this.paid(f)||this.value(f)<f.target)continue
   this.ready.add(f.id)
   if(notify)this.unlock(f)
  }
 }
 claim(id){
  const f=feats.find(o=>o.id===id)
  if(!f||!this.ready.has(id)||this.value(f)<f.target)return 0
  // Saldo e chave de resgate são gravados juntos pelo arsenal.
  this.ready.delete(id)
  return this.arsenal.credit(f.key,f.prize)?f.prize:0
 }
 // Os recordes sobrevivem ao reinício. Uma tentativa pertence ao jogo e trecho atuais.
 record(g,type,hit){
  if(g.drill||g.stress||g.visit||g.arsenal!==this.arsenal)return
  const t=this.totals
  if(g.runStats?.stage!==g.stage)g.runStats={stage:g.stage,parries:0,dodges:0,finishes:0,times:[]}
  const run=g.runStats
  if(type==='thrusts'||type==='wheels')t[type]++
  else if(type==='parry'){
   t.parries++
   t.parryBest=Math.max(t.parryBest,++run.parries)
  }else if(type==='dodge'){
   t.dodges++
   t.dodgeBest=Math.max(t.dodgeBest,++run.dodges)
  }else if(type==='hit'||type==='burnKill'){
   if(type==='hit'){
    t.hits++
    if(hit.echo)t.echo++
    else t.combo=Math.max(t.combo,g.p.n||0)
   }
   if(type==='burnKill'||hit.kill){
    t.kills++
    const entry=entries[hit?.kind]
    if(entry&&++t[entry.stat]===1&&!this.arsenal.claims.has(entry.key))this.onDiscovery?.(entry)
    if(hit?.finish){
     t.finishes++
     t.finishBest=Math.max(t.finishBest,++run.finishes)
    }
    while(run.times.length&&g.time-run.times[0]>12+1e-8)run.times.shift()
    run.times.push(g.time)
    t.rush=Math.max(t.rush,run.times.length)
   }
  }else return
  this.dirty()
  this.check(1)
 }
}
