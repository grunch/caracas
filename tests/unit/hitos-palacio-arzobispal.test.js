import { expect, test } from 'vitest'
import { Group, Matrix3, Vector3 } from 'three'
import { HITOS, construirHitos, validarHitos, zonasDeSupresion, suprimirTechos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { compartenArea, puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { areaConSigno, recortarConvexo } from '../../src/poligono.js'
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

test('el palacio desde 1772: la envolvente colonial hasta 1843, la de 1876–1877 después y los cuerpos de atrás desde 1936', () => {
  expect(hito.nace).toBe(1)
  expect(hito.muere).toBe(0)
  for (let epoca = 1; epoca <= 6; epoca++) {
    const partes = hito.partes.filter(p => visible(p, epoca)), palacio = partes.filter(p => p.tipo === 'palacioArzobispal')
    expect(palacio.map(p => p.componente)).toEqual(['comun', 'epoca'])
    expect(etapaArzobispal(palacio[1].anio).colonial, `envolvente de la época ${epoca}`).toBe(epoca < 3)
    // los del plano de 1936, sin alzado: volúmenes de un piso
    expect(partes.filter(p => p.tipo === 'cuerpo').length > 0, `cuerpos de atrás en la época ${epoca}`).toBe(epoca >= 5)
    expect(partes.every(p => ['palacioArzobispal', 'cuerpo'].includes(p.tipo))).toBe(true)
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

// Medido en el mosaico de 1936 (px), por el centro de la tinta de cada línea: el frente sur de la plaza, de la medianera con
// el «Palacio de Justicia» a la esquina de Las Gradillas; el costado sobre la calle de Gradillas a Sociedad; los cuatro bordes
// del patio chico (en su medio) y un punto en el eje del patio largo.
const FRENTE_1936 = [[8942.4, 6949], [9036.4, 6970.5]]
const COSTADO_1936 = [[9036.4, 6970.5], [9005.1, 7125]]
const PATIO_1936 = { norte: [8998.5, 6986.7], sur: [8996.9, 6999.5], oeste: [8987.5, 6992.3], este: [9007.5, 6994.9] }
const PATIO_LARGO_1936 = [[8960, 6985], [8952, 7020], [8944, 7060]]
// Los solares del palacio en los planos calzados (docs/palacio-municipal-georreferencia.json): j, 9 y 18
const LETRAS = { 1843: [9003, 7010], 1889: [8995, 6999], 1911: [8982, 6990] }
const EPOCAS = [1, 2, 3, 4, 5, 6]
const municipal = HITOS.find(h => h.id === 'palacio-municipal')
const plantaEn = (epoca) => hitosConPlanta().filter(h => h.id === hito.id && visible(h, epoca)).flatMap(h => h.planta)
const solarEn = (epoca) => zonasDeSupresion([hito]).filter(z => z.desde <= epoca && (!z.hasta || epoca < z.hasta)).map(z => z.poligono)
const aRecta = (p, [a, b]) => {
  const d = [b[0] - a[0], b[1] - a[1]]
  return ((d[0] * (p[1] - a[1]) - d[1] * (p[0] - a[0])) / Math.hypot(...d)) * METRO
}
const grados = ([x, y]) => (Math.atan2(y, x) * 180) / Math.PI
/** Un punto del plano en metros del marco de un hito (a al este, b al sur), y al revés. */
const enMetros = ([x, y], h = hito) => {
  const n = Math.hypot(...h.eje), [u, v] = h.eje.map(k => k / n), [dx, dy] = [(x - h.x) * METRO, (y - h.y) * METRO]
  return [dx * u + dy * v, dy * u - dx * v]
}
const enPx = ([a, b]) => {
  const n = Math.hypot(...hito.eje), [u, v] = hito.eje.map(k => k / n)
  return [hito.x + (a * u - b * v) / METRO, hito.y + (a * v + b * u) / METRO]
}
/** La caja de la casa en esa época, sin los cuerpos de atrás: { oeste, este, norte, sur } en metros de su marco, y sus esquinas. */
function casaEn(epoca) {
  const ps = plantaEn(Math.min(epoca, 4)).flat().map(p => enMetros(p)), as = ps.map(p => p[0]), bs = ps.map(p => p[1])
  const [oeste, este, norte, sur] = [Math.min(...as), Math.max(...as), Math.min(...bs), Math.max(...bs)]
  return { oeste, este, norte, sur, esquinas: [[oeste, norte], [este, norte], [este, sur], [oeste, sur]].map(enPx) }
}
/** A cuántos metros queda un punto del borde más cercano de la planta. */
const aLaPlanta = (p, epoca) => Math.min(...plantaEn(epoca).flatMap(q => q.map((v, i) => {
  const w = q[(i + 1) % q.length], d = [w[0] - v[0], w[1] - v[1]]
  const t = Math.min(1, Math.max(0, ((p[0] - v[0]) * d[0] + (p[1] - v[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)))
  return Math.hypot(p[0] - v[0] - t * d[0], p[1] - v[1] - t * d[1]) * METRO
})))

test('en la manzana sur de la plaza, al lado del Palacio de Justicia, y no en la de la Catedral', () => {
  const [catedral, plaza] = ['catedral', 'plaza-bolivar'].map(id => HITOS.find(h => h.id === id))
  const [gx, gy] = esquinas.find(e => e.nombre === 'Las Gradillas').px
  for (const [x, y] of plantaEn(6).flat()) {
    expect(x, 'al oeste de la calle de Gradillas a Sociedad').toBeLessThan(gx)
    expect(y, 'del otro lado de la calle, respecto de la plaza y la Catedral').toBeGreaterThan(plaza.y + 43 / METRO)
  }
  expect(hito.y).toBeGreaterThan(gy)
  expect(hito.x).toBeLessThan(catedral.x)
  // llega hasta el Palacio de Justicia, sin pisarlo ni dejar un baldío
  const medianera = [municipal.planta[0][1], municipal.planta[0][2]]
  for (const epoca of EPOCAS) {
    const [noroeste] = casaEn(epoca).esquinas, separacion = -aRecta(noroeste, medianera)
    expect(separacion, `época ${epoca}`).toBeGreaterThan(0); expect(separacion, `época ${epoca}`).toBeLessThan(0.3)
  }
  for (const p of plantaEn(6)) for (const q of municipal.planta) expect(compartenArea(p, q)).toBe(false)
  expect(hito.verificar.length).toBeGreaterThan(2)
})

test('su frente sigue el del Palacio Municipal: una sola línea, sin escalón ni giro', () => {
  const frenteVecino = municipal.planta[0].slice(0, 2)
  expect(Math.abs(grados(hito.eje) - grados(municipal.eje)), 'grados de giro').toBeLessThan(0.1)
  for (const epoca of EPOCAS) for (const p of casaEn(epoca).esquinas.slice(0, 2)) expect(Math.abs(aRecta(p, frenteVecino)), `época ${epoca}`).toBeLessThan(0.3)
  // y se apoyan en la misma cota: los dos se anclan al pie del frente, el suelo más alto de su planta
  expect(Math.abs(aRecta([hito.x, hito.y], frenteVecino))).toBeLessThan(0.3)
  expect(Math.abs(aRecta([municipal.x, municipal.y], frenteVecino))).toBeLessThan(0.3)
})

test('el frente, el costado y los patios van donde los dibuja el plano de 1936', () => {
  for (const epoca of EPOCAS) {
    const [noroeste, noreste, sureste] = casaEn(epoca).esquinas
    // cerca de la línea y adentro de la manzana: si el solar la pasa, el generador la agranda y la cuadra entera
    for (const p of [noroeste, noreste]) { expect(aRecta(p, FRENTE_1936), 'el frente').toBeLessThan(0.5); expect(aRecta(p, FRENTE_1936), 'el frente').toBeGreaterThan(0) }
    for (const p of [noreste, sureste]) { expect(aRecta(p, COSTADO_1936), 'el costado').toBeLessThan(0.7); expect(aRecta(p, COSTADO_1936), 'el costado').toBeGreaterThan(0) }
    for (const [nombre, punto] of Object.entries(PATIO_1936)) expect(aLaPlanta(punto, epoca), `borde ${nombre} del patio, época ${epoca}`).toBeLessThan(0.3)
  }
  const centro = [0, 1].map(k => Object.values(PATIO_1936).reduce((s, p) => s + p[k], 0) / 4)
  for (const epoca of EPOCAS) for (const p of [centro, ...PATIO_LARGO_1936]) {
    expect(plantaEn(epoca).some(q => puntoEnPoligono(p, q)), `patio abierto en la época ${epoca}`).toBe(false)
    expect(solarEn(epoca).some(q => puntoEnPoligono(p, q)), `del solar en la época ${epoca}`).toBe(true)
  }
})

test('desde 1936, los cuerpos de atrás que dibuja el plano a los lados del patio largo', () => {
  // la faja junto al Palacio de Justicia y el ala del este, con su punta angosta
  const [faja, ala, punta] = [[8943, 6990], [8972, 7015], [8963, 7038]]
  for (const epoca of EPOCAS) for (const p of [faja, ala, punta]) expect(plantaEn(epoca).some(q => puntoEnPoligono(p, q)), `época ${epoca}`).toBe(epoca >= 5)
  const plantas = plantaEn(5)
  // se tocan por los lados, sin montarse
  plantas.forEach((p, i) => plantas.slice(i + 1).forEach(q => expect(Math.abs(areaConSigno(recortarConvexo(p, q)))).toBeLessThan(1e-6)))
})

test('las letras de los planos de 1843, 1889 y 1911 caen en su solar', () => {
  for (const [epoca, anio] of [[2, 1843], [3, 1889], [4, 1911]]) {
    const cerca = Math.min(...solarEn(epoca).map(p => puntoEnPoligono(LETRAS[anio], p) ? 0
      : Math.min(...p.map((v, i) => Math.abs(aRecta(LETRAS[anio], [v, p[(i + 1) % p.length]]))))))
    expect(cerca, `${anio}`).toBeLessThan(12.4) // el error del peor calce
  }
})

test('los seis balcones miran a la plaza, al norte, y los cuatro del costado a Las Gradillas, al este', () => {
  const d = construirHitos([{ ...hito, partes: hito.partes.filter(p => p.tipo === 'palacioArzobispal') }], coords)
  const { puntos } = enMarco(d, hito)
  const min = k => Math.min(...puntos.map(p => p[k])), max = k => Math.max(...puntos.map(p => p[k]))
  // el modelo llena su planta: sobresalen la cornisa, los aleros y los balcones, y nada por la medianera ni por el fondo
  const { oeste, este, norte, sur } = casaEn(5)
  for (const v of [oeste - min('a'), max('b') - sur]) { expect(v).toBeGreaterThan(-0.1); expect(v).toBeLessThan(0.3) }
  for (const v of [max('a') - este, norte - min('b')]) { expect(v).toBeGreaterThan(0.8); expect(v).toBeLessThan(1.3) }
  expect(max('y')).toBeGreaterThan(10); expect(max('y')).toBeLessThan(12)
  // el canto de las losas de los balcones (y = 4,6 a 4,78), de punta a punta: su medio es el eje del vano, desde la esquina
  const centros = (vs) => {
    const cantos = [...new Set(vs.map(v => Math.round(v * 100) / 100))].sort((p, q) => p - q)
    return cantos.flatMap((v, i) => (i % 2 ? [(cantos[i - 1] + v) / 2] : []))
  }
  const losas = puntos.filter(p => p.y > 4.6 && p.y < 4.79)
  const deFrente = centros(losas.filter(p => p.b < norte - 0.8).map(p => este - p.a)), deCostado = centros(losas.filter(p => p.a > este + 0.8).map(p => p.b - norte))
  expect(deFrente).toHaveLength(6); expect(deCostado).toHaveLength(4)
  ;[2, 10.1, 16.7, 24.5, 31.5, 39.5].forEach((m, i) => expect(Math.abs(deFrente[i] - m), `vano ${i + 1} del frente`).toBeLessThan(0.3))
  ;[3.8, 8.95, 12.85, 18.1].forEach((m, i) => expect(Math.abs(deCostado[i] - m), `vano ${i + 1} del costado`).toBeLessThan(0.3))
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
  const [a, b] = enMetros([0, 1].map(k => Object.values(PATIO_1936).reduce((s, p) => s + p[k], 0) / 4))
  expect(puntos.filter(p => Math.abs(p.a - a) < 4 && Math.abs(p.b - b) < 2 && p.y > 1)).toEqual([])
})

test('compartir lo común no omite ni duplica piezas respecto al modelo de cada año', () => {
  const d = construirHitos([{ ...hito, partes: hito.partes.filter(p => p.tipo === 'palacioArzobispal') }], coords)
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

test('las calles al pie de sus fachadas quedan sin árboles, y el del patio sigue', () => {
  const enCalle = p => hito.sinArboles.some(z => puntoEnPoligono(p, z))
  // las matas que el generador deja en la calzada con los datos de esta versión
  for (const p of [[9007, 6960], [8997, 6958], [9056, 6984], [9055, 6979]]) expect(enCalle(p), `${p}`).toBe(true)
  expect(enCalle([8994, 6993])).toBe(false)
})
