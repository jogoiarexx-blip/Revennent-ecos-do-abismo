import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Timing} from '../js/render/timing.js'
test('Aquecimento e percentis de quadros, sem descartar travamentos',()=>{
 const t=new Timing()
 t.add(5000)
 assert.equal(t.percentile(.5),null)
 for(let i=0;i<100;i++)t.add(i<94?16.7:i<98?20:i===98?33.3:1440)
 assert.deepEqual([.5,.95,.99].map(q=>t.percentile(q)),[16.7,20,33.3])
 assert.equal(t.spikes,1)
 assert.equal(t.peak,1440)
 t.reset();t.add(NaN)
 assert.equal(t.count,0)
 assert.equal(t.elapsed,0)
})
