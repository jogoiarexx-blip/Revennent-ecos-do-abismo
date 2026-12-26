import {test} from 'node:test'
import assert from 'node:assert/strict'
import {defaults,restore,layout,bind,valid,actions} from '../js/game/bindings.js'
test('Troca de teclas mantém todas as ações e atalhos fixos',()=>{
 for(const id in actions)for(const key of [...Object.keys(defaults),'Digit1','KeyZ']){
  const map=bind(defaults,id,key)
  assert.deepEqual(restore(layout(map)),map)
  assert.equal(Object.keys(layout(map)).length,15)
  if(valid(key))assert.equal(map[key],id)
  assert.equal(map.ShiftRight,'dodge')
  assert.equal(map.ArrowUp,'up')
 }
})
test('Configuração incompleta, repetida ou reservada restaura padrão',()=>{
 for(const code of ['KeyG','KeyI','KeyM','KeyP','KeyH','Escape','KeyJ',null])assert.deepEqual(restore({...layout(defaults),jump:code}),defaults)
 assert.deepEqual(restore({}),defaults)
})
