import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Arsenal} from '../js/game/arsenal.js'
import {Practice} from '../js/game/practice.js'
import {paths} from '../js/game/skills.js'

const dt=1/60
const results={
 sky:'36 de dano',sweep:'66 de dano',riposte:'50 de dano',
 emberFlow:'+10 de essência no golpe',sentence:'106 de dano',quake:'Onda · 22 de dano',
 resonance:'Eco · 9 de dano',reprise:'Recarga · 9 s',siphon:'+5 de vida'
}
for(const {steps} of paths)for(const {id,name} of steps)test('Treino • '+name+' sem gastar, salvar ou liberar itens',()=>{
 const a=new Arsenal({coins:5,claims:['boss-5']},()=>assert.fail('gravou na campanha'))
 const initial=a.save(),events=[]
 const g=new Practice(a,id,true,(type,val)=>events.push([type,val]))
 assert.notEqual(g.arsenal,a)
 assert.equal(g.foes.length,id==='quake'?2:1)
 for(let n=0;n<320&&!g.finished;n++)g.step(dt,{x:1,press:{dodge:true}})
 assert.ok(g.finished)
 assert.equal(g.result,results[id])
 assert.ok(events.some(([type,fx])=>type==='fx'&&fx.kind==='hit'))
 assert.ok(events.every(([type])=>['fx','sound','move'].includes(type)))
 assert.deepEqual(a.save(),initial)
 assert.equal(g.done,'')
})
test('Treino • a prática manual exige o golpe correto e permite repetir',()=>{
 const g=new Practice(new Arsenal(),'sky',false)
 for(let i=0;i<300;i++)g.step(dt,{press:{light:i%35===0}})
 assert.equal(g.result,'')
 assert.ok(!g.finished)
 assert.equal(g.instructions('pad')[1],'A → X no ar')
 assert.equal(g.instructions('touch')[1],'Salto → Espada no ar')
 g.step(dt,{press:{jump:true}})
 for(let i=0;i<40;i++)g.step(dt,{press:{light:i===12}})
 assert.equal(g.result,results.sky)
 assert.equal(g.foes[0].hp,g.foes[0].max)
})
test('Treino • projeção com Prisma e equipamento da partida sem perder as outras trilhas',()=>{
 const a=new Arsenal({skills:['sky','sweep'],owned:['prism'],charm:'prism'})
 const g=new Practice(a,'resonance',false)
 for(let i=0;i<165;i++)g.step(dt,{press:{echo:i===0||i===123,light:i===12}})
 assert.equal(g.result,'Eco · 17 de dano')
 assert.deepEqual([...a.skills],['sky','sweep'])
 assert.equal(a.echo,.8)
})
test('Treino • não conclui Abalo com o alvo secundário fora do alcance',()=>{
 const g=new Practice(new Arsenal(),'quake',false)
 g.foes[1].x=-6
 for(let i=0;i<100;i++)g.step(dt,{press:{heavy:i===0}})
 assert.equal(g.result,'')
})
