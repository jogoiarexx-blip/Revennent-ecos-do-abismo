import test from 'node:test'
import assert from 'node:assert/strict'
import {bossStatus,chapterNumber,skillStatus,stickAxes} from '../js/hud.js'

test('capítulos incluem a saída após o Leviatã',()=>{
 assert.deepEqual([0,6,12,18,24].map(chapterNumber),['I','II','III','IV','IV'])
})
for(const [flag,type,warning] of [['port','punho','Punho'],['tree','lança','Lança'],['glass','bite','Mordida'],['smith','drop','Queda']]){
 test('aviso e preparação de '+type,()=>{
  const boss={[flag]:true,type,hp:30,max:120,phase:2,t:.5,period:1,state:'wind'}
  const s=bossStatus({boss})
  assert.ok(s.text.startsWith(warning))
  assert.equal(s.phase,'Fase II')
  assert.equal(s.progress,.5)
  assert.equal(s.hp,.25)
  assert.equal(s.state,'danger')
  boss.open=.4
  assert.equal(bossStatus({boss}).state,'open')
 })
}
test('travessia tem prioridade sobre a corrente',()=>{
 const boss={state:'chain',t:3,phase:1,glass:true}
 assert.match(bossStatus({boss}).text,/corrente/)
 assert.equal(bossStatus({boss,crossing:5}).progress,.25)
})
test('Pulso gratuito perto do braseiro e Véu gratuito nos enigmas',()=>{
 const g={p:{mana:0,x:0,s:0},e:{},torch:true,fireTarget:{x:4.25,s:0}}
 assert.equal(skillStatus(g).ash,'30')
 assert.equal(skillStatus(g).veil,'35')
 g.fireTarget.x=4
 assert.equal(skillStatus(g).ash,'')
 for(const stage of [19,21])assert.equal(skillStatus({...g,stage}).veil,'')
 assert.equal(skillStatus({...g,crossing:4}).veil,'')
})
test('recargas e gravação do Eco',()=>{
 const g={p:{mana:100,ash:.21,dodge:.1},e:{rec:true},veilTime:1.1}
 assert.deepEqual(skillStatus(g),{ash:'0,3',veil:'1,1',echo:'●',dodge:'0,1'})
})
test('analógico neutraliza o centro e limita o deslocamento diagonal',()=>{
 assert.deepEqual(stickAxes(3,4,50),{x:0,s:0})
 const {x,s}=stickAxes(70,-70,50)
 assert.ok(x===s&&Math.abs(Math.hypot(x,s)-1)<1e-8)
})
