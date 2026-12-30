import { PLANTA } from '../../src/hitos/palacio-arzobispal-modelo.js'
import { expect, test } from 'vitest'
import { Group, Matrix3, Vector3 } from 'three'
import { HITOS, construirHitos, validarHitos, zonasDeSupresion, suprimirTechos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { compartenArea, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { crearCoords } from '../../src/coords.js'
import { MAT } from '../../src/hitos/lienzo.js'
import { METRO } from '../../src/hitos/datos/marco.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { normalizarMarcas } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { contenidoDeFicha } from '../../src/fichas.js'
import { crearPalacioArzobispal } from '../../src/hitos/palacio-arzobispal-modelo.js'
import { etapaArzobispal, ANIOS_ARZOBISPAL } from '../../src/hitos/palacio-arzobispal-datos.js'
import { piezasDelArzobispal } from '../../src/hitos/palacio-arzobispal.js'
import esquinas from '../../tools/geo/esquinas/1936-esquinas.json'

const plano = { ancho: 18600, alto: 14800, metro: .5, plaza: [8968.2, 6839] }
const coords = crearCoords(plano)
const hito = HITOS.find(h => h.id === 'palacio-arzobispal')
const ANIO_DE_EPOCA = [0, 1772, 1843, 1889, 1911, 1936]
const visible = (p, epoca) => p.nace <= epoca && (!p.muere || epoca < p.muere)
const triangulos = (g) => (g.index?.count ?? g.attributes.position.count) / 3

const liberar = (edificio) => {
  const geos = new Set(), mats = new Set()
  edificio.traverse(o => { if (o.isMesh) { geos.add(o.geometry); mats.add(o.material) } })
  geos.forEach(g => g.dispose()); mats.forEach(m => m.dispose())
}

/** Vértices del hito en su marco: a hacia el este (eje del damero), b hacia el sur, y arriba. */
function enMarco(d, h) {
  const origen = coords.aMundo(h.x, h.y), [ex, ez] = h.eje.map(v => v / Math.hypot(...h.eje))
  const puntos = []
  for (let i = 0; i < d.posiciones.length / 3; i++) {
    const x = d.posiciones[i * 3] - origen.x, z = d.posiciones[i * 3 + 2] - origen.z
    puntos.push({ a: x * ex + z * ez, b: -x * ez + z * ex, y: d.posiciones[i * 3 + 1], i })
  }
  return { puntos, origen }
}

test('el palacio desde 1772: la envolvente colonial hasta 1843, la de 1876–1877 después y el tramo ciego desde 1911', () => {
  expect(hito.nace).toBe(1)
  expect(hito.muere).toBe(0)
  expect(hito.partes.every(p => p.tipo === 'palacioArzobispal')).toBe(true)
  for (let epoca = 1; epoca <= 6; epoca++) {
    const partes = hito.partes.filter(p => visible(p, epoca))
    expect(partes.map(p => p.componente)).toEqual(['comun', 'epoca', ...(epoca >= 4 ? ['ampliacion'] : [])])
    expect(etapaArzobispal(partes[1].anio).colonial, `envolvente de la época ${epoca}`).toBe(epoca < 3)
  }
  expect(hito.partes.filter(p => visible(p, 0))).toEqual([])
  expect(validarHitos([hito], plano)).toEqual([])
})

test('la cronología: Palacio Episcopal antes de 1803, reforma guzmancista desde 1889 y nada moderno', () => {
  expect(etapaArzobispal(1772).nombre).toBe('Palacio Episcopal')
  expect(etapaArzobispal(1843).nombre).toBe('Palacio Arzobispal')
  expect([1772, 1843].map(a => etapaArzobispal(a).colonial)).toEqual([true, true])
  expect([1889, 1911, 1936].map(a => etapaArzobispal(a).id)).toEqual(['guzmancista', 'guzmancista', 'guzmancista'])
  expect(Math.max(...ANIOS_ARZOBISPAL)).toBeLessThanOrEqual(1936)
  expect(() => etapaArzobispal(1980)).toThrow(RangeError)
  expect(hito.partes.some(p => p.anio > 1936)).toBe(false)
})

// Leído en el mosaico de 1936 (px): el frente sur de la plaza, del «Palacio de Justicia» a la esquina de Las Gradillas,
// el costado sobre la calle de Gradillas a Sociedad y el patio cuadrado de la casa de la esquina.
const FRENTE_1936 = [[8944.4, 6951.7], [9037.3, 6970.6]]
const COSTADO_1936 = [[9037.3, 6970.6], [9028.3, 7014]]
const PATIO_1936 = [8998.5, 6993.4]
// Los solares del palacio en los planos calzados (docs/palacio-municipal-georreferencia.json): j, 9 y 18
const LETRAS = { 1843: [9003, 7010], 1889: [8995, 6999], 1911: [8982, 6990] }
const plantaEn = (epoca) => hitosConPlanta().filter(h => h.id === hito.id && visible(h, epoca)).flatMap(h => h.planta)
const solarEn = (epoca) => zonasDeSupresion([hito]).filter(z => z.desde <= epoca && (!z.hasta || epoca < z.hasta)).map(z => z.poligono)
const aRecta = (p, [a, b]) => {
  const d = [b[0] - a[0], b[1] - a[1]]
  return ((d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0])) / Math.hypot(...d)) * METRO
}

test('en la manzana sur de la plaza, al lado del Palacio de Justicia, y no en la de la Catedral', () => {
  const [catedral, plaza, municipal] = ['catedral', 'plaza-bolivar', 'palacio-municipal'].map(id => HITOS.find(h => h.id === id))
  const [gx, gy] = esquinas.find(e => e.nombre === 'Las Gradillas').px
  for (const [x, y] of plantaEn(6).flat()) {
    expect(x, 'al oeste de la calle de Gradillas a Sociedad').toBeLessThan(gx)
    expect(x, 'al este del Palacio de Justicia').toBeGreaterThan(municipal.x)
  }
  expect(hito.y).toBeGreaterThan(plaza.y + 43 / METRO)
  expect(hito.y).toBeGreaterThan(gy) // del otro lado de la calle, respecto de la Catedral
  expect(hito.x).toBeLessThan(catedral.x)
  // desde 1911 llega hasta el Palacio de Justicia sin pisarlo ni dejar un baldío
  const linderos = municipal.planta.flat(), muro = plantaEn(5).flat()
  expect(Math.min(...muro.map(p => Math.min(...linderos.map(q => Math.hypot(p[0] - q[0], p[1] - q[1]) * METRO))))).toBeLessThan(1)
  for (const p of plantaEn(5)) for (const q of municipal.planta) expect(compartenArea(p, q)).toBe(false)
  expect(hito.verificar.length).toBeGreaterThan(2)
})

test('las letras de los planos de 1843, 1889 y 1911 caen en su solar', () => {
  for (const [epoca, anio] of [[2, 1843], [3, 1889], [4, 1911]]) {
    const cerca = Math.min(...solarEn(epoca).map(p => puntoEnPoligono(LETRAS[anio], p) ? 0
      : Math.min(...p.map((v, i) => Math.abs(aRecta(LETRAS[anio], [v, p[(i + 1) % p.length]]))))))
    expect(cerca, `${anio}`).toBeLessThan(12.4) // el error del peor calce
  }
})

test('el frente, el costado y el patio van donde los dibuja el plano de 1936', () => {
  const puntos = plantaEn(5).flat()
  const alFrente = puntos.map(p => aRecta(p, FRENTE_1936)), alCostado = puntos.map(p => aRecta(p, COSTADO_1936))
  expect(Math.min(...alFrente)).toBeGreaterThan(-0.6); expect(Math.min(...alFrente)).toBeLessThan(0.6)
  expect(Math.min(...alCostado)).toBeGreaterThan(-0.6); expect(Math.min(...alCostado)).toBeLessThan(0.6)
  expect(plantaEn(5).some(p => puntoEnPoligono(PATIO_1936, p))).toBe(false)
  expect(solarEn(5).some(p => puntoEnPoligono(PATIO_1936, p))).toBe(true)
})

test('los seis balcones miran a la plaza, al norte, y los cuatro del costado a Las Gradillas, al este', () => {
  const d = construirHitos([hito], coords)
  const { puntos } = enMarco(d, hito)
  const balcones = puntos.filter(p => p.y > 4.6 && p.y < 6)
  const min = k => Math.min(...puntos.map(p => p[k])), max = k => Math.max(...puntos.map(p => p[k]))
  // balcones volados sobre la calle de la plaza (−b) y sobre la de Gradillas a Sociedad (+a); medianera ciega al oeste
  expect(Math.min(...balcones.map(p => p.b))).toBeLessThan(-11.9)
  expect(Math.max(...balcones.map(p => p.a))).toBeGreaterThan(19.3)
  expect(min('a')).toBeGreaterThan(-29.6); expect(max('a')).toBeLessThan(20)
  expect(min('b')).toBeGreaterThan(-12.7); expect(max('b')).toBeLessThan(12)
  expect(max('y')).toBeGreaterThan(10); expect(max('y')).toBeLessThan(12)
  const origen = coords.aMundo(hito.x, hito.y)
  let errorAncla = 0
  for (let i = 0; i < d.anclas.length / 4; i++) errorAncla = Math.max(errorAncla, Math.abs(d.anclas[i * 4] - origen.x), Math.abs(d.anclas[i * 4 + 1] - origen.z))
  expect(errorAncla).toBeLessThan(.001)
  expect(d.posiciones.every(Number.isFinite)).toBe(true)
  expect(d.normales.every(Number.isFinite)).toBe(true)
}, 20_000)

test('nada queda sobre el patio: se ve el cielo desde él', () => {
  const d = construirHitos([hito], coords)
  const { puntos } = enMarco(d, hito)
  const [a, b] = [1.3, 4] // el centro del patio en el marco del hito
  expect(puntos.filter(p => Math.abs(p.a - a) < 4 && Math.abs(p.b - b) < 2 && p.y > 1)).toEqual([])
})

test('compartir lo común no omite ni duplica piezas respecto al modelo de cada año', () => {
  const d = construirHitos([hito], coords)
  for (let epoca = 1; epoca <= 5; epoca++) {
    let visibles = 0, esperados = 0
    for (let j = 0; j < d.indices.length; j += 3) {
      const v = d.indices[j]
      if (visible({ nace: d.vidas[v * 2], muere: d.vidas[v * 2 + 1] }, epoca)) visibles++
    }
    const { edificio } = crearPalacioArzobispal({ anio: ANIO_DE_EPOCA[epoca] })
    edificio.traverse(o => { if (o.isMesh) esperados += triangulos(o.geometry) })
    liberar(edificio)
    expect(visibles, `triángulos visibles en ${ANIO_DE_EPOCA[epoca]}`).toBe(esperados)
  }
  // a escala de ciudad: liviano, con las tejas del lienzo en vez de una barra por canal
  expect(d.indices.length / 3).toBeLessThan(30_000)
  expect([...d.hitos].filter((_, i) => i % 4 === 2).some(m => m === MAT.TEJA)).toBe(true)
}, 20_000)

test('lo que cambia de color o de forma con la época no queda en lo común', () => {
  for (const anio of [1772, 1889]) {
    const { edificio } = crearPalacioArzobispal({ anio })
    const comun = piezasDelArzobispal(edificio, 'comun'), epoca = piezasDelArzobispal(edificio, 'epoca')
    expect(piezasDelArzobispal(edificio, 'ampliacion')).toEqual([])
    let total = 0
    edificio.traverse(o => { if (o.isMesh) total++ })
    expect(comun.length + epoca.length).toBe(total)
    expect(comun.some(m => m.material.name === 'muro' || m.material.name === 'teja')).toBe(false)
    liberar(edificio)
  }
  expect(() => piezasDelArzobispal(new Group(), 'comun')).toThrow(/Envolvente/)
  const { edificio } = crearPalacioArzobispal({ anio: 1889 })
  expect(() => piezasDelArzobispal(edificio, 'patios')).toThrow(RangeError)
  liberar(edificio)
})

test('los faldones de teja tienen la normal hacia arriba', () => {
  for (const anio of [1772, 1889]) {
    const { edificio, cubiertas } = crearPalacioArzobispal({ anio })
    edificio.updateMatrixWorld(true)
    let faldones = 0, invertidas = 0
    cubiertas.traverse(o => {
      if (!o.isMesh || o.geometry.type !== 'BufferGeometry') return
      const giro = new Matrix3().getNormalMatrix(o.matrixWorld), n = o.geometry.attributes.normal
      for (let i = 0; i < n.count; i++) {
        if (new Vector3().fromBufferAttribute(n, i).applyMatrix3(giro).y > .01) faldones++; else invertidas++
      }
    })
    expect(faldones).toBeGreaterThan(0); expect(invertidas).toBe(0)
    liberar(edificio)
  }
})

test('las casas genéricas del solar se apagan desde 1772 sin mutar sus datos', () => {
  const zonas = zonasDeSupresion([hito])
  expect(zonas[0]).toMatchObject({ desde: 1, hasta: 0 })
  const casa = { vertices: new Float32Array(hito.suprime[0].flat()), techos: new Uint32Array([0, 4, 1, 0]), vida: new Uint32Array([0]) }
  expect([...suprimirTechos(casa, zonas)]).toEqual([8])
  expect([...casa.vida]).toEqual([0])
})

test('la ficha: Palacio Episcopal en 1772, Palacio Arzobispal después, con fuentes y dudas', () => {
  const marca = normalizarMarcas(MARCAS, { hitos: HITOS, coords }).find(m => m.id === hito.id)
  for (const [epoca, titulo] of [[1, 'Palacio Episcopal'], [2, 'Palacio Arzobispal'], [3, 'Palacio Arzobispal'], [5, 'Palacio Arzobispal']]) {
    const ficha = contenidoDeFicha({ marca, ficha: FICHAS[hito.id], epoca })
    expect(ficha.existe).toBe(true); expect(ficha.titulo).toBe(titulo)
    expect(ficha.dudas).toMatch(/hipótesis|interpreta/)
  }
  expect(contenidoDeFicha({ marca, ficha: FICHAS[hito.id], epoca: 0 }).existe).toBe(false)
  const textos = Object.fromEntries(FICHAS[hito.id].textos)
  expect(textos[2]).toContain('1803')
  expect(textos[3]).toContain('1876')
  expect(textos[1]).toMatch(/lado sur de la plaza/)
  expect(textos[1]).toContain('1641') // el primero, junto a la Catedral, cayó con el terremoto
  expect(FICHAS[hito.id].hoy).toContain('1980')
  expect(MARCAS.find(m => m.id === hito.id).fuente).toContain('iamvenezuela.org')
})

test('la planta reservada mide lo mismo que el modelo, con el tramo de 1911 y sin él', () => {
  const frenteDe = epoca => { const a = plantaEn(epoca).flat().map(([x, y]) => (x * hito.eje[0] + y * hito.eje[1]) / Math.hypot(...hito.eje) * METRO); return Math.max(...a) - Math.min(...a) }
  expect(frenteDe(3)).toBeCloseTo(PLANTA.ancho, 1)
  expect(frenteDe(4)).toBeCloseTo(PLANTA.ancho + PLANTA.tramo, 1)
})

test('las calles al pie de sus fachadas quedan sin árboles, y el del patio sigue', () => {
  const enCalle = p => hito.sinArboles.some(z => puntoEnPoligono(p, z))
  // las matas que el generador deja en la calzada con los datos de esta versión
  for (const p of [[9007, 6960], [8997, 6958], [9056, 6984], [9055, 6979]]) expect(enCalle(p), `${p}`).toBe(true)
  expect(enCalle([8994, 6993])).toBe(false)
})
