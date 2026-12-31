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
