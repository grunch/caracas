import { describe, expect, test } from 'vitest'
import { crearCoords } from '../../src/coords.js'
import { HITOS, construirHitos, validarHitos, zonasDeSupresion } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { hospitalVargas } from '../../src/hitos/datos/hospital-vargas.js'
import { parteDe } from '../../src/hitos/partes.js'
import { crearLienzo, lineal } from '../../src/hitos/lienzo.js'
import { TONO } from '../../src/hitos/piezas.js'
import { hospitalVargas as dibujarHospital } from '../../src/hitos/hospital-vargas.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { normalizarMarcas } from '../../src/marcas.js'
import { contenidoDeFicha } from '../../src/fichas.js'

const plano = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(plano)

describe('Hospital Vargas', () => {
  test('reutiliza marca y cronología existente, con una huella hospitalaria desde 1889', () => {
    expect(HITOS.filter(h => h.id === 'hospital-vargas')).toHaveLength(1)
    expect(hospitalVargas.nace).toBe(3)
    expect(hospitalVargas.partes.map(({ anio, nace, muere }) => [anio, nace, muere])).toEqual([
      [1889, 3, 4], [1911, 4, 5], [1936, 5, 0],
    ])
    expect(zonasDeSupresion([hospitalVargas]).map(z => [z.desde, z.hasta])).toEqual([[3, 0]])
    expect(hitosConPlanta().find(h => h.id === 'hospital-vargas').planta).toHaveLength(5)
    expect(hospitalVargas.suprime[0]).toHaveLength(4)
    expect(validarHitos([hospitalVargas], plano)).toEqual([])
    expect(parteDe('hospitalVargas')).toBeTypeOf('function')
  })

  test('construye las fases documentadas en una malla finita', () => {
    const datos = construirHitos([hospitalVargas], coords)
    const rangos = new Map(datos.rangos.map(r => [r.id, r]))
    const rango = rangos.get('hospital-vargas')
    expect(rango.hasta - rango.desde).toBeGreaterThan(1000)
    expect(rango.hasta - rango.desde).toBeLessThan(6000)
    expect(datos.posiciones.every(Number.isFinite)).toBe(true)
    const vidas = new Set()
    for (let i = rango.desde; i < rango.hasta; i++) vidas.add(`${datos.vidas[2 * i]}/${datos.vidas[2 * i + 1]}`)
    expect(vidas).toEqual(new Set(['3/4', '4/5', '5/0']))
  })

  test('los vanos del núcleo central quedan en sus muros exteriores, a la vista', () => {
    // Núcleo de 28 × 23 m centrado en el origen; las salas quedan lejos (a = ±28, b = ±73).
    const MEDIO_ANCHO = 14, MEDIO_FONDO = 11.5
    const vano = lineal(TONO.VANO)
    for (const anio of [1889, 1911, 1936]) {
      const lienzo = crearLienzo()
      dibujarHospital(lienzo.hito({ origen: { x: 0, z: 0 } }), { anio })
      const { posiciones, colores, normales } = lienzo.datos()
      const delNucleo = []
      for (let i = 0; i < posiciones.length / 3; i++) {
        const [x, z] = [posiciones[3 * i], posiciones[3 * i + 2]]
        const esVano = [0, 1, 2].every(k => Math.abs(colores[3 * i + k] - vano[k]) < 1e-6)
        if (esVano && Math.abs(x) < MEDIO_ANCHO + 2 && Math.abs(z) < MEDIO_FONDO + 2) delNucleo.push({ x, z, nx: Math.round(normales[3 * i]), nz: Math.round(normales[3 * i + 2]) })
      }
      const escondidos = delNucleo.filter(({ x, z }) => Math.abs(x) < MEDIO_ANCHO && Math.abs(z) < MEDIO_FONDO)
      expect(escondidos, `${anio}`).toEqual([])
      // Ocho vanos rectangulares (cuatro vértices cada uno): dos en cada una de las cuatro caras del núcleo.
      expect(delNucleo, `${anio}`).toHaveLength(8 * 4)
      const porCara = Map.groupBy(delNucleo, v => `${v.nx}/${v.nz}`)
      expect([...porCara.keys()].sort(), `${anio}`).toEqual(['-1/0', '0/-1', '0/1', '1/0'])
      for (const [cara, vertices] of porCara) {
        const [nx, nz] = cara.split('/').map(Number)
        // dos vanos por cara, uno a cada lado del eje, de 1,8 m de ancho
        const alLargo = vertices.map(v => (nx ? v.z : v.x))
        expect(vertices, `${anio} ${cara}`).toHaveLength(2 * 4)
        expect(alLargo.filter(u => u < 0), `${anio} ${cara}`).toHaveLength(4)
        expect(alLargo.filter(u => u > 0), `${anio} ${cara}`).toHaveLength(4)
        // cada uno sobre su muro, del lado de afuera, y con la normal hacia afuera
        for (const v of vertices) {
          const afuera = nx ? v.x * nx - MEDIO_ANCHO : v.z * nz - MEDIO_FONDO
          expect(afuera, `${anio} ${cara}`).toBeGreaterThan(0)
          expect(afuera, `${anio} ${cara}`).toBeLessThan(0.2)
        }
      }
    }
  })
  test('en 1889 los pabellones van en obra: muros a su altura, sin tejado; el tejado llega en 1911', () => {
    // Pabellones centrados en (a = ±28, b = ±73): se miran los vértices con |z| > 40.
    const teja = lineal(TONO.TEJA_VIEJA)
    const porAnio = {}
    for (const anio of [1889, 1911]) {
      const lienzo = crearLienzo()
      dibujarHospital(lienzo.hito({ origen: { x: 0, z: 0 } }), { anio })
      const { posiciones, colores } = lienzo.datos()
      let tejas = 0, topePabellon = 0, topeMuros = 0
      for (let i = 0; i < posiciones.length / 3; i++) {
        const [x, y, z] = [posiciones[3 * i], posiciones[3 * i + 1], posiciones[3 * i + 2]]
        if (Math.abs(z) < 40) continue
        const esTeja = [0, 1, 2].every(k => Math.abs(colores[3 * i + k] - teja[k]) < 1e-6)
        if (esTeja) tejas++
        topePabellon = Math.max(topePabellon, y)
        if (Math.abs(x) > 20) topeMuros = Math.max(topeMuros, y)
      }
      porAnio[anio] = { tejas, topePabellon, topeMuros }
    }
    // 1889: ni un vértice de teja ni nada por encima de los muros (5,7 m); los muros sí llegan a su altura.
    expect(porAnio[1889].tejas).toBe(0)
    expect(porAnio[1889].topePabellon).toBeLessThan(5.8)
    expect(porAnio[1889].topeMuros).toBeCloseTo(5.7, 1)
    // 1911: pabellones terminados, con tejado a dos aguas por encima de los muros.
    expect(porAnio[1911].tejas).toBeGreaterThan(0)
    expect(porAnio[1911].topePabellon).toBeGreaterThan(8)
  })

  test('la ficha y la marca declaran que el estado en obra de 1889 es una convención', () => {
    const texto1889 = FICHAS['hospital-vargas'].textos.find(([epoca]) => epoca === 3)[1]
    expect(texto1889).toMatch(/sin (techo|cubierta)/)
    expect(texto1889).toMatch(/convención|interpret/)
    const marca = MARCAS.find(m => m.id === 'hospital-vargas')
    expect(marca.dudas).toMatch(/sin cubierta/)
    expect(marca.dudas).toMatch(/convención|interpret/)
  })

  test('la marca va enlazada al hito y cae sobre su núcleo, no en el borde del solar', () => {
    const dato = MARCAS.find(m => m.id === 'hospital-vargas')
    expect(dato.hito).toBe('hospital-vargas')
    expect(dato.x).toBeUndefined()
    expect(dato.y).toBeUndefined()
    const marca = normalizarMarcas(MARCAS, { hitos: HITOS, coords }).find(m => m.id === 'hospital-vargas')
    expect([marca.px, marca.py]).toEqual([hospitalVargas.x, hospitalVargas.y])
    expect(marca.nace).toBe(3)
    expect(dato.dudas).not.toMatch(/pendiente/i)
  })

  test('la ficha no le atribuye al Vargas los pabellones de 1939, que son del Hospital Rísquez (Soto, 1953)', () => {
    const { dudas } = FICHAS['hospital-vargas']
    // Soto, «Apuntes para la historia médica de los hospitales del Distrito Federal», SVHM 1 (1), 1953, p. 43
    // del PDF: los pabellones Carlos J. Bello y Ángel Larralde (5-7-1939) y el de lactantes (17-12-1939)
    // van bajo el epígrafe «Hospital Municipal Risquez», el sanatorio antituberculoso de Cotiza.
    expect(dudas).toMatch(/Rísquez/)
    expect(dudas).toMatch(/revista\.svhm\.org\.ve\/ediciones\/1953\/1\/art-3/)
    expect(dudas).not.toMatch(/no localizada/)
    expect(dudas).not.toMatch(/fecha en 1939 tres pabellones nuevos/)
  })

  test('la ficha cuenta las cubiertas planas desde 1936 y deja los anexos de 1939 como duda', () => {
    const marca = normalizarMarcas(MARCAS, { hitos: HITOS, coords }).find(m => m.id === 'hospital-vargas')
    const rige = epoca => contenidoDeFicha({ marca, ficha: FICHAS['hospital-vargas'], epoca }).parrafos.find(p => p.rige).texto
    expect(rige(4)).not.toMatch(/platabanda/)
    for (const epoca of [5, 6]) {
      expect(rige(epoca)).toMatch(/platabandas/)
      expect(rige(epoca)).toMatch(/1891/)
    }
    expect(FICHAS['hospital-vargas'].dudas).toMatch(/1939/)
    expect(FICHAS['hospital-vargas'].dudas).toMatch(/1889/)
  })
})
