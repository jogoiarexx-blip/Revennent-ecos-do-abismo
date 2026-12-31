import {test} from 'node:test'
import assert from 'node:assert/strict'
import {prepareSurface} from '../js/render/finish.js'
import {Game} from '../js/game/game.js'
import {Garden} from '../js/game/garden.js'
import {Forge} from '../js/game/forge.js'
import {Archive} from '../js/game/archive.js'

test('A textura WebGL mantém o alfa e a amostra da CPU inverte o eixo vertical',()=>{
  const data=new Uint8ClampedArray(768*768*4)
  data.set([255,255,255,128])
  const ctx={getImageData:()=>({data}),putImageData:()=>{}}
  const tile=prepareSurface(ctx,true,true)
  assert.equal(tile.byteLength,65536)
  assert.equal(tile[255*256],255)
  assert.ok(tile[0]<100)
  assert.equal(prepareSurface(ctx,false,false),null)
  assert.equal(data[3],128)
})

test('Os capítulos reutilizam as superfícies e sincronizam a névoa no modo compatível',async()=>{
  const View=await loadView()
  const view=new View({replaceChildren(){}})
  const {woodMat,stoneMat,renderer}=view
  for(const mat of [woodMat,stoneMat]){
    assert.equal(mat.map,null)
    assert.equal(mat.userData.tile.byteLength,65536)
  }
  for(const [Chapter,fog] of [[Game,0x879298],[Garden,0x526c65],[Forge,0x843c2a],[Archive,0x67648e],[Game,0x879298]]){
    view.reset()
    view.frame(new Chapter({}),1/60)
    assert.equal(view.woodMat,woodMat)
    assert.equal(view.stoneMat,stoneMat)
    assert.equal(renderer.fogR<<16|renderer.fogG<<8|renderer.fogB,fog)
    assert.ok(renderer.pixels.some(p=>p!==0))
  }
})

test('A defesa perfeita reutiliza os anéis, respeita a redução de movimento e limpa a cena',async()=>{
 const View=await loadView()
 const view=new View({replaceChildren(){}}),g=new Game()
 const parry={kind:'parry',x:0,s:3,y:0,k:1}
 const count=view.scene.children.length
 for(let i=0;i<12;i++)view.fx(parry)
 view.frame(g,.055)
 assert.ok(view.camera.zoom>1)
 assert.equal(view.effects.filter(e=>e.ring.visible).length,9)
 assert.equal(view.scene.children.length,count)
 view.reduced=true
 view.fx(parry)
 view.frame(g,.02)
 assert.equal(view.camera.zoom,1)
 assert.equal(view.shake,0)
 view.reset()
 view.frame(g,0)
 assert.ok(view.effects.every(e=>!e.ring.visible))
 assert.ok(view.particles.every(p=>!p.m.visible))
})

async function loadView(){
  // Simula somente a interface do canvas. O desenho dos triângulos é o do jogo.
  const image=(w,h)=>({data:new Uint8ClampedArray(w*h*4).fill(110)})
  const ctx={createImageData:image,getImageData:(x,y,w,h)=>image(w,h),
    createRadialGradient:()=>({addColorStop(){}}),fillRect(){},drawImage(){},putImageData(){}}
  Object.assign(globalThis,{innerWidth:320,innerHeight:180,devicePixelRatio:1,
    Image:class{set src(url){this.onload()}},
    document:{createElement:()=>({style:{},classList:{toggle(){}},getContext:type=>type==='2d'?ctx:null})}})
  const {View}=await import('../js/render/scene.js')
  return View
}

test('O retrato e a partida reutilizam materiais e malhas após receber dano',async()=>{
 const View=await loadView(),view=new View({replaceChildren(){}}),g=new Game()
 view.frame(g,0)
 view.portrait(g.arsenal,100)
 const collect=root=>{
  const parts=[]
  root.traverseVisible(m=>{if(m.userData.finish)parts.push(m)})
  return parts
 }
 const parts=collect(view.player.root),portrait=collect(view.model.hero.root)
 assert.ok(new Set(parts.map(m=>m.material)).size>=3)
 assert.equal(parts.length,portrait.length)
 g.p.flash=.24
 view.frame(g,.016)
 assert.ok(parts.some(m=>m.material!==m.userData.finish))
 g.p.flash=0
 view.frame(g,.016)
 parts.forEach((m,i)=>{
  assert.equal(m.material,portrait[i].material)
  assert.equal(m.geometry,portrait[i].geometry)
 })
})

test('O salto suaviza a sombra sem afetar os inimigos e a redução de movimento corta faíscas',async()=>{
 const View=await loadView(),view=new View({replaceChildren(){}}),g=new Game()
 view.frame(g,0)
 const sh=view.player.root.children.find(m=>m.material?.map)
 const alpha=sh.material.opacity
 g.p.y=1.4
 view.frame(g,.016)
 assert.ok(sh.material.opacity<alpha)
 g.p.y=0
 view.frame(g,.016)
 assert.equal(sh.material.opacity,alpha)
 const smash={kind:'smash',x:0,y:0,s:3,k:0}
 view.fx(smash)
 const count=view.particles.filter(v=>v.life>0).length
 assert.ok(view.particles.some(v=>v.life>0&&v.rebound))
 view.reset();view.reduced=true;view.fx(smash)
 assert.equal(view.particles.filter(v=>v.life>0).length,Math.ceil(count/2))
 assert.ok(view.particles.every(v=>v.life<=0||!v.rebound))
})

test('O mapa de sombras acompanha Iram em passos inteiros sem mudar de direção',async()=>{
 const {followSun}=await import('../js/render/finish.js')
 const {DirectionalLight,Vector3}=await import('../vendor/three/three.module.js')
 const sun=new DirectionalLight(),dir=new Vector3(-9,16,-8)
 const r=new Vector3().crossVectors(sun.up,dir).normalize(),u=new Vector3().crossVectors(dir,r).normalize()
 for(const x of [0,.005,.7,4.27,-10.38]){
  followSun(sun,x,142+x)
  const center=sun.target.position
  assert.ok(sun.position.clone().sub(center).distanceTo(dir)<1e-9)
  for(const axis of [r,u]){
   const n=center.dot(axis)*sun.shadow.mapSize.x/(sun.shadow.camera.right-sun.shadow.camera.left)
   assert.ok(Math.abs(n-Math.round(n))<1e-8)
  }
 }
})

test('Até 120 faíscas ocupam uma malha e reutilizam os buffers de cor e posição',async()=>{
 const {sparkBatch}=await import('../js/render/sparks.js')
 const {Mesh,MeshBasicMaterial,IcosahedronGeometry}=await import('../vendor/three/three.module.js')
 const geo=new IcosahedronGeometry(),mat=new MeshBasicMaterial()
 const pool=Array.from({length:120},(_,i)=>{
  const m=new Mesh(geo,mat);m.position.x=i
  return {m,life:.2,streak:true}
 })
 const {mesh,sync}=sparkBatch(pool)
 const {instanceColor,instanceMatrix}=mesh
 sync()
 assert.equal(mesh.count,120)
 assert.ok(mesh.isInstancedMesh&&mesh.visible)
 for(let i=0;i<119;i++)pool[i].m.visible=false
 sync()
 assert.equal(mesh.count,1)
 assert.equal(mesh.instanceMatrix,instanceMatrix)
 assert.equal(mesh.instanceColor,instanceColor)
 assert.equal(instanceMatrix.array[12],119)
 assert.equal(instanceMatrix.updateRanges[0].count,16)
 assert.equal(instanceColor.updateRanges[0].count,3)
 pool[119].m.visible=false
 sync()
 assert.equal(mesh.visible,false)
})

test('Água e lava reutilizam a superfície ao trocar de capítulo e voltar ao Porto',async()=>{
 const View=await loadView(),view=new View({replaceChildren(){}})
 const {plane}=view.water,{geometry,material}=plane
 const {uniforms}=material
 assert.equal(geometry.index.count/3,12800)
 const profiles=new Set()
 for(const Chapter of [Game,Garden,Forge,Archive,Game]){
  view.reset()
  view.frame(new Chapter({}),1/60)
  const {sea,seaTime}=view.scene.userData
  profiles.add(sea)
  assert.equal(view.water.plane,plane)
  assert.equal(plane.geometry,geometry)
  assert.equal(plane.material,material)
  assert.equal(plane.position.y,Chapter===Forge?-4.12:-1.15)
  assert.equal(uniforms.lava.value,Number(Chapter===Forge))
  assert.equal(uniforms.clock.value,seaTime)
  assert.deepEqual(uniforms.deep.value.toArray().map(v=>Math.round(v*255)),sea.deep)
 }
 assert.equal(profiles.size,4)
})

test('O plano cobre o horizonte e avança por células inteiras até o fim do Arquivo',async()=>{
 const {makeTide}=await import('../js/render/tides.js')
 const {Scene,PerspectiveCamera}=await import('../vendor/three/three.module.js')
 const scene=new Scene(),camera=new PerspectiveCamera(),water=makeTide(scene)
 const {width,widthSegments}=water.plane.geometry.parameters,step=width/widthSegments
 for(const z of [10,0,-.84,-85.67,-185.5,-206]){
  camera.position.set(z/10,7,z)
  water.update({archive:true},camera,5)
  for(const axis of ['x','z']){
   const value=water.plane.position[axis]
   assert.ok(Number.isInteger(value/step))
   assert.ok(width/2-Math.abs(value-camera.position[axis])>56)
  }
 }
})

test('O modo leve limita os pontos de luz e o movimento reduzido desacelera a maré',async()=>{
 const View=await loadView(),view=new View({replaceChildren(){}}),game=new Game()
 view.frame(game,0)
 assert.equal(view.dust.geometry.drawRange.count,650)
 view.low=true;view.reduced=true
 view.frame(game,.1)
 const first=view.dust.position.clone()
 const start=view.scene.userData.seaTime
 view.frame(game,.1)
 assert.equal(view.dust.geometry.drawRange.count,240)
 assert.ok(first.equals(view.dust.position))
 assert.ok(Math.abs(view.scene.userData.seaTime-start-.024)<1e-6)
})

test('A lava e as águas têm cores distintas em tela de largura ímpar no modo compatível',async()=>{
 const View=await loadView(),view=new View({replaceChildren(){}}),{renderer,camera}=view
 const {tideFor}=await import('../js/render/tides.js')
 renderer.setSize(159,91)
 camera.position.set(0,6,0);camera.lookAt(0,0,-6);camera.updateMatrixWorld()
 const samples=new Set()
 for(const g of [{},{garden:true},{archive:true},{forge:true}]){
  renderer.pixels.fill(0);renderer.z.fill(0)
  renderer.sea(camera,1,tideFor(g))
  const pixel=renderer.pixels[70*159+158]
  assert.ok(pixel)
  samples.add(pixel)
 }
 assert.equal(samples.size,4)
})

test('Fortaleza • reutiliza pedra, sinais de ataque e cena ao voltar do Arquivo',async()=>{
 const {Fortress}=await import('../js/game/fortress.js')
 const View=await loadView(),view=new View({replaceChildren(){}})
 const g=new Fortress()
 view.frame(g,.016)
 const {citadel,stoneMat}=view
 for(const stage of [26,27,28,29]){
  g.arrive(stage)
  view.frame(g,.016)
  assert.equal(view.port.parent,null)
  assert.equal(citadel.root.parent,view.scene)
 }
 for(const attack of ['vow','cut','ring','charge']){
  g.wind(g.boss,attack)
  view.frame(g,.016)
 }
 view.frame(new Archive(),.016)
 assert.equal(citadel.root.parent,null)
 view.frame(g,.016)
 assert.equal(view.citadel,citadel)
 assert.equal(view.stoneMat,stoneMat)
 assert.ok(view.renderer.pixels.some(p=>p!==0))
})

test('Coração • renderiza as cinco ameaças e reutiliza a máquina entre capítulos',async()=>{
 const {Heart,warnings}=await import('../js/game/heart.js')
 const View=await loadView(),view=new View({replaceChildren(){}})
 const g=new Heart()
 view.frame(g,.016)
 const {machine,stoneMat}=view
 for(let c=31;c<=39;c++){
  g.arrive(c)
  view.frame(g,.016)
  if(c===34)for(const k in warnings){
   g.wind(k);view.frame(g,.016)
  }
  assert.equal(view.port.parent,null)
  assert.equal(machine.root.parent,view.scene)
  assert.ok(view.renderer.pixels.some(v=>v!==0))
 }
 view.frame(new Game(),.016)
 assert.equal(machine.root.parent,null)
 view.frame(g,.016)
 assert.equal(view.machine,machine);assert.equal(view.stoneMat,stoneMat)
})

test('Martelo • as duas mãos acompanham o cabo e a cabeça não atravessa o piso',async()=>{
 const {Heart}=await import('../js/game/heart.js')
 const {Vector3}=await import('../vendor/three/three.module.js')
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Heart()
 const actor=v.player.root,m=actor.getObjectByName('maul')
 const positions=m.children[0].geometry.attributes.position
 const p=new Vector3()
 const pose=()=>{
  v.player.show(g.p,.5);actor.updateMatrixWorld()
  return m.matrixWorld.clone()
 }
 const stowed=pose()
 for(const gait of [0,.5]){
  g.p.gait=gait
  for(let i=0;i<=54;i++){
   const t=i/100+.18
   g.p.action={type:'heavy',hammer:true,t,impact:.48,len:.93}
   const world=pose()
   for(const [name,y] of [['leftForearm',-.95],['rightForearm',-1.23]]){
    const hand=actor.getObjectByName(name).localToWorld(new Vector3(0,-.407,0))
    assert.ok(hand.distanceTo(p.set(0,y,0).applyMatrix4(world))<.025,'empunhadura em '+t)
   }
   let low=Infinity
   for(let j=0;j<positions.count;j++)low=Math.min(low,p.fromBufferAttribute(positions,j).applyMatrix4(world).y)
   assert.ok(low>=-.005,'piso em '+t)
   if(i===30){
    assert.ok(low<.1)
    assert.ok(Math.abs(m.getWorldPosition(p).z+g.p.s+1.8)<.08)
   }
  }
 }
 g.p.gait=0;g.p.action.t=.93
 const end=pose()
 end.elements.forEach((x,i)=>assert.ok(Math.abs(x-stowed.elements[i])<1e-6))
})

test('Um guarda oculto deixa de calcular matrizes e reaparece na posição atual',async()=>{
 const View=await loadView(),view=new View({replaceChildren(){}}),g=new Game()
 const guard=view.foes[0].man.root,body=guard.children[0]
 let visits=0
 const update=body.updateMatrix
 body.updateMatrix=function(){visits++;update.call(this)}
 view.frame(g,.016)
 assert.equal(visits,0)
 g.spawn(0,2,9)
 view.frame(g,.016)
 assert.ok(visits>0)
 assert.equal(body.matrixWorld.elements[12],2)
 g.foes.length=0;visits=0
 view.frame(g,.016)
 assert.equal(visits,0)
 g.spawn(0,-3,12)
 view.frame(g,.016)
 assert.equal(body.matrixWorld.elements[12],-3)
 assert.equal(body.matrixWorld.elements[14],-12)
})

test('A luz de impacto usa a posição do martelo e respeita a redução de movimento',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Game()
 const hammer={kind:'smash',x:0,s:4,y:0,k:0,other:{hammer:true}}
 const light=v.aurora
 v.frame(g,0);v.fx(hammer);v.frame(g,0)
 assert.equal(light.position.z,-5.8)
 assert.equal(light.color.getHex(),0xffb75d)
 v.frame(g,.22)
 assert.equal(light.intensity,.36)
 v.reduced=true;v.fx(hammer);v.frame(g,.01)
 assert.equal(v.scene.userData.pulse,0)
 assert.equal(v.aurora,light)
})

test('O Eco curva as partículas sem reaproveitar o movimento em um golpe seguinte',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Game()
 v.fx({kind:'echo',x:0,s:4,y:0})
 const particle=v.particles[0],{vx,vz}=particle
 v.frame(g,.06)
 assert.ok(Math.abs(vx*particle.vz-vz*particle.vx)>.00001)
 v.reset()
 for(let i=0;i<12;i++)v.fx({kind:'hit',x:0,s:4,y:0,k:2})
 assert.ok(v.particles.every(p=>p.curl===0&&p.gravity===10))
})

test('A Voz mantém os alertas em primeiro plano e restaura as partículas ao sair da arena',async()=>{
 const {Heart}=await import('../js/game/heart.js')
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Heart({save:{cp:34,heart:true}})
 g.wind('crush')
 v.frame(g,.016)
 assert.equal(v.dust.geometry.drawRange.count,240)
 assert.equal(v.dust.material.opacity,.29)
 v.low=true;v.frame(g,.016)
 assert.equal(v.dust.geometry.drawRange.count,96)
 v.frame(new Game(),.016)
 assert.equal(v.dust.geometry.drawRange.count,240)
 assert.equal(v.dust.material.opacity,.76)
})

function checkTransforms(view){
 view.scene.traverseVisible(m=>{
  if(m.isMesh&&!m.matrixWorld.elements.every(Number.isFinite))assert.fail('Transformação inválida em '+m.id)
 })
}

test('Os nove inimigos avisam, reagem e caem sem bloquear os modelos seguintes',async()=>{
 const {Fortress}=await import('../js/game/fortress.js')
 const View=await loadView(),v=new View({replaceChildren(){}})
 const hit=(id,val)=>{if(id==='fx')v.fx(val)}
 const seen=new Set()
 for(const [Chapter,stage] of [[Garden,7],[Forge,16],[Archive,18],[Fortress,27]]){
  v.reset()
  const g=new Chapter({},hit)
  g.arrive(stage,false)
  if(g.fortress){g.summon(7,-1,g.p.s+3);g.summon(8,2,g.p.s+4)}
  for(const f of g.foes){
   seen.add(f.kind)
   Object.assign(f,{mode:'warn',period:1,t:.14,aim:{x:g.p.x,s:g.p.s}})
  }
  v.frame(g,.016);checkTransforms(v)
  for(const f of g.foes)g.wound(f,2,g.p,true)
  v.frame(g,.016);checkTransforms(v)
  for(const f of g.foes)g.wound(f,5000,g.p,true)
  const active=v.defeats.pool.filter(o=>o.root.parent)
  assert.equal(active.length,g.foes.length)
  assert.equal(g.kills,g.foes.length)
  assert.ok(active.every(o=>o.root.children.some(m=>m.visible)))
  g.step(.016,{})
  assert.equal(g.foes.length,0)
  v.frame(g,.21);checkTransforms(v)
  v.frame(g,.33)
  assert.ok(active.every(o=>!o.root.parent))
 }
 assert.deepEqual([...seen].sort(),[0,1,2,3,4,5,6,7,8])
})

test('Oito derrotas usam até quatro poses, com geometria compartilhada e limpeza ao reiniciar',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}})
 const g=new Game({stress:true},(id,val)=>{if(id==='fx')v.fx(val)})
 v.reduced=true
 v.frame(g,.016)
 const meshes=new Set()
 v.scene.traverseVisible(m=>{if(m.isMesh)meshes.add(m.geometry)})
 for(const f of g.foes)g.wound(f,999,g.p,true)
 assert.equal(g.kills,8)
 assert.equal(v.defeats.pool.length,4)
 g.foes.length=0
 v.frame(g,.23)
 for(const {root} of v.defeats.pool){
  assert.equal(root.parent,v.scene)
  assert.ok(root.children.every(m=>meshes.has(m.geometry)))
  assert.equal(Math.abs(root.rotation.x)+Math.abs(root.rotation.z),0)
 }
 v.reset()
 assert.ok(v.defeats.pool.every(o=>!o.root.parent))
})

test('Derrotas dos seis chefes preservam a vitória, os caminhos e o núcleo interativo',async()=>{
 const {Fortress}=await import('../js/game/fortress.js')
 const {Heart,core}=await import('../js/game/heart.js')
 const View=await loadView(),v=new View({replaceChildren(){}})
 for(const [Chapter,stage,type] of [[Game,5,'punho'],[Garden,11,'lança'],[Forge,17,'drop'],[Archive,24,'bite'],[Fortress,29,'cut'],[Heart,34,'hand']]){
  v.reset()
  const g=new Chapter({},(id,val)=>{if(id==='fx')v.fx(val)})
  if(stage===5)g.enter(5,false)
  else g.arrive(stage,false)
  const b=g.boss
  g.p.s=b.s-7
  Object.assign(b,{phase:3,state:'wind',type,period:1,t:.12,aim:{x:g.p.x,s:g.p.s}})
  v.frame(g,.016);checkTransforms(v)
  b.state='weak';b.hp=2
  g.wound(b,1,g.p,true)
  v.frame(g,.05);checkTransforms(v)
  g.wound(b,100,g.p,true)
  assert.equal(b.hp,0)
  if(g.heart)g.step(.016)
  if(g.archive){assert.equal(g.shatter,1.35);g.step(.31)}
  v.frame(g,.19);checkTransforms(v)
  if(!g.archive&&!g.heart)assert.ok(v.defeats.pool.some(o=>o.giant&&o.root.parent))
  if(g.garden)assert.ok(g.bridge&&!g.boss)
  else if(g.forge)assert.equal(g.boss,null)
  else if(g.heart){
   assert.equal(g.stage,35)
   g.p.s=core.s-2;g.elapsed=.5
   v.frame(g,.1);checkTransforms(v)
   assert.equal(g.interact,'Romper o vínculo')
   const resumed=new Heart({save:g.save()})
   v.reset();v.frame(resumed,.016);checkTransforms(v)
   assert.equal(resumed.stage,35)
  }else if(g.archive){g.shatter=0;assert.equal(g.boss,null)}
  else assert.equal(g.done,'won')
  v.frame(g,.62)
  assert.ok(v.defeats.pool.every(o=>!o.root.parent))
 }
})

test('Lajes compartilham a geometria e preservam a frente e as laterais expostas',async()=>{
 const {slabGeometry,pavingTone}=await import('../js/render/scenery.js')
 for(const border of [false,true]){
  const mesh=slabGeometry(border)
  assert.equal(mesh,slabGeometry(border))
  assert.equal(mesh.index.count/3,border?8:4)
  const normals=mesh.attributes.normal
  assert.equal(normals.getY(0),1)
  assert.equal(normals.getZ(4),1)
  if(border){
   assert.equal(normals.getX(8),1)
   assert.equal(normals.getX(12),-1)
  }
 }
 assert.ok(pavingTone('forge',0,2,0)[0]>pavingTone('forge',0,2,7)[0])
 assert.ok(pavingTone('archive',0,.5,0)[2]>pavingTone('archive',0,.5,7)[2])
})

test('Os 40 pontos da jornada carregam nos dois modos gráficos e mantêm o mapa de pedra',async()=>{
 const {Fortress}=await import('../js/game/fortress.js')
 const {Heart}=await import('../js/game/heart.js')
 const View=await loadView(),v=new View({replaceChildren(){}})
 const stone=v.stoneMat,hazes=new Set()
 for(const low of [false,true]){
  v.low=low;v.reduced=low
  globalThis.innerWidth=low?180:320
  globalThis.innerHeight=low?320:180
  v.resize()
  for(let cp=0;cp<40;cp++){
   const Chapter=cp<6?Game:cp<12?Garden:cp<18?Forge:cp<25?Archive:cp<30?Fortress:Heart
   const g=new Chapter({save:{cp,fortress:Chapter===Fortress,heart:Chapter===Heart}})
   assert.equal(g.stage,cp)
   v.reset()
   v.frame(g,.016)
   checkTransforms(v)
   assert.equal(v.stoneMat,stone)
   assert.ok(v.renderer.pixels.some(pixel=>pixel!==0))
   assert.ok(v.scene.fog.density>0&&v.scene.fog.density<=v.haze)
   if(g.boss)assert.ok(v.scene.fog.density<v.haze)
   hazes.add(v.haze)
   assert.doesNotMatch(v.sky.style.transform,/NaN|Infinity/)
  }
 }
 assert.equal(hazes.size,6)
})

test('Os setores reduzem os triângulos enviados ao modo compatível nos seis capítulos',async()=>{
 const {Fortress}=await import('../js/game/fortress.js')
 const {Heart}=await import('../js/game/heart.js')
 const View=await loadView(),v=new View({replaceChildren(){}})
 const r=v.renderer,draw=r.draw
 let count=0
 r.draw=function(mesh){
  const geo=mesh.geometry
  count+=(geo.index?.count??geo.attributes.position.count)/3
  draw.call(this,mesh)
 }
 // Totais de referência da v0.8.2 em quatro posições por capítulo a 320 × 180.
 for(const [Chapter,reference] of [[Game,224264],[Garden,158892],[Forge,163940],[Archive,124216],[Fortress,107836],[Heart,132576]]){
  const g=new Chapter(),start=g.p.s
  v.reset()
  let total=0
  for(const offset of [0,4,9,16]){
   g.p.s=start+offset;v.snap=true
   v.frame(g,1/60);v.frame(g,1/60)
   count=0;r.last=null
   v.frame(g,1/60)
   assert.ok(count>0)
   total+=count
  }
  assert.ok(total<reference,Chapter.name+' • '+total+' / '+reference)
 }
})

test('Modo Leve troca as peças, preserva o retrato e reutiliza o modelo do Eco',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Game()
 v.frame(g,0)
 const chest=actor=>{
  let biggest=null
  actor.root.traverse(m=>{
   const pair=m.userData.variants
   if(pair&&(!biggest||pair.full.index.count>biggest.userData.variants.full.index.count))biggest=m
  })
  return biggest
 }
 const player=chest(v.player),echo=chest(v.echo)
 const {full,lite}=player.userData.variants
 assert.ok(lite.index.count<full.index.count)
 for(const low of [true,false,true]){
  v.low=low;v.resize();v.frame(g,.016)
  assert.equal(player.geometry,low?lite:full)
  assert.equal(player.geometry,echo.geometry)
  assert.equal(chest(v.foes[0].shield).geometry,chest(v.foes[1].shield).geometry)
  v.portrait(g.arsenal,150)
  assert.equal(chest(v.model.hero).geometry,full)
 }
})

test('A sombra projetada aponta para longe do sol durante giros, saltos e esquivas',async()=>{
 const {Vector3}=await import('../vendor/three/three.module.js')
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Game()
 const root=v.player.root,shadow=root.children.find(m=>m.material?.map)
 const direction=new Vector3(9,0,8).normalize()
 for(const dir of [0,.45,Math.PI/2,Math.PI,-2.31]){
  Object.assign(g.p,{dir,y:0})
  v.frame(g,.016)
  const axis=new Vector3(1,0,0).transformDirection(shadow.matrixWorld)
  assert.ok(axis.distanceTo(direction)<1e-6)
  const base=shadow.getWorldPosition(new Vector3())
  g.p.y=1
  v.frame(g,.016)
  const delta=shadow.getWorldPosition(new Vector3()).sub(base)
  assert.ok(delta.dot(direction)>.4)
 }
})

test('A luz acompanha o golpe, muda de cor e volta ao repouso sem pulsar em movimento reduzido',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Game()
 const light=v.aurora
 g.p.dir=Math.PI/2
 g.p.action={type:'heavy',t:.32,impact:.32,len:.72}
 v.frame(g,.016)
 assert.ok(light.position.x>2&&light.intensity>4)
 assert.equal(light.color.getHex(),0xffb653)
 const strips=()=>{
  const list=[]
  v.player.root.traverseVisible(m=>{if(m.material?.userData.trail)list.push(m)})
  return list
 }
 const heavy=strips()
 assert.equal(heavy.length,4)
 const colors=heavy[0].geometry.attributes.color
 assert.ok(colors.getX(0)>colors.getX(colors.count-2))
 g.p.action={type:'light',t:.13,impact:.13,len:.38}
 v.frame(g,.016)
 assert.equal(light.color.getHex(),0x55fff4)
 assert.equal(strips().length,2)
 assert.ok(strips().every(m=>heavy.includes(m)))
 v.reduced=true
 v.frame(g,.016)
 assert.equal(light.position.x,g.p.x)
 assert.equal(light.intensity,.36)
 g.p.action=null
 v.frame(g,.016)
 assert.equal(strips().length,0)
})

test('No modo compatível, o brilho do impacto fica restrito ao alcance da arma',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Game()
 v.frame(g,0)
 const r=v.renderer
 const draw=()=>{
  r.pixels.fill(0);r.z.fill(0)
  v.player.root.traverseVisible(m=>{if(m.material?.userData.figure)r.draw(m)})
  return r.pixels.slice()
 }
 const normal=draw()
 assert.ok(normal.some(Boolean))
 v.aurora.intensity=5
 const near=draw()
 assert.ok(near.some((color,i)=>color!==normal[i]))
 v.aurora.position.x+=15
 assert.ok(draw().every((color,i)=>color===normal[i]))
})

test('O modo Leve reduz a geometria nos seis capítulos e na arena de treino',async()=>{
 const {Fortress}=await import('../js/game/fortress.js')
 const {Heart}=await import('../js/game/heart.js')
 const View=await loadView(),v=new View({replaceChildren(){}}),r=v.renderer
 const draw=r.draw
 let count=0
 r.draw=function(mesh){
  count+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3
  draw.call(this,mesh)
 }
 // A decoração varia entre instâncias. Compare os modos na mesma cena,
 // a 320 × 180, com redesenho completo após dois quadros por posição.
 const detailed=new Map()
 for(const low of [false,true]){
  v.low=low;v.resize()
  for(const training of [false,true]){
   const games=training?[new Game({stress:true})]:[new Game(),new Garden(),new Forge(),new Archive(),new Fortress(),new Heart()]
   count=0
   let total=0
   for(const game of games){
    const start=game.p.s
    v.reset()
    for(const offset of [0,4,9,16]){
     game.p.s=start+offset;v.snap=true
     v.frame(game,1/60);v.frame(game,1/60)
     count=0;r.last=null
     v.frame(game,1/60)
     assert.ok(count>0)
     total+=count
    }
   }
   if(!low)detailed.set(training,total)
   else assert.ok(total<detailed.get(training)*(training?.90:.93),
    'Triângulos no Leve '+total+' e no Detalhado '+detailed.get(training))
  }
 }
})

test('Fragmentos seguem Iram, usam o lote existente e não reaparecem depois do reinício',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}})
 const g=new Game({},(id,val)=>{if(id==='fx')v.fx(val)})
 const pool=v.particles
 v.low=true;v.resize()
 v.frame(g,0)
 const count=v.scene.children.length
 g.reward('gem',30,null,{x:5,s:7})
 const group=pool.filter(p=>p.collect)
 assert.equal(group.length,8)
 assert.equal(g.arsenal.coins,30)
 const first=group[0]
 for(let i=0;i<6;i++){g.p.x+=.22;v.frame(g,.1)}
 assert.ok(Math.abs(first.m.position.x-g.p.x)<.3)
 assert.equal(v.scene.children.length,count)
 assert.equal(pool.length,120)
 v.reset();v.frame(g,.01)
 assert.ok(group.every(p=>!p.m.visible))
 v.reduced=true
 g.reward('gem2',40,null,g.p)
 assert.equal(g.arsenal.coins,70)
 assert.ok(!pool.some(p=>p.collect&&p.life>0))
})

test('Treino • as nove técnicas usam a mesma cena e os mesmos efeitos ao voltar à campanha',async()=>{
 const {Practice}=await import('../js/game/practice.js')
 const {paths}=await import('../js/game/skills.js')
 const View=await loadView(),view=new View({replaceChildren(){}})
 const campaign=new Archive({save:{cp:18}})
 view.frame(campaign,0)
 const {particles,effects,player,renderer,stacks}=view
 const checkpoint=campaign.save()
 for(const {steps} of paths)for(const {id} of steps){
  view.reset()
  const g=new Practice(campaign.arsenal,id,true,(key,val)=>{if(key==='fx')view.fx(val)})
  for(let i=0;i<300&&!g.result;i++)g.step(1/60,{})
  view.frame(g,1/60)
  assert.equal(view.player,player)
  assert.equal(view.renderer,renderer)
  assert.equal(view.effects,effects)
  assert.equal(view.particles,particles)
  assert.ok(renderer.pixels.some(x=>x!==0))
 }
 view.reset()
 view.frame(campaign,0)
 assert.equal(view.stacks,stacks)
 assert.ok(stacks.root.visible)
 assert.deepEqual(campaign.save(),checkpoint)
})

test('Finalizações • reduz o pico de faíscas, respeita movimento reduzido e limpa o próximo pulso',async()=>{
 const {FinishPractice}=await import('../js/game/practice.js')
 const View=await loadView(),v=new View({replaceChildren(){}}),gear=new Game().arsenal
 v.low=true;v.resize()
 const rings=v.inferno.children.slice()
 for(const reduced of [false,true])for(const index of [0,1,2]){
  v.reduced=reduced;v.reset()
  const g=new FinishPractice(gear,index,(key,val)=>{if(key==='fx')v.fx(val)})
  v.frame(g,0)
  for(let i=0;i<60&&!g.result;i++){
   g.step(1/60,{press:{act:i===0}})
   if(i%5===0)v.frame(g,1/60)
  }
  assert.ok(g.result)
  v.frame(g,.04)
  checkTransforms(v)
  assert.ok(v.inferno.visible)
  assert.ok(v.particles.filter(p=>p.life>0).length<=(reduced?18:32))
  if(reduced)assert.equal(v.camera.zoom,1)
  const slot=v.defeats.pool[0]
  assert.equal(slot.root.position.z===slot.z,reduced)
  v.fx({kind:'ash',x:0,s:57,k:1,y:0})
  v.frame(g,.04)
  assert.equal(v.inferno.children[0],rings[0])
  assert.equal(rings[0].rotation.x,0)
  assert.equal(rings[0].children[0].material.color.getHex(),0xff6216)
 }
})

test('O corpo do alvo acompanha o arco do combo nos dois níveis de detalhe',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}})
 const {ComboPractice}=await import('../js/game/practice.js')
 for(const low of [true,false]){
  v.reset();v.low=low;v.resize()
  const g=new ComboPractice(new Game().arsenal,true,(k,val)=>{if(k==='fx')v.fx(val)})
  for(let i=0;i<184;i++){
   g.step(1/60,{})
   if(i%6===0){v.frame(g,.1);checkTransforms(v)}
   if(i===108){
    assert.ok(g.foes[0].y>1.5)
    assert.ok(v.foes[0].man.root.children[0].position.y>1)
   }
  }
  assert.ok(g.result)
 }
})

test('Seis arenas compartilham as três marcas e a câmera volta à campanha',async()=>{
 const {duel}=await import('../js/game/duels.js')
 const {finale,advanceFinale}=await import('../js/game/boss.js')
 const View=await loadView(),v=new View({replaceChildren(){}})
 const source=new Game().arsenal
 let marks
 for(let i=0;i<6;i++){
  v.reset()
  v.low=i%2===0;v.resize()
  const g=duel(i,source,false,(id,val)=>{if(id==='fx')v.fx(val)})
  const b=g.boss
  v.frame(g,.016);checkTransforms(v)
  marks??=v.marks
  assert.equal(v.marks,marks)
  assert.equal(v.marks.length,3)
  for(const [k,o] of b.special.spots.entries()){
   const {zone,clock}=marks[k]
   assert.ok(zone.visible)
   assert.equal(zone.position.x,o.x)
   assert.equal(zone.position.z,-o.s)
   assert.equal(zone.scale.x,o.r)
   assert.equal(clock.visible,!v.low)
  }
  while(b.special)g.step(1/60,{})
  v.frame(g,.1)
  assert.ok(marks.every(m=>!m.zone.visible))
  b.state='weak'
  g.wound(b,1e5,g.p,true)
  if(g.heart)g.step(.016,{})
  g.finale=finale(b,false)
  for(let j=0;j<15;j++){
   advanceFinale(g,.1,false)
   v.frame(g,.1);checkTransforms(v)
  }
  assert.equal(g.finale,null)
  assert.ok(!v.defeats.bossFalling)
 }
 v.reset();v.frame(new Game(),.016);checkTransforms(v)
 assert.ok(marks.every(m=>!m.zone.visible))
})

test('Proteções articuladas usam a mesma geometria no retrato, na campanha e no Eco',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Game()
 const a=g.arsenal
 const pieces=actor=>{
  const meshes=[]
  actor.root.traverseVisible(m=>{if(m.isMesh&&m.parent.name.startsWith('gear'))meshes.push(m)})
  return meshes
 }
 g.e.ghost={...g.p,x:2}
 for(const id of ['shell','scales','leaves']){
  a.armor=id
  v.low=false;v.resize();v.frame(g,.016);v.portrait(a,100)
  const full=pieces(v.player),portrait=pieces(v.model.hero),echo=pieces(v.echo)
  assert.equal(full.length,3)
  let detailed=0,light=0
  for(const [i,m] of full.entries()){
   assert.ok(m.parent.name.startsWith('gear'+id))
   assert.equal(m.geometry,portrait[i].geometry)
   assert.equal(m.geometry,echo[i].geometry)
   detailed+=m.geometry.index.count
  }
  v.low=true;v.resize();v.frame(g,.016)
  for(const [i,m] of full.entries()){
   light+=m.geometry.index.count
   assert.equal(m.geometry,echo[i].geometry)
   assert.equal(portrait[i].geometry,m.userData.variants.full)
  }
  assert.ok(light<detailed,id)
  a.armor=''
  v.frame(g,.016)
  assert.equal(pieces(v.player).length,0)
  assert.equal(pieces(v.echo).length,0)
 }
})

test('As duas partes do manto reagem à corrida e ao giro de esquiva',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Game()
 g.arsenal.armor='leaves'
 v.frame(g,.016)
 const panels=[-1,1].map(d=>v.player.root.getObjectByName('gearleavesCape'+d))
 const idle=panels.map(m=>m.rotation.x)
 g.p.gait=1
 v.frame(g,.016)
 panels.forEach((m,i)=>assert.ok(m.rotation.x<idle[i]-.5))
 g.p.gait=0;g.p.dodge=.3;g.p.roll=1.2
 v.frame(g,.016);checkTransforms(v)
 panels.forEach((m,i)=>assert.ok(m.rotation.x<idle[i]-.2))
})

test('A luz única acompanha cada mão, o martelo carregado e a trajetória no ar',async()=>{
 const {Vector3}=await import('../vendor/three/three.module.js')
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Game()
 const light=v.aurora,point=new Vector3()
 for(const chain of [0,1])for(const dir of [0,1.5,3.8])for(const hammer of [false,true]){
  const action=hammer?{type:'heavy',hammer:true,t:.18,impact:.48,len:.93,charge:1}:
   {type:'light',move:'flurry',reach:2.7,t:.115,impact:.135,len:.3}
  Object.assign(g.p,{chain,dir,hammer,action,y:hammer?0:1.2})
  v.frame(g,.016)
  const tip=hammer?v.player.maul:v.player.tips[chain?0:1]
  tip.getWorldPosition(point)
  assert.equal(light,v.aurora)
  assert.ok(light.position.distanceTo(point)<.001)
  assert.ok(light.intensity>3)
 }
})

test('Reflexos • os dois contra-ataques reutilizam a cena no modo Leve e no detalhado',async()=>{
 const {ReflexPractice}=await import('../js/game/practice.js')
 const View=await loadView(),v=new View({replaceChildren(){}})
 for(const low of [false,true]){
  v.low=low;v.resize()
  for(const key of ['light','heavy']){
   const g=new ReflexPractice(new Game().arsenal,false,(k,val)=>{if(k==='fx')v.fx(val)})
   v.reset();v.frame(g,0)
   const count=v.scene.children.length
   for(let i=1;i<=170;i++){
    const t=i-g.hitAt
    g.step(1/60,{press:{dodge:t===-7,[key]:t===9}})
    if(t>=-12&&t%6===0){v.frame(g,.1);checkTransforms(v)}
   }
   assert.ok(g.result)
   assert.equal(v.scene.children.length,count)
  }
 }
})

test('Brisa • raiz fixa, ponta móvel e nenhum envio extra em movimento reduzido',async()=>{
 const {Group}=await import('../vendor/three/three.module.js')
 const {reeds}=await import('../js/render/breeze.js')
 const sites=Array.from({length:120},(_,i)=>({x:2,y:.17,z:-i}))
 const field=reeds(new Group(),sites,false)
 const geo=field.mesh.geometry,pos=geo.attributes.position
 field.update(23,0,false,false)
 const root=pos.array.slice(0,3),tip=pos.array.slice(9,12),full=geo.drawRange.count
 field.update(23,.56,false,false)
 assert.deepEqual(pos.array.slice(0,3),root)
 assert.notDeepEqual(pos.array.slice(9,12),tip)
 field.update(23,1,true,true)
 assert.ok(geo.drawRange.count<full)
 const version=pos.version
 field.update(23,2,true,true)
 assert.equal(pos.version,version)
 for(let s=0;s<165;s++){
  field.update(s,s/15,false,false)
  assert.equal(pos,geo.attributes.position)
  assert.ok(geo.userData.activeFloats<=pos.array.length)
  assert.ok(geo.drawRange.count<=geo.index.count)
 }
 assert.equal(field.mesh.visible,false)
})

test('Partículas • um lote nos seis ambientes, menos partículas nos alertas e no modo Leve',async()=>{
 const {Group}=await import('../vendor/three/three.module.js')
 const {flakes}=await import('../js/render/breeze.js')
 const root=new Group(),batch=flakes(root),geo=batch.mesh.geometry
 const tones=new Set()
 for(const zone of ['port','garden','archive','forge','heart','fortress']){
  const g={p:{s:26},[zone]:true}
  for(const [low,reduced,focus,n] of [[false,false,false,42],[true,false,false,14],[true,false,true,4],[false,true,false,0]]){
   batch.update(g,2,low,reduced,focus)
   assert.equal(root.children.length,1)
   assert.equal(geo.drawRange.count,n*6)
   assert.equal(batch.mesh.visible,n!==0)
   assert.ok(geo.attributes.position.array.every(Number.isFinite))
   tones.add(batch.mesh.material.color.getHex())
  }
 }
 assert.equal(tones.size,6)
})

test('Margens • a espuma contorna os acessos laterais e o plano acompanha a câmera sem trocar o buffer',async()=>{
 const {Scene,PerspectiveCamera}=await import('../vendor/three/three.module.js')
 const {makeTide,tideFor}=await import('../js/render/tides.js')
 const camera=new PerspectiveCamera(),water=makeTide(new Scene())
 const u=water.plane.material.uniforms,rows=u.banks.value
 for(const [g,s,left,right] of [[{},6,3.5,12.5],[{garden:true},6,12.5,3.7],[{},36,16.5,7.4],[{garden:true},112,11.2,20.5]]){
  camera.position.z=-s+8
  water.update(g,camera,1,true)
  assert.equal(u.banks.value,rows)
  assert.equal(u.shore.value,true)
  assert.equal(u.lite.value,true)
  const i=3*(s-u.origin.value)
  assert.ok(Math.abs(rows[i]-left)<1e-4&&Math.abs(rows[i+1]-right)<1e-4)
  assert.equal(rows[i+2],tideFor(g).banks[(s+3)*3+2])
 }
 water.update({forge:true},camera,2)
 assert.equal(u.shore.value,false)
 assert.equal(u.lava.value,1)
})

test('Luz ambiental • mantém os emissores e preserva o cenário em cache no modo compatível',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Garden()
 const lights=[v.sun,v.hemi,v.rim]
 v.frame(g,0)
 const sun=v.sun.intensity
 v.frame(g,.54)
 assert.notEqual(v.sun.intensity,sun)
 v.reduced=true
 v.frame(g,0)
 const cache=v.renderer.last,version=v.grove.meadow.mesh.geometry.attributes.position.version
 const levels=lights.map(l=>l.intensity)
 v.frame(g,.8)
 assert.deepEqual(lights.map(l=>l.intensity),levels)
 assert.equal(v.grove.meadow.mesh.geometry.attributes.position.version,version)
 assert.equal(v.renderer.last,cache)
 assert.ok(lights.every(l=>v.scene.children.includes(l)))
})

test('Cenário • as duas caixas compartilham a malha e os estilhaços usam o lote de faíscas',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}})
 const g=new Game({save:{cp:1}},(id,info)=>{if(id==='fx')v.fx(info)})
 const pool=v.particles.slice(),[west,east]=v.pottery.slots
 v.frame(g,.016)
 assert.ok(west.visible&&east.visible)
 assert.equal(west.geometry,east.geometry)
 g.p.x=west.position.x;g.p.s=-west.position.z-2
 g.strike(g.p,'light',12)
 v.frame(g,.016)
 assert.notEqual(west.geometry,east.geometry)
 assert.equal(pool.filter(p=>p.debris==='crack'&&p.life>0).length,3)
 g.strike(g.p,'light',12)
 v.frame(g,.016)
 assert.ok(!west.visible&&east.visible)
 assert.equal(pool.filter(p=>p.debris==='wood'&&p.life>0).length,5)
 assert.ok(pool.some(p=>p.collect&&p.life>0))
 assert.equal(v.particles.length,pool.length)
 assert.ok(pool.every((p,i)=>p===v.particles[i]))
 v.reset()
 v.reduced=true
 const next=new Game()
 v.frame(next,.016)
 assert.ok(west.visible&&!east.visible)
 assert.notEqual(west.geometry,east.geometry)
 v.fx({kind:'pot',x:1,s:6,k:0})
 assert.ok(!pool.some(p=>p.debris&&p.life>0))
})

test('Raio e brasa usam a reserva de partículas, preservam a coleta e respeitam movimento reduzido',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Game()
 const arc={kind:'arc',x:1,s:5,y:0,other:{x:0,s:3,y:0}}
 const ember={kind:'ember',x:1,s:5,y:0,other:{radius:4.3}}
 const count=v.scene.children.length,slots=v.particles.length
 v.low=true
 v.fx(arc);v.fx(ember);v.frame(g,.016)
 assert.ok(v.effects.some(e=>e.ring.visible&&e.radius===4.3))
 assert.equal(v.particles.filter(p=>p.m.visible&&p.bolt).length,4)
 assert.equal(v.particles.filter(p=>p.m.visible).length,14)
 v.fx({kind:'gold',x:1,s:5,other:{fragments:60}})
 const coins=v.particles.filter(p=>p.collect)
 assert.ok(coins.length)
 for(let i=0;i<20;i++){v.fx(arc);v.fx(ember)}
 assert.ok(coins.every(p=>p.collect&&!p.bolt))
 assert.equal(v.particles.length,slots)
 assert.equal(v.scene.children.length,count)
 v.frame(g,.016)
 assert.ok(v.particles.every(p=>p.m.matrix.elements.every(Number.isFinite)))
 v.reset();v.reduced=true
 v.fx(arc);v.fx(ember);v.frame(g,.016)
 assert.ok(v.particles.every(p=>!p.m.visible))
})

test('Faíscas de estado usam o lote ocioso e respeitam movimento reduzido',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Game()
 v.low=true
 g.foes=[];g.spawn(0,0,6)
 const pool=v.particles
 for(const fire of [true,false]){
  v.reset();v.reduced=false
  const f=g.foes[0]
  f.status={fire,duration:3,left:3}
  v.frame(g,.016);checkTransforms(v)
  assert.equal(v.particles,pool)
  assert.equal(pool.filter(p=>p.life>0).length,fire?1:3)
  const occupied=pool[v.pt%pool.length]
  occupied.life=1;occupied.collect=true
  v.statusSparks({},f,.02)
  assert.equal(occupied.life,1)
  assert.equal(occupied.collect,true)
  v.reset();v.reduced=true
  v.frame(g,.016)
  assert.ok(pool.every(p=>!p.m.visible))
 }
})

test('Elites reaproveitam os avisos entre ataques e limpam o anel ao sair',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}})
 for(const [C,cp] of [[Garden,9],[Game,4],[Archive,18]]){
  const g=new C({save:{cp}}),f=g.foes.find(o=>o.elite)
  f.mode='warn';f.period=f.t=1;f.specialMove=f.elite
  v.frame(g,.016);checkTransforms(v)
  const count=v.scene.children.length
  if(cp===18)assert.ok(v.eliteWave.visible)
  if(cp===4)assert.ok(v.foes[2].warn.scale.x>1)
  f.mode='recover';v.frame(g,.016)
  assert.ok(!v.eliteWave?.visible)
  f.mode='warn';v.frame(g,.016)
  assert.equal(v.scene.children.length,count)
  v.reset()
 }
})

test('Runas mudam a cor e mantêm a quantidade de partículas',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}})
 for(const [kind,ids] of [['arc',['storm','tide']],['ember',['coal','dawn']]]){
  const colors=new Set(),counts=new Set()
  for(const rune of ['',...ids]){
   v.reset()
   const first=v.pt%v.particles.length
   v.fx({kind,rune,x:1,y:0,s:5,k:1,other:{x:0,y:0,s:6,radius:4}})
   colors.add(v.particles[first].m.material.color.getHex())
   counts.add(v.particles.filter(o=>o.life>0).length)
  }
  assert.equal(colors.size,3)
  assert.equal(counts.size,1)
 }
 v.reset();v.reduced=true
 v.fx({kind:'ember',rune:'coal',x:0,y:0,s:3,k:1,other:{radius:5}})
 assert.ok(v.particles.every(o=>o.life<=0))
})

test('Sobrecarga reutiliza dois anéis sem partículas adicionais',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Game()
 const fx={kind:'overload',x:0,s:5,y:0,k:1,other:{radius:3.2}}
 const count=v.scene.children.length
 v.fx(fx);v.frame(g,.02);checkTransforms(v)
 assert.equal(v.effects.filter(e=>e.ring.visible).length,2)
 assert.ok(v.particles.every(p=>p.life<=0))
 v.frame(g,.5);v.reduced=true;v.fx(fx);v.frame(g,.02)
 assert.equal(v.effects.filter(e=>e.ring.visible).length,0)
 assert.equal(v.scene.children.length,count)
})

test('Runas • luz, núcleo, rastro e retrato usam a mesma paleta sem alterar o Eco',async()=>{
 const {Arsenal,fitting}=await import('../js/game/arsenal.js')
 const {weaponTone,weaponSurge}=await import('../js/render/combat.js')
 const View=await loadView(),v=new View({replaceChildren(){}})
 const gear=new Arsenal({hammer:3,elos:4,claims:['limiar','rune-II-storm','rune-II-coal'],runes:{elos:'storm',hammer:'coal'}})
 const g=new Game({arsenal:gear})
 const trail=()=>{
  const strips=[]
  v.player.root.traverseVisible(o=>{if(o.material?.userData.trail)strips.push(o)})
  return strips
 }
 const mark=v.player.maul.getObjectByName('runeInlay')
 const ghost=weaponTone(gear,false,true)
 assert.equal(weaponTone(gear,true,true),ghost)
 assert.equal(fitting(gear,'shell').runes,gear.runes)
 for(const hammer of [false,true]){
  const tone=weaponTone(gear,hammer)
  assert.equal(tone.tier,2)
  const impact=hammer?.48:.32
  g.p.hammer=true
  const a=g.p.action={type:'heavy',hammer,t:impact,impact,len:hammer?.93:.72,charged:true,infused:true}
  v.reduced=false;v.frame(g,.016);checkTransforms(v)
  assert.equal(v.aurora.color.getHex(),tone.core)
  const strips=trail()
  assert.equal(strips.length,hammer?1:4)
  assert.equal(strips[0].material.color.getHex(),tone.core)
  assert.ok(strips.every(m=>m.geometry.attributes.position.array.every(Number.isFinite)))
  assert.ok(weaponSurge(a,tone,1,false)>weaponSurge(null,tone,1,false))
  assert.equal(weaponSurge(a,tone,1,true),0)
  if(hammer){
   const pos=strips[0].geometry.attributes.position
   assert.ok(Math.abs(pos.getY(0)-v.player.maul.position.y)<1e-5)
   assert.equal(mark.material.color.getHex(),tone.core)
  }
  v.reduced=true;v.frame(g,.016)
  assert.equal(trail().length,0)
 }
 v.portrait(gear,500,0,true)
 const sample=v.model.hero.maul.getObjectByName('runeInlay')
 assert.equal(sample.geometry,mark.geometry)
 assert.equal(sample.material.color.getHex(),mark.material.color.getHex())
 gear.runes.hammer=''
 v.frame(g,.016)
 assert.equal(mark.visible,false)
})

test('O guarda reage ao lado do impacto sem girar a direção do ataque',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Game()
 g.foes=[];g.spawn(0,0,6)
 const f=g.foes[0],dir=f.dir
 const turn=x=>{
  g.p.x=x
  g.wound(f,1,g.p,true)
  v.frame(g,.016)
  return v.foes[0].man.root.children[0].children[0].rotation.y
 }
 const left=turn(-2),right=turn(2)
 assert.ok(left*right<0)
 assert.equal(f.dir,dir)
 assert.equal(f.hp,f.max-2)
})

test('Martelo III solta duas placas sem aumentar a reserva de partículas',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}})
 for(const reduced of [false,true]){
  v.reset();v.reduced=reduced
  const g=new Forge({save:{cp:14}},(id,val)=>{if(id==='fx')v.fx(val)})
  const f=g.foes[0]
  g.arsenal.hammer=3
  g.p.s=f.s-1.4;g.p.action={type:'heavy',hammer:true,t:.48,impact:.48,len:.93}
  v.frame(g,.016)
  g.strike(g.p,'heavy',100)
  assert.equal(f.armor,1)
  const count=()=>v.particles.filter(p=>p.life>0&&p.debris==='armor').length
  assert.equal(count(),reduced?0:8)
  assert.equal(v.particles.length,120)
  v.frame(g,.19);checkTransforms(v)
  v.frame(g,1.1)
  assert.equal(count(),0)
 }
})

test('As asas se soltam na queda e a pose volta à base com movimento reduzido',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}})
 const g=new Archive({save:{cp:18}},(id,val)=>{if(id==='fx')v.fx(val)})
 const wing=g.foes.find(f=>f.kind===6)
 v.frame(g,.016)
 g.wound(wing,999,g.p,true)
 g.foes=g.foes.filter(f=>f.hp>0)
 v.frame(g,.21);checkTransforms(v)
 const slot=v.defeats.pool[0]
 const parts=slot.root.children.filter(m=>m.userData.detach)
 assert.equal(parts.length,2)
 for(const part of parts)assert.ok(!part.matrix.equals(part.userData.base))
 v.reduced=true
 v.frame(g,.01);checkTransforms(v)
 for(const part of parts)assert.ok(part.matrix.equals(part.userData.base))
 v.frame(g,.4)
 assert.equal(slot.root.parent,null)
})

test('Neblina • clareiras dependem do caminho e a arena mantém visibilidade estável',async()=>{
 const {daylight}=await import('../js/render/finish.js')
 const View=await loadView(),v=new View({replaceChildren(){}})
 v.frame(new Game(),0)
 const p={x:0,s:0}
 daylight(v,p,0)
 const clear=v.scene.fog.density
 daylight(v,p,15)
 assert.equal(v.scene.fog.density,clear)
 p.s=5
 daylight(v,p,0)
 assert.ok(v.scene.fog.density>clear)
 daylight(v,p,0,true)
 assert.equal(v.scene.fog.density,v.haze*.76)
})

test('Reflexos • a direção muda entre águas sem recriar o material',async()=>{
 const {Scene,PerspectiveCamera}=await import('../vendor/three/three.module.js')
 const {makeTide}=await import('../js/render/tides.js')
 const water=makeTide(new Scene()),cam=new PerspectiveCamera(),mat=water.plane.material
 const angles=new Set()
 for(const g of [{},{archive:true},{garden:true},{heart:true},{fortress:true}]){
  water.update(g,cam,0)
  assert.equal(water.plane.material,mat)
  angles.add(mat.uniforms.angle.value)
 }
 assert.equal(angles.size,5)
 water.update({forge:true},cam,0)
 assert.equal(mat.uniforms.angle.value,0)
})

test('Impacto • o recuo retorna ao centro e a luz acompanha o nível e a runa',async()=>{
 const {recoil,impactLight,weaponTone}=await import('../js/render/combat.js')
 assert.equal(recoil(0),0)
 assert.ok(recoil(.06)>0&&recoil(.18)<0)
 assert.equal(recoil(.26),0)
 const gear={elos:4,hammer:3,runes:{hammer:'storm'}}
 assert.ok(impactLight('hit',false,gear).power>impactLight('hit',false).power)
 assert.equal(impactLight('smash',true,gear).color,weaponTone(gear,true).light)
})

test('Finalização • o Martelo compartilha círculos e o corte seguinte recupera os arcos',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Game()
 const [a,b]=v.inferno.children,shape=a.children[0].geometry
 v.fx({kind:'crush',other:{hammer:true},x:0,s:3,k:0,y:0})
 v.frame(g,.12)
 assert.equal(a.children[0].geometry,v.effects[0].ring.children[0].geometry)
 assert.ok(b.scale.x<a.scale.x)
 v.reduced=true
 v.fx({kind:'sever',x:0,s:3,k:0,y:0})
 v.frame(g,.05)
 assert.equal(a.children[0].geometry,shape)
 const pose=b.matrixWorld.clone()
 v.frame(g,.13)
 assert.ok(pose.equals(b.matrixWorld))
 assert.equal(v.camera.zoom,1)
})

test('Finalização • o enquadramento vertical aproxima menos no contato',async()=>{
 const {FinishPractice}=await import('../js/game/practice.js')
 const View=await loadView(),v=new View({replaceChildren(){}})
 const g=new FinishPractice(new Game().arsenal,0)
 g.step(1/60,{press:{act:true}})
 g.p.action.t=g.p.action.impact
 v.camera.aspect=1.78
 v.frame(g,.016)
 const wide=v.camera.zoom
 v.camera.aspect=.56
 v.frame(g,.016)
 assert.ok(v.camera.zoom>1&&v.camera.zoom<wide)
})

test('Absorção • o saldo é imediato e a luz da recompensa respeita os ataques',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}})
 const g=new Game({},(id,val)=>{if(id==='fx')v.fx(val)})
 const pool=v.particles,light=v.aurora
 v.frame(g,0)
 g.reward('special',25,null,{x:3,s:5,rare:true})
 assert.equal(g.arsenal.coins,25)
 assert.ok(pool.some(slot=>slot.collect&&slot.prize))
 v.frame(g,.65)
 assert.equal(light.color.getHex(),0xffbc59)
 v.fx({kind:'parry',x:0,s:3,y:0,k:1})
 v.frame(g,0)
 assert.equal(light.color.getHex(),0x88ffff)
 v.reduced=true;v.frame(g,.01)
 assert.equal(v.absorb,0)
 assert.ok(!pool.some(slot=>slot.collect&&slot.life>0))
 assert.equal(v.aurora,light)
 assert.equal(g.arsenal.coins,25)
})

test('Forja • o destaque da arma termina sem acumular escala ou recriar o retrato',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}}),a=new Game().arsenal
 for(const id of ['elos','hammer']){
  v.portrait(a,0,0,true)
  const {hero,rim}=v.model,part=id==='elos'?hero.tips[0]:hero.maul
  const size=part.scale.x
  v.forgePulse(id,100)
  v.portrait(a,560,0,true)
  assert.ok(part.scale.x>size&&rim.intensity>4.1)
  const peak=part.scale.x
  v.portrait(a,560,0,true)
  assert.equal(part.scale.x,peak)
  v.portrait(a,1100,0,true)
  assert.equal(part.scale.x,size)
  assert.equal(v.model.hero,hero)
  assert.equal(rim.intensity,4.1)
 }
 v.reduced=true;v.forgePulse('elos',1200)
 assert.equal(v.forged,null)
})

test('Iram • as botas articuladas apoiam no piso durante a corrida',async()=>{
 const {Vector3}=await import('../vendor/three/three.module.js')
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Game()
 const point=new Vector3(),feet=[1,-1].map(i=>v.player.root.getObjectByName('ankle'+i))
 let contacts=0
 for(let frame=0;frame<38;frame++){
  g.hero(1/60,{s:1})
  v.player.show(g.p,frame/60)
  v.player.root.updateMatrixWorld()
  let bottom=Infinity
  for(const foot of feet){
   const mesh=foot.children[0],pos=mesh.geometry.attributes.position
   for(let k=0;k<pos.count;k++)bottom=Math.min(bottom,point.fromBufferAttribute(pos,k).applyMatrix4(mesh.matrixWorld).y)
  }
  assert.ok(bottom>=0&&bottom<.08)
  if(bottom<.012)contacts++
 }
 assert.ok(contacts>5)
})

test('Elos • a corrente tensiona no impacto e recupera a curva na mesma malha',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Game()
 const cord=v.player.root.getObjectByName('chain1')
 const attr=cord.geometry.attributes.position
 const center=row=>(attr.getY(row*5)+attr.getY(row*5+2))/2
 const sag=()=>.5*(center(0)+center(6))-center(3)
 const a=g.p.action={type:'light',impact:.13,len:.38,t:.13}
 v.player.show(g.p,0)
 assert.ok(Math.abs(sag())<1e-5)
 assert.ok(Math.abs(center(0)-v.player.tips[1].position.y)<1e-5)
 a.t=.29
 v.player.show(g.p,0)
 assert.ok(sag()>.05)
 assert.equal(cord.geometry.attributes.position,attr)
 a.t=a.len
 v.player.show(g.p,0)
 assert.equal(v.player.tips[1].rotation.x,0)
 v.player.show(g.p,0,true)
 assert.ok(Math.abs(sag())<1e-5)
})

test('Iram reutiliza três texturas pequenas e estabiliza o tecido no movimento reduzido',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}}),g=new Game()
 g.arsenal.armor='leaves'
 v.frame(g,.016)
 const part=id=>v.player.root.getObjectByName('gear'+id)
 const maps=new Set()
 for(const id of ['shell','scales','leaves']){
  const m=part(id).children[0],map=m.material.map
  assert.equal(map.image.data.byteLength,32*32*4)
  assert.equal(map,part(id+(id==='leaves'?'Cape1':'Arm0')).children[0].material.map)
  for(const geo of Object.values(m.userData.variants))assert.equal(geo.attributes.uv.count,geo.attributes.position.count)
  maps.add(map)
 }
 assert.equal(maps.size,3)
 const angle=(t,step,reduced)=>{
  g.p.step=step;g.p.gait=1
  v.player.show(g.p,t,reduced)
  return part('leavesCape1').rotation.x
 }
 assert.equal(angle(0,0,true),angle(1,0,true))
 assert.notEqual(angle(0,0,false),angle(0,2,false))
})

test('Guardas preservam a pose no contato e distinguem o peso do acerto',async()=>{
 const View=await loadView(),v=new View({replaceChildren(){}})
 for(const kind of [0,1]){
  const g=new Game()
  g.foes=[];g.spawn(kind,0,6)
  const f=g.foes[0],rig=v.foes[0][kind?'shield':'man']
  const pose=(mode,t)=>{
   Object.assign(f,{mode,t,period:1})
   rig.show(f,0)
   rig.root.updateMatrixWorld(true)
   const values=[]
   rig.root.traverse(m=>{if(m.isMesh)values.push(...m.matrixWorld.elements)})
   return values
  }
  const before=pose('warn',0),after=pose('recover',kind?1.3:.92)
  assert.ok(before.length&&before.every((n,i)=>Math.abs(n-after[i])<1e-6))
  const reaction=(type,reduced)=>{
   g.p.action={type}
   g.wound(f,1,g.p,true)
   rig.show(f,0,reduced)
   return rig.root.children[0].position.z
  }
  assert.ok(reaction('heavy',false)>reaction('light',false))
  assert.equal(reaction('heavy',true),reaction('light',true))
 }
})

test('A reserva de quedas troca de trajetória sem reaproveitar a finalização anterior',async()=>{
 const {FinishPractice}=await import('../js/game/practice.js')
 const View=await loadView(),v=new View({replaceChildren(){}})
 for(const [index,style] of [[2,'hammer'],[1,'rupture'],[0,'cut']]){
  v.reset()
  const g=new FinishPractice(new Game().arsenal,index,(k,val)=>{if(k==='fx')v.fx(val)})
  v.frame(g,0)
  g.execute(g.foes[0]);g.execution(g.p.action.impact)
  const slot=v.defeats.pool[0]
  assert.equal(slot.style,style)
  v.defeats.step(.12,false)
  if(index===2)assert.ok(slot.root.position.y<0)
  else assert.ok(slot.root.position.y>0)
  assert.equal(v.defeats.pool.length,1)
 }
})

test('A luz nas quatro pontas das lajes coincide na junção e preserva as cores dos seis capítulos',async()=>{
 const {slabLight}=await import('../js/render/scenery.js')
 for(const zone of ['port','garden','archive','forge','heart','fortress']){
  const left=slabLight(zone,-3,4,1,2,1)
  const right=slabLight(zone,-1,4,3,2,1)
  assert.deepEqual(left[1],right[0])
  assert.deepEqual(left[3],right[2])
  assert.notDeepEqual(left[0],left[1])
  for(const c of left.flat())assert.ok(Number.isFinite(c)&&c>0)
 }
})

test('Pétalas, cinzas e brasas mudam a trajetória sem trocar o buffer',async()=>{
 const {Group}=await import('../vendor/three/three.module.js')
 const {flakes}=await import('../js/render/breeze.js')
 const batch=flakes(new Group()),pos=batch.mesh.geometry.attributes.position
 const paths=new Set()
 for(const zone of ['port','garden','fortress','forge']){
  batch.update({p:{s:12},[zone]:true},1.2,false,false,false)
  paths.add(pos.getX(0))
  assert.equal(batch.mesh.geometry.attributes.position,pos)
 }
 assert.equal(paths.size,4)
})

test('Forjas • o fluxo alterna entre crosta e fissuras sem cobrir o piso',async()=>{
 const View=await loadView(),{renderer,camera}=new View({replaceChildren(){}})
 const {tideFor}=await import('../js/render/tides.js')
 renderer.setSize(161,91)
 camera.position.set(0,6,0);camera.lookAt(0,0,-6);camera.updateMatrixWorld()
 const {pixels,z}=renderer,sea=tideFor({forge:true})
 pixels.fill(0);z.fill(0)
 const i=renderer.w*70
 z[i]=1;pixels[i]=0xff123456
 renderer.sea(camera,1,sea)
 const first=pixels.slice(i+1,i+renderer.w)
 assert.ok(first.some(c=>(c&255)<90))
 assert.ok(first.some(c=>(c&255)>220))
 renderer.sea(camera,2,sea)
 assert.notDeepEqual(pixels.slice(i+1,i+renderer.w),first)
 assert.equal(pixels[i],0xff123456)
})

test('Namar • no modo Leve, os desvios usam as mesmas malhas e respeitam a retomada',async()=>{
 const View=await loadView(),view=new View({replaceChildren(){}})
 view.low=true;view.resize()
 const assets=new Set()
 view.portTools.traverse(m=>{if(m.geometry)assets.add(m.geometry)})
 const frames=[
  [{cp:2},0,33,false,false],
  [{cp:2,counter:true,cellar:true},13,39,true,false],
  [{cp:3,marketClear:true,west:true,east:true},16,61,false,false],
  [{cp:3,marketClear:true,west:true,east:true,lift:true,pump:true},0,74,false,false],
  [{cp:4,patio:true},0,85,false,true]
 ]
 for(const [save,x,s,treasure,shrine] of frames){
  const g=new Game({save})
  Object.assign(g.p,{x,s})
  view.reset();view.frame(g,1/60)
  assert.equal(view.treasure.visible,treasure)
  assert.equal(view.blessing.parent.visible,shrine)
  view.portTools.traverseVisible(m=>{if(m.geometry)assert.ok(assets.has(m.geometry))})
 }
})
