import { readFileSync } from 'node:fs'
import { cruzaPoligono } from '../../tools/trenes-rutas-lib.mjs'
import { ejesJesurun } from '../../src/hitos/datos/ejes-jesurun.js'
import { damero1843SinArboles } from '../../src/hitos/datos/calles-jesurun.js'
import { caminos1843 } from '../../src/hitos/datos/caminos-1843.js'
import { expect, test } from 'vitest'
import { registroDelProyecto } from '../../tools/red-vial.mjs'
import { redDeEpoca } from '../../tools/red-vial-lib.mjs'

test('los dieciséis ejes de Jesurún solo entran en la red de 1843 y comparten sus cruces', async () => {
  const red = await registroDelProyecto()
  const ejes = anio => redDeEpoca(red, anio).tramos.filter(e => e.tramo.startsWith('jesurun:'))
  const calles = ejes(1843)
  expect(calles).toHaveLength(16)
  for (const anio of [1772, 1889, 1911, 1936, 1946]) expect(ejes(anio)).toEqual([])
  for (const calle of calles) {
    expect(calle).toMatchObject({ documento: 'plano1843', certeza: 'documentada', banda_m: 18.27, ancho_m: null })
  }
  expect(calles.find(e => e.tramo === 'jesurun:B3-B4').puntos[1])
    .toEqual(calles.find(e => e.tramo === 'jesurun:B4-C4').puntos[0])
})

test('ningún eje medido atraviesa una unidad del censo de Jesurún', () => {
  const censo = JSON.parse(readFileSync(new URL('../../tools/geo/referencias/1843-manzanas.json', import.meta.url), 'utf8'))
  for (const { id, puntos: [a,b] } of ejesJesurun) {
    expect(censo.unidades.filter(u => cruzaPoligono(a, b, u.poligono)).map(u => u.id), id).toEqual([])
  }
  expect(damero1843SinArboles).toHaveLength(5)
  for (const tramo of damero1843SinArboles) expect(caminos1843.sinArboles).toContain(tramo)
  expect([caminos1843.nace, caminos1843.muere]).toEqual([2, 3])
})
