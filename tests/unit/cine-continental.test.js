import { expect, test } from 'vitest'
import { responder } from '../../src/buscador/prosa.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { HITOS } from '../../src/hitos.js'
import { vivaEn } from '../../src/marcas.js'
import { indexarEsquinas, resolver, sugerir } from '../../src/buscador.js'
import { esquinas, sala } from '../../src/buscador/catalogo.js'

const cine = MARCAS.find(m => m.id === 'cine-continental')
const teatro = MARCAS.find(m => m.id === 'teatro-ayacucho')

test('Sur 4 mantiene dos salas distintas al oeste de la calle y espacio para la Casa n.º 22', () => {
  expect([teatro.x, teatro.y]).toEqual([8516, 6988])
  expect(cine.y).toBeGreaterThan(teatro.y)
  // Proyectar sobre Padre Sierra → La Bolsa en metros del mosaico.
  for (const { x, y } of [teatro, cine]) {
    const dx = (x - 8581.6) / 2, dy = (y - 6865.4) / 2
    const oeste = -.9717 * dx - .2362 * dy
    expect(oeste).toBeCloseTo(17.5, 0)
    expect(-.2362 * dx + .9717 * dy).toBeLessThan(134.6)
  }
  expect(cine.hito).toBeUndefined()
  expect(HITOS.some(h => h.id === cine.id)).toBe(false)
  expect([4, 5, 6, 4].map(e => vivaEn(cine, e))).toEqual([false, true, true, false])
  const ficha = FICHAS[cine.id]
  expect(ficha.textos.map(([e]) => e)).toEqual([5, 6])
  expect(ficha.textos[0][1]).toMatch(/11 de enero de 1936.*Casa n.º 22/)
  expect(ficha.textos[1][1]).toContain('1944')
  expect(ficha.dudas).toMatch(/aproximada/)
})

test('nombre y alias recuperan una sola ubicación local y conservan la época', () => {
  const indice = indexarEsquinas(esquinas, { metro: .5, plaza: [8968.2, 6839], lugares: [sala] })
  for (const texto of ['Cine Continental', 'Metro’s Continental', "Metro's Continental", 'Metros Continental']) {
    const { lugar } = resolver(indice, texto, { epoca: 5 })
    expect(lugar.id).toBe(cine.id)
    expect(lugar.px).toEqual([cine.x, cine.y])
    expect(lugar.nace).toBe(5)
    expect(sugerir(indice, texto).filter(s => s.texto === cine.nombre)).toHaveLength(1)
  }
})

test('una posición aproximada no sirve para orientar al visitante hacia otra dirección', () => {
  const indice = indexarEsquinas([{ nombre: 'Prueba', px: [8501, 7055] }], {
    metro: .5, plaza: [8968.2, 6839], lugares: [sala],
  })
  const ctx = { indice, epoca: 5, primera: 1, epocas: null }
  expect(responder(resolver(indice, 'Prueba'), ctx).texto).not.toContain('Continental')
  expect(responder(resolver(indice, 'Cine Continental'), ctx).texto).toContain('Ubicación aproximada')
})
