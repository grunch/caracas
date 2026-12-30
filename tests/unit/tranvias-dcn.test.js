import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { cruzaPoligono } from '../../tools/trenes-rutas-lib.mjs'
import { describe, expect, it } from 'vitest'
import { HITOS, validarHitos } from '../../src/hitos.js'
import { ejesDCN, tranviasDCN } from '../../src/hitos/datos/tranvias-dcn.js'
import { EJE_LA_PASTORA } from '../../src/hitos/datos/tranvia-la-pastora.js'
import { HIERRO, MARCO_TRANVIAS } from '../../src/hitos/datos/tranvias.js'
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

it('donde un eje sigue a otro, los rieles no se abren en la junta (#764)', () => {
  // En 1946 oeste acaba en Jesús y paloGrande sigue desde ahí; dibujados por separado, cada extremo cortaba el riel en
  // su propia normal y por fuera del giro de 7,8° quedaba una abertura de 7,3 cm (2 · 0,5335 · sen 3,9°). Lo mismo, de
  // 2,3 cm, entre regreso y sur en Las Gradillas.
  const aM = ([px, py]) => [(px - MARCO_TRANVIAS.x) * 0.5, (py - MARCO_TRANVIAS.y) * 0.5]
  const dentro = ([x, y], [[a0, b0], [a1, b1], [a2, b2]]) => {
    const lado = (ax, ay, bx, by) => (bx - ax) * (y - ay) - (by - ay) * (x - ax)
    const [s0, s1, s2] = [lado(a0, b0, a1, b1), lado(a1, b1, a2, b2), lado(a2, b2, a0, b0)]
    return (s0 >= 0 && s1 >= 0 && s2 >= 0) || (s0 <= 0 && s1 <= 0 && s2 <= 0)
  }
  const unidad = ([x0, y0], [x1, y1]) => [(x1 - x0) / Math.hypot(x1 - x0, y1 - y0), (y1 - y0) / Math.hypot(x1 - x0, y1 - y0)]
  const huecos = []
  for (const [epoca, desde, hacia] of [[6, 'oeste', 'paloGrande'], [5, 'oeste', 'paloGrande'], [6, 'regreso', 'sur']]) {
    const tris = tranviasDCN.partes.filter(p => p.nace <= epoca && (!p.muere || epoca < p.muere)).flatMap(p => p.triangulos)
    const [a, p, b] = [ejesDCN[desde].at(-2), ejesDCN[desde].at(-1), ejesDCN[hacia][1]].map(aM)
    expect(ejesDCN[hacia][0]).toEqual(ejesDCN[desde].at(-1))
    const [da, db] = [unidad(a, p), unidad(p, b)]
    // por fuera del giro, en la dirección que va del corte de un extremo al del otro, de cara a cara del riel
    const [ux, uy] = unidad([0, 0], [da[0] - db[0], da[1] - db[1]])
    // en la bisectriz, el inglete aleja cada cara del riel del vértice: r / cos(giro / 2)
    const inglete = Math.hypot(da[0] + db[0], da[1] + db[1]) / 2
    for (const r of [0.54, 0.5685, 0.6]) {
      const punto = [p[0] + (ux * r) / inglete, p[1] + (uy * r) / inglete]
      if (!tris.some(t => dentro(punto, t))) huecos.push([epoca, desde, hacia, r])
    }
  }
  expect(huecos).toEqual([])
})
