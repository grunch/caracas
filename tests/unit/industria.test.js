import { describe, expect, test } from 'vitest'
import { crearCoords } from '../../src/coords.js'
import { HITOS, construirHitos, validarHitos, zonasDeSupresion, suprimirTechos } from '../../src/hitos.js'
import { desempacarVida, empacarVida } from '../../src/vida.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { mataderoSanMartin } from '../../src/hitos/datos/industria.js'
import { parteDe } from '../../src/hitos/partes.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'

const plano = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(plano)

/** El área en m² de un polígono de píxeles del plano (0,5 m/px), por la fórmula del cordón. */
const areaM2 = (poligono) => {
  const doble = poligono.reduce((suma, [x, y], i) => {
    const [xs, ys] = poligono[(i + 1) % poligono.length]
    return suma + x * ys - xs * y
  }, 0)
  return Math.abs(doble / 2) * 0.25
}

describe('Matadero viejo de San Martín (#361)', () => {
  test('se registra una sola vez y vive de 1889 a 1911', () => {
    expect(HITOS.filter(h => h.id === 'matadero-san-martin')).toHaveLength(1)
    expect([mataderoSanMartin.nace, mataderoSanMartin.muere]).toEqual([3, 5])
    expect(zonasDeSupresion([mataderoSanMartin]).map(z => [z.desde, z.hasta])).toEqual([[3, 5]])
    expect(validarHitos([mataderoSanMartin], plano)).toEqual([])
    expect(parteDe('mataderoSanMartin')).toBeTypeOf('function')
  })

  test('el recinto leído del plano de Mestre mide 126 × 124 m y no se sale de su manzana', () => {
    expect(mataderoSanMartin.suprime).toHaveLength(1)
    expect(areaM2(mataderoSanMartin.suprime[0])).toBeCloseTo(126 * 124, 0)
    // el centro cae sobre la manzana del Nuevo Circo, que ocupa el mismo solar desde 1919
    expect([mataderoSanMartin.x, mataderoSanMartin.y]).toEqual([10355, 8246])
  })

  test('el anillo se cierra por el norte en 1911: la planta cambia de etapa', () => {
    const entradas = hitosConPlanta().filter(h => h.id === 'matadero-san-martin')
    // las crujías este, oeste y sur (con su saliente) en las dos épocas; el lado norte, por etapa
    expect(entradas.map(e => [e.nace, e.muere, e.planta.length])).toEqual([[3, 5, 4], [3, 4, 1], [4, 5, 1]])
    const [, mil889, mil911] = entradas
    // el cuerpo suelto de 1889 es más corto que la crujía que lo reemplaza en 1911
    expect(areaM2(mil911.planta[0])).toBeGreaterThan(areaM2(mil889.planta[0]))
    for (const entrada of entradas) for (const pieza of entrada.planta) expect(pieza).toHaveLength(4)
  })

  test('nunca convive con el Nuevo Circo, que ocupa el mismo solar desde 1936', () => {
    const circo = HITOS.find(h => h.id === 'nuevo-circo')
    expect(mataderoSanMartin.muere).toBeLessThanOrEqual(circo.nace)
    expect(Math.hypot(circo.x - mataderoSanMartin.x, circo.y - mataderoSanMartin.y) * 0.5).toBeLessThan(40)
  })

  test('construye las dos etapas en una malla finita', () => {
    const datos = construirHitos([mataderoSanMartin], coords)
    const rango = datos.rangos.find(r => r.id === 'matadero-san-martin')
    expect(rango.hasta - rango.desde).toBeGreaterThan(500)
    expect(rango.hasta - rango.desde).toBeLessThan(8000)
    expect(datos.posiciones.every(Number.isFinite)).toBe(true)
    const vidas = new Set()
    for (let i = rango.desde; i < rango.hasta; i++) vidas.add(`${datos.vidas[2 * i]}/${datos.vidas[2 * i + 1]}`)
    expect(vidas).toEqual(new Set(['3/4', '4/5']))
  })

  test('tiene marca con ficha, con la contradicción de la fuente escrita en las dudas', () => {
    const marca = MARCAS.find(m => m.id === 'matadero-san-martin')
    expect(marca.hito).toBe('matadero-san-martin')
    expect([marca.nace, marca.muere]).toEqual([3, 5])
    expect(marca.fuente).toMatch(/Mestre|1889/)
    expect(marca.dudas).toMatch(/norte/)
    expect(FICHAS['matadero-san-martin'].dudas).toMatch(/interpretativ/i)
  })
})

describe('Matadero Público de El Empedrado (#362)', () => {
  const h = HITOS.find(x => x.id === 'matadero-empedrado')

  test('vive solo en 1911 y pasa la validación', () => {
    expect(HITOS.filter(x => x.id === 'matadero-empedrado')).toHaveLength(1)
    expect([h.nace, h.muere]).toEqual([4, 5])
    expect(validarHitos([h], plano)).toEqual([])
    expect(parteDe('mataderoEmpedrado')).toBeTypeOf('function')
  })

  test('las seis piezas son las manchas rojas de Razetti y caben en el recinto de puntos', () => {
    expect(h.planta).toHaveLength(6)
    const total = h.planta.reduce((s, p) => s + areaM2(p), 0)
    // las manchas medidas sobre el calce suman 3.258 + 6.233 + 331 + 381 + 67 m² (el cuerpo en L va en dos piezas)
    expect(total).toBeGreaterThan(9000)
    expect(total).toBeLessThan(11500)
    expect(areaM2(h.suprime[0])).toBeCloseTo(370 * 180, 0)
    const dentro = ([x, y]) => {
      const r = h.suprime[0]
      let c = false
      for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
        const [xi, yi] = r[i], [xj, yj] = r[j]
        if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c
      }
      return c
    }
    for (const pieza of h.planta) for (const v of pieza) expect(dentro(v)).toBe(true)
  })

  test('queda al oeste, junto al río Catia, donde el plano de 1936 rotula «ANTIGUO MATADERO»', () => {
    expect(h.x).toBeGreaterThan(3350)
    expect(h.x).toBeLessThan(3820 + 100)
    expect(h.y).toBeGreaterThan(8800)
    expect(h.y).toBeLessThan(9300)
  })

  test('construye una malla finita que solo vive en 1911', () => {
    const datos = construirHitos([h], coords)
    const rango = datos.rangos.find(r => r.id === 'matadero-empedrado')
    expect(rango.hasta - rango.desde).toBeGreaterThan(300)
    expect(rango.hasta - rango.desde).toBeLessThan(6000)
    expect(datos.posiciones.every(Number.isFinite)).toBe(true)
    const vidas = new Set()
    for (let i = rango.desde; i < rango.hasta; i++) vidas.add(`${datos.vidas[2 * i]}/${datos.vidas[2 * i + 1]}`)
    expect(vidas).toEqual(new Set(['4/5']))
  })
})

describe('Cervecería Nacional (#363)', () => {
  const h = HITOS.find(x => x.id === 'cerveceria-nacional')

  test('vive en 1911 con la planta de la mancha n.º 53 de Razetti', () => {
    expect([h.nace, h.muere]).toEqual([4, 5])
    expect(validarHitos([h], plano)).toEqual([])
    expect(areaM2(h.planta[0])).toBeCloseTo(24 * 48, 0)
    expect(hitosConPlanta().filter(x => x.id === 'cerveceria-nacional')).toHaveLength(1)
  })

  test('el frente da a la avenida Este, cerca de la esquina La Guía y al oeste del Hospital Militar de 1911', () => {
    const laGuia = [11867.6, 7259.4]
    const distM = Math.hypot(h.x - laGuia[0], h.y - laGuia[1]) * 0.5
    expect(distM).toBeGreaterThan(80)
    expect(distM).toBeLessThan(160)
  })

  test('construye una malla finita que solo vive en 1911', () => {
    const datos = construirHitos([h], coords)
    const rango = datos.rangos.find(r => r.id === 'cerveceria-nacional')
    expect(rango.hasta - rango.desde).toBeGreaterThan(50)
    expect(datos.posiciones.every(Number.isFinite)).toBe(true)
    const vidas = new Set()
    for (let i = rango.desde; i < rango.hasta; i++) vidas.add(`${datos.vidas[2 * i]}/${datos.vidas[2 * i + 1]}`)
    expect(vidas).toEqual(new Set(['4/5']))
  })
})

describe('marcas y fichas de la industria', () => {
  test.each([
    ['matadero-empedrado', 4, 5, /42/],
    ['cerveceria-nacional', 4, 5, /53/],
  ])('%s: marca que cuelga de su hito, con la misma vida, la leyenda de Razetti y su ficha', (id, nace, muere, numero) => {
    const marca = MARCAS.find(m => m.id === id)
    expect(marca.hito).toBe(id)
    expect([marca.nace, marca.muere]).toEqual([nace, muere])
    expect(marca.clase).toBeUndefined()
    expect(marca.fuente).toMatch(numero)
    expect(marca.fuente).toMatch(/https:\/\//)
    expect(FICHAS[id].textos.map(([e]) => e)).toEqual([4])
    expect(FICHAS[id].dudas).toMatch(/interpretativ/i)
  })

  test('el matadero de San Martín se llama «Antiguo Matadero» en 1911, como en el plano de Razetti', () => {
    const marca = MARCAS.find(m => m.id === 'matadero-san-martin')
    expect(marca.nombres.map(([e, n]) => [e, n])).toEqual([[3, 'Matadero'], [4, 'Antiguo Matadero']])
  })

  test('en 1772, 1843, 1936 y 1946 no hay ningún hito ni marca de la industria', () => {
    const ids = ['matadero-san-martin', 'matadero-empedrado', 'cerveceria-nacional']
    for (const epoca of [1, 2, 5, 6]) {
      const vive = (o) => o.nace <= epoca && (o.muere === 0 || epoca < o.muere)
      expect(HITOS.filter(h => ids.includes(h.id) && vive(h))).toEqual([])
      expect(MARCAS.filter(m => ids.includes(m.id) && vive(m))).toEqual([])
    }
  })
})

describe('las casas que sobreviven a la industria vuelven después (#466)', () => {
  /** Una casa genérica cuadrada de `lado` px centrada en el origen del hito, que vive desde `nace` sin morir. */
  const casaEn = (h, nace, lado = 20) => {
    const [x, y] = [h.x - lado / 2, h.y - lado / 2]
    const anillo = [[x, y], [x + lado, y], [x + lado, y + lado], [x, y + lado]]
    return { vertices: new Float32Array(anillo.flat()), techos: new Uint32Array([0, 4, 1, 0]), vida: new Uint32Array([empacarVida({ nace })]) }
  }

  test.each(['matadero-san-martin', 'matadero-empedrado', 'cerveceria-nacional'])(
    '%s: la casa que nace antes y sigue en 1936 se tapa solo mientras el hito está en pie', (id) => {
      const h = HITOS.find(x => x.id === id)
      const [vida] = suprimirTechos(casaEn(h, 2), zonasDeSupresion([h]))
      const { nace, muere, hueco } = desempacarVida(vida)
      expect([nace, muere]).toEqual([2, 0])
      for (let e = 2; e < 7; e++) expect(Boolean(hueco & (1 << e)), `época ${e}`).toBe(e >= h.nace && e < h.muere)
    })
})
