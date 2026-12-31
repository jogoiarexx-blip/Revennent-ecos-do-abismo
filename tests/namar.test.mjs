import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game,west,east,brake} from '../js/game/game.js'
const tick=g=>g.step(1/60,{})
const enter=save=>new Game({save})
test('A praça salva a segunda onda sem repetir as recompensas dos devotos',()=>{
 const g=enter({cp:1})
 assert.deepEqual(g.foes.map(f=>f.kind),[0,0])
 for(const f of g.foes)g.wound(f,500,g.p,true)
 tick(g)
 assert.equal(g.ready,false)
 assert.equal(g.foes.length,1)
 const save=g.save(),h=new Game({save,arsenal:g.arsenal})
 assert.equal(h.foes[0].kind,1)
 assert.equal(h.foes[0].ix,2)
 h.wound(h.foes[0],500,h.p,true);tick(h)
 assert.equal(h.arsenal.coins,60)
 const again=new Game({save,arsenal:g.arsenal})
 again.wound(again.foes[0],500,again.p,true);tick(again)
 assert.equal(again.arsenal.coins,60)
 const cleared=enter(h.save())
 assert.equal(cleared.ready,true)
 assert.equal(cleared.foes.length,0)
 cleared.p.s=28;tick(cleared)
 assert.equal(cleared.stage,2)
})
test('O cantor avisa, dispara e deixa o Mercado sem projéteis após a vitória',()=>{
 const g=enter({cp:3})
 const f=g.foes.find(x=>x.kind===3)
 assert.ok(f)
 assert.equal(g.foes.filter(x=>x.kind===0).length,3)
 g.foes=[f];g.p.s=60;g.p.x=f.x;f.wait=0
 tick(g)
 assert.equal(f.mode,'warn')
 assert.equal(g.shots.length,0)
 for(let i=0;i<70;i++)tick(g)
 assert.equal(g.shots.length,1)
 g.wound(f,500,g.p,true);tick(g)
 assert.equal(g.shots.length,0)
 assert.equal(g.marketClear,true)
 assert.equal(new Game({stress:true}).foes.length,8)
})
test('A alavanca cancela o Eco e preserva o selo e a arena já vencida',()=>{
 const g=enter({cp:3,marketClear:true,west:true,seal:true})
 Object.assign(g.p,west);g.e={ghost:{...brake},cd:2}
 assert.equal(g.interact,'Reiniciar comportas')
 g.act()
 assert.deepEqual(g.e,{cd:0})
 const h=enter(g.save())
 assert.equal(h.west,false)
 assert.ok(h.seal&&h.marketClear&&!h.foes.length)
 Object.assign(h.p,west);h.act()
 h.e={ghost:{...brake},cd:0};h.p.pull=0;Object.assign(h.p,east);h.act()
 assert.equal(h.east,true)
 Object.assign(h.p,west)
 assert.notEqual(h.interact,'Reiniciar comportas')
})

import {portArea,channelKey} from '../js/game/namar.js'
import {nearby} from '../js/game/breakables.js'
import {Arsenal} from '../js/game/arsenal.js'
function route(save){
 const saves=[]
 const g=new Game({save},(id,data)=>{if(id==='save')saves.push(structuredClone(data))})
 const press=key=>g.step(1/60,{press:{[key]:true}})
 function walk(x,s){
  for(let i=0;i<450;i++){
   const dx=x-g.p.x,ds=s-g.p.s,l=Math.hypot(dx,ds)
   if(l<.11)return
   g.step(1/60,{x:dx/l,s:ds/l})
  }
  assert.fail('Caminho bloqueado em '+g.p.x+', '+g.p.s+' rumo a '+x+', '+s)
 }
 return {g,walk,press,saves}
}
const drained={cp:3,marketClear:true,west:true,east:true}
test('Porão • a parede resiste de costas e a golpes leves, e o contrapeso persiste',()=>{
 const {g,press,walk,saves}=route({cp:2})
 walk(0,33);press('act')
 assert.equal(enter(saves.at(-1)).counter,true)
 walk(6,39)
 g.p.dir=-Math.PI/2;g.strike(g.p,'heavy',36)
 g.p.dir=Math.PI/2;g.strike(g.p,'light',18)
 for(let i=0;i<30;i++)g.step(1/60,{x:1})
 assert.ok(g.p.x<7&&!g.cellar)
 press('heavy');for(let i=0;i<50;i++)tick(g)
 assert.ok(enter(saves.at(-1)).cellar)
 walk(12,39);walk(14,41);press('act');press('act')
 assert.equal(g.hpmax,110)
 assert.equal(portArea(g),'Porão de sal')
 assert.equal(enter(saves.at(-1)).hpmax,110)
})
test('Canal • a água bloqueia a passagem e a caixa até as duas comportas abrirem',()=>{
 for(const west of [false,true]){
  const {g,walk}=route({cp:3,marketClear:true,west})
  walk(0,59)
  for(let i=0;i<130;i++)g.step(1/60,{x:1})
  assert.ok(g.p.x<11)
  assert.ok(!nearby(g).some(o=>o.key===channelKey))
 }
})
test('Canal • a escada leva à casa de bombas e o trinco permite uma ida e volta sem repetir prêmios',()=>{
 const {g,walk,press,saves}=route(drained)
 walk(0,59);walk(16,59);walk(16,61.5)
 assert.equal(portArea(g),'Canal esquecido')
 press('heavy');for(let i=0;i<55;i++)tick(g)
 assert.ok(g.arsenal.claims.has(channelKey))
 walk(16,65);press('act')
 assert.equal(portArea(g),'Casa de bombas')
 assert.equal(enter(saves.at(-1)).p.s,74)
 assert.ok(g.lift&&g.pump&&!g.shortcut)
 const balance=g.arsenal.coins
 g.p.hp=58
 walk(-3.2,74);press('act')
 const resumed=enter(saves.at(-1))
 assert.equal(resumed.p.s,49)
 assert.ok(resumed.opened&&resumed.shortcut&&resumed.east&&resumed.marketClear)
 assert.equal(portArea(g),'Passarela elevada')
 walk(0,39);walk(0,49);walk(-1.7,49);press('act')
 assert.equal(g.p.hp,58)
 assert.equal(g.foes.length,0)
 assert.equal(g.arsenal.coins,balance)
 assert.equal(g.p.s,74)
 assert.ok(new Arsenal(g.arsenal.save()).claims.has(channelKey))
})
test('Elevador • não passa antes da manivela, retoma no alto e deixa voltar do santuário',()=>{
 const {g,walk,press,saves}=route(drained)
 walk(0,68.5)
 for(let i=0;i<60;i++)g.step(1/60,{s:1})
 assert.ok(g.p.s<70&&!g.ready)
 press('act');assert.ok(enter(saves.at(-1)).lift)
 walk(0,74);assert.ok(g.pump)
 walk(0,78)
 for(const f of g.foes)g.wound(f,999,g.p,true)
 tick(g)
 const again=new Game({save:saves.at(-1),arsenal:g.arsenal})
 assert.deepEqual(again.foes.map(f=>f.ix),[3,4,5])
 assert.ok(again.rearguard&&!again.patio)
 for(const f of g.foes)g.wound(f,999,g.p,true)
 tick(g)
 const shrine=enter(saves.at(-1))
 assert.equal(shrine.interact,'Escolher bênção')
 assert.equal(portArea(shrine),'Santuário do farol')
 walk(0,85);g.bless('vida')
 walk(0,74);assert.equal(g.stage,3)
 walk(0,85);assert.equal(g.foes.length,0)
 assert.equal(g.gift,'vida')
 walk(0,96);assert.equal(g.stage,5)
})
test('Pátio • o Eco atrai a guarda e abre o flanco por tempo limitado',()=>{
 const g=enter({cp:4})
 const f=g.foes[0]
 g.e.ghost={x:f.x,s:f.s+1}
 g.wound(f,10,g.e.ghost)
 assert.equal(f.dir,0)
 assert.ok(f.distracted>0)
 const hp=f.hp
 g.wound(f,10,g.p)
 assert.equal(f.hp,hp-10)
 g.e={cd:0}
 for(let i=0;i<150;i++)g.footSoldier(f,1/60)
 assert.equal(f.distracted,0)
})
test('Saves de 0.9.38 • o selo e a bênção continuam válidos e as arenas vencidas ficam livres',()=>{
 const g=enter({cp:4,patio:true,gift:'vida',seal:true})
 assert.ok(g.opened&&g.marketClear&&g.pump&&g.cellar&&g.patio)
 assert.equal(g.hpmax,135)
 assert.equal(g.foes.length,0)
 assert.equal(g.interact,'')
 assert.equal(enter({cp:5,seal:true,gift:'forca'}).boss.hp,880)
})
test('Praça • o corte da sentinela admite o aparo ensinado pelo tutorial',()=>{
 const g=enter({cp:1,sentry:true})
 const f=g.foes[0]
 Object.assign(f,{mode:'warn',s:g.p.s+1.8,t:.005,dir:Math.PI})
 g.step(1/60,{guard:true})
 assert.equal(g.p.hp,g.hpmax)
 assert.ok(g.p.riposte>0)
 assert.equal(f.mode,'stun')
})
test('Retomada • a grade mantém a passarela aberta sem repetir a gravação',()=>{
 const {g,walk,press,saves}=route({cp:2,counter:true})
 walk(-2.8,40);press('echo')
 for(let i=0;i<122;i++)tick(g)
 walk(0,45);press('echo');walk(0,49)
 const h=enter(saves.at(-1))
 assert.equal(portArea(h),'Passarela elevada')
 assert.ok(h.plateOpen&&h.ready&&!h.e.ghost)
 for(let i=0;i<38;i++)h.step(1/60,{s:1})
 assert.equal(h.stage,3)
 assert.equal(h.foes.length,5)
})
