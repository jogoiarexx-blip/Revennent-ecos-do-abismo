import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Resolution,resizeSurface} from '../js/render/resolution.js'

test('Oscilações isoladas preservam a nitidez e duas quedas seguidas reduzem a escala',()=>{
  const r=new Resolution()
  for(const fps of [20,45,24,60,20])assert.equal(r.sample(1,fps,false),1)
  assert.equal(r.sample(1,22,false),0.89)
})

test('A recuperação exige três medições altas e respeita o teto do perfil',()=>{
  const r=new Resolution()
  for(let i=0;i<2;i++)assert.equal(r.sample(.98,60,false),.98)
  assert.equal(r.sample(.98,60,false),1)
})

test('Cada modo tem um piso e o modo compatível verifica o custo do desenho',()=>{
  for(const software of [true,false]){
    const r=new Resolution()
    let scale=1
    if(software)for(let i=0;i<4;i++)assert.equal(r.sample(scale,10,true,false),1)
    for(let i=0;i<20;i++)scale=r.sample(scale,10,software,true)
    assert.equal(scale,software?.65:.71)
  }
})

test('O WebGL só redimensiona quando necessário e respeita o orçamento de pixels',()=>{
  let calls=0,ratio=1
  const renderer={shadowMap:{},domElement:{},getPixelRatio:()=>ratio,
    setDrawingBufferSize(w,h,d){
      calls++;ratio=d
      this.domElement={width:Math.floor(w*d),height:Math.floor(h*d)}
    }}
  for(const low of [false,true]){
    for(let i=0;i<5;i++)resizeSurface(renderer,1920,1080,2,low,1)
    assert.equal(calls,low?2:1)
    assert.equal(renderer.shadowMap.enabled,!low)
    const {width,height}=renderer.domElement
    assert.ok(width*height<=(low?650000:1720000))
    assert.ok(width*height>(low?640000:1710000))
  }
})
