import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { MARCAS_PUENTES_RESTANTES, FICHAS_PUENTES_RESTANTES } from '../../src/puentes-restantes-datos.js'
import { MARCAS_PUENTES_CRUCES, FICHAS_PUENTES_CRUCES } from '../../src/puentes-cruces-datos.js'
import { MARCAS } from '../../src/marcas-datos.js'
import { FICHAS } from '../../src/fichas-datos.js'
import { normalizarMarcas, validarMarcas, nombreEn, vivaEn } from '../../src/marcas.js'
import { validarFichas, contenidoDeFicha } from '../../src/fichas.js'
import { crearCoords } from '../../src/coords.js'
import { HITOS } from '../../src/hitos/datos/index.js'

const PLANO = { ancho: 18600, alto: 14800 }
const coords = crearCoords({ ...PLANO, metro: 0.5, plaza: [8968.2, 6839] })
const EPOCAS = [1, 2, 3, 4, 5, 6]
const CRUCES = ['puente-paraiso', 'puente-bolivar', 'puente-san-agustin', 'puente-mohedano', 'puente-lara']
const CALCE = JSON.parse(readFileSync(new URL('../../docs/puentes-guaire-calce.json', import.meta.url), 'utf8'))

const marcas = normalizarMarcas(MARCAS_PUENTES_RESTANTES, { hitos: HITOS, coords })
const marca = (id) => marcas.find((m) => m.id === id)
const fila = (id) => MARCAS_PUENTES_RESTANTES.find((m) => m.id === id)
const vida = (id) => EPOCAS.map((e) => vivaEn(marca(id), e))
const nombres = (id) => EPOCAS.filter((e) => vivaEn(marca(id), e)).map((e) => nombreEn(marca(id), e).nombre)
const texto = (id, e) => FICHAS_PUENTES_RESTANTES[id].textos.find(([desde]) => desde === e)[1]
const metros = ([ax, ay], [bx, by]) => Math.hypot(ax - bx, ay - by) * 0.5

describe('las marcas de los cinco cruces restantes del Guaire', () => {
  it('son cinco filas válidas contra la hoja de 1936, inmutables, sin hito y con fuente enlazada', () => {
    // Arrange
    const ids = MARCAS_PUENTES_RESTANTES.map((m) => m.id)

    // Act
    const problemas = validarMarcas(MARCAS_PUENTES_RESTANTES, { hitos: HITOS, plano: PLANO })

    // Assert
    expect(ids).toEqual(CRUCES)
    expect(problemas).toEqual([])
    expect(Object.isFrozen(MARCAS_PUENTES_RESTANTES)).toBe(true)
    for (const m of MARCAS_PUENTES_RESTANTES) {
      expect(Object.isFrozen(m), m.id).toBe(true)
      expect(m.hito, m.id).toBeUndefined() // ningún modelo: no hay estudio con fuentes en Miraflores
      expect(m.fuente, m.id).toMatch(/https:\/\/\S+/)
      expect(m.dudas, m.id).toMatch(/\S/)
    }
  })

  it('El Paraíso figura desde 1911; Bolívar, San Agustín, Mohedano y Lara, desde 1936', () => {
    expect(vida('puente-paraiso')).toEqual([false, false, false, true, true, true])
    for (const id of ['puente-bolivar', 'puente-san-agustin', 'puente-mohedano', 'puente-lara']) {
      expect(vida(id), id).toEqual([false, false, false, false, true, true])
    }
  })

  it('cada nombre es el que rotula el plano de su época; donde el plano no rotula, el nombre es descriptivo y no imita un rótulo', () => {
    expect(nombres('puente-paraiso')).toEqual(['Puente El Paraíso', 'Puente Paraíso', 'Puente Paraíso']) // «Puente» + la leyenda de 1911, «El Paraíso», como «Puente Dolores» de «Dolores»
    expect(nombres('puente-bolivar')).toEqual(['Puente Bolívar', 'Puente Bolívar'])
    expect(nombres('puente-san-agustin')).toEqual(['Puente de San Agustín', 'Puente San Agustín'])
    expect(nombres('puente-mohedano')).toEqual(['Puente Mohedano', 'Puente Mohedano'])
    expect(nombres('puente-lara')).toEqual(['Puente Lara', 'Puente Lara'])
  })

  it('el nombre popular Los Leones no se adelanta: no es el rótulo de ningún plano de la línea de tiempo', () => {
    for (const e of [5, 6]) expect(nombreEn(marca('puente-bolivar'), e).nombre).not.toMatch(/Leones/)
    expect(fila('puente-bolivar').dudas).toMatch(/Los Leones/)
  })

  it('San Agustín en 1936 declara que el plano lo dibuja sin rótulo', () => {
    expect(fila('puente-san-agustin').fuente).toMatch(/1936[^;]*sin rótulo/)
    expect(texto('puente-san-agustin', 5)).toMatch(/sin rótulo/)
  })

  it('las contradicciones de fecha quedan escritas con su fuente, sin resolverlas por promedio', () => {
    // Mohedano: el plano de marzo de 1936 ya lo rotula y FAC lo fecha en 1940
    expect(fila('puente-mohedano').dudas).toMatch(/1940/)
    expect(fila('puente-mohedano').dudas).toMatch(/1936/)
    expect(FICHAS_PUENTES_RESTANTES['puente-mohedano'].dudas).toMatch(/sabia-usted-120/)
    // Paraíso: FAC dice hacia 1890 o 1891; Silva Contreras documenta 1892 (destruido) y 1895 (inaugurado)
    expect(fila('puente-paraiso').dudas).toMatch(/1890/)
    expect(texto('puente-paraiso', 4)).toMatch(/1895/)
    expect(texto('puente-paraiso', 4)).toMatch(/24 m/)
    // Lara: ninguna fuente consultada lo nombra; la hipótesis del Puente Gómez va como tal
    expect(fila('puente-lara').dudas).toMatch(/[Nn]inguna fuente/)
    expect(fila('puente-lara').dudas).toMatch(/hipótesis/i)
  })

  it('las estructuras de 1946 sin fuente quedan sin resolver y ningún texto afirma un alzado', () => {
    for (const id of CRUCES) expect(FICHAS_PUENTES_RESTANTES[id].dudas, id).toMatch(/no se dibuja|sin alzado|no tiene alzado/)
    expect(texto('puente-paraiso', 6)).toMatch(/no consta|sin resolver/)
  })

  it('las fichas no afirman lo que las fuentes leídas no dicen: ni el pórtico de concreto del Paraíso, ni una fecha para la autopista del Bolívar, ni un paso a escala en el Mohedano', () => {
    expect(texto('puente-paraiso', 6)).not.toMatch(/pórtico|cajón|31 m/)
    expect(FICHAS_PUENTES_RESTANTES['puente-bolivar'].dudas).not.toMatch(/después de 1946/)
    expect(FICHAS_PUENTES_RESTANTES['puente-bolivar'].dudas).toMatch(/la fecha no consta/)
    expect(texto('puente-mohedano', 5)).toMatch(/símbolo de unos 43 m en el plano/)
    expect(texto('puente-mohedano', 5)).not.toMatch(/un paso de unos 43 m/)
  })
})

describe('los cinco cruces en el sitio', () => {
  it('las cinco marcas y sus fichas están entre las del mapa, una sola vez, y no repiten ningún cruce anterior', () => {
    for (const id of CRUCES) {
      expect(MARCAS.filter((m) => m.id === id), id).toEqual([fila(id)])
      expect(FICHAS[id], id).toBe(FICHAS_PUENTES_RESTANTES[id])
      expect(MARCAS_PUENTES_CRUCES.some((m) => m.id === id), id).toBe(false)
      expect(FICHAS_PUENTES_CRUCES[id], id).toBeUndefined()
    }
  })

  it('cada marca queda a más de 60 m de cualquier otro cruce del Guaire', () => {
    const otros = MARCAS.filter((m) => m.id.startsWith('puente-') && !CRUCES.includes(m.id))
    const todas = normalizarMarcas(MARCAS, { hitos: HITOS, coords })
    for (const id of CRUCES) {
      const { px, py } = todas.find((m) => m.id === id)
      for (const o of otros) {
        const { px: ox, py: oy } = todas.find((m) => m.id === o.id)
        expect(metros([px, py], [ox, oy]), `${id} vs ${o.id}`).toBeGreaterThan(60)
      }
    }
  })
})

describe('las fichas de los cinco cruces', () => {
  it('son válidas contra sus marcas, con un texto por época en que cambia lo documentado', () => {
    expect(validarFichas(FICHAS_PUENTES_RESTANTES, MARCAS_PUENTES_RESTANTES)).toEqual([])
    expect(Object.keys(FICHAS_PUENTES_RESTANTES)).toEqual(CRUCES)
    expect(FICHAS_PUENTES_RESTANTES['puente-paraiso'].textos.map(([e]) => e)).toEqual([4, 5, 6])
    expect(FICHAS_PUENTES_RESTANTES['puente-bolivar'].textos.map(([e]) => e)).toEqual([5])
    expect(FICHAS_PUENTES_RESTANTES['puente-san-agustin'].textos.map(([e]) => e)).toEqual([5, 6])
    expect(FICHAS_PUENTES_RESTANTES['puente-mohedano'].textos.map(([e]) => e)).toEqual([5, 6])
    expect(FICHAS_PUENTES_RESTANTES['puente-lara'].textos.map(([e]) => e)).toEqual([5])
  })

  it('llevan lo documentado de cada estructura y nada más', () => {
    expect(texto('puente-bolivar', 5)).toMatch(/1933/)
    expect(texto('puente-bolivar', 5)).toMatch(/cincuenta metros|50 m/)
    expect(texto('puente-bolivar', 5)).toMatch(/tres articulaciones/)
    expect(texto('puente-san-agustin', 5)).toMatch(/Sanabria/)
    expect(texto('puente-san-agustin', 5)).toMatch(/tres tramos/)
    expect(texto('puente-mohedano', 6)).toMatch(/concreto armado/)
    expect(texto('puente-lara', 5)).not.toMatch(/\d{2,3} m/) // ninguna medida: no hay fuente
  })

  it('cada ficha cita su fuente con enlace en lo que queda por verificar', () => {
    for (const id of CRUCES) expect(FICHAS_PUENTES_RESTANTES[id].dudas, id).toMatch(/https:\/\/\S+/)
  })

  it('la ficha de cada cruce dice si figura o no en cada época', () => {
    const cuando = (id, epoca) => contenidoDeFicha({ marca: marca(id), ficha: FICHAS_PUENTES_RESTANTES[id], fotos: [], epoca }).cuando
    expect(cuando('puente-bolivar', 4)).toMatch(/Todavía no figura en 1911: aparece en 1936/)
    expect(cuando('puente-paraiso', 3)).toMatch(/Todavía no figura en 1889: aparece en 1911/)
    expect(cuando('puente-lara', 6)).toBe('Hacia 1946')
  })
})

describe('el calce de los cinco cruces (docs/puentes-guaire-calce.json)', () => {
  const unitario = ([x, y]) => Math.abs(Math.hypot(x, y) - 1) < 0.01
  const dentro = ([x, y]) => x >= 0 && y >= 0 && x <= PLANO.ancho && y <= PLANO.alto

  it('trae los cinco cruces en los planos de 1911, 1936 y 1946, con su eje, su centro y su error', () => {
    for (const id of CRUCES) {
      for (const año of ['1911', '1936', '1946']) expect(CALCE[id][año].dibuja, `${id} ${año}`).toBeTruthy()
      expect(unitario(CALCE[id].adoptado.eje.direccion), id).toBe(true)
      expect(dentro(CALCE[id].adoptado.centro.mosaico), id).toBe(true)
      expect(CALCE[id].adoptado.error_m, id).toBeGreaterThan(0)
      expect(CALCE[id]['1946'].original, id).toHaveLength(2)
    }
  })

  it('las cabezas se leen solo donde el plano las dibuja: Paraíso y Mohedano; en los demás quedan sin medir, con el motivo', () => {
    for (const id of ['puente-paraiso', 'puente-mohedano']) {
      const { cabeza_norte: norte, cabeza_sur: sur, largo_m: largo } = CALCE[id].adoptado
      expect(dentro(norte.mosaico), id).toBe(true)
      expect(dentro(sur.mosaico), id).toBe(true)
      expect(metros(norte.mosaico, sur.mosaico), id).toBeCloseTo(largo, 0)
    }
    for (const id of ['puente-bolivar', 'puente-san-agustin', 'puente-lara']) {
      expect(CALCE[id].adoptado.cabeza_norte, id).toBeNull()
      expect(CALCE[id].adoptado.cabeza_sur, id).toBeNull()
      expect(CALCE[id].adoptado.sin_medir, id).toMatch(/cabezas/)
    }
  })

  it('el símbolo del Paraíso de 1936 no se toma por la luz documentada: el largo adoptado es el del símbolo y la ficha lo dice', () => {
    const paraiso = CALCE['puente-paraiso']
    expect(paraiso['1936'].largo_m.del_simbolo).toBeGreaterThan(30)
    expect(paraiso['1936'].largo_m.documentado).toMatch(/24/)
    expect(paraiso.adoptado.nota).toMatch(/símbolo/)
    expect(FICHAS_PUENTES_RESTANTES['puente-paraiso'].dudas).toMatch(/símbolo/)
  })

  it('el Paraíso de 1911 trae sus pedestales con el píxel del original y el desvío respecto del de 1936', () => {
    const p = CALCE['puente-paraiso']['1911']
    for (const cabeza of ['cabeza_norte', 'cabeza_sur']) {
      expect(dentro(p[cabeza].mosaico), cabeza).toBe(true)
      expect(p[cabeza].original, cabeza).toHaveLength(2)
    }
    const centro1911 = [0, 1].map((i) => (p.cabeza_norte.mosaico[i] + p.cabeza_sur.mosaico[i]) / 2)
    const total = metros(centro1911, CALCE['puente-paraiso'].adoptado.centro.mosaico)
    expect(Math.hypot(p.desvio_del_centro_de_1936_m.a_lo_largo_del_eje, p.desvio_del_centro_de_1936_m.de_traves)).toBeCloseTo(total, 0)
  })

  it('Bolívar, San Agustín, Mohedano y Lara no existen en el plano de 1911 y así queda escrito', () => {
    for (const id of ['puente-bolivar', 'puente-san-agustin', 'puente-mohedano', 'puente-lara']) {
      expect(CALCE[id]['1911'].dibuja, id).toMatch(/no hay puente|fuera del plano/)
      expect(CALCE[id]['1911'].cabeza_norte, id).toBeNull()
    }
  })

  it('el eje de 1946 de cada cruce queda a menos de 6 m del de 1936, y el de Mohedano trae su desvío declarado', () => {
    for (const id of CRUCES) expect(CALCE[id]['1946'].desvio_del_eje_de_1936_m, id).toBeLessThan(6)
    expect(CALCE['puente-mohedano']['1946'].desvio_del_eje_de_1936_m).toBeGreaterThan(3)
    expect(FICHAS_PUENTES_RESTANTES['puente-mohedano'].dudas).toMatch(/1946[^.]*oeste|oeste[^.]*1946/)
  })

  it('cada marca cae sobre el centro adoptado de su cruce (a menos de 1 m)', () => {
    for (const id of CRUCES) {
      const { px: x, py: y } = marca(id)
      expect(metros([x, y], CALCE[id].adoptado.centro.mosaico), id).toBeLessThan(1)
    }
  })
})

describe('la variante de 1936 del Puente Dolores', () => {
  it('la ficha dice en su texto visible que las pilas de 1916 no tienen alzado y que el puente no se dibuja en 1936', () => {
    const [, texto1936] = FICHAS_PUENTES_CRUCES['puente-dolores'].textos.find(([desde]) => desde === 5)
    expect(texto1936).toMatch(/no se dibuja/)
    expect(texto1936).toMatch(/1916/)
  })
})
