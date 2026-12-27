import {affinity} from './affinity.js'

export const entries=[
 ['Guarda de Namar','Porto de Namar','blade','Espere o corte, apare e responda com um ataque leve. De longe, ele pode evitar a carga pesada.'],
 ['Sentinela','Porto de Namar','guard','O escudo detém golpes leves pela frente. Use um pesado ou contorne a guarda.'],
 ['Mastim de Sal','Jardins Funerários','dash','Saia da linha do salto e puna a aterrissagem. Mantenha o resto da matilha à vista.'],
 ['Cantor Vazio','Porto de Namar','sigil','Desvie do disparo de lado. Use o Elo para encurtar a distância antes da próxima nota.'],
 ['Escaravelho','Forjas do Abismo','jump','Deixe o salto passar e ataque durante a recuperação. Aproxime os alvos para encadear o raio.'],
 ['Carcereiro','Forjas do Abismo','heavy','Quebre as placas com o Martelo antes de usar os Elos. Esquive da esmagada.'],
 ['Asa Fendida','Arquivo Inferior','hook','Use o Elo para derrubar a criatura. Acerte o Martelo antes que ela volte a mergulhar.'],
 ['Guarda Rubra','Fortaleza do Abismo','outfit','Desvie da lança e ataque pelo flanco. Golpes leves de frente perdem força.'],
 ['Tecelã do Eclipse','Fortaleza do Abismo','eye','Interrompa a conjuração com o Elo. Aproxime-se para acertar a Coroa de Fogo.']
].map(([name,region,icon,tip],kind)=>({
 name,region,icon,tip,kind,stat:'enemy'+kind,key:'bestiary-'+kind,prize:10,
 weakness:['fogo','','raio'][1+affinity({kind},false)]
}))
export function known(r,e){
 return r.totals[e.stat]>0||r.arsenal.claims.has(e.key)
}
export function pending(r){
 return entries.filter(e=>r.totals[e.stat]>0&&!r.arsenal.claims.has(e.key)).length
}
export function redeem(r,kind){
 const e=entries[kind]
 return e&&r.totals[e.stat]>0&&r.arsenal.credit(e.key,e.prize)?e.prize:0
}
