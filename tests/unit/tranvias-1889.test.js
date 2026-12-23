import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { tranvias1889 } from '../../src/hitos/datos/tranvias-1889.js'
import { tranvias1911, MARCO_TRANVIAS, rielesDeTrocha, encadenar } from '../../src/hitos/datos/tranvias.js'
import { EJES_1889 } from '../../src/hitos/datos/tranvias-vias-1889.js'
import { LADO_MAXIMO_M } from '../../src/hitos/datos/trazado-suelo.js'
import { HITOS } from '../../src/hitos/datos/index.js'

const METRO = 0.5
const dossier = JSON.parse(readFileSync(new URL('../../docs/tranvias-1889-georreferencia.json', import.meta.url), 'utf8'))
const largoM = (eje) => eje.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - eje[i][0], p[1] - eje[i][1]), 0) * METRO
const aSegmento = ([x, y], [ax, ay], [bx, by]) => {
  const [dx, dy] = [bx - ax, by - ay]
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(ax + dx * t - x, ay + dy * t - y)
}
// la distancia de un punto a la red (a sus tramos, no solo a sus vértices), en metros
const distanciaM = (p) => Math.min(...EJES_1889['1889'].flatMap((eje) => eje.slice(1).map((q, i) => aSegmento(p, eje[i], q)))) * METRO

describe('las líneas de tranvía de caballos de 1889 (#274)', () => {
  it('es un hito de suelo que vive solo en la época de 1889, sin planta y transitable', () => {
    expect(HITOS.filter((h) => h.id === 'tranvias-1889')).toEqual([tranvias1889])
    expect([tranvias1889.nace, tranvias1889.muere]).toEqual([3, 4])
    expect(tranvias1889.planta).toEqual([])
    expect(tranvias1889.transitable).toBe(true)
    expect(tranvias1889.partes.map((p) => p.tipo)).toEqual(['suelo'])
  })

  it('no se solapa en el tiempo con la red de 1911: cada plano en su época', () => {
    expect(tranvias1889.muere).toBe(tranvias1911.nace)
  })

  it('solo hay ejes de 1889, y caen dentro del plano calzado de 1889', () => {
    expect(Object.keys(EJES_1889)).toEqual(['1889'])
    const [x0, y0, x1, y1] = [5853, 2729, 15838, 10555] // el recorte de fuentes/derivados/1889/calzado.json
    expect(EJES_1889['1889'].length).toBeGreaterThan(0)
    for (const eje of EJES_1889['1889']) {
      expect(eje.length).toBeGreaterThanOrEqual(2)
      for (const [x, y] of eje) expect(x >= x0 && x <= x1 && y >= y0 && y <= y1, `${x},${y}`).toBe(true)
    }
  })

  it('la red mide lo que dice el dossier y llega a los lugares que la identifican', () => {
    const total = EJES_1889['1889'].reduce((s, e) => s + largoM(e), 0)
    expect(Math.abs(total - dossier.generado.largoM)).toBeLessThan(150) // el dossier mide la unión de los ejes
    expect([EJES_1889['1889'].length, EJES_1889['1889'].flat().length]).toEqual([dossier.generado.lineas, dossier.generado.vertices])
    // la red pasa a menos de 30 m de cada lugar, en píxeles del mosaico leídos sobre el plano calzado de 1889
    const lugares = {
      'la «Estación» del ferrocarril de La Guaira': [6990, 6600],
      'la «Estación» del Ferrocarril Central': [13050, 7565],
      'la calle frente al edificio 40, «Tranvías Bolívar»': [12073, 7300],
      'la Plaza Bolívar (esquina de Gradillas)': [9060, 6955],
      'el borde oeste de la hoja, hacia Palo Grande': [5860, 8315],
      'La Pastora (Amadores)': [8150, 5185],
      'el Puente de Hierro (Regeneración)': [9455, 9280],
    }
    for (const [nombre, punto] of Object.entries(lugares)) expect(distanciaM(punto), nombre).toBeLessThan(30)
  })

  it('cada corte del despeje está escrito con sus extremos y su largo', () => {
    expect(dossier.cortes.length).toBe(dossier.generado.cortes)
    expect(dossier.cortes.reduce((s, c) => s + c[2], 0)).toBe(dossier.generado.cortadoM)
    for (const [desde, hasta, metros] of dossier.cortes) {
      expect([desde.length, hasta.length]).toEqual([2, 2])
      expect(metros).toBeGreaterThanOrEqual(15)
    }
  })

  it('el dossier cuenta cómo se ajustó cada tramo de las guías', () => {
    const { generado, ajustePorTramo } = dossier
    const tramos = Object.values(ajustePorTramo).flat()
    expect(tramos.length).toBe(generado.tramos)
    expect(tramos.filter((t) => t === 'trazo').length).toBe(generado.tramosPorElTrazo)
    expect(tramos.filter((t) => t === 'rojo').length).toBe(generado.tramosPorElRojo)
    expect(tramos.filter((t) => t === null).length).toBe(generado.tramosSinAjuste)
    expect(generado.largoPorElTrazoM).toBeGreaterThan(generado.largoPorElRojoM + generado.largoSinAjusteM)
  })

  it('los dos rieles dejan 750 mm libres y ningún lado pasa de 16 m', () => {
    const recta = rielesDeTrocha({ x: 0, y: 0, eje: [1,0] }, [[0,0],[10,0]], .75)
    const y = [...new Set(recta.flat().map(p => p[1]))].sort((a,b) => a-b)
    expect(y).toHaveLength(4)
    expect(y[2]-y[1]).toBeCloseTo(.75, 6)
    expect(tranvias1889.partes[0].soloCaraSuperior).toBe(true)
    const tris = tranvias1889.partes[0].triangulos
    expect(tris.length).toBe(encadenar(EJES_1889['1889']).reduce((s, eje) => s + rielesDeTrocha(MARCO_TRANVIAS, eje, .75).length, 0))
    const ladoMayor = (t) => Math.max(...t.map((v, i) => Math.hypot(t[(i + 1) % 3][0] - v[0], t[(i + 1) % 3][1] - v[1])))
    expect(Math.max(...tris.map(ladoMayor))).toBeLessThanOrEqual(LADO_MAXIMO_M)
  })

  it('el texto dice de dónde sale, que es una inferencia y lo que no dibuja', () => {
    expect(tranvias1889.fuente).toContain('cinco líneas de tranvías')
    expect(tranvias1889.fuente).toContain('40 Tranvías Bolívar')
    expect(tranvias1889.fuente).toContain('tribunadelinvestigador.com')
    expect(tranvias1889.fuente).toContain('tramz.com/ve/cs/css.html')
    const verificar = tranvias1889.verificar.join(' ')
    expect(verificar).toMatch(/es una inferencia/)
    expect(verificar).toMatch(/no hay postes ni catenaria/)
  })
})
