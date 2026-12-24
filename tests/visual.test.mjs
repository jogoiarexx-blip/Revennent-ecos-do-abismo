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
