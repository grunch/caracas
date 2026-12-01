import { describe, test, expect } from 'vitest'
import { hitosConPlanta } from '../../tools/hitos-planta.mjs'
import { HITOS } from '../../src/hitos/datos/index.js'
import { PLANTAS_SILENCIO } from '../../src/hitos/datos/el-silencio-plantas.js'

describe('hitosConPlanta', () => {
  test('entrega cada hito modelado con planta, supresión y vida, para medir los dobles edificios de 1772', () => {
    const hitos = hitosConPlanta()
    const catedral = hitos.find((h) => h.id === 'catedral')
    expect(catedral.nace).toBe(1)
    expect(catedral.planta.length).toBeGreaterThan(0)
    expect(catedral.suprime.length).toBeGreaterThan(0)
    expect(hitos.every((h) => Array.isArray(h.planta) && Array.isArray(h.suprime))).toBe(true)
  })

  // Esta es la guardia del #459. Los pasos de retiro miden la regla R13 sobre hitosConPlanta(), no sobre HITOS:
  // un hito con planta que no llegue acá no recorta la manzana que pisa, y la cuadra se queda encima del
  // edificio. El punto ciego es circular: docs/manzanas-hitos.json también se genera desde esta lista, así que
  // la propia medición de R13 no puede delatar al ausente. Mientras la lista se derive de HITOS esto no puede
  // pasar; el test se queda porque es lo que lo fija.
  test('ningún hito de HITOS con planta se queda fuera: si no llega, no recorta su manzana (R13)', () => {
    const conPlanta = HITOS.filter((h) => h.planta?.length || h.plantaPorEpoca?.length)
    const llegan = new Set(hitosConPlanta().map((h) => h.id))
    expect(conPlanta.filter((h) => !llegan.has(h.id)).map((h) => h.id)).toEqual([])
    // que haya algo que comprobar: si HITOS se vaciara, la aserción de arriba pasaría sola
    expect(conPlanta.length).toBeGreaterThan(50)
  })

  // Los bloques de El Silencio son la única diferencia real entre HITOS y esta lista, y es deliberada: no usan
  // la planta del hito sino las crujías de planta baja trianguladas, que conservan los huecos de los patios y el
  // retiro comercial de 2,6 m de las galerías. Derivar la lista «simplificando» esta sustitución borraría ese
  // retiro de la medición de R13 y de las colisiones del modo a pie, sin que nada más lo note.
  test('los bloques de El Silencio conservan las crujías trianguladas, no la planta del hito', () => {
    const bloques = hitosConPlanta().filter((h) => h.id.startsWith('silencio-bloque-'))
    expect(bloques).toHaveLength(7)
    for (const b of bloques) {
      const hito = HITOS.find((h) => h.id === b.id)
      // la planta del hito es el contorno del bloque; la de la lista, los triángulos de las crujías
      expect(b.planta.length).toBeGreaterThan(hito.planta?.length ?? 0)
      expect(b.planta.every((pol) => pol.length === 3)).toBe(true)
      expect(PLANTAS_SILENCIO[hito.partes[0].id].comercio.length).toBeGreaterThan(0)
    }
  })
})
