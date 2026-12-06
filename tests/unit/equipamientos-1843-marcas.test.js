import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { MARCAS } from '../../src/marcas-datos.js'
import { MARCAS_EQUIPAMIENTOS_1843 } from '../../src/equipamientos-1843-datos.js'
import { vivaEn } from '../../src/marcas.js'

const leer = (ruta) => JSON.parse(readFileSync(new URL(`../../${ruta}`, import.meta.url), 'utf8'))
const atlas = leer('docs/evidencias/equipamientos-1843.json')
const leyenda = leer('specs/auditoria-1843/leyenda.json')
const limites1843 = leer('specs/reglas/limites-1843.json').marcas
const EPOCA_1843 = 2

// Las letras del plano de 1843 que el atlas de #267 ubicó en el dibujo, con su posición en el mosaico de 1936 y
// sin marca ni hito que las nombre. La O no entra (Granier-Doyeux pone el oratorio dentro de la casona de San
// Lázaro, que ya tiene marca). La o y la t entraron cuando el responsable decidió sus correcciones (#575); el
// Campo de Marte no.
const ESPERADAS = {
  'san-antonio-1843': { letra: 'F', clase: undefined },
  'teatro-1843': { letra: 'm', clase: undefined },
  'cementerio-san-pedro': { letra: 'p', clase: 'espacio' },
  'cementerio-britanico': { letra: 'q', clase: 'espacio' },
  'alcabala-del-valle': { letra: 'w', clase: undefined },
  // decididas por el responsable en #575
  'campo-santo': { letra: 'o', clase: 'espacio' },
  'matanza': { letra: 't', clase: undefined },
}
const letra = (l) => atlas.elementos.find((e) => e.letra === l)
// sin tildes: la leyenda trae «Britanico»; el rótulo del mapa lo escribe con tilde
const sinTildes = (t) => t.normalize('NFD').replace(/\p{M}/gu, '')
const nombreEnLeyenda = (l) => [...leyenda.iglesias, ...leyenda.puntos_notables].find((e) => e.letra === l)

// #568 siguió el Cementerio Británico en Mestre y Razetti, hasta 1911, con su hito
const SEGUIDA_HASTA_1911 = 'cementerio-britanico'

describe('marcas de 1843 de las letras que el atlas de #267 ubicó en el dibujo', () => {
  it('son siete, y todas entran en el catálogo de marcas', () => {
    expect(MARCAS_EQUIPAMIENTOS_1843.map((m) => m.id).toSorted()).toEqual(Object.keys(ESPERADAS).toSorted())
    const ids = new Set(MARCAS.map((m) => m.id))
    for (const id of Object.keys(ESPERADAS)) expect(ids.has(id), id).toBe(true)
  })

  it('cada una va donde el atlas puso su letra, con el nombre de la leyenda y la letra en la fuente', () => {
    for (const m of MARCAS_EQUIPAMIENTOS_1843) {
      const { letra: l, clase } = ESPERADAS[m.id]
      const e = letra(l)
      expect(e.ubicacion.estado, m.id).toBe('ubicada')
      // San Antonio va sobre el edificio que rotula su letra, no en ella (#566): el atlas lo guarda en marca_px
      expect([m.x, m.y], m.id).toEqual(e.marca_px ?? e.ubicacion.px)
      expect(m.clase, m.id).toBe(clase)
      expect(sinTildes(m.nombres[0][1]), m.id).toBe(nombreEnLeyenda(l).nombre)
      expect(m.fuente, m.id).toContain(`(${l} «${nombreEnLeyenda(l).nombre}»)`)
      expect(m.fuente, m.id).toContain('docs/issue-267-equipamientos.md')
      // la letra da el lugar, no la forma ni las fechas: lo dicen las dudas (el Británico lo siguen Mestre y Razetti, #568)
      if (m.id === SEGUIDA_HASTA_1911) expect(m.dudas, m.id).toMatch(/Mestre \(1889\) y Razetti \(1911\)/)
      else expect(m.dudas, m.id).toMatch(/solo el plano de 1843/i)
      // el atlas apunta a la marca
      expect(e.marca, m.id).toBe(m.id)
    }
  })

  it('viven solo en 1843: ningún plano posterior se leyó para su persistencia (salvo el Británico, #568)', () => {
    expect(MARCAS.find((m) => m.id === SEGUIDA_HASTA_1911)).toMatchObject({ nace: EPOCA_1843, muere: EPOCA_1843 + 3, hito: SEGUIDA_HASTA_1911 })
    for (const id of Object.keys(ESPERADAS).filter((id) => id !== SEGUIDA_HASTA_1911)) {
      const fila = MARCAS.find((m) => m.id === id)
      expect([fila.nace, fila.muere], id).toEqual([EPOCA_1843, EPOCA_1843 + 1])
      for (let epoca = 0; epoca <= 6; epoca++) {
        expect(vivaEn({ nace: fila.nace, muere: fila.muere ?? 0 }, epoca), `${id} en la época ${epoca}`).toBe(epoca === EPOCA_1843)
      }
    }
  })

  it('las de edificio tienen su límite R9 en 1843 («hito pendiente», o «solar vacío» si caen en suelo libre, #566); los cementerios son espacios y no lo llevan', () => {
    for (const [id, { clase }] of Object.entries(ESPERADAS)) {
      const limite = limites1843.find((x) => x.regla === 'R9' && x.elemento === id)
      if (clase) expect(limite, id).toBeUndefined()
      else {
        expect(['hito pendiente', 'solar vacío'], id).toContain(limite?.tipo)
        expect(limite.issue, id).toBe('https://github.com/grunch/caracas/issues/267')
      }
    }
  })

  it('la Matanza cita el recinto de 125 × 125 m y el 34 «Matadero» de Mestre, sin hacer nacer el hito del matadero', () => {
    const matanza = MARCAS_EQUIPAMIENTOS_1843.find((m) => m.id === 'matanza')
    expect(matanza.fuente).toMatch(/125 × 125 m/)
    expect(matanza.fuente).toMatch(/34 «Matadero»/)
    expect(matanza.hito).toBeUndefined()
    const matadero = MARCAS.find((m) => m.id === 'matadero-san-martin')
    expect(matadero, 'la marca del matadero existe').toBeDefined()
    expect(matadero.hito).toBe('matadero-san-martin')
    expect(matadero.nace).toBe(3) // el hito del matadero sigue naciendo en 1889
  })

  it('el Campo Santo dice que la o se asigna por eliminación', () => {
    expect(MARCAS_EQUIPAMIENTOS_1843.find((m) => m.id === 'campo-santo').dudas).toMatch(/por eliminación/)
  })
})
