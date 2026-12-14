import { describe, test, expect } from 'vitest'
import { RUTAS } from '../../src/tranvias-mov/rutas.js'
import {
  planDeViaje, estadoEn, estadoQuieto, puntoEn, VELOCIDADES, TRANVIAS, MARCHA, traccionDe,
} from '../../src/tranvias-mov/movimiento.js'

const ruta1889 = RUTAS.find((r) => r.año === 1889)
const ruta1911 = RUTAS.find((r) => r.año === 1911)

describe('movimiento de tranvías (#735)', () => {
  test('las notas dicen que es ilustrativo', () => {
    expect(VELOCIDADES.nota).toMatch(/ilustrativ/)
    expect(TRANVIAS.nota).toMatch(/ilustrativ/)
    expect(MARCHA.nota).toMatch(/ilustrativ/)
  })

  test('1889 es más lento que 1911, y ambos más lentos que un tren típico (20 km/h)', () => {
    expect(VELOCIDADES.animal.llanoKmh).toBeLessThan(VELOCIDADES.electrico.llanoKmh)
    expect(VELOCIDADES.electrico.llanoKmh).toBeLessThan(20)
  })

  test('el plan cabe en la ruta y el estado quieto queda sobre la polilínea', () => {
    const plan = planDeViaje(ruta1889)
    expect(plan.traccion).toBe('animal')
    expect(plan.vehiculos.map((v) => v.tipo)).toEqual(['tiro', 'coche'])
    const e = estadoQuieto(plan)
    expect(e.fase).toBe('ida')
    for (const v of e.vehiculos) {
      const p = puntoEn(plan, v.s)
      expect(Math.hypot(p.x - v.x, p.y - v.y)).toBeLessThan(1e-6)
      expect(v.opacidad).toBe(1)
    }
  })

  test('1911 es un solo coche eléctrico que va y vuelve', () => {
    const plan = planDeViaje(ruta1911)
    expect(traccionDe(1911)).toBe('electrico')
    expect(plan.vehiculos).toEqual([{ tipo: 'coche', largoM: 8 }])
    const fases = [...new Set(plan.fases.map((f) => f.fase))]
    expect(fases).toEqual(expect.arrayContaining(['estacion', 'ida', 'extremo', 'vuelta']))
    const a = estadoEn(plan, plan.fases.find((f) => f.fase === 'ida').t0 + 1)
    expect(a.velocidad).toBeGreaterThan(0)
  })

  test('todas las rutas de RUTAS admiten planDeViaje', () => {
    for (const r of RUTAS) {
      const plan = planDeViaje(r)
      expect(plan.periodo).toBeGreaterThan(10)
      expect(estadoQuieto(plan).vehiculos.length).toBe(plan.vehiculos.length)
    }
  })
})
