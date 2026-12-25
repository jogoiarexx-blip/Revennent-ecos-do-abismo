import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync, statSync} from 'node:fs'

test('O Pages encontra os módulos e recursos dentro da pasta do projeto', () => {
  const base = new URL('https://example.org/Revennent-ecos-do-abismo/')
  const visited = new Set()
  const html = readFileSync(new URL('../index.html',import.meta.url),'utf8')
  const {imports}=JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1])
  const version=html.match(/<title>.*V([0-9.]+)<\/title>/)[1]
  function check(path, parent) {
    const original = new URL(path, parent)
    const key = './'+original.pathname.slice(base.pathname.length)
    const url = Object.hasOwn(imports,key)?new URL(imports[key],base):original
    assert.equal(url.pathname,original.pathname)
    if(key.startsWith('./js/')||key.startsWith('./css/'))assert.equal(url.searchParams.get('v'),version,key)
    assert.ok(url.href.startsWith(base.href), path + ' sai da pasta do projeto')
    if (visited.has(url.href)) return
    visited.add(url.href)
    visited.add(original.origin+original.pathname)
    const file = new URL('../' + url.pathname.slice(base.pathname.length), import.meta.url)
    assert.ok(statSync(file).isFile(), file.href)
    const pattern = {
      html: /(?:src|href)="([^"#]+)"/g,
      css: /url\(['"]?([^)'"]+)/g,
      js: /(?:from\s*|import\(\s*)['"](\.[^'"]+)['"]|['"](\.[^'"]+\.webp)['"]/g
    }[url.pathname.split('.').pop()]
    if (!pattern) return
    for (const [, ref, image] of readFileSync(file, 'utf8').matchAll(pattern)) {
      check(ref || image, url)
    }
  }
  check('index.html', base)
  for (const path of ['css/style.css','js/main.js','vendor/three/three.core.js','assets/textures/pedra.webp','assets/textures/madeira.webp']) {
    assert.ok(visited.has(new URL(path, base).href), path)
  }
})
