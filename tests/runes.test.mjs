import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../js/game/game.js'
import {Arsenal} from '../js/game/arsenal.js'
import {setRune} from '../js/game/runes.js'
import {element} from '../js/game/elements.js'
import {inflict,advanceStatus} from '../js/game/affinity.js'

test('Arsenal antigo, níveis insuficientes e runas inválidas',()=>{
 for(const save of [{},{elos:1,hammer:1,runes:{elos:'storm',hammer:'coal'}},{elos:2,hammer:2,runes:{elos:'tide',hammer:'storm'}}]){
  const a=new Arsenal(save)
  assert.deepEqual(a.runes,{elos:'',hammer:''})
  assert.equal(setRune(a,'tide',true),false)
  assert.equal(setRune(a,'dawn'),false)
  assert.equal(setRune(a,'unknown'),false)
  if(a.elos===1)assert.equal(setRune(a,'storm'),false)
 }
})

test('Compra confirmada desconta uma vez e cada arma preserva sua escolha',()=>{
 const log=[],a=new Arsenal({coins:69,elos:2,hammer:2},s=>log.push(s))
 assert.ok(setRune(a,'storm'))
 assert.ok(setRune(a,'coal'))
 assert.equal(setRune(a,'tide'),false)
 assert.ok(setRune(a,'tide',true))
 assert.equal(setRune(a,'tide',true),false)
 assert.equal(setRune(a,'dawn',true),false)
 assert.equal(log.length,3)
 assert.equal(log[0].runes.hammer,'')
 const b=new Arsenal(log.at(-1))
 assert.deepEqual(b.runes,{elos:'tide',hammer:'coal'})
 assert.ok(setRune(b,'tide'))
 assert.equal(b.runes.elos,'')
 assert.ok(setRune(b,'storm'))
 assert.ok(setRune(b,'tide'))
 assert.equal(b.coins,34)
 assert.equal(b.runes.hammer,'coal')
})

test('Tormenta e Carvão Vivo respeitam resistência e imunidade dos chefes',()=>{
 const arsenal=new Arsenal({elos:2,hammer:2}),g=new Game({arsenal})
 setRune(arsenal,'storm');setRune(arsenal,'coal')
 for(const kind of [0,1,2]){
  g.spawn(kind,0,7)
  const f=g.foes.at(-1)
  inflict(g,f,false)
  assert.equal(f.status?.duration,[2.6,3.1,undefined][kind])
  f.status=null
  inflict(g,f,true)
  advanceStatus(g,3)
  assert.equal(f.max-f.hp,[18,0,24][kind])
  f.phase=1;inflict(g,f,false)
  assert.ok(!f.status)
 }
})

test('Apenas a runa ativa no impacto modifica saltos, explosão e cor',()=>{
 for(const fire of [false,true])for(const swap of [false,true]){
  const arsenal=new Arsenal({coins:35,elos:2,hammer:2}),log=[]
  const g=new Game({arsenal},(id,v)=>{if(id==='fx')log.push(v)})
  const id=fire?'dawn':'tide',alt=fire?'coal':'storm'
  setRune(arsenal,id,true)
  g.foes=[];g.p.hammer=fire
  for(const d of [1.6,6.6]){
   g.spawn(0,0,g.p.s+d)
   g.foes.at(-1).hp=500
  }
  for(let i=0;i<98;i++){
   if(i===68&&swap)setRune(arsenal,alt)
   g.hero(1/60,{press:{heavy:i===0},heavy:i<70})
  }
  assert.equal(g.foes[1].hp<500,!swap)
  assert.equal(log.find(v=>v.kind===(fire?'ember':'arc')).rune,swap?alt:id)
  assert.equal(element(fire?'hammer':'elos',2).radius,fire?4.3:4.5)
 }
})
