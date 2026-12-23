import { MARCAS_CAMINOS } from '../../src/caminos-datos.js'
import { test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { lugaresBase } from '../../src/buscador/lugares-base.js'
import { lugaresDe } from '../../src/buscador/lugares.js'
import { indexarEsquinas, resolver, sugerir } from '../../src/buscador.js'
import { HITOS_LIVIANOS } from '../../src/hitos/livianos.js'
import { salidas, plazoletas } from '../../src/corredores.js'
import { puntoEnPoligono } from '../../src/hitos/suprimir.js'
import { EJES_CAMINOS_1889, TRAMOS_CAMINOS_1889 } from '../../src/hitos/datos/caminos-1889.js'
import { EJES_1889 } from '../../src/hitos/datos/tranvias-vias-1889.js'
import { EJES } from '../../src/hitos/datos/tranvias-vias.js'
import { EJE_LA_PASTORA } from '../../src/hitos/datos/tranvia-la-pastora.js'
import { ejesDCN } from '../../src/hitos/datos/tranvias-dcn.js'
import { VIAS_1889 } from '../../src/hitos/datos/ferrocarriles-vias-1889.js'
import { VIAS_1911 } from '../../src/hitos/datos/ferrocarriles-vias-1911.js'
import { VIAS } from '../../src/hitos/datos/ferrocarriles-vias.js'

const plaza = [8968.2, 6839]
const esquinas = JSON.parse(readFileSync('tools/geo/esquinas/1936-esquinas.json', 'utf8'))
const lugares = lugaresDe(HITOS_LIVIANOS)
const indice = indexarEsquinas(esquinas, { plaza, metro: .5, lugares })
const porId = id => lugares.find(l => l.id === id)
const buscar = (nombre, epoca) => resolver(indice, nombre, { epoca })

test('el marco de dibujo nunca es el destino de las vías, incluso sin los alias', () => {
  for (const lista of [lugaresBase(HITOS_LIVIANOS), lugares]) {
    expect(lista.filter(l => l.px[0] === plaza[0] && l.px[1] === plaza[1]).map(l => l.id)).toEqual([])
  }
  expect(buscar('Plaza Bolívar', 5).lugar.id).toBe('plaza-bolivar')
})

test('Sucre, San Martín y las demás salidas apuntan al eje de su propio tramo', () => {
  for (const [id, nombre, año, , eje] of salidas) {
    if (id === 'vega') continue
    const { lugar, px } = buscar(nombre, año === 1911 ? 4 : 5)
    expect(lugar.id).toBe('salida-' + id)
    expect(eje).toContainEqual(px)
    expect(lugar.aproximado).toBe(true)
    expect(lugar.nace).toBe(año === 1911 ? 4 : 5)
  }
  const [exterior, hueco] = plazoletas[0][3]
  const { px } = porId('plazoleta-san-martin')
  expect(puntoEnPoligono(px, exterior)).toBe(true)
  expect(puntoEnPoligono(px, hueco)).toBe(false)
})

test('los caminos de Mestre llevan a tramos conservados después del corte por agua', () => {
  for (const [id, ejes] of Object.entries(EJES_CAMINOS_1889)) {
    const lugar = porId(id)
    expect(lugar).toMatchObject({ nace: 3, muere: 4, aproximado: true })
    expect(ejes.flat()).toContainEqual(lugar.px)
    expect(TRAMOS_CAMINOS_1889.flat()).toContainEqual(lugar.px)
    const { x, y } = MARCAS_CAMINOS.find(m => m.id === id)
    expect(lugar.px).toEqual([x, y])
  }
  expect(porId('camino-de-catia-1843').px).toEqual([6883.6, 5480.3])
})

test('los cuatro tranvías usan puntos de las vías de su corte', () => {
  for (const [id, ejes] of Object.entries({ 'tranvias-1889': EJES_1889[1889], 'tranvias-1911': EJES[1911],
    'tranvia-la-pastora': [EJE_LA_PASTORA], 'tranvias-dcn': [ejesDCN.vargas] })) {
    const lugar = porId(id)
    expect(ejes.flat()).toContainEqual(lugar.px)
    expect(buscar(lugar.nombre, lugar.nace).px).toEqual(lugar.px)
  }
})

test('el Central y La Guaira cambian de plano al cambiar de época', () => {
  for (const [nombre, id, sector] of [['Vía del Ferrocarril Central', 'central', 'sabana-grande'],
    ['Vía del Ferrocarril de La Guaira', 'la-guaira', 'catia']]) {
    for (const [epoca, ejes] of [[3, VIAS_1889[id]], [4, VIAS_1911[id]], [5, VIAS[sector][1936]], [6, VIAS[sector][1936]]]) {
      const destino = buscar(nombre, epoca)
      expect(destino.tipo).toBe('lugar')
      expect(ejes.flat()).toContainEqual(destino.px)
      expect(sugerir(indice, nombre, 8, { epoca })[0].resultado.px).toEqual(destino.px)
    }
  }
})

test('la traza del Gran Ferrocarril no equivale a un servicio y el ramal del Valle queda en su plano', () => {
  const gran = 'Traza del Gran Ferrocarril'
  for (const [epoca, ejes] of [[3, VIAS_1889['gran-ferrocarril']], [4, VIAS_1911['gran-ferrocarril']], [5, VIAS.calvario[1936]]]) {
    expect(ejes.flat()).toContainEqual(buscar(gran, epoca).px)
  }
  const { lugar } = buscar('Vía del Ferrocarril del Valle', 3)
  expect(lugar).toMatchObject({ nace: 3, muere: 4, aproximado: true })
  expect(VIAS_1889['el-valle'].flat()).toContainEqual(lugar.px)
})
