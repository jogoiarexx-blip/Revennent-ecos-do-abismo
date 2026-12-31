// Apenas a bênção e o selo do Porto atravessam os capítulos.
const entries={garden:6,forge:12,archive:18,fortress:25,heart:30}
export function nextChapter(name,carry,previous){
 const from=carry??previous
 return {[name]:true,cp:entries[name],gift:from?.gift==='vida'?'vida':'forca',seal:from?.seal===true}
}
export function difficulty(config){
 return config.easy?'História':config.abyss?'Abismo':'Guardião'
}
export function cycle(config){
 const current=difficulty(config)
 config.easy=current==='Abismo'
 config.abyss=current==='Guardião'
}
export function fighting(g){
 return !!g&&!g.done&&(!!g.boss||g.foes.some(f=>f.hp>0))
}
export function encounter(g){
 return [g.stage,g.stage===1&&g.sentry||g.stage===4&&g.rearguard?1:0,g.wing||0].join('/')
}
export class Attempts{
 key=''
 count=0
 lose(g){
  const key=encounter(g)
  this.count=this.key===key?this.count+1:1
  this.key=key
 }
 eligible(g){return this.count>=3&&this.key===encounter(g)}
}
