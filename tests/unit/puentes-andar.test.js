import { describe, expect, test } from 'vitest'
import { BORDILLO_M, HONDO_M, SOBRE_TABLERO_M, crearSuperficie, tramosDePuentes } from '../../src/puentes-andar.js'
import { LEVANTE_M } from '../../src/hitos/material.js'
import { crearPuente } from '../../src/hitos/puentes-guaire-modelo.js'
import { CATALOGO_PUENTES, ANIOS_PUENTES, estadoPuente, medidasDeModelo } from '../../src/hitos/puentes-guaire-datos.js'
import { puenteHierro } from '../../src/hitos/datos/puentes-guaire.js'
import { puenteRestaurador } from '../../src/hitos/datos/puentes-dolores-restaurador.js'

// Un puente de prueba de norte a sur: cabezas a 100 px (50 m) en el eje y, a 0,5 m por píxel
const aMundo = (px, py) => ({ x: px * 0.5, z: py * 0.5 })
const CABEZAS = [[0, -50], [0, 50]]
const TABLERO = { tipo: 'tablero', nace: 3, muere: 5, cabezas: CABEZAS, ancho: 8 }
const CAUCE = { tipo: 'cauce', nace: 3, muere: 5, cabezas: CABEZAS, vano: [-26, 26], anchoCauce: 32, fondo: 5, agua: [-3, 4], sesgoAgua: 0 }
// el terreno sube hacia el sur y se hunde 3 m bajo el medio: el tablero va recto
const suelo = (x, z) => 100 + 0.1 * z - 3 * Math.exp(-(x * x + z * z) / 200)
const superficie = (tramos, epoca = 4) => crearSuperficie(tramos, { epoca, aMundo, suelo })

describe('tramosDePuentes', () => {
  test('el Puente de Hierro: un tablero de 7 m de 1889 a 1936 y los dos cauces, el de 1936 más corto', () => {
    // Act
    const tramos = tramosDePuentes([puenteHierro])

    // Assert
    expect(tramos.map(({ tipo, nace, muere }) => `${tipo} ${nace}/${muere}`)).toEqual(['tablero 3/6', 'cauce 3/5', 'cauce 5/6'])
    expect(tramos[0]).toMatchObject({ ancho: 7, cabezas: puenteHierro.cabezas })
    expect(tramos[1].vano[0]).toBeLessThan(tramos[2].vano[0])
    expect(tramos[2]).toMatchObject({ anchoCauce: 22, taludAncho: 6.5, fondo: 5, agua: [2.6, 8.1] })
  })

  test('todos los puentes instalados: cada época con alzado tiene su tablero y su cauce', () => {
    const tramos = tramosDePuentes()
    const de = (tipo) => tramos.filter((t) => t.tipo === tipo).map((t) => `${t.nace}/${t.muere}`)
    expect(de('tablero')).toEqual(['3/6', '3/4', '4/5', '4/5', '4/5']) // Hierro, Constitución, Sucre, Dolores, Restaurador
    expect(de('cauce')).toEqual(['3/5', '5/6', '3/4', '4/5', '4/5', '4/5'])
    expect(tramos.filter((t) => t.tipo === 'tablero').map((t) => t.ancho)).toEqual([7, 6.76, 8, 8, 8])
  })

  test('una parte sin alzado en su época no deja tablero ni cauce; un hito sin cabezas, tampoco', () => {
    const sinAlzado = { cabezas: CABEZAS, partes: [{ tipo: 'puente', id: 'sucre', anio: 1936, nace: 5, muere: 6, vano: [-1, 1], anchoCauce: 4 }] }
    expect(tramosDePuentes([sinAlzado, { partes: [{ tipo: 'puente', id: 'hierro', anio: 1911 }] }])).toEqual([])
  })
})

describe('medidasDeModelo', () => {
  test('son las que el modelo traía escritas en su cuerpo (largo, ancho, cota del tablero, apoyos intermedios)', () => {
    // las de 046338d (estudio de Miraflores), antes de salir a puentes-guaire-datos.js
    const antes = {
      constitucion: [59.56, 6.76, 5, 2], bowstring: [60, 8, 5, 0], hierro: [90, 7, 5, 9], dolores: [60, 8, 5, 0],
      restaurador: [100.5, 8, 5, 8], diciembre: [60, 8, 5, 2], ayacucho: [64, 10, 7, 1],
    }
    for (const [modelo, medidas] of Object.entries(antes)) {
      const m = medidasDeModelo(modelo)
      expect([m.largo, m.ancho, m.cotaTablero, m.apoyos], modelo).toEqual(medidas)
      expect(m.ensanche, modelo).toBe(modelo === 'restaurador' ? 6.5 : 0) // el R = 6,5 del Restaurador
    }
  })

  test('el modelo que se dibuja usa esas medidas en cada puente y época con alzado', () => {
    for (const id of Object.keys(CATALOGO_PUENTES)) {
      for (const anio of ANIOS_PUENTES) {
        const { modelo } = estadoPuente(id, anio)
        if (!modelo) continue
        const { metadatos } = crearPuente({ id, anio, nivelDetalle: 'ciudad' })
        const medidas = medidasDeModelo(modelo)
        expect([metadatos.largo, metadatos.ancho, metadatos.cotaTablero, metadatos.apoyosIntermedios], `${id} ${anio}`)
          .toEqual([medidas.largo, medidas.ancho, medidas.cotaTablero, medidas.apoyos])
      }
    }
  })
})

describe('crearSuperficie', () => {
  test('se pisa a la altura de lo que se dibuja: lo que el material levanta los hitos', () => {
    expect(SOBRE_TABLERO_M).toBe(LEVANTE_M)
  })

  test('sobre el tablero, la altura va recta entre el terreno de las dos cabezas y no baja con el hoyo', () => {
    // Arrange
    const s = superficie([TABLERO, CAUCE])
    const [norte, sur] = [suelo(0, -25), suelo(0, 25)]

    // Act / Assert
    expect(s.alturaEn(0, 0)).toBeCloseTo((norte + sur) / 2 + SOBRE_TABLERO_M, 6)
    expect(s.alturaEn(2, 12.5)).toBeCloseTo(norte + 0.75 * (sur - norte) + SOBRE_TABLERO_M, 6)
    expect(s.alturaEn(0, -25)).toBeCloseTo(norte + SOBRE_TABLERO_M, 6)
  })

  test('fuera del tablero, el terreno hundido lo que baja el lecho; fuera del cauce, el terreno', () => {
    const s = superficie([TABLERO, CAUCE])
    // a 12 m del eje en el medio, el lecho (ancho 32 m, talud 11 m) baja 5·suave(4/11)
    const t = 4 / 11
    expect(s.alturaEn(12, 0)).toBeCloseTo(suelo(12, 0) - 5 * t * t * (3 - 2 * t), 6)
    expect(s.alturaEn(20, 0)).toBeCloseTo(suelo(20, 0), 6)
    expect(s.alturaEn(0, -40)).toBeCloseTo(suelo(0, -40), 6)
  })

  test('el cauce hondo se cierra; el tablero, el acceso y la orilla alta, no', () => {
    const s = superficie([TABLERO, CAUCE])
    expect(s.cierra(10, -10)).toBe(true) // el lecho a 10 m del eje
    expect(s.cierra(0, 0)).toBe(false) // el tablero
    expect(s.cierra(0, -30)).toBe(false) // el acceso, pasada la cabeza
    expect(s.cierra(15.5, -10)).toBe(false) // la orilla del lecho, casi a ras
  })

  test('la franja de agua se cierra de orilla a orilla del lecho, también donde el talud es bajo', () => {
    const s = superficie([TABLERO, CAUCE])
    expect(s.cierra(15.5, 0)).toBe(true) // en el agua (de −3 a 4 m), en el borde del lecho
    expect(s.cierra(15.5, 6)).toBe(false) // pasada el agua, en el mismo borde
    expect(s.cierra(17, 0)).toBe(false) // fuera del lecho: el río pintado no se cierra (#595)
  })

  test('al sesgo, la franja de agua se corre a lo largo lo que avanza a lo ancho', () => {
    const s = superficie([TABLERO, { ...CAUCE, sesgoAgua: 0.5 }])
    // a lo ancho se mide hacia −x (el lado derecho del eje norte→sur): en x = 15 la franja se corre 7,5 m al norte,
    // de −10,5 a −3,5; z = −8 queda adentro y z = 2, que sin sesgo estaría en el agua, afuera
    expect(s.cierra(15, -8)).toBe(true)
    expect(s.cierra(15.5, 2)).toBe(false)
  })

  test('el tablero se anda entre los bordillos: un círculo que los pisa en el medio cae al cauce', () => {
    const s = superficie([TABLERO, CAUCE])
    const libre = TABLERO.ancho / 2 - BORDILLO_M
    expect(s.cierra(libre - 1.1, 0, 1)).toBe(false)
    expect(s.cierra(libre - 0.9, 0, 1)).toBe(true)
  })

  test('el ensanche circular del medio (los miradores del Restaurador) se pisa a la altura del tablero', () => {
    // Arrange: el Restaurador de los datos, en 1911
    const tramos = tramosDePuentes([puenteRestaurador])
    const tablero = tramos.find((t) => t.tipo === 'tablero')
    const [a, b] = tablero.cabezas.map(([px, py]) => aMundo(px, py))
    const largo = Math.hypot(b.x - a.x, b.z - a.z)
    const lado = { x: -(b.z - a.z) / largo, z: (b.x - a.x) / largo }
    const enMedio = (v) => ({ x: (a.x + b.x) / 2 + lado.x * v, z: (a.z + b.z) / 2 + lado.z * v })
    const s = crearSuperficie(tramos, { epoca: 4, aMundo, suelo: () => 0 })

    // Act / Assert: a 5 m del eje, dentro del radio de 6,5 m, es tablero; pasada la baranda, el cauce
    for (const v of [5, -5]) {
      const p = enMedio(v)
      expect(s.alturaEn(p.x, p.z)).toBeCloseTo(SOBRE_TABLERO_M, 6)
      expect(s.cierra(p.x, p.z, 0.4)).toBe(false)
    }
    const contraLaBaranda = enMedio(6.3) // el centro a 0,2 m de la baranda: el caminante de 0,4 m no cabe
    expect(s.cierra(contraLaBaranda.x, contraLaBaranda.z, 0.4)).toBe(true)
    const fuera = enMedio(7)
    expect(s.alturaEn(fuera.x, fuera.z)).toBeLessThan(-1)
  })

  test('fuera de su época el puente no está: ni tablero invisible ni cauce cerrado', () => {
    for (const epoca of [2, 5, 6]) {
      const s = superficie([TABLERO, CAUCE], epoca)
      expect(s.alturaEn(0, 0)).toBeCloseTo(suelo(0, 0), 6)
      expect(s.cierra(10, -10)).toBe(false)
    }
  })

  test('sin cauce (un tramo a ras), el tablero se pisa a su altura y a su lado se anda por el terreno', () => {
    const s = superficie([TABLERO])
    expect(s.alturaEn(0, 0)).toBeGreaterThan(suelo(0, 0) + 2)
    expect(s.cierra(10, 0)).toBe(false)
    expect(s.alturaEn(10, 0)).toBeCloseTo(suelo(10, 0), 6)
  })

  test('el lecho a medio metro no cierra todavía: la orilla se pisa', () => {
    const s = superficie([{ ...CAUCE, agua: null }])
    // a lo ancho, el lecho baja HONDO_M donde suave((16 − v)/11) = 0,1
    let v = 16
    while (5 * ((16 - v) / 11) ** 2 * (3 - 2 * ((16 - v) / 11)) < HONDO_M) v -= 0.01
    expect(s.cierra(v + 0.05, 0)).toBe(false)
    expect(s.cierra(v - 0.05, 0)).toBe(true)
  })
})
