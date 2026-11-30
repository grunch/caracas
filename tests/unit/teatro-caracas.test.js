/**
 * El Teatro Caracas como hito (#256, y el límite R9 que el #444 registró): que el alzado salga de las cotas
 * que la prensa de 1854 publicó, que la huella use el criterio escrito entre las tres medidas que no coinciden,
 * que viva solo en 1889 y 1911, y que al morir no se lleve para siempre las casas que lo sobreviven.
 *
 * Las zonas de supresión se miden con TODOS los hitos juntos (`zonasDeSupresion(HITOS)`), que es como corre el
 * visor; medir uno solo da cifras que no son las del mapa.
 */
import { readFileSync } from 'node:fs'
import { describe, test, expect } from 'vitest'
import { teatroCaracas, TEATRO_CARACAS } from '../../src/hitos/datos/teatro-caracas.js'
import { HITOS, validarHitos, construirHitos } from '../../src/hitos.js'
import { hitosConPlanta } from '../../src/hitos/plantas.js'
import { zonasDeSupresion, puntoEnPoligono, suprimirTechos } from '../../src/hitos/suprimir.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { validarMarcas, normalizarMarcas } from '../../src/marcas.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { crearCoords } from '../../src/coords.js'

const PLANO = { ancho: 18600, alto: 14800, metro: 0.5, plaza: [8968.2, 6839] }
const coords = crearCoords(PLANO)
const datos = construirHitos(HITOS, coords)
const dossier = JSON.parse(readFileSync(new URL('../../docs/teatro-caracas-georreferencia.json', import.meta.url), 'utf8'))
const leido = dossier['teatro-caracas']
const [E1889, E1911, E1936] = [3, 4, 5]
const PIE = 0.3048

const metros = ([x0, y0], [x1, y1]) => Math.hypot(x1 - x0, y1 - y0) * PLANO.metro
const zonasEn = (epoca) => zonasDeSupresion(HITOS).filter((z) => z.desde <= epoca && (!z.hasta || z.hasta > epoca))

function alturasEn(id, epoca) {
  const { desde, hasta } = datos.rangos.find((r) => r.id === id)
  const alturas = []
  for (let i = desde; i < hasta; i++) {
    const [nace, muere] = [datos.vidas[i * 2], datos.vidas[i * 2 + 1]]
    if (nace <= epoca && !(muere && muere <= epoca)) alturas.push(datos.posiciones[i * 3 + 1])
  }
  return alturas
}

describe('el Teatro Caracas es un hito en 1889 y 1911 (#256)', () => {
  test('los hitos y las marcas del mapa siguen siendo válidos con el teatro puesto', () => {
    expect(validarHitos(HITOS, PLANO)).toEqual([])
    expect(validarMarcas(MARCAS, { hitos: HITOS, plano: PLANO })).toEqual([])
    expect(hitosConPlanta().map((h) => h.id)).toContain('teatro-caracas')
  })

  test('las cotas del alzado son las que publicó el Diario de Avisos en 1854, en pies ingleses', () => {
    expect(TEATRO_CARACAS.anchoCentral).toBeCloseTo(23 * PIE, 3) // «un cuerpo de 23 piés medidos horizontalmente»
    expect(TEATRO_CARACAS.altoCentral).toBeCloseTo(30 * PIE, 3) // «y de 30 en direccion vertical»
    expect(TEATRO_CARACAS.altoAzotea).toBeCloseTo(18.5 * PIE, 3) // «á una altura desde el pavimento de 18 y medio piés»
    expect(TEATRO_CARACAS.retranqueo).toBeCloseTo(8 * PIE, 3) // «corridas como á 8 piés de distancia hacia adentro»
    const enMetros = leido.alzado_escrito.en_metros
    expect(TEATRO_CARACAS.altoCentral).toBeCloseTo(enMetros.cuerpo_central_alto, 1)
    expect(TEATRO_CARACAS.altoAzotea).toBeCloseTo(enMetros.azoteas_alto, 1)
  })

  test('nada del modelo pasa de la cota más alta documentada más su techo de hierro', () => {
    const alto = Math.max(...alturasEn('teatro-caracas', E1889))
    expect(alto).toBeGreaterThan(TEATRO_CARACAS.altoCentral) // el techo de la sala sube sobre la cornisa
    expect(alto).toBeLessThan(TEATRO_CARACAS.altoCentral + 4)
  })

  test('todo el volumen cae dentro de la huella, y la sala y el vestíbulo la llenan de fondo a frente', () => {
    // Arrange: el borde sur de la huella es la línea de la calle; el norte, el fondo del edificio
    const bFrente = TEATRO_CARACAS.solarFondo / 2
    const bFondo = bFrente - TEATRO_CARACAS.fondo
    // Act
    const cuerpos = teatroCaracas.partes.filter((p) => p.tipo === 'cuerpo')
    const tramos = cuerpos.map(({ b, ancho }) => [b - ancho / 2, b + ancho / 2])
    // Assert: nada se sale de la huella
    for (const [a, z] of tramos) {
      expect(a, `${a} dentro de la huella`).toBeGreaterThanOrEqual(bFondo - 1e-6)
      expect(z, `${z} dentro de la huella`).toBeLessThanOrEqual(bFrente + 1e-6)
    }
    // y la sala y el vestíbulo se tocan y llegan al fondo y a la línea del retranqueo
    const grandes = tramos.filter((_, i) => cuerpos[i].largo === TEATRO_CARACAS.ancho).toSorted((p, q) => p[0] - q[0])
    expect(grandes).toHaveLength(2)
    expect(grandes[0][0]).toBeCloseTo(bFondo, 6)
    expect(grandes[0][1]).toBeCloseTo(grandes[1][0], 6)
    expect(grandes[1][1]).toBeCloseTo(bFrente - TEATRO_CARACAS.retranqueo, 6)
  })

  test('la huella usa el criterio escrito: el solar del contrato como recinto y el recuadro de 1911 como edificio', () => {
    // Arrange: el solar escrito, en metros
    const [frente, fondo] = leido.solar_escrito.metros
    // Act + Assert
    expect(TEATRO_CARACAS.solarFrente).toBeCloseTo(frente, 1)
    expect(TEATRO_CARACAS.solarFondo).toBeCloseTo(fondo, 1)
    const { norte, sur, este, oeste } = leido.plano_1911.lados_m
    expect(TEATRO_CARACAS.ancho).toBeCloseTo((norte + sur) / 2, 0)
    expect(TEATRO_CARACAS.fondo).toBeCloseTo((este + oeste) / 2, 0)
    // el edificio cabe dentro del solar y deja los callejones de la reseña
    expect(TEATRO_CARACAS.solarFrente - TEATRO_CARACAS.ancho).toBeGreaterThan(0)
    expect(TEATRO_CARACAS.solarFondo - TEATRO_CARACAS.fondo).toBeGreaterThan(0)
    // y el recuadro de 1889 es mayor que el solar escrito: por eso no se usa, y queda dicho
    expect(leido.plano_1889.lados_m.norte).toBeGreaterThan(frente)
    expect(teatroCaracas.verificar.join(' ')).toMatch(/Mestre de 1889 \(31 × 34 m leídos\) es MAYOR/)
  })

  test('el recinto cae dentro de la manzana de la Este 1 y el centro coincide con los dos planos', () => {
    const manzana = leido.manzana_del_mapa.limite_px
    for (const v of teatroCaracas.suprime[0]) expect(puntoEnPoligono(v, manzana), `${v}`).toBe(true)
    expect(metros([teatroCaracas.x, teatroCaracas.y], leido.plano_1889.centro_px)).toBeLessThan(3)
    expect(metros([teatroCaracas.x, teatroCaracas.y], leido.plano_1911.centro_px)).toBeLessThan(8)
  })

  test('R13: el recinto es chico (6 % de su manzana), así que la manzana se conserva', () => {
    const area = (TEATRO_CARACAS.solarFrente * TEATRO_CARACAS.solarFondo) / leido.manzana_del_mapa.area_m2
    expect(area).toBeLessThan(0.5)
  })

  test('el rótulo cae sobre el teatro en 1889 y en 1911, que es lo que pedía R9', () => {
    const marcas = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
    const marca = marcas.find((m) => m.id === 'teatro-caracas')
    expect(marca.hito).toBe('teatro-caracas')
    expect(puntoEnPoligono([marca.px, marca.py], teatroCaracas.planta[0])).toBe(true)
    for (const epoca of [E1889, E1911]) {
      expect(zonasEn(epoca).some((z) => puntoEnPoligono([marca.px, marca.py], z.poligono)), `época ${epoca}`).toBe(true)
    }
  })

  test('vive solo en 1889 y 1911: abrió en 1854 y ardió el 1-4-1919', () => {
    expect(teatroCaracas.nace).toBe(E1889)
    expect(teatroCaracas.muere).toBe(E1936)
    expect(alturasEn('teatro-caracas', E1889 - 1)).toHaveLength(0)
    expect(alturasEn('teatro-caracas', E1911).length).toBeGreaterThan(0)
    expect(alturasEn('teatro-caracas', E1936)).toHaveLength(0)
  })

  test('al morir no se lleva para siempre las casas que lo sobreviven (conservaLoQueLoSobrevive)', () => {
    expect(teatroCaracas.conservaLoQueLoSobrevive).toBe(true)
    // una casa que nace antes del teatro y sigue viva después de él no pierde ninguna época
    const dentro = teatroCaracas.suprime[0].reduce(([sx, sy], [x, y]) => [sx + x / 4, sy + y / 4], [0, 0])
    const vertices = new Float32Array([dentro[0] - 2, dentro[1] - 2, dentro[0] + 2, dentro[1] - 2, dentro[0] + 2, dentro[1] + 2, dentro[0] - 2, dentro[1] + 2])
    const techos = new Uint32Array([0, 4, 0, 0])
    const vida = new Uint32Array([1]) // nace en la época 1 y no muere
    const antes = vida[0]
    expect(suprimirTechos({ vertices, techos, vida }, zonasDeSupresion(HITOS))[0]).toBe(antes)
  })

  test('la ficha y la marca citan la descripción de 1854 y lo que no se sabe de 1889', () => {
    const marca = MARCAS.find((m) => m.id === 'teatro-caracas')
    expect(marca.fuente).toMatch(/1854/)
    const ficha = JSON.stringify(FICHAS['teatro-caracas'])
    expect(ficha).toMatch(/Briceño/)
    expect(ficha).toMatch(/1857/) // el derrumbe del techo, que es la duda que arrastra el modelo
  })

  test('lo que no está probado queda en verificar: el estado de 1889, las unidades y la altura de la sala', () => {
    const texto = teatroCaracas.verificar.join(' ')
    expect(texto).toMatch(/recién terminado/i)
    expect(texto).toMatch(/pies castellanos/)
    expect(texto).toMatch(/altura de la sala NO está documentada/)
    expect(texto).toMatch(/NINGUNA imagen del exterior/)
  })
})
