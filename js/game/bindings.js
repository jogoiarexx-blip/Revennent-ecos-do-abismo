export const defaults={KeyV:'veil',KeyR:'ash',KeyC:'rage',KeyJ:'light',KeyK:'heavy',KeyF:'pull',KeyE:'act',KeyQ:'guard',Space:'jump',KeyT:'echo',ShiftLeft:'dodge',ShiftRight:'dodge',KeyW:'up',KeyS:'down',KeyD:'right',KeyA:'left',ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right'}
export const actions={up:'Avançar',down:'Recuar',left:'Esquerda',right:'Direita',light:'Ataque leve',heavy:'Ataque pesado',guard:'Defesa',dodge:'Esquiva',jump:'Salto',pull:'Elo',echo:'Eco',act:'Interagir',ash:'Pulso',rage:'Fúria',veil:'Véu'}
export const valid=code=>typeof code==='string'&&/^(Key[A-FJ-LNOQ-Z]|Digit[0-9]|Space|ShiftLeft)$/.test(code)
export function restore(saved){
 const map={...defaults},used=new Set()
 for(const action of Object.keys(actions)){
  const code=saved?.[action]
  if(!valid(code)||used.has(code))return {...defaults}
  used.add(code)
 }
 for(const k of Object.keys(map))if(valid(k))delete map[k]
 for(const action of Object.keys(actions))map[saved[action]]=action
 return map
}
export const layout=map=>Object.fromEntries(Object.entries(map).filter(([k])=>valid(k)).map(([k,v])=>[v,k]))
export function bind(map,action,code){
 if(!valid(code)||!Object.hasOwn(actions,action))return map
 const saved=layout(map)
 if(map[code])saved[map[code]]=saved[action]
 saved[action]=code
 return restore(saved)
}
export const pretty=k=>k==='Space'?'Espaço':k==='ShiftLeft'?'Shift':k.replace(/^(Key|Digit)/,'')
