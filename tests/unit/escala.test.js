import { test, expect } from 'vitest'
import { planEscala, validarToma } from '../../tools/escala-lib.mjs'

test('el guion se repite en orden inverso sin mover las cámaras ni los actores', () => {
  const normal = planEscala()
  expect(planEscala({ inverso: true }).reverse()).toEqual(normal)
  expect(new Set(normal.map(t => t.id)).size).toBe(normal.length)
  const pasos = normal.filter(t => t.actor != null)
  expect(pasos.map(t => t.etapa)).toEqual(['paso', 'frenada', 'parada', 'giro', 'arranque'])
  expect(pasos.every((p,i) => p.actor === 0 && (!i || p.t > pasos[i-1].t))).toBe(true)
  expect(normal.filter(t => t.lugar === 'acercamiento').map(t => t.vista.dist)).toEqual([95, 65, 40, 65, 95])
})

test('la captura falla si falta el actor elegido, la carga o la época correcta', () => {
  const toma = planEscala().find(t => t.actor === 0)
  const estado = { epoca: 4, actores: [{ id: 0, tipo: 'persona', lugar: 'plaza' }], pendientes: false }
  expect(() => validarToma(toma, estado)).not.toThrow()
  for (const cambio of [{actores: []}, {actores: [{ id: 0, tipo: 'persona', lugar: 'calle' }]}, {actores: [{id: 1}]}, {pendientes: true}, {epoca: 1}]) {
    expect(() => validarToma(toma, {...estado, ...cambio})).toThrow()
  }
})

test('la comparación detecta la deriva de un apoyo incluso si coinciden cámara y actores', async () => {
  const { compararEscala } = await import('../../tools/escala-lib.mjs')
  const base = planEscala().map(t => ({
    id: t.id, t: t.t, epoca: { indice: t.epoca }, posicion: [1, 2, 3], objetivo: [2, 3, 4],
    pendientes: false, actores: [{ id: 0, lugar: 'plaza', tipo: 'persona', paso: 0 }],
  }))
  const copia = structuredClone(base).reverse()
  expect(compararEscala(base, copia)).toEqual([])
  copia.find(t => t.id === 'marcha-giro').actores[0].paso = .1
  expect(compararEscala(base, copia)).toContain('marcha-giro · actores')
  expect(compararEscala(base, copia.slice(1))).toContain('valle · ausente o repetida')
})
