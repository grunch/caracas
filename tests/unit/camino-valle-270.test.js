import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { EJES } from '../../src/hitos/datos/tranvias-vias.js'

/**
 * El camino de El Valle en los planos de 1889, 1911 y 1936 (#270): las secciones leídas sobre los planos calzados y el
 * mosaico de 1936 (docs/camino-valle-270.md), y las cifras que el documento y el catálogo de evidencias sacan de ellas,
 * recalculadas acá desde las coordenadas.
 */
const texto = (ruta) => readFileSync(new URL(`../../${ruta}`, import.meta.url), 'utf8')
const leer = (ruta) => JSON.parse(texto(ruta))
const METRO = 0.5 // metros por píxel del mosaico de 1936
const catalogo = leer('docs/evidencias/caminos-avenidas.json')
const valle = catalogo.tramos.find((t) => t.id === 'camino:el-valle')
const etapa = (anio) => valle.etapas.find((e) => e.anio === anio)
const gcps = (plano) => leer(`tools/geo/gcp/calce-${plano}.json`).gcps.map((g) => [g.x36, g.y36])
const eje1772 = leer('tools/geo/referencias/1772-calles-1936.json').tramos.find((t) => t.tramo.startsWith('L1772-0084:'))

const aSegmento = ([x, y], [ax, ay], [bx, by]) => {
  const [dx, dy] = [bx - ax, by - ay]
  const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
  return Math.hypot(ax + dx * t - x, ay + dy * t - y)
}
/** Distancia en metros de un punto a una poligonal, los dos en píxeles del mosaico. */
const aPoligonal = (p, puntos) => Math.min(...puntos.slice(1).map((q, i) => aSegmento(p, puntos[i], q))) * METRO
const medio = ([[ax, ay], [bx, by]]) => [(ax + bx) / 2, (ay + by) / 2]
const ancho = ([[ax, ay], [bx, by]]) => Math.hypot(bx - ax, by - ay) * METRO
/** Lo más cerca que queda un punto de control del calce, de cada punto (m). */
const alPuntoDeControl = (puntos, plano) => {
  const g = gcps(plano)
  return puntos.map((p) => Math.min(...g.map((q) => Math.hypot(q[0] - p[0], q[1] - p[1]))) * METRO)
}
const decenas = (m) => Math.round(m / 10) * 10

/**
 * 1889 (plano de Mestre calzado): las dos líneas del doble trazo bajo el rótulo «Camino del Valle», en perfiles
 * perpendiculares al tramo recto cada 20 px. La primera es la del noreste, que es también el cerco de la estación del
 * Ferrocarril del Valle; la segunda, la del suroeste. Las letras del rótulo quedan entre las dos.
 */
const SECCIONES_1889 = [
  [[9351.7, 10052.4], [9341.4, 10070.4]], [[9369.0, 10062.4], [9358.8, 10080.1]], [[9386.6, 10071.9], [9376.8, 10089.0]],
  [[9404.1, 10081.6], [9394.1, 10099.0]], [[9421.4, 10091.6], [9411.5, 10108.9]], [[9438.9, 10101.4], [9428.9, 10118.7]],
  [[9456.5, 10110.9], [9446.4, 10128.5]], [[9491.0, 10131.1], [9481.3, 10148.0]], [[9508.6, 10140.6], [9499.0, 10157.3]],
  [[9526.1, 10150.3], [9516.5, 10167.0]],
]
/**
 * 1911 (plano de Razetti calzado), por filas cada 20 px de y 10160 a y 10540: la orilla negra del oeste y el medio de
 * la línea roja del tranvía, que el plano pone donde iría la orilla del este (no dibuja otra línea).
 */
const SECCIONES_1911 = [
  [10160, 9632.0, 9647.5], [10180, 9622.5, 9638.5], [10200, 9614.0, 9630.0], [10220, 9605.0, 9622.5],
  [10240, 9597.0, 9615.0], [10260, 9591.0, 9608.5], [10280, 9584.0, 9603.5], [10300, 9578.0, 9597.5],
  [10320, 9573.5, 9594.5], [10340, 9571.5, 9591.0], [10360, 9572.0, 9589.0], [10380, 9568.0, 9586.0],
  [10400, 9566.5, 9585.5], [10420, 9566.0, 9585.0], [10440, 9565.5, 9585.0], [10460, 9565.0, 9585.0],
  [10480, 9568.5, 9585.0], [10500, 9571.0, 9586.5], [10520, 9572.5, 9588.5], [10540, 9574.0, 9591.0],
].map(([y, a, b]) => [[a, y], [b, y]])
/** 1936 (mosaico DCN), por filas: las dos orillas de la calle que baja a El Portachuelo, junto a su rótulo. */
const SECCIONES_1936 = [
  [10360, 9664, 9684], [10420, 9653, 9671], [10440, 9652, 9669], [10460, 9651, 9667], [10480, 9652, 9667],
  [10500, 9653, 9668], [10520, 9654, 9671],
].map(([y, a, b]) => [[a, y], [b, y]])

const MEDIOS_1889 = SECCIONES_1889.map(medio)
const MEDIOS_1911 = SECCIONES_1911.map(medio)
const MEDIOS_1936 = SECCIONES_1936.map(medio)

describe('el camino de El Valle en 1889: un doble trazo que se separa del cerco de la estación (#270)', () => {
  it('mide de 9,5 a 10,5 m de línea a línea en cada perfil: es la vía, con el rótulo adentro', () => {
    for (const s of SECCIONES_1889) expect(ancho(s), String(s)).toBeGreaterThanOrEqual(9.5)
    for (const s of SECCIONES_1889) expect(ancho(s), String(s)).toBeLessThanOrEqual(10.5)
  })

  it('su lugar es una extrapolación del calce: el punto de control más cercano está a más de 420 m', () => {
    const d = alPuntoDeControl(MEDIOS_1889, '1889-bnf-mestre')
    expect(Math.min(...d)).toBeGreaterThan(420)
    // y todos los puntos de control de esa zona están al norte del Guaire
    const cerca = gcps('1889-bnf-mestre').filter(([x]) => Math.abs(x - 9420) < 800)
    expect(Math.max(...cerca.map(([, y]) => y))).toBeLessThan(9240)
  })

  it('el catálogo dice el ancho del signo, la distancia al punto de control y que no se dibuja', () => {
    const e = etapa(1889)
    const d = Math.min(...alPuntoDeControl(MEDIOS_1889, '1889-bnf-mestre'))
    expect(e.lectura).toContain(`${decenas(d)} m`)
    expect(e.lectura).toMatch(/10 m de línea a línea/)
    expect(e.lectura).toContain('docs/camino-valle-270.md')
    expect([e.medible, e.ancho_m]).toEqual([false, null])
  })
})

describe('el camino de El Valle en 1911 y 1936: la calle de El Portachuelo (#270)', () => {
  it('la línea roja de la sección es la del tranvía de 1911 del sitio: el medio queda a 3 a 6 m de ella', () => {
    const tranvia = EJES[1911].find((eje) => eje.some(([x, y]) => x === 9590 && y === 10558))
    expect(tranvia).toBeDefined()
    for (const p of MEDIOS_1911) {
      expect(aPoligonal(p, tranvia), String(p)).toBeGreaterThan(3)
      expect(aPoligonal(p, tranvia), String(p)).toBeLessThan(6)
    }
  })

  it('el calce de 1911 tampoco tiene puntos de control cerca: de unos 220 a unos 380 m', () => {
    const d = alPuntoDeControl(MEDIOS_1911, '1911-princeton-plano-de-caracas-razetti')
    expect(decenas(Math.min(...d))).toBe(220)
    expect(decenas(Math.max(...d))).toBe(380)
    expect(etapa(1911).lectura).toContain('de unos 220 a 380 m')
  })

  it('donde los dos planos la dibujan, la calle de 1911 queda de 40 a 46 m al oeste de la de 1936', () => {
    const solape = MEDIOS_1911.filter(([, y]) => y >= 10360 && y <= 10520)
    expect(solape).toHaveLength(9)
    const d = solape.map((p) => aPoligonal(p, MEDIOS_1936))
    expect(Math.round(Math.min(...d))).toBe(41)
    expect(Math.round(Math.max(...d))).toBe(46)
    for (const [x, y] of solape) expect(x, String([x, y])).toBeLessThan(MEDIOS_1936.find(([, y36]) => y36 >= y)[0])
    expect(etapa(1911).lectura).toContain('de 41 a 46 m al oeste')
  })

  it('el eje de 1772 (L1772-0084) va con la calle de 1911, a 14 m o menos, y la de 1936 queda a 34 m o más', () => {
    const puntos = eje1772.puntos
    const yFin = puntos[0][1] // el eje de 1772 termina al sur en y 10378
    const juntos = MEDIOS_1911.filter(([, y]) => y <= yFin)
    expect(juntos.length).toBeGreaterThanOrEqual(11)
    for (const p of juntos) expect(aPoligonal(p, puntos), String(p)).toBeLessThan(14)
    expect(aPoligonal(MEDIOS_1936[0], puntos)).toBeGreaterThanOrEqual(34)
    expect(etapa(1911).lectura).toContain('L1772-0084')
  })

  it('el catálogo trae la calle de 1936 con sus extremos, y la contradicción de lugar entre los planos', () => {
    const e = etapa(1936)
    expect(e).toBeDefined()
    expect([e.documento, e.estado, e.certeza, e.medible]).toEqual(['plano1936', 'existente', 'inferida', false])
    for (const [x, y] of [MEDIOS_1936[0], MEDIOS_1936.at(-1)]) expect(e.lectura).toContain(`(${Math.round(x)}, ${y})`)
    const c = valle.contradicciones.find((k) => /El Portachuelo/.test(k.asunto))
    expect(c?.estado).toBe('pendiente')
    expect(c.afirmaciones.map((a) => a.fuente).sort()).toEqual(['plano1772', 'plano1911', 'plano1936'])
  })
})

it('conserva las tres lecturas, aun cuando no autorizan a dibujar un mismo camino (#270, #274)', () => {
  for (const [año, medios] of [[1889, MEDIOS_1889], [1911, MEDIOS_1911], [1936, MEDIOS_1936]]) {
    const e = etapa(año)
    expect(e.puntos).toEqual(medios.map(p => p.map(v => Number(v.toFixed(2)))))
    expect(e.medible).toBe(false)
    expect(e.ancho_m).toBeNull()
    const [x, y, derecha, abajo] = e.recorte.caja
    expect(e.puntos.every(([a, b]) => a >= x && a <= derecha && b >= y && b <= abajo)).toBe(true)
  }
})
