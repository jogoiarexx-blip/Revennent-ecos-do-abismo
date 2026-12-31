import {seal as pier,channelKey} from './namar.js'
import {crypt,memory as orchard} from './garden.js'
import {seal as workshop,letter} from './forge.js'
import {secrets} from './heart.js'
import {memories} from './memories.js'
import {objects} from './breakables.js'
import {caches,gear} from './arsenal.js'
import {seal,memory} from './archive.js'

const paths=new Map([[2,[pier,'seal']],[8,[crypt,'bloom']],[9,[orchard,'letter']],[13,[workshop,'vigor']],[15,[letter,'letter']],[30,[secrets[0],'relics',1]],[31,[secrets[1],'relics',2]]])
const starts=[0,6,12,18,25,30,40]
const titles=['Porto de Namar','Jardins Funerários','Forjas do Abismo','Arquivo Inferior','Fortaleza do Abismo','Coração do Abismo']
export const bossClaims=['boss-5','boss-11','smith','leviathan','veyr','voice']
export const chapterOf=stage=>starts.findIndex((n,i)=>stage>=n&&stage<starts[i+1])
export const archives=[
 {...seal,stage:19,id:'a-seal',edge:9,name:'Sala sem nome',hint:'Use o Véu nas lentes e siga à esquerda.'},
 {...memory,stage:21,id:'a-memory',edge:11,name:'Observatório do Arquivo',hint:'Trave o contrapeso e siga à direita.'}
]
const goals=[
 'Siga em direção ao farol.','Derrote os devotos da praça.','Puxe o contrapeso e projete um Eco na placa.','Acione as comportas e suba até a casa de bombas.','Vença as duas ondas e escolha uma bênção no santuário.','Derrote o Vigia.',
 'Siga até a alameda.','Defenda a alameda dos cantores.','Receba o Pulso e acenda os braseiros.','Alinhe o emissor da cisterna.','Limpe o anel funerário.','Derrote a Mãe das Raízes e recupere o mapa.',
 'Atravesse a doca.','Solte os dois pesos e recolha o martelo.','Liberte a passagem da prisão.','Trave a válvula com a ajuda do Eco.','Atravesse as esteiras.','Derrote o Ferreiro e suba no elevador.',
 'Abra caminho até as lentes.','Desperte o Véu e alinhe as lentes.','Fale com Sira e vença os guardas.','Alinhe o prisma e trave o contrapeso.','Liberte Nara e abra a comporta.','Escape da onda.','Vença o Leviatã e alcance a saída.',
 'Desvie das lâminas na escada.','Vença as três guardas e desative os selos.','Passe pelas lâminas até o santuário.','Renove o juramento no altar.','Derrote Veyr.',
 'Ative o receptor e defenda a câmara.','Desligue os três condutos e libere a galeria.','Abra caminho pela ponte.','Desperte o núcleo.','Derrote a Voz.','Rompa o vínculo.','Passe pela esquerda.','Passe pela direita.','Atravesse pelo centro.','Embarque com Nara.'
]

// Progresso de exploração e ponto de controle são independentes.
// Ler o mapa não cria um jogo, não emite eventos e não grava no arsenal.
export function atlas(saves,a,live=null){
 const found=key=>a.claims.has(key)
 return titles.map((title,i)=>{
  const first=starts[i],end=starts[i+1],playing=chapterOf(live?.stage)===i
  const slot=(playing?live:saves[i])||{}
  const cp=playing?live.stage:slot.cp
  const stages=goals.slice(first,end).map((goal,j)=>{
   const stage=first+j
   return {stage,goal,current:stage===cp,past:stage<cp||stage===39&&!!slot.complete,items:[]}
  })
  function add(stage,kind,name,hint,done,visit){
   if(stage>=first&&stage<end)stages[stage-first].items.push({kind,name,hint,done:!!done,visit:!done&&cp>stage?visit:null})
  }
  function passage(stage,name,hint,done){
   const [target,field,bit]=paths.get(stage)
   add(stage,'relic',name,hint,done,{stage,id:'path-'+stage,name,target,field,bit})
  }
  for(const c of caches)add(c.stage,'chest',c.name,c.hint,a.owned.has(c.id)||found('chest-'+c.id),c)
  for(const [stage,key,hint] of [[3,'scales','Derrote a sentinela do mercado.'],[9,'ember','Derrote o cantor no jardim.']])
   add(stage,'relic',gear[key].name,hint,a.owned.has(key))
  passage(2,'Selo de vigor','Rompa a parede rachada à direita do depósito com um golpe pesado.',slot.seal)
  passage(8,'Selo das raízes','Entre na cripta à esquerda.',slot.bloom)
  passage(9,'Memória de Nara','Procure a passagem à direita da cisterna.',slot.letter)
  passage(13,'Selo da oficina','Golpeie o selo à esquerda com o martelo.',slot.vigor||found('forge-seal'))
  passage(15,'Carta de Nara','Explore a galeria à direita.',slot.letter||found('moldes'))
  for(const c of archives)add(c.stage,'relic',c.name,c.hint,found(c.id)||(c.stage===19?slot.mark:slot.record),c)
  passage(30,'Selo de Namar','Ative o receptor e procure à esquerda.',slot.relics&1)
  passage(31,'Lembrança do jardim','Após os condutos, procure à direita.',slot.relics&2)
  for(const o of objects){
   const label=(memories.has(o.key)?'Memória · ':'Selo de vigor · ')+(o.type==='vase'?'Vaso':'Caixa')
   add(o.stage,'object',label+(o.x<0?' à esquerda':' à direita'),o.key===channelKey?'Drene o canal e entre pela direita do mercado.':o.rare?'Raro · 18 Ecos':o.value+' Ecos',found(o.key),{id:o.key,stage:o.stage,name:label.replace(/ · $/,''),object:o})
  }
  const items=stages.flatMap(s=>s.items)
  const count=list=>list.filter(item=>item.done).length
  const stats=['chest','relic','object'].map(kind=>{
   const group=items.filter(item=>item.kind===kind)
   return {kind,total:group.length,done:count(group)}
  }).filter(t=>t.total)
  return {title,playing,cp,first,stages,stats,done:count(items),total:items.length,boss:found(bossClaims[i])||i===5&&!!slot.complete}
 })
}
