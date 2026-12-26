import {test} from 'node:test'
import assert from 'node:assert/strict'
import {objects,nearby} from '../js/game/breakables.js'
import {revisit} from '../js/game/revisit.js'
import {atlas} from '../js/game/atlas.js'
import {Arsenal} from '../js/game/arsenal.js'
const available=(slots,a)=>atlas(slots,a).flatMap(c=>c.stages.flatMap(s=>s.items.map(i=>i.visit).filter(v=>v?.object)))
test('Os 30 objetos permitem retorno depois de passar de trecho, sem salvar a visita',()=>{
 const slots=[5,11,17,24,29,39].map(cp=>({cp})),a=new Arsenal(),initial=JSON.stringify(slots)
 const list=available(slots,a)
 assert.equal(list.length,objects.length)
 for(const point of list){
  const events=[],before=a.coins
  const g=revisit(point,a,k=>events.push(k))
  assert.deepEqual(nearby(g),[point.object])
  assert.equal(g.stage,point.stage)
  assert.equal(g.interact,'')
  assert.equal(g.foes.length,0)
  g.step(1/60,{press:{heavy:true}})
  for(let i=0;i<70;i++)g.step(1/60,{})
  assert.equal(a.coins,before+point.object.value,point.id)
  assert.equal(g.interact,'Voltar à jornada')
  g.step(1/60,{press:{act:true}})
  assert.ok(events.includes('return'))
  assert.ok(!events.includes('save'))
 }
 assert.equal(available(slots,a).length,0)
 assert.equal(JSON.stringify(slots),initial)
 assert.deepEqual(a.collection,{notes:18,vigor:12})
})
test('Sem acesso a objetos atuais ou futuros, mesmo com outros capítulos iniciados',()=>{
 const list=available([{cp:1},null,{cp:12}],new Arsenal())
 assert.deepEqual(list.map(v=>v.id),['ruin-cais'])
})
