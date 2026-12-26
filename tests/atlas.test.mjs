import {test} from 'node:test'
import assert from 'node:assert/strict'
import {atlas,chapterOf} from '../js/game/atlas.js'
import {atlasSheet} from '../js/atlas.js'
import {Arsenal,caches} from '../js/game/arsenal.js'
import {objects} from '../js/game/breakables.js'
import {areas,Game} from '../js/game/game.js'
import '../js/game/forge.js'
import '../js/game/fortress.js'
import '../js/game/heart.js'

test('Mapa • as 40 áreas aparecem uma vez, com 45 achados em seis capítulos',()=>{
 const data=atlas([],new Arsenal())
 const steps=data.flatMap(d=>d.stages)
 assert.equal(steps.length,40)
 assert.deepEqual(data.map(d=>d.total),[13,10,6,6,4,6])
 assert.deepEqual(data.map(d=>d.done),[0,0,0,0,0,0])
 assert.equal(chapterOf(undefined),-1)
 assert.ok(data.every(d=>!d.playing))
 assert.ok(steps.every((s,i)=>s.stage===i&&s.goal&&areas[i]&&!s.current&&!s.past))
 for(const [i,d] of data.entries())for(const s of d.stages)assert.equal(chapterOf(s.stage),i)
 const items=steps.flatMap(s=>s.items)
 assert.deepEqual(['chest','relic','object'].map(k=>items.filter(t=>t.kind===k).length),[4,11,30])
})

test('Mapa • distingue selos e cartas de cada capítulo sem escrever ou duplicar achados',()=>{
 const a=new Arsenal({owned:['shell','scales'],claims:['chest-shell','a-memory','moldes','ruin-cais','boss-5']},()=>assert.fail('alterou o arsenal'))
 const slots=[{cp:3,seal:true},{cp:9,letter:true},{cp:15,letter:true},{cp:22,record:true},null,{cp:31,relics:1}]
 const before=JSON.stringify([slots,a.save()])
 const data=atlas(slots,a)
 assert.deepEqual(data.map(c=>c.done),[4,1,1,1,0,1])
 assert.deepEqual(data.map(c=>c.boss),[true,false,false,false,false,false])
 assert.equal(JSON.stringify([slots,a.save()]),before)
 assert.equal(data[1].stages[2].items.find(o=>o.name==='Selo das raízes').done,false)
})

test('Mapa • aceita a coleção completa mesmo com baús já abertos em partidas antigas',()=>{
 const a=new Arsenal({owned:[...caches.map(c=>c.id),'ember','scales'],claims:objects.map(o=>o.key)})
 const data=atlas([{seal:true},{bloom:true,letter:true},{vigor:true,letter:true},{mark:true,record:true},{},{relics:3,cp:39,complete:true}],a)
 assert.ok(data.every(d=>d.done===d.total))
 assert.ok(data[5].stages.at(-1).past)
 const sheet=atlasSheet(data,5,39,'',true)
 assert.match(sheet,/45 \/ 45 achados/)
 assert.doesNotMatch(sheet,/data-visit|undefined|Embarque com Nara/)
})

test('Mapa • visitas apenas a desvios anteriores em aberto, nunca a um ponto futuro',()=>{
 const a=new Arsenal()
 const slots=[{cp:2},{cp:11},null,{cp:21}]
 const visits=()=>atlas(slots,a).flatMap(d=>d.stages.flatMap(s=>s.items.filter(o=>o.visit&&!o.visit.object&&!o.visit.target).map(o=>o.visit.id)))
 assert.deepEqual(visits(),['shell','leaves','prism','a-seal'])
 a.credit('chest-shell',70,'shell')
 a.credit('a-seal',80)
 slots[3].cp=22
 assert.deepEqual(visits(),['leaves','prism','a-memory'])
})

test('Mapa • posição atual tem prioridade e só a campanha oferece o botão Visitar',()=>{
 const g=new Game({save:{cp:2}})
 const data=atlas([{cp:0}],g.arsenal,g)
 assert.equal(data.filter(c=>c.playing).length,1)
 assert.ok(data[0].stages[2].current)
 assert.match(atlasSheet(data,0,undefined,'Puxe o contrapeso',true),/Puxe o contrapeso/)
 assert.match(atlasSheet(data,0,0,'',true),/data-visit="shell"/)
 assert.doesNotMatch(atlasSheet(data,0,0,'',false),/data-visit/)
 for(const [i,c] of data.entries())for(const s of c.stages){
  const html=atlasSheet(data,i,s.stage,'',true)
  assert.doesNotMatch(html,/undefined|NaN/)
  assert.ok(html.includes(areas[s.stage]))
 }
})
