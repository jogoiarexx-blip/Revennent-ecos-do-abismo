import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Records,feats} from '../js/game/feats.js'
import {Game} from '../js/game/game.js'
import {Arsenal,caches} from '../js/game/arsenal.js'
import {objects} from '../js/game/breakables.js'
import {bossClaims} from '../js/game/atlas.js'
import {featSheet} from '../js/feats.js'

const feat=id=>feats.find(f=>f.id===id)
function scenario(){
 const arsenal=new Arsenal(),unlocks=[]
 const records=new Records(arsenal,null,()=>{},f=>unlocks.push(f.id))
 const g=new Game({arsenal,records,save:{cp:1}})
 return {g,r:records,t:records.totals,unlocks}
}

test('As seis conquistas da jornada reconhecem um arsenal antigo, sem resgate automático',()=>{
 const writes=[]
 const a=new Arsenal({coins:35,owned:caches.map(o=>o.id),claims:[...bossClaims,...objects.filter(o=>o.rare).map(o=>o.key)],skills:['sky','sweep','riposte']},s=>writes.push(s))
 const r=new Records(a)
 assert.equal(r.ready.size,6)
 assert.equal(writes.length,0)
 assert.equal(r.claim('chain'),0)
 assert.equal(r.claim('inválida'),0)
 assert.equal(r.claim('trace'),10)
 assert.equal(writes.length,1)
 assert.equal(writes[0].coins,45)
 assert.ok(writes[0].claims.includes('feat-trace'))
 assert.equal(r.claim('trace'),0)
 const next=new Records(new Arsenal(writes[0]))
 assert.equal(next.claim('trace'),0)
 assert.equal(next.ready.size,5)
 assert.equal(next.arsenal.coins,45)
})

test('Registro de acertos, combo e golpes do Eco só considera dano efetivo',()=>{
 const {g,t,r,unlocks}=scenario(),f=g.foes[0]
 g.wound(f,0,g.p)
 assert.equal(t.hits,0)
 for(let i=0;i<8;i++)g.wound(f,1,g.p)
 g.e.ghost={...g.p}
 for(let i=0;i<6;i++)g.wound(f,1,g.e.ghost)
 assert.equal(t.hits,14)
 assert.equal(t.echo,6)
 assert.equal(t.combo,8)
 assert.deepEqual(unlocks,['chain','shadow'])
 g.p.combo=0
 assert.equal(r.current(g,feat('chain')),0)
 assert.equal(r.value(feat('chain')),8)
})

test('Esquivas e aparos perfeitos precisam ocorrer no mesmo trecho, sem somar um ataque duas vezes',()=>{
 const {g,r,t,unlocks}=scenario(),p=g.p
 const dodge=()=>{p.inv=0;p.dodge=.41;p.reflex=0;g.hurt(g.foes[0],10);g.hurt(g.foes[0],10)}
 const parry=()=>{p.inv=0;p.guard=true;p.block=.08;p.dodge=0;g.hurt(g.foes[1],10)}
 dodge();parry()
 g.enter(3)
 dodge();parry();parry()
 assert.equal(t.dodges,2)
 assert.equal(t.parries,3)
 assert.equal(r.ready.size,0)
 dodge();parry()
 assert.deepEqual(unlocks,['reflex','counter'])
 assert.equal(r.current(g,feat('counter')),3)
 g.reset({cp:3})
 assert.equal(r.current(g,feat('counter')),0)
 assert.equal(t.parryBest,3)
})

test('Abates em 12 s usam uma janela móvel e finalizações só contam no impacto letal',()=>{
 const {g,r,t}=scenario()
 g.enter(3)
 const finish=(i,time)=>{
  g.time=time
  const f=g.foes[i]
  g.p.action={finish:f}
  g.wound(f,1,g.p,true)
  assert.equal(t.finishes,i)
  g.wound(f,300,g.p,true)
  g.wound(f,300,g.p,true)
 }
 finish(0,0);finish(1,10);finish(2,13)
 assert.equal(t.rush,2)
 assert.ok(!r.ready.has('rush'))
 finish(3,22)
 assert.equal(t.rush,3)
 assert.equal(t.kills,4)
 assert.equal(t.finishes,4)
 assert.ok(r.ready.has('rush')&&r.ready.has('end'))
 g.time=35
 assert.equal(r.current(g,feat('rush')),0)
 assert.equal(t.rush,3)
})

test('Treinos, arena, visitas e simulações não alteram o histórico de combate',()=>{
 const {g,r,t}=scenario()
 const original={...t}
 for(const flag of ['drill','stress','visit']){
  g[flag]=true
  g.wound(g.foes[0],2,g.p)
  r.record(g,'dodge')
  g[flag]=false
 }
 g.arsenal=new Arsenal()
 r.record(g,'parry')
 assert.deepEqual(t,original)
})

test('Os recordes persistem, os campos inválidos não geram prêmios e o resgate continua único',()=>{
 const a=new Arsenal()
 const r=new Records(a,{combo:11,kills:-3,dodgeBest:'22',parries:Infinity})
 assert.deepEqual([...r.ready],['chain'])
 assert.equal(r.totals.kills,0)
 assert.equal(r.totals.parries,0)
 const saved=JSON.parse(JSON.stringify(r.totals))
 const later=new Records(a,saved)
 assert.equal(later.claim('chain'),25)
 assert.equal(r.claim('chain'),0)
 assert.equal(a.coins,25)
 assert.match(featSheet(later,1,null,''),/Recebido/)
 assert.match(featSheet(later,2,null,''),/Maior combo/)
 assert.equal(feats.length,12)
 assert.equal(new Set(feats.map(f=>f.key)).size,12)
 assert.equal(feats.reduce((n,f)=>n+f.prize,0),430)
})
