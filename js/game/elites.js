// Os três troféus usam as mesmas chaves persistentes que os prêmios do arsenal.
export const elites=[
 {kind:0,key:'elite-farol',name:'Carrasco do Farol',place:'Santuário do farol',move:'Corte longo',warn:'Corte · Apare!',period:1.16,range:3.65,prize:25,trophy:'Lâmina de âmbar'},
 {kind:3,key:'elite-coro',name:'Voz do Luto',place:'Jardim dos Mastins',move:'Canto triplo',warn:'Três disparos!',period:1.48,spread:.34,prize:30,trophy:'Sino de jade'},
 {kind:1,key:'elite-vidro',name:'Sentinela de Vidro',place:'Vestíbulo partido',move:'Onda de vidro',warn:'Onda · Pule!',period:1.54,range:3.8,prize:35,trophy:'Escudo de cristal'}
]
export function promote(g,id){
 const f=g.foes.at(-1),elite=elites[id]
 if(g.stress||g.drill||g.visit||f?.kind!==elite.kind)return
 f.elite=elite
 f.hp=f.max=Math.round(f.max*1.25)
 f.rare=true
}
export function specialMove(f){
 return f.elite&&!f.restTurn?f.elite:null
}
export function beginAttack(f,move,period){
 f.mode='warn';f.t=f.period=period
 if(f.elite){
  f.specialMove=move
  f.restTurn=!!move
 }
}
export const shotSpeed=9,shotRadius=.83
export function volley(g,f){
 const spread=f.specialMove?.spread
 for(let i=spread?-1:0;i<=(spread?1:0);i++){
  const dir=f.dir+i*(spread||0)
  g.shots.push({x:f.x,s:f.s,y:1.2,vx:Math.sin(dir)*shotSpeed,vs:Math.cos(dir)*shotSpeed,life:2.3})
 }
}
export function trophy(g,f){
 const e=f.elite
 if(!e||g.visit||g.stress||g.drill||g.arsenal.claims.has(e.key))return
 g.reward(e.key,e.prize,null,f)
 g.emit('say','Troféu · '+e.trophy+' · +'+e.prize+' Ecos')
}
