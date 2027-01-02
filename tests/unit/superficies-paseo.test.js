import { expect, test } from 'vitest'
import { extenderFirme } from '../../src/graficos/superficies/red.js'

test('solo el suelo seco de las calles recibe grano y la hoja anterior se conserva',()=>{
  const texto=extenderFirme('enColor = sueloColor(p);')
  expect(texto).toContain('modernasActivas(epoca)')
  expect(texto).toContain('1.-enSuelo.r')
  expect(texto).toContain('max(cemento,empedrado)')
  expect(texto).toContain('uDetalleZona')
  expect(extenderFirme('otra cosa')).toBe('otra cosa')
})

import { sombraVano } from '../../src/graficos/superficies/red.js'
test('los vanos conservan la tracería de los arcos y excluyen los barandales',()=>{
  expect(sombraVano).toContain('vUv.y>=0.')
  expect(sombraVano).toContain('vUv.y-2.')
  expect(sombraVano).toContain('fwidth')
})

import { reflejo } from '../../src/graficos/reflejo.js'
import { superficiesHito } from '../../src/graficos/superficies/biblioteca.js'
import { MAT } from '../../src/hitos/lienzo.js'

test('la luz indirecta de Alto distingue sombra y sol sin alterar la luz directa',()=>{
  expect(reflejo).toContain('#ifdef SUPERFICIES_ZONA')
  expect(reflejo).toMatch(/uDetalleZona > 1\.5 && uColor == 1\./)
  expect(reflejo).toContain('smoothstep(22.,70.,distance(vMundo,cameraPosition))')
  expect(reflejo).toContain('mix(vec3(1.),ambienteLocal')
  expect(reflejo).toContain('uLuzSol * nl * sombra')
})

test('las losas y la tierra del mercado reciben grano de cerca y conservan la oclusión de los pies',()=>{
  for(const id of [MAT.LOSA,MAT.TIERRA_PLAZA])expect(superficiesHito).toContain('es('+id+'.0)')
  expect(superficiesHito).toContain('uDetalleZona > 1.5 && uConAtlas > .5')
  expect(superficiesHito).toContain('cavidad *= contactoPlaza(vUv,vMundo)')
  expect(superficiesHito).toContain('cavidad *= poro')
})
