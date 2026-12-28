import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../js/game/game.js'
import {Arsenal} from '../js/game/arsenal.js'
import {Records} from '../js/game/feats.js'
import {setRune,evolve,upgraded} from '../js/game/runes.js'
import {element} from '../js/game/elements.js'
import {inflict,overload} from '../js/game/affinity.js'
import {ElementPractice} from '../js/game/practice.js'

function load(coins=40){
 return new Arsenal({coins,elos:2,hammer:2,runes:{elos:'storm',hammer:'coal'}})
}
test('Evolução permanente, saldo e troca sem nova cobrança',()=>{
 const a=load()
 assert.equal(evolve(load(39),'storm'),false)
 assert.equal(evolve(a,'dawn'),false)
 assert.equal(evolve(a,'storm'),true)
 assert.equal(a.coins,0)
 const b=new Arsenal(a.save())
 assert.ok(upgraded(b,'storm'))
 b.coins=40
 assert.equal(evolve(b,'storm'),false)
 assert.equal(b.coins,40)
 assert.ok(setRune(b,'storm'))
 assert.ok(setRune(b,'storm'))
 assert.ok(upgraded(b,'storm'))
 assert.equal(evolve(b,'coal'),true)
 const g=new Game({arsenal:b})
 g.spawn(0,0,6)
 const f=g.foes[0]
 inflict(g,f,false)
 assert.equal(f.status.duration,3)
 inflict(g,f,true)
 assert.equal(f.status.damage,8)
})
test('As duas runas de alcance evoluem sem alterar os perfis básicos',()=>{
 const a=load(150)
 for(const id of ['tide','dawn']){
  assert.ok(setRune(a,id,true))
  assert.ok(evolve(a,id))
 }
 assert.equal(a.coins,0)
 assert.equal(element('elos',2,'tide',a).radius,6.5)
 assert.ok(Math.abs(element('hammer',3,'dawn',a).radius-6.8)<1e-9)
 assert.equal(element('hammer',3,'dawn',load()).radius,6.2)
})
test('Sobrecarga respeita alcance, imunidade, finalização e pagamento único',()=>{
 const arsenal=load(),records=new Records(arsenal),g=new Game({arsenal,records})
 for(const x of [0,1,2,3.21,3,2.5])g.spawn(0,x,5)
 const [a,b,c,d,e,f]=g.foes
 inflict(g,a,false);inflict(g,b,true)
 c.hp=2;e.phase=1;g.p.action={finish:f}
 assert.ok(overload(g,[a,b]))
 assert.deepEqual(g.foes.map(o=>o.hp),[44,44,0,66,66,66])
 assert.equal(records.totals.kills,1)
 assert.equal(records.totals.hits,0)
 assert.equal(arsenal.coins,50)
})
test('Carga exige elemento oposto e as duas runas, combo exige estado ativo',()=>{
 const g=new Game({arsenal:load()})
 g.spawn(0,0,5)
 const f=g.foes[0]
 assert.ok(!overload(g,[f]))
 inflict(g,f,false)
 assert.ok(!overload(g,[f],false))
 setRune(g.arsenal,'storm')
 assert.ok(!overload(g,[f],true))
 setRune(g.arsenal,'storm')
 assert.ok(overload(g,[f],true))
 assert.equal(f.hp,44)
})
for(const round of [0,1])test('Treino de '+(round?'fogo':'raio')+' gera uma explosão por combo',()=>{
 const effects=[]
 const g=new ElementPractice(round,true,(id,v)=>{if(id==='fx'&&v.kind==='overload')effects.push(v)})
 for(let i=0;i<242;i++)g.step(1/60,{})
 assert.equal(effects.length,1)
 assert.equal(g.arsenal.coins,0)
})

test('Ao combinar elementos na carga, o segundo toque não duplica a explosão',()=>{
 const effects=[]
 const g=new Game({arsenal:load()},(id,v)=>{if(id==='fx'&&v.kind==='overload')effects.push(v)})
 g.spawn(0,0,g.p.s+1.6)
 const f=g.foes[0]
 f.hp=f.max=500
 inflict(g,f,true)
 for(let i=0;i<80;i++)g.hero(1/60,{press:{heavy:!i},heavy:i<70})
 assert.ok(g.p.aftershock.discharged)
 for(let i=0;i<80;i++)g.hero(1/60,{press:{heavy:!i},heavy:!i})
 assert.equal(effects.length,1)
})
