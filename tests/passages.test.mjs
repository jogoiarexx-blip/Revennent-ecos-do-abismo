import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Arsenal} from '../js/game/arsenal.js'
import {atlas,chapterOf} from '../js/game/atlas.js'
import {passage,recover} from '../js/game/revisit.js'
const paths=(slots,a)=>atlas(slots,a).flatMap(d=>d.stages.flatMap(s=>s.items.map(i=>i.visit).filter(v=>v?.target)))
test('Sete desvios de história, com recuperação sem alterar o checkpoint ou as outras escolhas',()=>{
 const slots=[5,11,17,24,29,39].map(cp=>({cp,gift:'vida',deaths:2,time:100}))
 const a=new Arsenal()
 const list=paths(slots,a)
 assert.deepEqual(list.map(o=>o.stage),[3,8,9,13,15,30,31])
 for(const c of list){
  const events=[],slot=slots[chapterOf(c.stage)],cp=slot.cp
  const g=passage(c,a,(id,val)=>{
   events.push(id)
   if(id==='recovered')assert.ok(recover(slot,val))
  })
  assert.equal(g.stage,c.stage)
  assert.equal(g.foes.length,0)
  assert.equal(g.returnPrompt,'')
  for(let i=0;i<26;i++)g.step(1/60,{x:Math.sign(c.target.x)})
  g.step(1/60,{press:c.stage===13?{heavy:true}:{act:true}})
  for(let i=0;i<90;i++)g.step(1/60,{})
  assert.equal(g.interact,'Voltar à jornada',c.id)
  g.step(1/60,{press:{act:true}})
  assert.equal(events.filter(e=>e==='recovered').length,1,c.id)
  assert.ok(events.includes('return'))
  assert.ok(!events.includes('save'))
  assert.deepEqual([slot.cp,slot.gift,slot.time,slot.deaths],[cp,'vida',100,2])
  assert.equal(recover({cp:26},c),false)
 }
 assert.equal(slots[5].relics,3)
 assert.equal(paths(slots,a).length,0)
 assert.equal(a.coins,160)
})
