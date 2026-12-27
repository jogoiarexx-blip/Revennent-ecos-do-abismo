import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Game} from '../js/game/game.js'
import {Arsenal} from '../js/game/arsenal.js'
import {Records} from '../js/game/feats.js'
import {entries,pending,redeem,known} from '../js/game/bestiary.js'
import {advanceStatus,inflict} from '../js/game/affinity.js'
import {featSheet} from '../js/feats.js'

function setup(){
 const arsenal=new Arsenal(),records=new Records(arsenal)
 const g=new Game({arsenal,records})
 g.foes=[]
 g.spawn(0,0,6)
 return {g,r:records,f:g.foes[0]}
}

test('A primeira derrota avisa uma vez e o resgate persiste no arsenal',()=>{
 const {g,r,f}=setup(),seen=[]
 r.onDiscovery=e=>seen.push(e.kind)
 g.wound(f,1,g.p)
 assert.equal(redeem(r,0),0)
 g.wound(f,100,g.p)
 g.spawn(0,1,7)
 g.wound(g.foes[1],100,g.p)
 assert.deepEqual(seen,[0])
 assert.equal(r.totals.enemy0,2)
 const before=g.arsenal.coins
 assert.equal(redeem(r,0),10)
 const saved=new Records(new Arsenal(g.arsenal.save()),r.totals)
 assert.equal(redeem(saved,0),0)
 assert.equal(saved.arsenal.coins,before+10)
 assert.equal(pending(saved),0)
 assert.match(featSheet(saved,3,null,''),/Recebido/)
})

test('Queimadura e Eco revelam fichas, chefes e modos de treino ficam de fora',()=>{
 const {g,r,f}=setup()
 f.hp=1;inflict(g,f,true);advanceStatus(g,1)
 assert.ok(known(r,entries[0]))
 g.spawn(2,0,8)
 g.e.ghost={...g.p}
 g.wound(g.foes[1],200,g.e.ghost)
 assert.ok(known(r,entries[2]))
 for(const flag of ['stress','visit','drill']){
  g[flag]=true
  r.record(g,'hit',{kind:3,kill:true})
  g[flag]=false
 }
 g.spawn(1,0,10)
 g.boss=g.foes.at(-1)
 g.boss.phase=1
 g.wound(g.boss,1000,g.p)
 assert.equal(pending(r),2)
 assert.equal(r.totals.enemy1,0)
 assert.equal(r.totals.enemy3,0)
})

test('Histórico antigo e dados inválidos não atribuem descobertas',()=>{
 const r=new Records(new Arsenal(),{kills:900,enemy1:-2,enemy2:'5'})
 assert.equal(pending(r),0)
 assert.equal(redeem(r,-1),0)
 assert.doesNotMatch(featSheet(r,3,null,''),/Sentinela/)
})

test('Cada ficha revela a afinidade e rende dez Ecos uma vez',()=>{
 const {g,r}=setup()
 for(const e of entries)r.record(g,'hit',{kind:e.kind,kill:true})
 const html=featSheet(r,3,null,'')
 assert.equal(pending(r),9)
 assert.equal(html.match(/Fraco a raio/g).length,4)
 assert.equal(html.match(/Fraco a fogo/g).length,4)
 for(const e of entries){
  assert.ok(html.includes(e.name))
  assert.equal(redeem(r,e.kind),10)
  assert.equal(redeem(r,e.kind),0)
 }
 assert.equal(g.arsenal.coins,90)
})
