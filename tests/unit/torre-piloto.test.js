import { expect, it } from 'vitest'
import { crearComparacion, capasActivas } from '../../src/graficos/torre-estado.js'

const escena = { epoca: 1, color: 1, hoy: 0, estable: true }
const activas = { materiales: true, volumen: true, suelo: true, ambiente: true }
const base = { materiales: false, volumen: false, suelo: false, ambiente: false }

it('el comparador conserva la selección al ir y volver del clásico', () => {
  const c = crearComparacion('experimental')
  expect(capasActivas(c.estado, escena)).toEqual(activas)
  c.configurar({ materiales: false, volumen: false, suelo: false })
  expect(capasActivas(c.estado, escena)).toEqual({ ...base, ambiente: true })
  c.configurar({ modo: 'clasico', ambiente: 'false' })
  expect(capasActivas(c.estado, escena)).toEqual(base)
  c.configurar({ modo: 'experimental' })
  expect(capasActivas(c.estado, escena)).toEqual({ ...base, ambiente: true })
  expect(Object.isFrozen(c.estado)).toBe(true)
})

it.each([0, 1, 2, 3, 4, 5, 6])('solo hay piloto en los dos cortes estudiados, índice %i', epoca => {
  const c = crearComparacion('experimental')
  expect(capasActivas(c.estado, { ...escena, epoca })).toEqual([1,5].includes(epoca) ? activas : base)
})

it.each([{ color: 0 }, { color: 0.5 }, { hoy: 1 }, { estable: false }])('preserva tinta, hoy y las transiciones %o', cambio => {
  expect(capasActivas(crearComparacion('experimental').estado, { ...escena, ...cambio })).toEqual(base)
})

it('el modo desconocido conserva el clásico y los campos extra no alteran los controles', () => {
  const c = crearComparacion('desconocido')
  c.configurar({ otro: true, modo: 'inventado' })
  expect(c.estado).toEqual({ modo: 'clasico', ...activas })
})
