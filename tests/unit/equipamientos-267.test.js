import { describe, it, expect } from 'vitest'
import { readFileSync, existsSync } from 'node:fs'
import { MARCAS } from '../../src/marcas-datos.js'

const texto = (ruta) => readFileSync(new URL(`../../${ruta}`, import.meta.url), 'utf8')
const leer = (ruta) => JSON.parse(texto(ruta))
const atlas = leer('docs/evidencias/equipamientos-1843.json')
const documento = texto('docs/issue-267-equipamientos.md')
const leyenda = leer('specs/auditoria-1843/leyenda.json')
const calzado = leer('tools/geo/gcp/calce-1843-nypl-jesurun-facsimil-muller-stapler.json')
const RECORTE_1843 = [6202, 4136, 11596, 9672] // fuentes/derivados/1843/calzado.json: hasta dónde llega el plano de 1843 sobre el mosaico
const HOJA = { ancho: 18600, alto: 14800 }
const ESTADOS = ['ubicada', 'en otro documento', 'nombrada sin ubicar', 'candidata', 'no buscada']
const de = (id) => atlas.elementos.find((e) => e.id === id)
const letras = (grupo) => atlas.elementos.filter((e) => e.grupo === grupo && e.letra !== null)

describe('atlas de los equipamientos de 1843 y cotejo de las sedes de 1936 (#267)', () => {
  it('cada entrada de la leyenda sin hito propio está en el atlas, con el nombre y la lectura de la transcripción', () => {
    // las iglesias con hito o marca propia ya están cotejadas en specs/auditoria-1843/cotejo-leyenda.md: acá van las que no
    const sinMarca = ['D', 'F', 'O', 'Q', 'S']
    for (const letra of sinMarca) {
      const l = leyenda.iglesias.find((i) => i.letra === letra)
      expect(de(letra), letra).toMatchObject({ nombre: l.nombre, lectura: l.lectura, grupo: 'iglesias' })
    }
    for (const p of leyenda.puentes) expect(de(p.letra), p.letra).toMatchObject({ nombre: p.nombre, lectura: p.lectura, grupo: 'puentes' })
    // los puntos notables de la l en adelante (i, j y k son edificios con hito: Casa Amarilla, Palacio Arzobispal, Universidad)
    const puntos = leyenda.puntos_notables.filter((p) => !['i', 'j', 'k', '*', null].includes(p.letra) && p.nombre !== 'Ñarauli' && p.nombre !== 'Canton del Teque')
    expect(puntos.length).toBeGreaterThanOrEqual(18)
    for (const p of puntos) {
      const e = letras('puntos_notables').find((x) => x.letra === p.letra)
      expect(e, `${p.letra} ${p.nombre}`).toBeDefined()
      expect([e.nombre, e.lectura]).toEqual([p.nombre, p.lectura])
    }
    expect(de('campo-de-marte').nombre).toBe(leyenda.puntos_notables.find((p) => p.nombre === 'Campo de Marte').nombre)
  })

  it('cada elemento declara su estado de ubicación, y solo las ubicadas o candidatas traen una posición, dentro de su plano', () => {
    for (const e of atlas.elementos) {
      expect(ESTADOS, e.id).toContain(e.ubicacion.estado)
      expect(typeof e.ubicacion.nota, e.id).toBe('string')
      const px = e.ubicacion.px
      if (px === null) { expect(['en otro documento', 'nombrada sin ubicar', 'no buscada', 'candidata'], e.id).toContain(e.ubicacion.estado); continue }
      expect(['ubicada', 'candidata'], e.id).toContain(e.ubicacion.estado)
      const [x, y] = px
      if (e.grupo === '1936') { expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(HOJA.ancho); expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(HOJA.alto) } else {
        expect(x, e.id).toBeGreaterThanOrEqual(RECORTE_1843[0]); expect(x, e.id).toBeLessThanOrEqual(RECORTE_1843[2])
        expect(y, e.id).toBeGreaterThanOrEqual(RECORTE_1843[1]); expect(y, e.id).toBeLessThanOrEqual(RECORTE_1843[3])
      }
      if (e.ubicacion.estado === 'ubicada') expect(['alta', 'media'], e.id).toContain(e.ubicacion.certeza)
      if (e.ubicacion.estado === 'candidata') expect(e.ubicacion.certeza, e.id).toBe('baja')
    }
  })

  it('una lectura dudosa de la leyenda nunca sube de dudosa, y lo ubicado en otro documento cita un documento del repo que existe', () => {
    for (const e of atlas.elementos) {
      if (e.lectura === 'dudosa') expect(['dudosa', 'baja', null], e.id).toContain(e.ubicacion.certeza)
      for (const f of e.ubicacion.fuentes) expect(atlas.fuentes, `${e.id}: fuente ${f}`).toHaveProperty(f)
      if (e.ubicacion.estado === 'en otro documento' || e.ubicacion.estado === 'nombrada sin ubicar') {
        // «en otro documento» es que otro documento la ubicó; si la nota dice que no, el estado es «nombrada sin ubicar»
        if (e.ubicacion.estado === 'en otro documento') expect(e.ubicacion.nota, e.id).not.toMatch(/no ubicad|sin ubicar|solo la \w quedó ubicada/)
        const docs = e.ubicacion.fuentes.map((f) => atlas.fuentes[f]).filter((f) => f.clase === 'documento del repo')
        expect(docs.length, e.id).toBeGreaterThan(0)
        for (const d of docs) {
          const ruta = d.que.match(/docs\/[\w-]+\.md/)[0]
          expect(existsSync(new URL(`../../${ruta}`, import.meta.url)), ruta).toBe(true)
        }
      }
    }
    expect(calzado.residuos_m.p90).toBeCloseTo(18.27, 1) // el error que arrastra toda posición leída en el plano de 1843
  })

  it('las fechas de proyecto, obra, apertura y reforma van null salvo donde una fuente las da, y el plano solo da nombre y lugar', () => {
    const conFecha = atlas.elementos.filter((e) => Object.values(e.fechas).some((v) => v !== null))
    // la Escuela de Música dejó de ser «sin fecha»: la sede es de 1887 y el edificio, de 1904 (#267 cerrado para ella)
    expect(conFecha.map((e) => e.id).toSorted()).toEqual(['escuela-musica', 's', 'viaducto-union'])
    expect(de('escuela-musica').fechas.obra).toMatch(/Chataing/)
    expect(de('s').fechas.obra).toMatch(/Flores \(2007\)/)
    expect(de('viaducto-union').fechas.obra).toMatch(/Almandoz/)
    expect(atlas.fuentes.almandoz2021.clase).toBe('secundaria sin referencias')
  })

  it('las marcas que cita existen, tres de las de 1936 siguen siendo marcas del plano de 1936, y el atlas no agrega ninguna', () => {
    const ids = new Set(MARCAS.map((m) => m.id))
    for (const e of atlas.elementos) if (e.marca) expect(ids.has(e.marca), `${e.id} → ${e.marca}`).toBe(true)
    // la Escuela de Música ya tiene hito; el Liceo Andrés Bello pasó a ser un nombre de la marca «san-lazaro», con su
    // hito (#334); las otras dos siguen sin él, porque su alzado no está documentado
    expect(MARCAS.find((x) => x.id === 'escuela-musica').hito).toBe('escuela-musica')
    expect(MARCAS.find((x) => x.id === 'san-lazaro').hito).toBe('san-lazaro')
    for (const id of ['escuela-musica', 'viaducto-union', 'plaza-henry-clay']) {
      const m = MARCAS.find((x) => x.id === id)
      if (id !== 'escuela-musica') expect(m.hito, id).toBeUndefined()
      expect(m.nace, id).toBe(5)
      expect(m.fuente, id).toMatch(/plano DCN de 1936 \(«/) // la fuente es el rótulo del plano de 1936, nada más
      expect(de(id).grupo).toBe('1936')
      expect(de(id).ubicacion.estado).toBe('ubicada')
    }
    // la marca «plaza-washington» (1889–1911) la agregó después el #390, con su hito de suelo; el atlas no agrega ninguna
    for (const id of ['campo-santo', 'matanza', 'campo-de-marte']) expect(ids.has(id), id).toBe(false)
  })

  it('las correcciones listas para código son propuestas con fuente, no cambios hechos; las dos letras ubicadas acá son o y t', () => {
    const ubicadasAca = atlas.elementos.filter((e) => e.ubicacion.estado === 'ubicada' && e.grupo !== '1936' && e.letra !== null).map((e) => e.letra)
    expect(ubicadasAca.toSorted()).toEqual(['o', 't'])
    const propuestas = atlas.elementos.filter((e) => e.correccion)
    // la de la Escuela de Música ya se aplicó: su marca es un hito y va sobre el edificio del plano
    expect(propuestas.map((e) => e.id).toSorted()).toEqual(['Q', 'S', 'campo-de-marte', 'l', 'o', 'plaza-henry-clay', 't', 'viaducto-union'])
    // cada corrección es una propuesta (condicional), no la crónica de un cambio hecho
    for (const e of propuestas) expect(e.correccion, e.id).toMatch(/\b(si|puede|cotejar)\b/)
    expect(de('liceo-andres-bello').correccion).toBeNull()
    expect(de('escuela-musica').correccion).toBeNull()
    expect(de('escuela-musica').nota_cierre).toMatch(/24 × 31 m/)
    expect(de('plaza-henry-clay').correccion).toMatch(/1883/)
    expect(de('plaza-henry-clay').correccion).toMatch(/secundarias sin referencias/)
    expect(de('viaducto-union').correccion).toMatch(/1889/)
    // la de la Escuela de Música se corrió: ahora la marca toma el lugar de su hito, el centro del recuadro de 1936
    const escuela = MARCAS.find((m) => m.id === 'escuela-musica')
    expect(escuela.x).toBeUndefined()
    expect(escuela.y).toBeUndefined()
  })

  it('el documento trae cada elemento del atlas con su estado, su posición y su nota, y dice lo que no se hizo', () => {
    const celda = (s) => String(s).replaceAll('|', '\\|')
    for (const e of atlas.elementos) {
      const posicion = e.ubicacion.px ? `(${e.ubicacion.px.join(', ')})` : null
      if (e.grupo === '1936') {
        // la tabla de 1936 lleva la marca, el tamaño y la posición del dibujo
        expect(documento, e.id).toContain(`\`${e.id}\``)
        expect(documento, e.id).toContain(posicion)
        continue
      }
      // una fila de la matriz por elemento: letra, nombre, lectura, función, estado (y posición), nota
      const fila = `| ${e.letra ?? '—'} | ${celda(e.nombre)} | ${e.lectura} | ${celda(e.funcion)} | ${e.ubicacion.estado}${posicion ? ' ' + posicion : ''} | ${celda(e.ubicacion.nota)} |`
      expect(documento, e.id).toContain(fila)
    }
    const estados = atlas.elementos.reduce((c, e) => ({ ...c, [e.ubicacion.estado]: (c[e.ubicacion.estado] ?? 0) + 1 }), {})
    expect(estados).toEqual({ ubicada: 7, candidata: 4, 'en otro documento': 14, 'nombrada sin ubicar': 2, 'no buscada': 9 })
    expect(documento.replace(/\s+/g, ' ')).toContain('7 ubicadas (3 de 1843 y las 4 de 1936), 4 candidatas, 14 en otro documento, 2 nombradas sin ubicar, 9 no buscadas')
    expect(documento).toContain('ocho campos `correccion`')
    for (const frase of ['no agrega ninguna marca', 'no buscada', 'Campo Santo', 'Matanza', 'Plaza Washington', '4 m por píxel']) expect(documento).toContain(frase)
  })
})
