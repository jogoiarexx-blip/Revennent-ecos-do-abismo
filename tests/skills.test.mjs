import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../js/game/game.js'
import {Forge} from '../js/game/forge.js'
import {Archive} from '../js/game/archive.js'
import {Arsenal,forge} from '../js/game/arsenal.js'
import {paths,skillPlan} from '../js/game/skills.js'

const full={hammer:true,counter:true}
const skills=paths.flatMap(path=>path.steps.map(s=>s.id))
test('O arsenal antigo abre com os itens e níveis intactos e sem gastos automáticos',()=>{
 const a=new Arsenal({coins:30,elos:3,owned:['shell'],armor:'shell',claims:['boss-5']})
 assert.equal(a.skills.size,0)
 assert.equal(a.coins,30)
 assert.equal(a.elos,3)
 assert.equal(a.armor,'shell')
 assert.ok(!a.credit('boss-5',200))
 assert.equal(skillPlan(a,'sky',{}).state,'ready')
 assert.equal(a.coins,30)
 assert.ok(a.learn('sky',{}))
 assert.equal(a.coins,10)
 assert.equal(skillPlan(a,'sweep',{}).state,'short')
 assert.ok(!a.learn('sweep',{}))
 assert.equal(a.coins,10)
})
test('As trilhas conferem equipamento, ordem e saldo antes de gravar uma única vez',()=>{
 const writes=[],a=new Arsenal({coins:1000},s=>writes.push(s))
 for(const bad of ['invalid','reprise','sweep','sentence','resonance','emberFlow'])assert.ok(!a.learn(bad,{}))
 assert.equal(writes.length,0)
 for(const id of skills){
  assert.ok(a.learn(id,full))
  assert.ok(!a.learn(id,full))
 }
 assert.equal(writes.length,9)
 const b=new Arsenal(JSON.parse(JSON.stringify(writes.at(-1))))
 assert.deepEqual([...b.skills],skills)
 assert.equal(b.coins,250)
 assert.ok(b.upgrade('elos'))
 assert.equal(b.coins,190)
 assert.equal(new Arsenal({skills:['quake','constructor','sweep']}).skills.size,0)
})
test('Os seis chefes, desvios e arenas cobrem Forja e habilidades sem repetir créditos',()=>{
 const a=new Arsenal()
 a.restorePortions({cp:5},{cp:11})
 const chests=300,bosses=1200,fortress=220
 const total=forge.reduce((sum,f)=>sum+f.cost.reduce((x,y)=>x+y,0),0)+paths.flatMap(p=>p.steps).reduce((sum,s)=>sum+s.cost,0)
 assert.ok(a.coins+chests+bosses+fortress>=total)
})
test('Corte celeste, Ressaca e Revide alteram só o movimento correspondente',()=>{
 for(const [move,press,props,factor] of [
  ['sky','light',{y:1},1.25],['sweep','heavy',{lights:2,chainTime:.6},1.25],
  ['riposte','light',{riposte:.35},1.3],[undefined,'light',{},1]
 ]){
  const damage=[[],skills].map(list=>{
   const g=new Game({arsenal:new Arsenal({skills:list})})
   Object.assign(g.p,props)
   g.hero(1/60,{press:{[press]:true}})
   assert.equal(g.p.action.move,move)
   return g.p.action.damage
  })
  assert.equal(damage[1],damage[0]*factor)
 }
})
for(const Chapter of [Forge,Archive])test(Chapter.name+' • impacto, onda e essência do martelo sem acertos em dobro',()=>{
 const g=new Chapter({save:{cp:Chapter===Forge?14:18},arsenal:new Arsenal({skills})})
 const p=g.p
 p.action={type:'heavy',hammer:true};p.mana=10
 g.foes=[]
 for(const d of [1,3,5])g.spawn(0,0,p.s+d)
 const [near,edge,far]=g.foes
 near.hp=20
 g.strike(p,'heavy',10)
 assert.equal(near.hp,8)
 assert.equal(edge.hp,edge.max-22)
 assert.equal(far.hp,far.max)
 assert.equal(p.mana,24)
 const echo=g.e.ghost={...p}
 g.strike(echo,'heavy',4,true)
 assert.equal(edge.hp,edge.max-22)
 assert.equal(p.mana,24)
})
test('Projeção com Prisma, espera de 9 s, cura limitada e enigma gratuito',()=>{
 const a=new Arsenal({skills,owned:['prism']})
 assert.equal(a.echo,.5)
 a.wear('prism')
 assert.equal(a.echo,.95)
 const g=new Game({arsenal:a,save:{cp:3}})
 g.e.frames=[{...g.p}]
 g.echo()
 assert.equal(g.e.cd,9)
 g.p.hp=98
 g.wound(g.foes[0],8,g.e.ghost)
 assert.equal(g.p.hp,100)
 g.stage=2;g.e={frames:[{...g.p}]}
 g.echo()
 assert.equal(g.e.cd,0)
})
test('Coletas consecutivas somam no painel e cada prêmio dispara um único efeito',()=>{
 const prizes=[]
 const g=new Game({},(id,fx)=>{if(id==='fx'&&fx.other?.fragments)prizes.push(fx.other.fragments)})
 for(const k of ['a','b','a'])g.reward(k,20,null,g.p)
 assert.equal(g.arsenal.coins,40)
 assert.equal(g.lastDrop.total,40)
 assert.deepEqual(prizes,[20,20])
 g.time+=1;g.reward('c',30,null,g.p)
 assert.equal(g.lastDrop.total,30)
})
