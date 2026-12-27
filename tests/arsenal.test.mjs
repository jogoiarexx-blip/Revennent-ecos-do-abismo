import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Arsenal,caches,pad,upgradePreview,forge} from '../js/game/arsenal.js'
import {Game,dist} from '../js/game/game.js'
import {Garden} from '../js/game/garden.js'
const step=(g,n,input={})=>{for(let i=0;i<n;i++)g.step(1/60,input)}
const press=(g,key)=>step(g,1,{press:{[key]:true}})
function walk(g,x,s){
 for(let i=0;i<360;i++){
  let l=dist(g.p,{x,s})
  if(l<.1)return
  step(g,1,{x:(x-g.p.x)/l,s:(s-g.p.s)/l})
 }
 assert.fail('Caminho bloqueado para '+x+', '+s+' a partir de '+g.p.x+', '+g.p.s)
}
const round=n=>Math.round(n*100)/100
for(let c of caches)test(c.name+' • desvio a pé, trava, recompensa e retorno',()=>{
 const Chapter=c.stage>=6?Garden:Game
 const g=new Chapter({save:{cp:c.stage,ring:c.stage===10}})
 let x=Math.sign(c.x)*(Math.abs(c.x)-1.6)
 if(c.s===6){
  step(g,42,{x:Math.sign(c.x)})
  assert.ok(Math.abs(g.p.x)>c.edge)
  walk(g,g.p.x,c.s)
 }else walk(g,0,c.s)
 if(c.id==='prism'){
  walk(g,x,c.s);press(g,'act');assert.equal(g.arsenal.coins,0)
  walk(g,pad.x,pad.s);press(g,'echo');step(g,123)
  walk(g,x,c.s);press(g,'echo');step(g,5);assert.ok(g.onPad)
 }else walk(g,x,c.s)
 if(c.id==='claw'){
  press(g,'act');press(g,'light');step(g,30);assert.equal(g.arsenal.coins,0);assert.equal(g.cracked,false)
  press(g,'heavy');step(g,45);assert.ok(g.cracked)
 }
 assert.match(g.interact,/Abrir baú/)
 press(g,'act');press(g,'act')
 assert.equal(g.arsenal.coins,c.reward)
 assert.ok(g.arsenal.owned.has(c.id))
 assert.ok(!g.sideAction)
 step(g,55,{s:1});assert.ok(Math.abs(g.p.s-c.s)<1.7)
 walk(g,0,c.s);assert.equal(g.stage,c.stage)
})
test('Visitas preservam o percurso, inclusive no anel já liberado',()=>{
 for(let c of caches){
  const C=c.stage>=6?Garden:Game
  const events=[]
  const g=new C({visit:true,save:{cp:c.stage,ring:c.stage===10}},id=>events.push(id))
  assert.equal(g.foes.length,0)
  step(g,150,{s:1});step(g,180,{x:Math.sign(c.x)})
  assert.ok(dist(g.p,c)<2.6)
  g.cracked=true
  if(c.id==='prism')g.e.ghost={...pad}
  g.act();assert.equal(g.interact,'Voltar à jornada');g.act()
  g.check()
  assert.ok(!events.includes('save'));assert.ok(events.includes('return'))
 }
})
test('Os fragmentos da V0.3 são retroativos e não duplicam ao recarregar',()=>{
 let port={cp:5},garden={cp:7},a=new Arsenal()
 a.restorePortions(port,garden)
 assert.equal(a.coins,180);assert.equal(a.armor,'scales')
 assert.equal(a.upgrade('elos'),true)
 const b=new Arsenal(JSON.parse(JSON.stringify(a.save())))
 b.restorePortions(port,garden)
 assert.equal(b.coins,120);assert.equal(b.elos,2)
 assert.equal(b.upgrade('elos'),false);assert.equal(b.upgrade('x'),false)
 assert.equal(b.wear('shell'),false)
 const g=new Garden({arsenal:b,save:garden});assert.equal(g.p.gear.armor,'scales')
 assert.deepEqual(port,{cp:5});assert.deepEqual(garden,{cp:7})
})
test('Inimigos, chefes, derrotas e modo treino não repetem recompensas',()=>{
 let data
 const arsenal=new Arsenal({},s=>{data=s})
 let g=new Game({arsenal,save:{cp:1}})
 g.wound(g.foes[0],200,g.p,true);g.hurt(g.foes[1],200)
 assert.equal(g.done,'dead');assert.equal(data.coins,10)
 let a=new Arsenal(data)
 for(let cp of [1,1,3,3,5,5,9,9,11,11]){
  const C=cp>=6?Garden:Game
  const run=new C({arsenal:a,save:{cp}})
  for(let f of [...run.foes,run.boss])if(f)run.wound(f,20000,run.p,true)
 }
 assert.ok(a.claims.has('elite-coro'))
 assert.equal(a.coins,20+70+32+200+96+200+30) // Um Sino de jade nas duas passagens
 assert.equal(a.armor,'scales');assert.equal(a.charm,'ember')
 const beforeTraining=a.coins
 let training=new Game({arsenal:a,stress:true})
 for(let f of training.foes)training.wound(f,200,training.p,true)
 assert.equal(a.coins,beforeTraining)
})
test('Os dois capítulos permitem comprar todos os níveis e obter um combo de cinco golpes',()=>{
 const a=new Arsenal()
 a.restorePortions({cp:5},{cp:11})
 for(let c of caches)a.credit(c.id,c.reward,c.id)
 for(let name of ['elos','elos','elos','rage','ash'])assert.equal(a.upgrade(name),true)
 for(let name of ['elos','rage','ash'])assert.equal(a.upgrade(name),false)
 const g=new Game({arsenal:a})
 let hits=[]
 for(let j=0;j<6;j++){
  press(g,'light');hits.push(round(g.p.action.damage));step(g,24)
 }
 assert.deepEqual(hits,[23.4,23.4,39,44.2,59.8,23.4])
 a.wear('claw');press(g,'heavy')
 assert.equal(round(g.p.action.damage),56.16)
 g.p.fury=100;press(g,'rage');assert.equal(g.p.rage,10)
})
test('Pulso aprimorado atinge o alvo a nove metros, respeita o limite e consome essência',()=>{
 for(let level of [1,2]){
  const g=new Garden({save:{cp:9},arsenal:new Arsenal({ash:level})})
  g.foes=[];g.spawn(0,0,g.p.s+9);g.spawn(0,0,g.p.s+10.5)
  press(g,'ash')
  assert.equal(g.foes[0].hp,level===2?24:66)
  assert.equal(g.foes[1].hp,66);assert.equal(g.p.mana,level===2?74:70) // O acerto devolve 4 de essência.
 }
})
test('Troca de armaduras e amuletos altera vida, essência, Fúria e dano do Eco',()=>{
 let a=new Arsenal({owned:['shell','leaves','scales','ember','prism']})
 let g=new Game({arsenal:a});a.wear('shell')
 g.hurt({},50,false);assert.equal(g.p.hp,59)
 a.wear('scales');g.p.mana=0;step(g,60);assert.equal(round(g.p.mana),7)
 a.wear('leaves');a.wear('ember');g.spawn(0,0,6)
 g.wound(g.foes[0],100,g.p);assert.equal(g.p.hp,74);assert.equal(g.p.fury,20)
 a.wear('prism');assert.equal(a.echo,.8);assert.equal(a.armor,'leaves')
 g.counter=true;press(g,'echo');press(g,'light');step(g,125);g.spawn(0,0,6)
 press(g,'echo');step(g,11);assert.equal(round(g.foes[0].hp),51.6)
 a.wear('prism');assert.equal(a.echo,.35)
})

for(const f of forge)test('Prévia sem débito e compra persistente • '+f.name,()=>{
 let writes=0,saved
 const a=new Arsenal({coins:1000,owned:['claw'],charm:'claw'},data=>{writes++;saved=data})
 for(const cost of f.cost){
  const old=a.save(),preview=upgradePreview(a,f.id)
  assert.deepEqual(a.save(),old)
  assert.equal(writes,old[f.id]-1)
  assert.equal(preview.cost,cost)
  assert.equal(preview.balance,old.coins-cost)
  assert.ok(a.upgrade(f.id))
  const loaded=new Arsenal(saved)
  assert.equal(loaded.coins,preview.balance)
  assert.equal(loaded.charm,'claw')
  assert.equal(loaded[f.id],preview.level+1)
  const expected={hammer:[Math.round(loaded.hammerDamage*100)+'%',loaded.hammer===3?'Dupla':'Simples'],elos:[Math.round(loaded.damage*100)+'%',loaded.chain+' golpes'],rage:[loaded.seconds+' s'],ash:[loaded.reach+' m']}
  assert.deepEqual(preview.rows.map(row=>row[2]),expected[f.id])
 }
 assert.equal(upgradePreview(a,f.id),null)
 assert.equal(writes,f.cost.length)
})
test('Saldo insuficiente não altera o arsenal',()=>{
 const a=new Arsenal({coins:59})
 assert.equal(upgradePreview(a,'elos').balance,-1)
 assert.equal(a.upgrade('elos'),false)
 assert.equal(a.coins,59)
 assert.equal(a.elos,1)
})

test('Experimentar as seis peças preserva equipamento, propriedade, saldo e gravação',async()=>{
 const {gear,fitting}=await import('../js/game/arsenal.js')
 const a=new Arsenal({coins:70,owned:['shell','prism'],armor:'shell',charm:'prism',hammer:3},()=>assert.fail('gravou a prévia'))
 const before=a.save()
 for(const id in gear){
  const view=fitting(a,id)
  assert.equal(view[gear[id].slot],id)
  assert.equal(view.armor,gear[id].slot==='armor'?id:'shell')
  assert.equal(view.charm,gear[id].slot==='charm'?id:'prism')
  assert.equal(view.hammer,3)
  if(!a.owned.has(id))assert.equal(a.wear(id),false)
 }
 assert.deepEqual(a.save(),before)
})
