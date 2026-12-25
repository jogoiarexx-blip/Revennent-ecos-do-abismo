import {test} from 'node:test'
import assert from 'node:assert/strict'
import {touchControls} from '../js/touch.js'
import {Game} from '../js/game/game.js'
import {followUp,impactLabel,impactPool} from '../js/hud.js'

function fixture(){
 const element=skill=>{
  const classes=new Set()
  return {dataset:{skill},style:{},classList:{add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},setPointerCapture(){}}
 }
 const surface=element(),stick=element(),guard=element('guard'),heavy=element('heavy'),jump=element('jump'),pressed=[]
 stick.firstElementChild=element()
 stick.getBoundingClientRect=()=>({left:100,top:300,width:100,height:100})
 surface.getBoundingClientRect=()=>({left:10,top:200})
 const state=touchControls(surface,stick,[guard,heavy,jump],skill=>pressed.push(skill))
 return {surface,stick,guard,heavy,jump,state,pressed}
}
const point=(pointerId,clientX=150,clientY=350)=>({pointerId,clientX,clientY,preventDefault(){}})

test('Toque fora do disco cria uma origem neutra e soltar restaura o analógico',()=>{
 const {surface,stick,state}=fixture()
 surface.onpointerdown(point(1,220,285))
 assert.equal(stick.style.left,'210px')
 assert.equal(stick.style.top,'85px')
 assert.equal(Math.hypot(state.x,state.s),0)
 surface.onpointermove(point(1,220,230))
 assert.equal(state.s,1)
 surface.onpointercancel(point(1))
 assert.equal(state.s,0)
 assert.equal(stick.style.left,'')
 assert.equal(stick.firstElementChild.style.transform,'')
})

test('Movimento, salto e dois dedos sobre a defesa são independentes',()=>{
 const {surface,jump,guard,pressed,state}=fixture()
 surface.onpointerdown(point(1,190))
 surface.onpointerdown(point(2))
 surface.onpointerup(point(2))
 guard.onpointerdown(point(3))
 guard.onpointerdown(point(4))
 jump.onpointerdown(point(5))
 jump.onpointercancel(point(5))
 guard.onpointerup(point(3))
 guard.onlostpointercapture(point(3))
 assert.deepEqual(pressed,['guard','jump'])
 assert.ok(guard.classList.contains('down')&&state.guard)
 assert.equal(state.x,1)
 guard.onlostpointercapture(point(4))
 assert.ok(!state.guard&&!guard.classList.contains('down'))
 assert.equal(state.x,1)
})

test('Pausa e rotação limpam os contatos, inclusive diante de eventos atrasados',()=>{
 const {surface,guard,state}=fixture()
 surface.onpointerdown(point(1,185))
 guard.onpointerdown(point(3))
 state.reset()
 assert.equal(state.x,0)
 assert.ok(!state.guard&&!guard.classList.contains('down'))
 guard.onpointerdown(point(4))
 guard.onlostpointercapture(point(3))
 assert.ok(state.guard)
 surface.onpointermove(point(1,120))
 assert.equal(state.x,0)
})

test('O aviso da Maré acompanha a sequência real e expira com ela',()=>{
 const g=new Game()
 const light=()=>g.hero(1/60,{press:{light:true}})
 light()
 assert.equal(followUp(g.p),null)
 for(let i=0;i<24;i++)g.hero(1/60,{})
 light()
 assert.deepEqual(followUp(g.p),{name:'Maré circular',skill:'heavy',left:1})
 for(let i=0;i<60;i++)g.hero(1/60,{})
 assert.equal(followUp(g.p),null)
})

test('A defesa perfeita prioriza a Resposta e o golpe leve consome o aviso',()=>{
 const g=new Game({save:{cp:1}})
 Object.assign(g.p,{guard:true,block:.1,lights:2,chainTime:.5})
 g.hurt(g.foes[0],10)
 assert.deepEqual(followUp(g.p),{name:'Resposta do Eco',skill:'light',left:1})
 for(const flag of [{dodge:.2},{stun:.2},{action:{finish:true}}])assert.equal(followUp({...g.p,...flag}),null)
 g.hero(1/60,{press:{light:true}})
 assert.equal(g.p.action.move,'riposte')
 assert.equal(followUp(g.p),null)
})

test('Impactos distinguem o Eco e mostram só a vida retirada, mesmo no golpe final',()=>{
 const hits=[]
 const g=new Game({save:{cp:1}},(id,fx)=>{if(id==='fx'&&fx.kind==='hit')hits.push(impactLabel(fx))})
 const f=g.foes[0]
 g.e.ghost={...g.p}
 g.wound(f,8.3,g.e.ghost)
 g.wound(f,24,g.p)
 const left=f.hp
 g.wound(f,1000,g.p)
 assert.deepEqual(hits,[{text:'8',tone:'echo'},{text:'24',tone:'heavy'},{text:String(Math.round(left)),tone:'heavy'}])
 assert.equal(impactLabel({kind:'hit',other:{loss:0}}),null)
 assert.equal(impactLabel({kind:'hit',other:{loss:.2}}).text,'<1')
})

test('Os impactos reutilizam os espaços, respeitam movimento reduzido e expiram',()=>{
 const nodes=[{style:{}},{style:{}}],pool=impactPool(nodes)
 const view={screen:slot=>({visible:true,x:slot.x,y:45}),reduced:true}
 for(let x=1;x<=9;x++)pool.add({kind:'hit',other:{loss:x},x,s:4})
 pool.draw(view,.1)
 assert.deepEqual(nodes.map(n=>n.textContent),['9','8'])
 assert.equal(nodes[0].style.left,'9%')
 assert.ok(!nodes[0].style.transform.includes('scale'))
 pool.draw(view,.56)
 assert.ok(nodes.every(n=>n.hidden))
 pool.add({kind:'parry',x:3,s:4})
 pool.draw(view,.1)
 assert.equal(nodes[1].textContent,'Aparou!')
 pool.clear()
 assert.ok(nodes.every(n=>n.hidden))
})

test('Carga por toque só termina ao soltar o último dedo ou pausar',()=>{
 const {heavy,state,pressed}=fixture()
 heavy.onpointerdown(point(1))
 heavy.onpointerdown(point(2))
 heavy.onpointerup(point(1))
 assert.ok(state.heavy)
 heavy.onpointercancel(point(2))
 assert.ok(!state.heavy)
 assert.deepEqual(pressed,['heavy'])
 heavy.onpointerdown(point(3))
 state.reset()
 assert.ok(!state.heavy)
})
