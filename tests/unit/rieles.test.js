import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { documentoDe, validarCatalogo } from '../../tools/catalogo-evidencias.mjs'
import { MARCAS } from '../../src/marcas-datos.js'

const texto = (ruta) => readFileSync(new URL(`../../${ruta}`, import.meta.url), 'utf8')
const catalogo = JSON.parse(texto('docs/evidencias/rieles.json'))
const documento = texto('docs/rieles-evidencia.md')
const de = (id) => catalogo.tramos.find((t) => t.id === `riel:${id}`)
const etapa = (id, anio) => de(id).etapas.find((e) => e.anio === anio)
const estados = (id) => Object.fromEntries(de(id).etapas.map((e) => [e.anio, e.estado]))

describe('ferrocarriles y tranvías: ficha de evidencias (#273, #274)', () => {
  it('el catálogo cumple la ficha de evidencias y el documento se genera desde él', () => {
    expect(validarCatalogo(catalogo)).toBe(catalogo)
    expect(documentoDe(catalogo, documento)).toBe(documento)
  })

  it('las tres estaciones no son intercambiables: cada plano les da su rótulo', () => {
    expect(de('fc-la-guaira').etapas.map((e) => e.nombre)).toEqual(['Ferrocarril La Guaira a Caracas', 'Estación Caracas', 'Estación del F.C. de La Guaira', 'Estaciones'])
    expect(de('fc-central').etapas.map((e) => e.nombre)).toEqual(['Estación', 'Estación del F.C.', 'Estación del F.C. Central', 'Est. F.C. Central'])
    expect(de('gran-ferrocarril').etapas.map((e) => e.nombre)).toEqual([null, 'Estación Palo Grande', 'Estación Palo Grande', 'Est. Palo Grande'])
  })

  it('el Gran Ferrocarril abre en 1890, pero el plano de 1889 ya dibuja su vía por el túnel de El Calvario: en obra, inferida', () => {
    expect(de('gran-ferrocarril').desde).toBe(1890)
    const e89 = etapa('gran-ferrocarril', 1889)
    expect([e89.estado, e89.certeza]).toEqual(['obra', 'inferida'])
    expect(e89.lectura).toContain('Antímano (Gran Ferrocarril de Venezuela)')
    expect(e89.lectura).toContain('src/hitos/datos/ferrocarriles-vias-1889.js')
    expect(de('gran-ferrocarril').cronologia.some((c) => c.tipo === 'obra' && c.fecha?.desde === 1889 && c.fuentes.includes('plano1889'))).toBe(true)
    expect(estados('gran-ferrocarril')).toEqual({ 1889: 'obra', 1911: 'existente', 1936: 'existente', 1946: 'existente' })
  })

  it('el de El Valle: el plano de 1889 rotula su estación junto al Puente de Hierro y dibuja su vía', () => {
    const e89 = etapa('fc-el-valle', 1889)
    expect([e89.estado, e89.certeza, e89.nombre]).toEqual(['existente', 'documentada', 'Estación del Ferrocarril del Valle'])
    expect(e89.lectura).toContain('src/hitos/datos/ferrocarriles-vias-1889.js')
  })

  it('en 1889 el tranvía es de caballos; el eléctrico no existe hasta 1907 y no se borra en 1946', () => {
    expect(de('tranvia-animal').etapas.map((e) => e.anio)).toEqual([1889])
    expect(de('tranvia-electrico').desde).toBe(1907)
    expect(estados('tranvia-electrico')).toEqual({ 1889: 'ausente', 1911: 'existente', 1936: 'existente', 1946: 'existente' })
    expect(etapa('tranvia-electrico', 1946).certeza).toBe('inferida')
    const cierre = de('tranvia-electrico').cronologia.findLast((c) => c.tipo === 'demolicion')
    expect(cierre.fecha).toEqual({ desde: 1947, hasta: 1947 })
  })

  it('las líneas de puntos rojos de 1936 y la roja de trazo y punto de 1889 son linderos de parroquia, no tranvías (#274)', () => {
    const e36 = etapa('tranvia-electrico', 1936)
    expect([e36.estado, e36.certeza, e36.recorte]).toEqual(['existente', 'inferida', null])
    expect(e36.lectura).toMatch(/^El plano no dibuja tranvías\./)
    expect(e36.lectura).toMatch(/linderos de parroquia/)
    const e89 = etapa('tranvia-animal', 1889)
    expect(e89.lectura).toMatch(/«términos jurisdiccionales de las parroquias urbanas»/)
    // la línea negra de trazo y punto se digitalizó, y que sea el tranvía queda dicho como inferencia
    expect(e89.lectura).toContain('src/hitos/datos/tranvias-vias-1889.js')
    expect(e89.lectura).toMatch(/Que esa línea sea la red es una inferencia/)
    // la existencia en 1889 la dice el texto del propio plano, que es un documento de época
    const delPlano = de('tranvia-animal').cronologia.filter((c) => c.fuentes.includes('plano1889'))
    expect(delPlano.map((c) => c.cita)).toEqual([expect.stringContaining('cinco líneas de tranvías'), expect.stringContaining('«40 Tranvías Bolívar»')])
    expect(e89.certeza).toBe('documentada')
  })

  it('la red de 1911 es la que dibuja el sitio, y su lectura dice de dónde sale', () => {
    expect(etapa('tranvia-electrico', 1911).lectura).toContain('src/hitos/datos/tranvias-vias.js')
    expect(de('tranvia-electrico').nota).toContain('src/hitos/datos/tranvias.js')
  })

  it('compañía en 1881 y servicio en 1882 son dos afirmaciones distintas, y las dos inferidas: la fuente declara incierta la fecha', () => {
    const [compania, servicio] = de('tranvia-animal').cronologia
    expect([compania.tipo, compania.fecha.desde, servicio.tipo, servicio.fecha.desde]).toEqual(['proyecto', 1881, 'apertura', 1882])
    expect([compania.certeza, servicio.certeza]).toEqual(['inferida', 'inferida'])
    expect(compania.cita).toMatch(/incierta/)
    expect(de('tranvia-animal').desde).toBeUndefined()
    // febrero de 1908 lo sostiene Morrison; la cronología de FAC, sin fuentes citadas, queda de apoyo
    expect(de('tranvia-electrico').cronologia.find((c) => c.fecha?.desde === 1908).fuentes).toEqual(['css', 'fv'])
  })

  it('el Ferrocarril Central de 1946 es reconstrucción probable: existe, inferida, y la fecha de cierre sigue en contradicción', () => {
    const e46 = etapa('fc-central', 1946)
    expect([e46.estado, e46.certeza]).toEqual(['existente', 'inferida'])
    expect(e46.fuentes).toEqual(['plano1946', 'fsr', 'cil21', 'f46', 'stiles49'])
    expect(e46.lectura).toMatch(/«Calle La Línea»/)
    expect(de('fc-central').contradicciones.map((c) => [c.asunto, c.estado])).toEqual([['Cuándo deja de funcionar', 'pendiente']])
    const fin = de('fc-central').cronologia.filter((c) => c.disputa === 'Cuándo deja de funcionar').map((c) => [c.fecha.desde, c.certeza, c.fuentes])
    expect(fin).toEqual([[1953, 'inferida', ['fsr', 'cil21']], [1953, 'dudosa', ['css']]])
  })

  it('el informe de Stiles (Caracas, 26 de enero de 1949) es de época y da el ancho de vía de 1,067 m', () => {
    expect(catalogo.fuentes.stiles49.clase).toBe('informe de época')
    expect(catalogo.fuentes.stiles49.fecha_documento).toEqual({ desde: 1949, hasta: 1949 })
    expect(catalogo.fuentes.stiles49.url).toMatch(/C12-54-5-119-eng\.pdf#page=28$/)
    expect(documento).toMatch(/1,067 m/)
  })

  it('lo leído sobre el plano reducido de 1946 no pasa por lectura firme de un rótulo', () => {
    expect(etapa('fc-la-guaira', 1946).certeza).toBe('dudosa')
    for (const t of catalogo.tramos) for (const e of t.etapas.filter((x) => x.anio === 1946 && x.certeza === 'documentada')) expect(e.lectura, t.id).toContain('2 m por píxel')
  })

  it('las marcas de las estaciones caen en la zona leída y nacen en una época en la que la línea existe', () => {
    // índice de época de las marcas: 3 es 1889 y 4 es 1911 (public/plano/epocas.json)
    const anioDe = (indice) => ({ 3: 1889, 4: 1911, 5: 1936, 6: 1946 })[indice]
    for (const [marca, id] of [['cano-amarillo', 'fc-la-guaira'], ['fc-central', 'fc-central'], ['palo-grande', 'gran-ferrocarril']]) {
      const m = MARCAS.find((x) => x.id === marca), linea = de(id)
      const [x0, y0, x1, y1] = linea.etapas.find((e) => e.anio === 1936).recorte.caja
      expect(m.x >= x0 && m.x <= x1 && m.y >= y0 && m.y <= y1, marca).toBe(true)
      expect(anioDe(m.nace), marca).toBeGreaterThanOrEqual(linea.desde)
      expect(linea.etapas.find((e) => e.anio === anioDe(m.nace)).estado, marca).toBe('existente')
    }
  })

  it('el túnel de El Calvario: las longitudes publicadas quedan en contradicción, sin promediar (#273)', () => {
    const gf = de('gran-ferrocarril')
    const largo = gf.contradicciones.find((c) => c.asunto === 'Largo del túnel de El Calvario')
    expect(largo.estado).toBe('pendiente')
    expect(largo.afirmaciones.map((a) => [a.fuente, a.dice.match(/\d+ m\b/)?.[0]])).toEqual([
      ['gfv1891', '240 m'], ['eng1909', '285 m'], ['bpau1913', '285 m'], ['perri04', '100 m'],
    ])
    const construido = gf.contradicciones.find((c) => c.asunto === 'Si el túnel del Gran Ferrocarril se construyó')
    expect(construido.estado).toBe('pendiente')
    expect(construido.afirmaciones.map((a) => a.fuente)).toEqual(['perri04', 'gfv1891', 'eng1909', 'plano1911'])
    // ninguna afirmación en disputa va como documentada, y ninguna cifra se promedia en el documento
    for (const c of gf.cronologia.filter((x) => x.disputa?.includes('túnel'))) expect(c.certeza).not.toBe('documentada')
    expect(documento).not.toMatch(/26[23] m de promedio|promedio de \d+ m/)
  })

  it('las medidas del informe de 1891 y la terminal común concuerdan con el texto cotejado en la Estadística del Estado Miranda (#273)', () => {
    const gf = de('gran-ferrocarril')
    const de1891 = gf.cronologia.filter((c) => c.fuentes.includes('gfv1891'))
    expect(de1891.map((c) => c.certeza)).toEqual(['documentada', 'documentada', 'dudosa'])
    const [instalaciones] = de1891.filter((c) => /taller/.test(c.dice))
    for (const m of ['34 × 20 m', '30 × 10 m', '30 × 16 m', '100 × 18 m']) expect(instalaciones.cita).toContain(m)
    expect(de1891.some((c) => /taquilla/.test(c.dice))).toBe(true)
    expect(catalogo.fuentes.gfv1891).toMatchObject({ clase: 'informe de época', fecha_documento: { desde: 1891, hasta: 1891 } })
    for (const [id, a] of [['eng1909', 1909], ['bpau1913', 1913]]) expect(catalogo.fuentes[id]).toMatchObject({ clase: 'informe de época', fecha_documento: { desde: a, hasta: a } })
    expect(catalogo.fuentes.perri04.clase).toBe('secundaria sin referencias')
  })

  it('Wikipedia sola no acredita nada como documentado, y cada fuente tiene su clase', () => {
    for (const t of catalogo.tramos) {
      for (const c of t.cronologia) {
        if (c.fuentes.every((id) => catalogo.fuentes[id].clase === 'terciaria')) expect(c.certeza, `${t.id}: ${c.dice}`).toBe('dudosa')
        for (const id of c.fuentes) expect(Object.keys(catalogo.clases_de_fuente), id).toContain(catalogo.fuentes[id].clase)
      }
    }
  })
})
