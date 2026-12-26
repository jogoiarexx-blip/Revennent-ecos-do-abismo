// O saldo é o mesmo da Forja. A ordem de cada trilha define os requisitos.
export const paths=[
 {id:'elos',name:'Elos',steps:[
  {id:'sky',name:'Corte celeste',icon:'jump',cost:20,detail:'O Corte aéreo causa mais 25% de dano. Salte e use o ataque leve.'},
  {id:'sweep',name:'Ressaca',icon:'turn',cost:70,detail:'A Maré circular causa mais 25% de dano. Use dois ataques leves e um pesado.'},
  {id:'riposte',name:'Revide',icon:'guard',cost:120,detail:'A Resposta do Eco causa mais 30% de dano. Após aparar, solte a defesa e use o golpe leve.'}
 ]},
 {id:'hammer',name:'Martelo',steps:[
  {id:'emberFlow',name:'Brasa viva',icon:'ashRune',cost:60,detail:'Cada inimigo atingido diretamente pelo martelo de Iram devolve mais 6 de essência.'},
  {id:'sentence',name:'Sentença',icon:'heavy',cost:100,detail:'O martelo causa mais 20% de dano direto a alvos com 35% de vida ou menos.'},
  {id:'quake',name:'Abalo',icon:'forge',cost:140,detail:'O golpe do martelo de Iram gera uma onda de 3,8 m que causa 22 de dano a inimigos comuns fora do impacto direto.'}
 ]},
 {id:'echo',name:'Eco',steps:[
  {id:'resonance',name:'Sintonia',icon:'sigil',cost:40,detail:'O Eco repete 50% do dano gravado. Com o Prisma dos Nomes, repete 95%. Se Iram e o Eco acertarem o mesmo alvo em até 0,28 s, o segundo golpe ganha 35%.'},
  {id:'reprise',name:'Retorno',icon:'turn',cost:80,detail:'A recarga da projeção cai de 12 para 9 segundos. Nos enigmas, a projeção continua gratuita.'},
  {id:'siphon',name:'Vínculo vital',icon:'fragment',cost:120,detail:'Cada alvo ferido pela projeção recupera 5 de vida para Iram, até o limite de vida.'}
 ]}
]

export function restoreSkills(saved){
 const learned=new Set()
 if(Array.isArray(saved))for(const path of paths)for(const step of path.steps){
  if(!saved.includes(step.id))break
  learned.add(step.id)
 }
 return learned
}

export function skillPlan(a,id,game){
 for(const path of paths){
  const i=path.steps.findIndex(s=>s.id===id)
  if(i<0)continue
  const skill=path.steps[i],prior=path.steps[i-1]
  let reason='',state='ready'
  if(a.skills.has(id)){reason='Habilidade aprendida.';state='owned'}
  else if(path.id==='hammer'&&!game?.hammer&&!a.claims.has('limiar')){
   reason='Obtenha o Martelo do Limiar nas Forjas.';state='locked'
  }else if(path.id==='echo'&&!game?.counter){
   reason='Desperte o Eco no Depósito de Sal ou entre nos Jardins.';state='locked'
  }else if(prior&&!a.skills.has(prior.id)){
   reason='Aprenda '+prior.name+' primeiro.';state='locked'
  }else if(a.coins<skill.cost){
   const missing=skill.cost-a.coins
   reason=missing===1?'Falta 1 fragmento.':'Faltam '+missing+' fragmentos.'
   state='short'
  }
  return {path,skill,reason,state}
 }
 return null
}
