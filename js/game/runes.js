// Um encaixe por arma. As compras usam o mesmo registro persistente dos troféus.
export const runes=[
 {id:'storm',weapon:'elos',name:'Tormenta',detail:'+0,6 s de eletrificação',cost:0,color:'#be9bff'},
 {id:'tide',weapon:'elos',name:'Maré Alta',detail:'+1,2 m por salto do raio',cost:35,color:'#59efca'},
 {id:'coal',weapon:'hammer',name:'Carvão Vivo',detail:'+2 de dano por segundo de queimadura',cost:0,color:'#ff785b'},
 {id:'dawn',weapon:'hammer',name:'Aurora',detail:'+1 m no raio da Brasa Sísmica',cost:35,color:'#ffdf75'}
]
export function runeState(a,r){
 if(a[r.weapon]<2)return 'locked'
 if(r.cost&&!a.claims.has('rune-'+r.id))return a.coins>=r.cost?'buy':'short'
 return a.runes[r.weapon]===r.id?'active':'owned'
}
export function restoreRunes(a,saved){
 const slots={elos:'',hammer:''}
 for(const r of runes)if(saved?.[r.weapon]===r.id&&a[r.weapon]>=2&&(!r.cost||a.claims.has('rune-'+r.id)))slots[r.weapon]=r.id
 return slots
}
export function setRune(a,id,buy=false){
 const r=runes.find(o=>o.id===id)
 if(!r)return false
 const state=runeState(a,r)
 if(state==='locked'||state==='short'||buy!==(state==='buy'))return false
 if(buy){
  a.coins-=r.cost
  a.claims.add('rune-'+id)
 }
 a.runes[r.weapon]=state==='active'?'':id
 a.write(a.save())
 return true
}

export const upgradeCost=40
export const improved={
 storm:'+1 s de eletrificação',tide:'+2 m por salto do raio',
 coal:'+4 de dano por segundo de queimadura',dawn:'+1,6 m no raio da Brasa Sísmica'
}
export function upgraded(a,id){
 return !!id&&!!a?.claims?.has('rune-II-'+id)
}
export function evolve(a,id){
 const r=runes.find(o=>o.id===id)
 if(!r||runeState(a,r)!=='active'||upgraded(a,id)||a.coins<upgradeCost)return false
 a.coins-=upgradeCost
 a.claims.add('rune-II-'+id)
 a.write(a.save())
 return true
}
