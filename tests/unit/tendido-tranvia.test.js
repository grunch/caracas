import { describe, expect, it } from 'vitest'
import { crearCoords } from '../../src/coords.js'
import { HITOS, construirHitos, validarHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { TRAMOS, tendidoTranvia } from '../../src/hitos/datos/tendido-tranvia.js'
import { CALCE_HIERRO } from '../../src/hitos/datos/puentes-guaire.js'
import { EJES } from '../../src/hitos/datos/tranvias-vias.js'
import { ejesDCN } from '../../src/hitos/datos/tranvias-dcn.js'
import { HILO, apoyosDeEje } from '../../src/hitos/tendido-tranvia.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { HITOS_LIVIANOS } from '../../src/hitos/livianos.js'
import { lugaresBase } from '../../src/buscador/lugares-base.js'

const METRO = 0.5
const viven = (cosas, epoca) => cosas.filter((c) => c.nace <= epoca && (!c.muere || epoca < c.muere))
const lugares = (epoca) => viven(TRAMOS, epoca).map((t) => t.lugar).sort()
const ejesDe = (epoca) => (epoca === 4 ? EJES['1911'] : Object.values(ejesDCN))

/** Metros de un punto (en píxeles) al eje de vía más cercano. */
function alRiel([x, y], ejes) {
  let menor = Infinity
  for (const eje of ejes) for (let i = 1; i < eje.length; i++) {
    const [a, b] = eje[i - 1]
    const [dx, dy] = [eje[i][0] - a, eje[i][1] - b]
    const t = Math.max(0, Math.min(1, ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy)))
    menor = Math.min(menor, Math.hypot(a + dx * t - x, b + dy * t - y) * METRO)
  }
  return menor
}
/** Los apoyos de un tramo en píxeles: el punto sobre la vía y el pie del poste. */
const apoyosPx = (t) => apoyosDeEje(t.eje.map(([x, y]) => [x * METRO, y * METRO]), t.vano).map(({ punto: [x, y], rumbo: [u, v] }) => ({
  via: [x / METRO, y / METRO],
  pie: [(x - v * t.lado * t.separacion) / METRO, (y + u * t.lado * t.separacion) / METRO],
}))

describe('postes y catenaria del tranvía donde los prueban las postales (#274)', () => {
  it('solo hay tendido eléctrico desde 1911 y en los lugares de las postales', () => {
    expect(HITOS.filter((h) => h.id.startsWith('tendido-'))).toEqual(tendidoTranvia)
    expect(validarHitos(tendidoTranvia, { ancho: 18600, alto: 14800 })).toEqual([])
    for (const epoca of [1, 2, 3]) expect(lugares(epoca)).toEqual([])
    expect(lugares(4)).toEqual(['estacion-caracas', 'plaza-bolivar', 'puente-hierro'])
    expect(lugares(5)).toEqual(['estacion-caracas', 'las-flores', 'plaza-bolivar', 'puente-hierro'])
    // el puente de las postales se demolió en 1937
    expect(lugares(6)).toEqual(['estacion-caracas', 'las-flores', 'plaza-bolivar'])
  })

  it('cada tramo enlaza la postal que lo prueba y dice qué es estimado', () => {
    for (const t of TRAMOS) expect(t.postal, t.id).toMatch(/^http:\/\/www\.tramz\.com\/ve\/cs\/cs\d\d\.jpg$/)
    for (const h of tendidoTranvia) {
      expect(h.verificar.join(' '), h.id).toMatch(/estimad/)
      expect(h.fuente, h.id).toContain('tramz.com')
    }
  })

  // En el Puente de Hierro el hilo sigue el eje del tablero. La vía se aparta de él hasta 1,05 m en 1911 y 1,55 en 1936.
  it('los hilos van sobre los rieles de su época', () => {
    for (const t of TRAMOS) for (const epoca of [4, 5, 6]) {
      if (!viven([t], epoca).length) continue
      for (const { via } of apoyosPx(t)) expect(alRiel(via, ejesDe(epoca)), `${t.id} en ${epoca}`).toBeLessThan(t.rasanteUnica ? 1.6 : 0.8)
    }
  })

  it('los postes quedan del lado que muestra cada postal', () => {
    const lado = { 'estacion-caracas': ([, y], [, b]) => b < y, 'plaza-bolivar': ([, y], [, b]) => b > y,
      'puente-hierro': ([x], [a]) => a > x, 'las-flores': ([x], [a]) => a < x }
    for (const t of TRAMOS) for (const { via, pie } of apoyosPx(t)) expect(lado[t.lugar](via, pie), t.id).toBe(true)
  })

  it('ningún poste estorba a los rieles ni cae en la planta de un hito', () => {
    for (const t of TRAMOS) for (const epoca of [4, 5, 6]) {
      if (!viven([t], epoca).length) continue
      const plantas = viven(hitosConPlanta().map((h) => ({ ...h, nace: h.nace ?? 0 })), epoca)
      for (const { pie } of apoyosPx(t)) {
        expect(alRiel(pie, ejesDe(epoca)), `${t.id} en ${epoca}`).toBeGreaterThan(1.9)
        expect(plantas.filter((h) => h.planta.some((p) => puntoEnPoligono(pie, p))).map((h) => h.id), `${t.id} en ${epoca}`).toEqual([])
      }
    }
  })

  it('en el puente los postes van al borde del tablero, entre las dos cabezas', () => {
    const [norte, sur] = CALCE_HIERRO.cabezas
    const puente = TRAMOS.find((t) => t.lugar === 'puente-hierro')
    expect(puente.rasanteUnica).toBe(true)
    expect(puente.separacion).toBeGreaterThanOrEqual(3.4)
    for (const [, y] of puente.eje) {
      expect(y).toBeGreaterThanOrEqual(norte[1])
      expect(y).toBeLessThanOrEqual(sur[1])
    }
  })
})

describe('los apoyos se reparten por el largo del eje, no por sus vértices', () => {
  it('reparte vanos iguales que no pasan del máximo', () => {
    const apoyos = apoyosDeEje([[0, 0], [3, 0], [50, 0]], 25)
    expect(apoyos.map((a) => a.punto)).toEqual([[0, 0], [25, 0], [50, 0]])
    expect(apoyos[1].rumbo).toEqual([1, 0])
  })
  it('sigue el quiebre de una curva', () => {
    const apoyos = apoyosDeEje([[0, 0], [10, 0], [10, 10]], 5)
    expect(apoyos).toHaveLength(5)
    expect(apoyos.at(-1)).toEqual({ punto: [10, 10], rumbo: [0, 1] })
  })
  it('rechaza un eje sin largo o un vano que no es positivo', () => {
    expect(() => apoyosDeEje([[1, 1], [1, 1]], 25)).toThrow(/sin largo/)
    expect(() => apoyosDeEje([[0, 0], [9, 0]], 0)).toThrow(/vano/)
  })
})

describe('el buscador', () => {
  it('no ofrece los postes como si fueran lugares', () => {
    const ids = new Set(tendidoTranvia.map((h) => h.id))
    expect(lugaresBase(HITOS).filter((l) => ids.has(l.id))).toEqual([])
    expect(HITOS_LIVIANOS.filter((h) => ids.has(h.id))).toEqual([])
  })
})

describe('la geometría', () => {
  const coords = crearCoords({ ancho: 18600, alto: 14800, metro: METRO, plaza: [8968.2, 6839] })
  it('los hilos pasan por encima del coche y todo cabe en el presupuesto', () => {
    const g = construirHitos(tendidoTranvia, coords)
    expect(g.indices.length / 3).toBeLessThanOrEqual(1700)
    expect(HILO.alto).toBeGreaterThan(4)
    const altos = []
    for (let i = 1; i < g.posiciones.length; i += 3) altos.push(g.posiciones[i])
    expect(Math.max(...altos)).toBeLessThan(8)
    expect(Math.min(...altos)).toBeLessThan(0)
  })
})
