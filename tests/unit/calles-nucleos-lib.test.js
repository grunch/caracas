import { describe, it, expect } from 'vitest'
import { DECIMALES, datosDeNucleos, ejesPublicables, fuenteRelativa, puntosDe, tramosDe1936 } from '../../tools/calles-nucleos-lib.mjs'

/**
 * El filtro de los tramos es la parte frágil de todo esto, así que va con casos literales: los que tiene que
 * tomar y los que tiene que dejar fuera. `en1936` lo pone tools/geo/calles_nuevas.py por cada tramo de la red de
 * hoy que el plano de 1936 dibuja; de los 8.583 tramos, 2.447 lo tienen (medido el 1-12-2026).
 */
describe('los tramos que forman la calzada de 1936', () => {
  const linea = [[0, 0], [10, 0]]

  it('toma los que el plano de 1936 dibuja y tienen al menos dos puntos', () => {
    const tramos = [
      { tramo: 'a', en1936: true, linea },
      { tramo: 'b', en1936: false, linea },                 // una calle posterior a 1936: fuera
      { tramo: 'c', en1936: true, linea: [[5, 5]] },         // un solo punto: no es una polilínea
      { tramo: 'd', en1936: true, linea: [] },
      { tramo: 'e', en1936: true },                          // sin línea
      { tramo: 'f', en1936: undefined, linea },              // sin declarar: fuera, como el generador
    ]
    expect(tramosDe1936(tramos).map((t) => t.tramo)).toEqual(['a'])
  })

  it('no toca la lista que recibe', () => {
    const tramos = Object.freeze([Object.freeze({ tramo: 'a', en1936: true, linea })])
    expect(tramosDe1936(tramos)).toHaveLength(1)
    expect(tramos).toHaveLength(1)
  })
})

describe('los ejes publicables', () => {
  const tramos = [{ linea: [[1.23456, 2.98765], [3, 4], [5, 6]] }]

  it('redondea los vértices, sin moverlos más de medio centímetro', () => {
    const [eje] = ejesPublicables(tramos)
    expect(eje[0]).toEqual([1.23, 2.99])
    // un píxel del plano es 0,5 m: DECIMALES decimales de píxel son 5 mm
    expect(DECIMALES).toBe(2)
    expect(Math.abs(eje[0][1] - tramos[0].linea[0][1]) * 0.5).toBeLessThan(0.005)
  })

  it('conserva un eje por tramo y el orden de sus puntos', () => {
    expect(ejesPublicables([{ linea: [[0, 0], [10, 0]] }, { linea: [[0, 5], [1, 5], [2, 5]] }]))
      .toEqual([[[0, 0], [10, 0]], [[0, 5], [1, 5], [2, 5]]])
  })

  it('no toca lo que recibe', () => {
    const congelado = Object.freeze([Object.freeze({ linea: Object.freeze([Object.freeze([1.239, 0]), Object.freeze([2, 0])]) })])
    expect(ejesPublicables(congelado)[0][0]).toEqual([1.24, 0])
    expect(congelado[0].linea[0]).toEqual([1.239, 0])
  })

  it('cuenta los puntos de todos los ejes', () => {
    expect(puntosDe(ejesPublicables(tramos))).toBe(3)
    expect(puntosDe([])).toBe(0)
  })
})

describe('la ruta de la fuente que se publica', () => {
  it('es relativa a la raíz: el archivo se publica y no lleva la ruta de la máquina', () => {
    expect(fuenteRelativa('/casa/alguien/dev/caracas/fuentes/derivados/1936/tramos.json', '/casa/alguien/dev/caracas'))
      .toBe('fuentes/derivados/1936/tramos.json')
    // una barra final en la raíz no cambia nada
    expect(fuenteRelativa('/r/fuentes/x.json', '/r/')).toBe('fuentes/x.json')
  })

  it('una ruta de otro checkout se recorta en fuentes/, para no publicar un nombre de usuario', () => {
    expect(fuenteRelativa('/casa/otro/otro-clon/fuentes/derivados/1936/tramos.json', '/casa/alguien/dev/caracas'))
      .toBe('fuentes/derivados/1936/tramos.json')
  })

  it('una ruta que ya es relativa se deja como está', () => {
    expect(fuenteRelativa('fuentes/derivados/1936/tramos.json', '/casa/alguien/dev/caracas'))
      .toBe('fuentes/derivados/1936/tramos.json')
  })
})
