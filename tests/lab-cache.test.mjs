import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
test('Laboratório usa o mesmo grafo de módulos versionado do jogo',()=>{
 const html=readFileSync(new URL('./desempenho.html',import.meta.url),'utf8')
 const game=readFileSync(new URL('../index.html',import.meta.url),'utf8')
 const map=s=>s.match(/<script type="importmap">[\s\S]*?<\/script>/)[0]
 assert.equal(map(html).replaceAll('"../','"./'),map(game))
 const version=game.match(/\?v=([\d.]+)/)[1]
 assert.ok(html.includes('endurance-browser.mjs?v='+version+'"'))
})
