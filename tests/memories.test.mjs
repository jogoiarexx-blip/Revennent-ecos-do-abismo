import {test} from 'node:test'
import assert from 'node:assert/strict'
import {memories,seals} from '../js/game/memories.js'
import {objects} from '../js/game/breakables.js'
import {Arsenal} from '../js/game/arsenal.js'
import {Game} from '../js/game/game.js'
import {chapterOf} from '../js/game/atlas.js'
test('Cada objeto tem uma memória ou um selo. Todos os capítulos têm ambos.',()=>{
 assert.equal(memories.size,18)
 assert.equal(seals.size,12)
 assert.equal(new Set([...memories.values()].map(n=>n.story)).size,18)
 for(const o of objects)assert.notEqual(memories.has(o.key),seals.has(o.key))
 for(const group of [memories,seals]){
  const chapters=new Set(objects.filter(o=>group.has(o.key)).map(o=>chapterOf(o.stage)))
  assert.equal(chapters.size,6)
 }
})
test('O terceiro selo aumenta o limite e a vida uma vez. Um save anterior recupera os achados.',()=>{
 const a=new Arsenal({coins:30,claims:['ruin-cais','ruin-cais','ruin-praca-leste','ruin-sal-oeste','ruin-inexistente']})
 assert.deepEqual(a.collection,{notes:1,vigor:2})
 const g=new Game({arsenal:a})
 g.p.hp=67
 const item=objects.find(o=>o.key==='ruin-mercado-oeste')
 for(let i=0;i<2;i++)g.reward(item.key,item.value,null,item)
 assert.equal(g.hpmax,110)
 assert.equal(g.p.hp,77)
 assert.equal(a.coins,30+item.value)
 for(const o of objects)g.reward(o.key,o.value,null,o)
 const copy=new Arsenal(JSON.parse(JSON.stringify(a.save())))
 assert.deepEqual(copy.collection,{notes:18,vigor:12})
 assert.equal(copy.bonusLife,40)
 assert.equal(new Game({arsenal:copy}).hpmax,140)
})
