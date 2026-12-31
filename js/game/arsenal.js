import {restoreRunes} from './runes.js'
import {collection,memories,seals} from './memories.js'
import {restoreSkills,skillPlan} from './skills.js'
// O arsenal pertence ao jogador, enquanto cada capítulo guarda o próprio percurso.
export const forge=[
 {id:'hammer',name:'Martelo do Limiar',cost:[100,180],tips:['+12% de dano no martelo','+12% de dano e ruptura dupla','+24% de dano · ruptura dupla']},
 {id:'elos',name:'Elos de Ressonância',cost:[60,140,240],tips:['+10% de dano e um quarto golpe','+10% de dano nos Elos','+10% de dano e um quinto golpe','+30% de dano · sequência de 5 golpes']},
 {id:'rage',name:'Fúria do Eco',cost:[180],tips:['Aumenta a duração de 8 para 10 s','10 segundos de Fúria']},
 {id:'ash',name:'Pulso de Cinzas',cost:[120],tips:['Amplia o alcance de ataque de 7 para 10 m','Alcance de ataque de 10 m']}
]
export const gear={
 shell:{slot:'armor',name:'Couraça da Vigília',effect:'Receba 18% menos dano.',where:'Cais de chegada'},
 scales:{slot:'armor',name:'Malha de sal',effect:'Recupere 7 pontos de essência por segundo.',where:'Mercado dos Afogados'},
 leaves:{slot:'armor',name:'Manto de Nara',effect:'Cada abate recupera mais 8 de vida.',where:'Portão das Lápides'},
 claw:{slot:'charm',name:'Presa de bronze',effect:'Golpes pesados causam mais 20% de dano.',where:'Depósito de sal'},
 ember:{slot:'charm',name:'Âmbar do coro',effect:'Ganhe mais 5 de Fúria ao acertar um golpe.',where:'Jardim dos Mastins'},
 prism:{slot:'charm',name:'Prisma dos nomes',effect:'O Eco repete 80% do dano do golpe.',where:'Anel Funerário'}
}
export const caches=[
 {stage:0,s:6,x:11,edge:3.5,id:'shell',name:'Píer dos vigias',reward:70,hint:'No cais, siga as lanternas à direita.'},
 {stage:2,s:36,x:-15,edge:7.4,id:'claw',name:'Cofre de sal',reward:80,hint:'Vire à esquerda no depósito. Quebre o lacre com um golpe pesado.'},
 {stage:6,s:6,x:-11,edge:3.7,id:'leaves',name:'Túmulo sem nome',reward:70,hint:'Na entrada dos Jardins, tome o caminho à esquerda.'},
 {stage:10,s:112,x:19,edge:11.2,id:'prism',name:'Observatório submerso',reward:80,hint:'Após a batalha no Anel, vire à direita. Deixe um Eco na placa.'}
]
export const pad={x:12.8,s:112}
export function bounty(stage,i,kind){
 const id=kind===1&&stage===3?'scales':kind===3&&stage===9?'ember':null
 return ['foe-'+stage+'-'+i,[10,40,12,32][kind],id]
}
export class Arsenal{
 constructor(save={},write=()=>{}){
  save=save||{}
  this.write=write
  this.coins=Number.isSafeInteger(save.coins)?Math.max(0,save.coins):0
  this.skills=restoreSkills(save.skills)
  this.claims=new Set(Array.isArray(save.claims)?save.claims:[])
  this.collection=collection(this.claims)
  this.owned=new Set((Array.isArray(save.owned)?save.owned:[]).filter(k=>gear[k]))
  this.armor='';this.charm=''
  for(let k of this.owned)if(save[gear[k].slot]===k)this[gear[k].slot]=k
  for(let f of forge)this[f.id]=Number.isInteger(save[f.id])?Math.max(1,Math.min(f.cost.length+1,save[f.id])):1
  this.runes=restoreRunes(this,save.runes)
 }
 // Os jogos anteriores já registravam quais arenas estavam livres.
 restorePortions(port,garden){
  const cleared=[
   [port?.cp>1,1,[0,0]],
   [port?.marketClear||port?.cp>3,3,[0,0,0,1]],
   [port?.patio||port?.cp>4,4,[1,1,0]],
   [garden?.cp>7,7,[2,3,0]],
   [garden?.pack||garden?.cp>9,9,[2,2,3,1]],
   [garden?.ring||garden?.cp>10,10,[3,3,2,2,1]]
  ]
  for(let [ok,stage,foes] of cleared)if(ok)foes.forEach((kind,i)=>this.credit(...bounty(stage,i,kind)))
 }
 get bonusLife(){return 10*Math.floor(this.collection.vigor/3)}
 get damage(){return 1+(this.elos-1)*.1}
 get hammerDamage(){return 1+.12*(this.hammer-1)}
 get chain(){return this.elos===4?5:this.elos>=2?4:3}
 get seconds(){return this.rage===2?10:8}
 get reach(){return this.ash===2?10:7}
 get echo(){
  const prism=this.charm==='prism'
  return this.skills.has('resonance')?(prism?.95:.5):(prism?.8:.35)
 }
 learn(id,game){
  const plan=skillPlan(this,id,game)
  if(plan?.state!=='ready')return false
  this.coins-=plan.skill.cost
  this.skills.add(id)
  this.write(this.save())
  return true
 }
 save(){
  const {coins,armor,charm,elos,rage,ash,hammer}=this
  return {coins,armor,charm,elos,rage,ash,hammer,runes:{...this.runes},skills:[...this.skills],claims:[...this.claims],owned:[...this.owned]}
 }
 credit(key,n,id){
  if(this.claims.has(key))return false
  this.claims.add(key);this.coins+=n
  if(memories.has(key))this.collection.notes++
  if(seals.has(key))this.collection.vigor++
  if(id){
   this.owned.add(id)
   const slot=gear[id].slot
   if(!this[slot])this[slot]=id
  }
  this.write(this.save());return true
 }
 upgrade(id){
  const f=forge.find(f=>f.id===id), cost=f?.cost[this[id]-1]
  if(!cost||cost>this.coins)return false
  this.coins-=cost;this[id]++;this.write(this.save());return true
 }
 wear(id){
  if(!this.owned.has(id))return false
  const slot=gear[id].slot
  this[slot]=this[slot]===id?'':id;this.write(this.save());return true
 }
}

// O retrato só lê a aparência. Não expõe ao menu um gravador nem
// modifica a lista de itens ao mostrar uma recompensa ainda fechada.
export function fitting(a,id){
 const item=gear[id]
 if(!item)return a
 return {armor:a.armor,charm:a.charm,elos:a.elos,hammer:a.hammer,runes:a.runes,claims:a.claims,[item.slot]:id}
}

// Simula a melhoria sem chamar o gravador da partida.
export function upgradePreview(a,id){
 const item=forge.find(f=>f.id===id)
 if(!item)return null
 const level=a[id],cost=item.cost[level-1]
 if(!cost)return null
 const next=new Arsenal(a.save())
 next[id]++
 const stats=x=>({
  elos:['Dano dos Elos',Math.round(x.damage*100)+'%','Sequência',x.chain+' golpes'],
  hammer:['Dano do martelo',Math.round(x.hammerDamage*100)+'%','Ruptura',x.hammer===3?'Dupla':'Simples'],
  ash:['Alcance',x.reach+' m'],
  rage:['Duração',x.seconds+' s']
 })[id]
 const before=stats(a),after=stats(next)
 const rows=[]
 for(let i=0;i<before.length;i+=2)rows.push([before[i],before[i+1],after[i+1]])
 return {level,cost,balance:a.coins-cost,rows}
}
