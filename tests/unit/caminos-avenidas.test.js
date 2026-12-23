import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { documentoDe, validarCatalogo } from '../../tools/catalogo-evidencias.mjs'
import { salidas } from '../../src/corredores.js'

const texto = (ruta) => readFileSync(new URL(`../../${ruta}`, import.meta.url), 'utf8')
const leer = (ruta) => JSON.parse(texto(ruta))
const catalogo = leer('docs/evidencias/caminos-avenidas.json')
const documento = texto('docs/caminos-avenidas-evidencia.md')
const calles1772 = leer('tools/geo/referencias/1772-calles-1936.json').tramos
const esquinas = leer('tools/geo/esquinas/1936-esquinas.json')
const posteriores = leer('tools/geo/referencias/vialidad-posterior-1946.json').tramos
const medicion = leer('docs/mediciones/vialidad/secciones-modernas.json')
const leyenda = texto('specs/auditoria-1843/leyenda.json')
const de = (id) => catalogo.tramos.find((t) => t.id === id)
const etapa = (id, anio) => de(id).etapas.find((e) => e.anio === anio)
const METRO = 0.5
const eje1772 = (linea) => calles1772.find((t) => t.tramo.startsWith(`${linea}:`)).puntos

/** Distancia en metros de un punto a una poligonal, las dos en píxeles del mosaico. */
function distanciaAlEje([x, y], puntos) {
  let menor = Infinity
  for (let i = 0; i + 1 < puntos.length; i++) {
    const [ax, ay] = puntos[i], [bx, by] = puntos[i + 1]
    const dx = bx - ax, dy = by - ay
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)))
    menor = Math.min(menor, Math.hypot(x - ax - t * dx, y - ay - t * dy))
  }
  return menor * METRO
}

describe('caminos de salida, alcabalas y avenidas del oeste (#270, #275)', () => {
  it('el catálogo cumple la ficha de evidencias y el documento se genera desde él', () => {
    expect(validarCatalogo(catalogo)).toBe(catalogo)
    expect(documentoDe(catalogo, documento)).toBe(documento)
  })

  it('camino colonial, carretera de 1845 y autopista de 1953 son tres vías distintas', () => {
    expect(de('camino:la-guaira-colonial').tipo).toBe('camino de recuas')
    expect(de('camino:carretera-la-guaira').tipo).toBe('carretera de carruajes')
    expect(posteriores.find((t) => t.id === 'moderno:autopista-la-guaira').desde).toBe(1953)
    expect(de('camino:carretera-la-guaira').cronologia.find((c) => c.tipo === 'apertura').fecha).toEqual({ desde: 1845, hasta: 1845 })
  })

  it('en 1843 la carretera de La Guaira está en obra, no inaugurada, y eso es una inferencia', () => {
    const e = etapa('camino:carretera-la-guaira', 1843)
    expect([e.estado, e.certeza, e.nombre]).toEqual(['obra', 'inferida', null])
    expect(de('camino:carretera-la-guaira').desconocido.join(' ')).toMatch(/Qué tramo estaba abierto en 1843/)
  })

  it('cada eje de 1772 que cita es el del registro: mismos extremos y misma banda de error', () => {
    for (const [id, linea] of [['camino:la-guaira-colonial', 'L1772-0077'], ['camino:catia', 'L1772-0076'], ['camino:la-vega', 'L1772-0083'], ['camino:el-valle', 'L1772-0084']]) {
      const e = etapa(id, 1772), puntos = eje1772(linea), tramo = calles1772.find((t) => t.tramo.startsWith(`${linea}:`))
      expect(e.lectura, id).toContain(linea)
      for (const [x, y] of [puntos[0], puntos.at(-1)]) expect(e.lectura, id).toContain(`(${Math.round(x)}, ${Math.round(y)})`)
      expect(e.error_m, id).toBe(tramo.banda_m)
      expect(e.ancho_m, id).toBeNull()
      const [x0, y0, x1, y1] = e.recorte.caja
      for (const [x, y] of puntos) expect(x >= x0 && x <= x1 && y >= y0 && y <= y1, `${id}: (${x}, ${y})`).toBe(true)
    }
  })

  it('el plano de 1889 separa el camino viejo de La Guaira, que sale por el norte, del de la Guayra, que sale por Catia', () => {
    const viejo = etapa('camino:la-guaira-colonial', 1889), nuevo = etapa('camino:carretera-la-guaira', 1889)
    expect([viejo.nombre, viejo.certeza, viejo.medible, viejo.documento]).toEqual(['Camino viejo de la Guaira', 'documentada', true, 'plano1889'])
    // que el de Catia sea la carretera de 1845 es una inferencia
    expect([nuevo.nombre, nuevo.certeza]).toEqual(['Camino de la Guayra', 'inferida'])
    expect(catalogo.fuentes.plano1889.anios).toEqual([1889])
  })

  it('a la altura de y 3719 el camino viejo de 1889 corre unos 125 m al oeste del eje de 1772, y la contradicción queda pendiente', () => {
    // Arrange: x del eje de 1889 en y = 3719, interpolado entre sus puntos
    const puntos = etapa('camino:la-guaira-colonial', 1889).puntos, y = 3719
    const i = puntos.findIndex((p, k) => k + 1 < puntos.length && p[1] <= y && puntos[k + 1][1] >= y)
    const [[ax, ay], [bx, by]] = [puntos[i], puntos[i + 1]]

    // Act
    const metros = (eje1772('L1772-0077').at(-1)[0] - (ax + (bx - ax) * (y - ay) / (by - ay))) * METRO

    // Assert
    expect(Math.round(metros / 5) * 5).toBe(125)
    const c = de('camino:la-guaira-colonial').contradicciones.find((x) => x.asunto === 'Por dónde salía de Caracas')
    expect([c.estado, c.afirmaciones.map((a) => a.fuente)]).toEqual(['pendiente', ['plano1772', 'plano1889']])
    expect(c.afirmaciones[1].dice).toContain('unos 125 m al oeste')
  })

  it('las esquinas de alcabala de 1889 son las de 1936: «Alcabala» a menos de 15 m y «Alcabala Sur» a menos de 10 m de «Alcabala Vieja»', () => {
    const esquina = (nombre) => esquinas.find((e) => e.nombre === nombre).px
    for (const [id, nombre1889, nombre1936, tope] of [['alcabala:candelaria', 'Alcabala', 'Alcabala', 15], ['alcabala:el-valle', 'Alcabala Sur', 'Alcabala Vieja', 10]]) {
      const e = etapa(id, 1889), [x, y] = e.lectura.match(/esquina de \((\d+), (\d+)\)/).slice(1).map(Number), [ex, ey] = esquina(nombre1936)
      expect([e.estado, e.nombre], id).toEqual(['desconocido', nombre1889])
      expect(Math.hypot(x - ex, y - ey) * METRO, id).toBeLessThan(tope)
    }
  })

  it('el tramo oeste del camino de Catia de 1772 es la «Calle Real de Colombia» de 1936; el tramo este se aparta', () => {
    const colombia = etapa('camino:catia', 1936).puntos, eje = eje1772('L1772-0076')
    expect(etapa('camino:catia', 1936).nombre).toBe('Calle Real de Colombia')
    for (const p of eje.slice(0, 3)) expect(distanciaAlEje(p, colombia), String(p)).toBeLessThan(10)
    expect(distanciaAlEje(eje.at(-1), colombia)).toBeGreaterThan(50)
  })

  it('el eje de 1772 del camino de La Vega cruza la «Sur Ocho» en «Cruz de la Vega» y no la sigue', () => {
    const surOcho = etapa('camino:la-vega', 1936).puntos, eje = eje1772('L1772-0083')
    // cruza: sus dos extremos quedan a lados opuestos del tramo de la calle que pasa por la esquina
    const [[ax, ay], [bx, by]] = [surOcho[1], surOcho[2]]
    const lado = ([x, y]) => Math.sign((bx - ax) * (y - ay) - (by - ay) * (x - ax))
    expect(lado(eje[0]) * lado(eje.at(-1))).toBe(-1)
    // y a unos 40 m de ella hacia el oeste
    expect(Math.round(distanciaAlEje(eje[2], surOcho) / 5) * 5).toBe(40)
    // que la «Sur Ocho» sea el camino de La Vega lo dice FAC, no el plano: queda como inferida
    expect(etapa('camino:la-vega', 1936).certeza).toBe('inferida')
  })

  it('el camino de La Vega de 1772 pasa a menos de 10 m de donde este catálogo leyó la esquina «Cruz de la Vega» (lectura propia, no un dato del repo)', () => {
    // Arrange: la esquina NO está en el diccionario de esquinas; es la posición leída a ojo que cita la etapa de 1936.
    // El test comprueba que la cuenta del documento sale de esa lectura, no que la lectura sea buena.
    expect(esquinas.some((e) => e.nombre === 'Cruz de la Vega')).toBe(false)
    expect(etapa('camino:la-vega', 1936).lectura).toContain('«Cruz de la Vega» en (6230, 8700)')
    const cruzDeLaVega = [6230, 8700]

    // Act
    const metros = distanciaAlEje(cruzDeLaVega, eje1772('L1772-0083'))

    // Assert
    expect(metros).toBeLessThan(10)
    expect(etapa('camino:la-vega', 1936).nombre).toBe('Sur Ocho')
  })

  it('las esquinas de alcabala de 1936 son las del diccionario de esquinas y quedan como topónimos, no como alcabalas', () => {
    const esquina = (nombre) => esquinas.find((e) => e.nombre === nombre).px
    // la letra x de 1843 (Alcabala de Candelaria) cae a unos 55 m de la esquina «Alcabala» de 1936
    const letraX = [11420, 7160], [ex, ey] = esquina('Alcabala')
    expect(etapa('alcabala:candelaria', 1843).lectura).toContain(`(${letraX[0]}, ${letraX[1]})`)
    expect(Math.round(Math.hypot(letraX[0] - ex, letraX[1] - ey) * METRO / 5) * 5).toBe(55)
    expect(etapa('alcabala:la-vega', 1911).nombre).toBe('Alcabala Palo Grande')
    for (const [id, nombre] of [['alcabala:candelaria', 'Alcabala'], ['alcabala:el-valle', 'Alcabala Vieja']]) {
      const e = etapa(id, 1936), [x, y] = esquina(nombre)
      expect([e.estado, e.nombre], id).toEqual(['desconocido', nombre])
      expect(e.lectura, id).toContain(`(${Math.round(x)}, ${Math.round(y)})`)
    }
    // el extremo norte del camino del Valle de 1772 queda a unos 165 m de «Alcabala Vieja»
    const norte = eje1772('L1772-0084').at(-1), [x, y] = esquina('Alcabala Vieja')
    expect(Math.round(Math.hypot(norte[0] - x, norte[1] - y) * METRO / 5) * 5).toBe(165)
    const [ax] = esquina('Alcabala'), [px] = esquina('Puente Anauco')
    expect(Math.round((px - ax) * METRO / 10) * 10).toBe(140)
  })

  it('lo que cita de la leyenda de 1843 está en la transcripción', () => {
    for (const nombre of ['Puerta de La Guaira', 'Alcabala del Valle', 'Alcabala de Candelaria', 'Camino de Sabana Grande', 'Camino de La Guaira', 'Camino de Catia', 'Camino de la Vega']) {
      expect(leyenda, nombre).toContain(`"nombre": "${nombre}"`)
    }
    expect(etapa('camino:catia', 1843).certeza).toBe('dudosa')
  })

  it('las avenidas llevan su nombre desde 1922 y sus ensanches no entran en 1936 ni 1946', () => {
    // el ancho de 1936 se lee sobre el plano y queda por debajo del de la obra que lo ensancha
    for (const [id, ensanche] of [['avenida:sucre', 26], ['avenida:san-martin', 30]]) {
      const t = de(id)
      expect(t.nombres.find((n) => n.nombre.startsWith('Avenida')).desde, id).toBe(1922)
      for (const e of t.etapas) expect(e.estado, `${id} ${e.anio}`).toBe('existente')
      const e36 = etapa(id, 1936)
      expect([e36.medible, e36.puntos.length >= 2, e36.ancho_m < ensanche / 1.5], id).toEqual([true, true, true])
      expect(etapa(id, 1946).ancho_m, `${id} 1946: el plano reducido no deja medir`).toBeNull()
      expect(t.desconocido.join(' '), id).toMatch(/ancho anterior a 195[24]: ningún documento escrito lo da; el plano de 1936 sí lo deja medir/)
    }
    expect([etapa('avenida:sucre', 1936).ancho_m, etapa('avenida:san-martin', 1936).ancho_m, etapa('camino:la-vega', 1936).ancho_m]).toEqual([11, 13.5, 11.5])
    expect(posteriores.find((t) => t.id === 'moderno:sucre-tercer-tramo-1952').desde).toBe(1952)
    expect(posteriores.find((t) => t.id === 'moderno:san-martin-ampliacion-1954').desde).toBe(1954)
  })

  // #269: el registro quedó con los «16 m en x 5200» leídos a ojo, que #811 (25 perfiles, 12,69–13,83 m) y #810
  // (21 perfiles, 11,55–12,63 m) corrigieron en el visor. La etapa de 1936 es la franja medida desde Alcabala.
  it('la etapa de 1936 de la San Martín es la franja medida de Alcabala a x 5200, con el eje y el ancho del visor', () => {
    const e36 = etapa('avenida:san-martin', 1936)
    const [, , anio, ancho, eje] = salidas.find(([id]) => id === 'san-martin')
    expect([e36.ancho_m, e36.puntos]).toEqual([ancho, eje])
    expect(anio).toBe(1936)
    const [x0, y0, x1, y1] = e36.recorte.caja
    for (const [x, y] of e36.puntos) expect(x >= x0 && x <= x1 && y >= y0 && y <= y1, `(${x}, ${y})`).toBe(true)
    // los dos tramos siguientes, con su ancho y sus perfiles, y nada de la lectura a ojo
    for (const texto of ['san-martin-alcabala-275.md', 'san-martin-plazoleta-275.md', 'san-martin-suroeste-275.md', '12 m', '11 m', '12,69 a 13,83 m'])
      expect(e36.lectura).toContain(texto)
    expect(e36.lectura).not.toMatch(/\b16 m\b/)
  })

  it('la tabla de anchos del documento da los perfiles de la San Martín, no la lectura a ojo de 16 m', () => {
    const fila = documento.split('\n').find((l) => l.startsWith('| Avenida San Martín, al suroeste de Alcabala |'))
    const [, secciones, ancho] = fila.split(' | ')
    expect(secciones).not.toMatch(/\b1[56](,5)? m\b/)
    for (const texto of ['12,69–13,83 m', '11,55–12,63 m', '9,87–12,90 m']) expect(secciones).toContain(texto)
    expect(ancho).toMatch(/^13,5 m hasta x 5200/)
  })

  // #269 y #275: el registro de la Sucre se quedó con el eje de #525 (x 2600–4200) y sin los tramos que el visor dibuja
  // después con sus perfiles. La etapa de 1936 es la franja `sucre`; la lectura nombra las demás, con su ancho y su tramo.
  const coma = (n) => String(n).replace('.', ',')
  const franja = (id) => salidas.find(([clave]) => clave === id)

  it('la etapa de 1936 de la Sucre es la franja medida de Cútira, con el eje y el ancho del visor', () => {
    const e36 = etapa('avenida:sucre', 1936)
    const [, , anio, ancho, eje] = franja('sucre')
    expect([e36.ancho_m, e36.puntos]).toEqual([ancho, eje])
    expect(anio).toBe(1936)
    const [x0, y0, x1, y1] = e36.recorte.caja
    for (const [x, y] of e36.puntos) expect(x >= x0 && x <= x1 && y >= y0 && y <= y1, `(${x}, ${y})`).toBe(true)
  })

  it('cada sección de 1936 que no es la principal queda en el registro con el eje y el ancho del visor', () => {
    const otras = (prefijo) => salidas.filter(([id, , anio]) => id.startsWith(prefijo) && id !== prefijo && anio === 1936)
      .map(([id, , , ancho, eje]) => [id, ancho, eje])
    for (const [tramo, prefijo] of [['avenida:sucre', 'sucre'], ['avenida:san-martin', 'san-martin']]) {
      const { secciones } = etapa(tramo, 1936)
      expect(secciones.map((s) => [s.id, s.ancho_m, s.puntos]).sort(), tramo).toEqual(otras(prefijo).sort())
      for (const s of secciones) expect(s.lectura, s.id).toMatch(/docs\/.*\.md/)
    }
  })

  it('la lectura de 1936 de la Sucre nombra cada tramo que el visor dibuja aparte, con su ancho, sus extremos y sus perfiles', () => {
    const { lectura } = etapa('avenida:sucre', 1936)
    for (const id of ['sucre-plaza-la-libertad', 'sucre-nacimiento', 'sucre-alcabala', 'sucre-curva', 'sucre-agua-salud', 'sucre-diego-de-losada', 'sucre-tinajitas-oeste', 'sucre-tinajitas']) {
      const [, , anio, ancho, eje] = franja(id)
      expect(anio, id).toBe(1936)
      expect(lectura, id).toContain(`${coma(ancho)} m de x ${eje[0][0]} a x ${eje.at(-1)[0]}`)
    }
    for (const texto of ['sucre-catia-plaza-275.md', 'sucre-agua-salud-275.md', 'sucre-tinajitas-oeste-275.md', 'las-tinajitas-275.md',
      '8,31 a 10,27 m', '11,43 a 13,21 m', '15,37 a 16,37 m', '12,21 a 12,52 m'])
      expect(lectura).toContain(texto)
    expect(lectura).toContain("En x 2620 se miden 10,51 m")
    expect(lectura).toContain('10,5 m en x 2625')
  })

  it('la tabla de anchos del documento da la Sucre desde la Plaza La Libertad, con los perfiles de cada tramo', () => {
    const fila = documento.split('\n').find((l) => l.startsWith('| Avenida Sucre, de la Plaza La Libertad'))
    expect(fila).toBeDefined()
    const [, secciones, ancho] = fila.split(' | ')
    for (const texto of ['8,31–10,27 m', '11,43–13,21 m', '15,37–16,37 m', '12,21–12,52 m', '10,5 m en x 2625']) expect(secciones).toContain(texto)
    expect(ancho).toMatch(/^9,5 m hasta x 2838/)
    for (const texto of ['12 m', '16 m', '11 m', '12,5 m']) expect(ancho).toContain(texto)
  })

  it('los anchos medianos que cita el documento son los de la medición de #303', () => {
    const via = (id) => medicion.vias.find((v) => v.id === id).epocas
    const sucre = via('moderno:sucre-tercer-tramo-1952'), sanMartin = via('moderno:san-martin-ampliacion-1954')
    expect([sucre[1936].ancho_mediana_m, sucre[1946].ancho_mediana_m, sucre[1936].dentro_pct]).toEqual([22, 22, 15])
    expect([sanMartin[1936].ancho_mediana_m, sanMartin[1946].ancho_mediana_m, sanMartin[1936].dentro_pct]).toEqual([21, 23, 19])
    expect(documento).toContain('de 22 m para la avenida\nSucre en 1936 y 1946, y de 21 y 23 m para la San Martín; el 15 % y el 19 %')
  })

  it('la plaza de Catia guarda la contradicción de su nombre en 1936 y no tiene estatua antes de 1951', () => {
    const plaza = de('avenida:plaza-catia')
    expect(etapa('avenida:plaza-catia', 1936).nombre).toBe('Plaza La Libertad')
    expect(plaza.contradicciones.map((c) => [c.asunto, c.estado])).toEqual([['Nombre de la plaza en 1936', 'pendiente']])
    // «después de 1951» es una cota inferior, no un hecho de 1951
    const estatua = plaza.cronologia.find((c) => /estatua/.test(c.dice))
    expect([estatua.fecha, estatua.certeza]).toEqual([null, 'inferida'])
    expect(etapa('avenida:plaza-catia', 1936).certeza).toBe('dudosa')
  })

  it('la Carretera del Este guarda sus tres fechas como dudosas, y la obra de 1954 dice qué fuente da cada dato', () => {
    const este = de('camino:sabana-grande')
    expect(este.contradicciones[0].afirmaciones.map((a) => a.fuente)).toEqual(['cil', 's50', 's54'])
    expect(este.cronologia.map((c) => [c.fecha.desde, c.certeza, c.disputa])).toEqual([1875, 1934, 1947].map((a) => [a, 'dudosa', 'Fecha de la Carretera del Este']))
    const obra = de('avenida:san-martin').cronologia.filter((c) => c.disputa === 'Extensión de la obra de 1954')
    expect(obra.map((c) => [c.fuentes, c.certeza])).toEqual([[['sm'], 'dudosa'], [['s93'], 'dudosa']])
    expect(de('avenida:san-martin').cronologia.find((c) => /30 m de fachada/.test(c.dice)).fuentes).toEqual(['s93', 'sm'])
  })

  it('una crónica sin referencias no acredita nada como documentado', () => {
    for (const t of catalogo.tramos) {
      for (const c of t.cronologia) {
        if (c.fuentes.every((id) => catalogo.fuentes[id].clase === 'crónica sin referencias')) expect(c.certeza, `${t.id}: ${c.dice}`).toBe('dudosa')
        for (const id of c.fuentes) expect(Object.keys(catalogo.clases_de_fuente), id).toContain(catalogo.fuentes[id].clase)
      }
    }
  })
})
