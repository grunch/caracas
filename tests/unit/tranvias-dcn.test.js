import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { cruzaPoligono } from '../../tools/trenes-rutas-lib.mjs'
import { describe, expect, it } from 'vitest'
import { HITOS, validarHitos } from '../../src/hitos.js'
import { ejesDCN, tranviasDCN } from '../../src/hitos/datos/tranvias-dcn.js'
import { EJE_LA_PASTORA } from '../../src/hitos/datos/tranvia-la-pastora.js'
import { HIERRO } from '../../src/hitos/datos/tranvias.js'
import { LADO_MAXIMO_M } from '../../src/hitos/datos/trazado-suelo.js'
import esquinas from '../../tools/geo/esquinas/1936-esquinas.json'

describe('tranvías eléctricos por las esquinas del DCN (#274)', () => {
  it('amplían la red en 1936 sin duplicar la de 1911 ni prolongar El Paraíso en 1946', () => {
    expect(HITOS.filter(h => h.id === 'tranvias-dcn')).toEqual([tranviasDCN])
    expect(validarHitos([tranviasDCN], { ancho: 18600, alto: 14800 })).toEqual([])
    const visibles = [1, 2, 3, 4, 5, 6].map(e => tranviasDCN.partes.filter(p => p.nace <= e && (!p.muere || e < p.muere)).length)
    expect(visibles).toEqual([0, 0, 0, 0, 2, 1])
    expect(tranviasDCN.verificar.join(' ')).toContain('1941')
    expect(tranviasDCN.planta).toEqual([])
    expect(tranviasDCN.transitable).toBe(true)
  })

  it('comparte los empalmes con La Pastora y conserva Tienda Honda en el cruce sin nombre', () => {
    expect(ejesDCN.vargas[0]).toEqual(EJE_LA_PASTORA[3])
    expect(ejesDCN.vargas[1]).toEqual([9244.3, 5976])
    expect(ejesDCN.este[0]).toEqual(EJE_LA_PASTORA[1])
    expect(ejesDCN.sur[0]).toEqual(EJE_LA_PASTORA[0])
    for (const [nombre, punto] of [['Las Piedras', ejesDCN.sur.at(-1)], ['Perico', ejesDCN.circo[0]],
      ['Jesús', ejesDCN.paraiso[0]], ['El Coliseo', ejesDCN.hierro[0]], ['El Cují', ejesDCN.este[3]]]) {
      expect(punto).toEqual(esquinas.find(e => e.nombre === nombre).px)
    }
  })

  it('no dibuja dos veces una cuadra ni levanta postes sin evidencia', () => {
    const vistos = new Set()
    for (const eje of [EJE_LA_PASTORA, ...Object.values(ejesDCN)]) {
      for (let i = 1; i < eje.length; i++) {
        const clave = [eje[i - 1], eje[i]].map(String).sort().join('|')
        expect(vistos.has(clave), clave).toBe(false)
        vistos.add(clave)
      }
    }
    for (const p of tranviasDCN.partes) {
      expect([p.tipo, p.color]).toEqual(['suelo', HIERRO])
      for (const t of p.triangulos) t.forEach(([a, b], i) => {
        const [x, y] = t[(i + 1) % 3]
        expect(Math.hypot(a - x, b - y)).toBeLessThanOrEqual(LADO_MAXIMO_M + 1e-6)
      })
    }
  })
})

it('los ejes no entran en la planta de otro hito en pie', () => {
  const cruces = []
  for (const e of [5, 6]) {
    const hitos = hitosConPlanta().filter(h => (h.nace ?? 0) <= e && (!h.muere || e < h.muere))
    for (const [nombre, eje] of Object.entries(ejesDCN)) {
      if (e === 6 && nombre === 'paraiso') continue
      for (let i = 1; i < eje.length; i++) {
        for (const h of hitos) {
          if (h.planta.some(p => cruzaPoligono(eje[i - 1], eje[i], p))) cruces.push([e, nombre, h.id])
        }
      }
    }
  }
  expect(cruces).toEqual([])
})
